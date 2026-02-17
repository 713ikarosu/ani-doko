import type { Metadata } from "next";
import { Search } from "lucide-react";
import { searchAnime } from "@/lib/db/queries";
import { AnimeCard } from "@/components/anime-card";
import { parsePaginationParams } from "@/lib/utils";
import type { Season } from "@/types";

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  return {
    title: q ? `「${q}」の検索結果` : "検索",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";

  if (!q) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <Search className="mb-6 h-16 w-16 text-muted-foreground/30" />
        <p className="text-lg font-medium text-muted-foreground">
          検索キーワードを入力してください
        </p>
        <p className="mt-2 text-sm text-muted-foreground/60">
          アニメのタイトルで検索できます
        </p>
      </div>
    );
  }

  const { limit, offset } = parsePaginationParams(
    params as Record<string, string | undefined>
  );

  const result = await searchAnime({
    q,
    genre: typeof params.genre === "string" ? params.genre : undefined,
    season:
      typeof params.season === "string"
        ? (params.season.toUpperCase() as Season)
        : undefined,
    year: typeof params.year === "string" ? Number(params.year) : undefined,
    service:
      typeof params.service === "string" ? Number(params.service) : undefined,
    limit,
    offset,
  });

  if (result.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <Search className="mb-6 h-16 w-16 text-muted-foreground/30" />
        <p className="text-lg font-medium">
          「{q}」に一致するアニメが見つかりませんでした
        </p>
        <p className="mt-2 text-sm text-muted-foreground/60">
          別のキーワードや、正式なタイトルで検索してみてください
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">
          「{q}」の検索結果
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {result.pagination.total}件のアニメが見つかりました
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-6">
        {result.data.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} />
        ))}
      </div>
    </div>
  );
}
