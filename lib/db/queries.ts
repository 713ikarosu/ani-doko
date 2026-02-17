import { createServerClient } from "./client";
import { mapAnimeRow } from "@/types/anime";
import type {
  AnimeRow,
  AnimeWithStreaming,
  Season,
  StreamingServiceRow,
  StreamingAvailabilityRow,
  StreamingServiceAvailability,
  Pagination,
} from "@/types";

// ============================================
// 読み取り系クエリ
// ============================================

/** アニメ検索（部分一致） */
export async function searchAnime(params: {
  q?: string;
  genre?: string;
  season?: Season;
  year?: number;
  service?: number;
  limit?: number;
  offset?: number;
}): Promise<{ data: AnimeWithStreaming[]; pagination: Pagination }> {
  const supabase = createServerClient();
  const limit = params.limit ?? 20;
  const offset = params.offset ?? 0;

  let query = supabase.from("anime").select("*", { count: "exact" });

  if (params.q) {
    query = query.or(
      `title_ja.ilike.%${params.q}%,title_en.ilike.%${params.q}%`
    );
  }
  if (params.genre) {
    query = query.contains("genres", [params.genre]);
  }
  if (params.season) {
    query = query.eq("season", params.season);
  }
  if (params.year) {
    query = query.eq("year", params.year);
  }

  query = query.range(offset, offset + limit - 1).order("year", { ascending: false });

  const { data: rows, count, error } = await query;

  if (error) throw error;

  const animeRows = (rows ?? []) as AnimeRow[];

  // 配信情報を取得してマージ
  const animeIds = animeRows.map((r) => r.id);
  const withStreaming = await attachStreamingInfo(animeIds, animeRows);

  // サービスフィルタリング
  let filtered = withStreaming;
  if (params.service) {
    filtered = withStreaming.filter((a) =>
      a.streamingServices.some(
        (s) => s.service.id === params.service && s.available
      )
    );
  }

  return {
    data: filtered,
    pagination: {
      total: count ?? 0,
      limit,
      offset,
      hasMore: offset + limit < (count ?? 0),
    },
  };
}

/** アニメ詳細取得 */
export async function getAnimeById(
  id: number
): Promise<AnimeWithStreaming | null> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("anime")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;

  const row = data as AnimeRow;
  const [withStreaming] = await attachStreamingInfo([row.id], [row]);
  return withStreaming ?? null;
}

/** クール別アニメ一覧 */
export async function getSeasonAnime(params: {
  year: number;
  season: Season;
  limit?: number;
  offset?: number;
}): Promise<{ data: AnimeWithStreaming[]; pagination: Pagination }> {
  const supabase = createServerClient();
  const limit = params.limit ?? 50;
  const offset = params.offset ?? 0;

  const { data: rows, count, error } = await supabase
    .from("anime")
    .select("*", { count: "exact" })
    .eq("season", params.season)
    .eq("year", params.year)
    .range(offset, offset + limit - 1)
    .order("title_ja");

  if (error) throw error;

  const animeRows = (rows ?? []) as AnimeRow[];
  const animeIds = animeRows.map((r) => r.id);
  const withStreaming = await attachStreamingInfo(animeIds, animeRows);

  return {
    data: withStreaming,
    pagination: {
      total: count ?? 0,
      limit,
      offset,
      hasMore: offset + limit < (count ?? 0),
    },
  };
}

/** 配信サービス一覧 */
export async function getStreamingServices(): Promise<StreamingServiceRow[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("streaming_services")
    .select("*")
    .order("id");

  if (error) throw error;
  return (data ?? []) as StreamingServiceRow[];
}

// ============================================
// 書き込み系クエリ
// ============================================

/** アニメ upsert（AniList ID をキーに） */
export async function upsertAnime(
  anime: Omit<AnimeRow, "id" | "created_at" | "updated_at">
): Promise<AnimeRow> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("anime")
    .upsert(anime, { onConflict: "anilist_id" })
    .select()
    .single();

  if (error) throw error;
  return data as AnimeRow;
}

/** 配信状況 upsert */
export async function upsertStreamingAvailability(
  availability: Omit<StreamingAvailabilityRow, "id">
): Promise<StreamingAvailabilityRow> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("streaming_availability")
    .upsert(availability, { onConflict: "anime_id,service_id" })
    .select()
    .single();

  if (error) throw error;
  return data as StreamingAvailabilityRow;
}

// ============================================
// 内部ヘルパー
// ============================================

/** アニメ行に配信情報を付加 */
async function attachStreamingInfo(
  animeIds: number[],
  rows: AnimeRow[]
): Promise<AnimeWithStreaming[]> {
  if (animeIds.length === 0) return [];

  const supabase = createServerClient();
  const { data: availabilities, error: avError } = await supabase
    .from("streaming_availability")
    .select("*, streaming_services(*)")
    .in("anime_id", animeIds);

  if (avError) throw avError;

  // anime_id → 配信情報のマップを作成
  const streamingMap = new Map<number, StreamingServiceAvailability[]>();
  for (const av of availabilities ?? []) {
    const svc = av.streaming_services as unknown as StreamingServiceRow;
    const entry: StreamingServiceAvailability = {
      service: {
        id: svc.id,
        name: svc.name,
        logoUrl: svc.logo_url,
        priceMonthly: svc.price_monthly,
      },
      available: av.available,
      url: av.url,
      lastChecked: av.last_checked,
    };
    const list = streamingMap.get(av.anime_id) ?? [];
    list.push(entry);
    streamingMap.set(av.anime_id, list);
  }

  return rows.map((row) => ({
    ...mapAnimeRow(row),
    streamingServices: streamingMap.get(row.id) ?? [],
  }));
}
