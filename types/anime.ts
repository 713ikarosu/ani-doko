/** 放送クール */
export type Season = "WINTER" | "SPRING" | "SUMMER" | "FALL";

/** DB行型（snake_case） */
export interface AnimeRow {
  id: number;
  anilist_id: number | null;
  title_ja: string;
  title_en: string | null;
  synopsis: string | null;
  cover_image_url: string | null;
  season: Season | null;
  year: number | null;
  episodes: number | null;
  genres: string[] | null;
  studios: string[] | null;
  created_at: string;
  updated_at: string;
}

/** API型（camelCase） */
export interface Anime {
  id: number;
  anilistId: number | null;
  titleJa: string;
  titleEn: string | null;
  synopsis: string | null;
  coverImage: string | null;
  season: Season | null;
  year: number | null;
  episodes: number | null;
  genres: string[];
  studios: string[];
}

/** 配信情報付きアニメ */
export interface AnimeWithStreaming extends Anime {
  streamingServices: StreamingServiceAvailability[];
}

import type { StreamingServiceAvailability } from "./streaming";

/** DB行 → API型 変換 */
export function mapAnimeRow(row: AnimeRow): Anime {
  return {
    id: row.id,
    anilistId: row.anilist_id,
    titleJa: row.title_ja,
    titleEn: row.title_en,
    synopsis: row.synopsis,
    coverImage: row.cover_image_url,
    season: row.season,
    year: row.year,
    episodes: row.episodes,
    genres: row.genres ?? [],
    studios: row.studios ?? [],
  };
}

// ----- AniList API レスポンス型 -----

export interface AniListMediaTitle {
  native: string | null;
  english: string | null;
  romaji: string | null;
}

export interface AniListStudio {
  node: {
    name: string;
    isAnimationStudio: boolean;
  };
}

export interface AniListMedia {
  id: number;
  title: AniListMediaTitle;
  description: string | null;
  coverImage: {
    large: string | null;
    extraLarge: string | null;
  };
  season: Season | null;
  seasonYear: number | null;
  episodes: number | null;
  genres: string[];
  studios: {
    edges: AniListStudio[];
  };
}

export interface AniListPageInfo {
  hasNextPage: boolean;
  currentPage: number;
  lastPage: number;
  total: number;
}

export interface AniListPageResponse {
  Page: {
    pageInfo: AniListPageInfo;
    media: AniListMedia[];
  };
}

export interface AniListResponse {
  data: AniListPageResponse;
}
