import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calendar } from "lucide-react";
import { getSeasonAnime } from "@/lib/db/queries";
import { AnimeCard } from "@/components/anime-card";
import { SeasonNav } from "@/components/season-nav";
import { formatSeason, parsePaginationParams } from "@/lib/utils";
import type { Season } from "@/types";

const VALID_SEASONS = new Set(["winter", "spring", "summer", "fall"]);

interface SeasonPageProps {
  params: Promise<{ year: string; season: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: SeasonPageProps): Promise<Metadata> {
  const { year, season } = await params;
  if (!VALID_SEASONS.has(season)) return { title: "見つかりません" };
  return {
    title: `${formatSeason(Number(year), season.toUpperCase() as Season)}アニメ一覧`,
  };
}

export default async function SeasonPage({
  params,
  searchParams,
}: SeasonPageProps) {
  const { year: yearStr, season: seasonStr } = await params;
  const sp = await searchParams;

  if (!VALID_SEASONS.has(seasonStr)) notFound();

  const year = Number(yearStr);
  if (isNaN(year) || year < 1900 || year > 2100) notFound();

  const season = seasonStr.toUpperCase() as Season;
  const { limit, offset } = parsePaginationParams(
    sp as Record<string, string | undefined>
  );

  const result = await getSeasonAnime({ year, season, limit, offset });

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {formatSeason(year, season)}アニメ
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.pagination.total}件
          </p>
        </div>
        <SeasonNav year={year} season={season} />
      </div>
      {result.data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <Calendar className="mb-6 h-16 w-16 text-muted-foreground/30" />
          <p className="text-lg font-medium text-muted-foreground">
            このクールのアニメ情報はまだ登録されていません
          </p>
          <p className="mt-2 text-sm text-muted-foreground/60">
            データが追加されるまでお待ちください
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-6">
          {result.data.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      )}
    </div>
  );
}
