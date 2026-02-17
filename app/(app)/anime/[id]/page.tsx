import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getAnimeById } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { StreamingBadge } from "@/components/streaming-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatSeason } from "@/lib/utils";

interface AnimeDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: AnimeDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const anime = await getAnimeById(Number(id));
  if (!anime) return { title: "見つかりません" };

  return {
    title: anime.titleJa,
    description: anime.synopsis?.slice(0, 160),
    openGraph: {
      title: anime.titleJa,
      description: anime.synopsis?.slice(0, 160) ?? undefined,
      images: anime.coverImage ? [{ url: anime.coverImage }] : undefined,
    },
  };
}

export default async function AnimeDetailPage({
  params,
}: AnimeDetailPageProps) {
  const { id } = await params;
  const anime = await getAnimeById(Number(id));

  if (!anime) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-8 sm:flex-row">
        {/* カバー画像 */}
        <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-xl shadow-md sm:w-64 lg:w-72">
          {anime.coverImage ? (
            <Image
              src={anime.coverImage}
              alt={anime.titleJa}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 256px, 288px"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted rounded-xl">
              <span className="text-muted-foreground">No Image</span>
            </div>
          )}
        </div>

        {/* 詳細情報 */}
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {anime.titleJa}
          </h1>
          {anime.titleEn && (
            <p className="mt-1 text-muted-foreground">{anime.titleEn}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {anime.season && anime.year && (
              <Badge variant="secondary" className="rounded-full">
                {formatSeason(anime.year, anime.season)}
              </Badge>
            )}
            {anime.episodes && (
              <Badge variant="secondary" className="rounded-full">
                全{anime.episodes}話
              </Badge>
            )}
            {anime.studios.map((studio) => (
              <Badge key={studio} variant="outline" className="rounded-full">
                {studio}
              </Badge>
            ))}
          </div>

          {anime.genres.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {anime.genres.map((genre) => (
                <Badge
                  key={genre}
                  variant="secondary"
                  className="rounded-full text-xs"
                >
                  {genre}
                </Badge>
              ))}
            </div>
          )}

          {anime.synopsis && (
            <>
              <Separator className="my-5" />
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {anime.synopsis}
              </p>
            </>
          )}
        </div>
      </div>

      {/* 配信サービス一覧 */}
      <Card className="mt-10 border-border/50 dark:border-border/40">
        <CardHeader>
          <CardTitle className="text-lg">配信サービス</CardTitle>
        </CardHeader>
        <CardContent>
          {anime.streamingServices.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              配信情報がまだ登録されていません
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {anime.streamingServices
                .filter((s) => s.available)
                .map((s) => (
                  <div
                    key={s.service.id}
                    className="flex items-center justify-between rounded-xl border border-border/50 p-4 transition-colors hover:bg-accent/50 dark:border-border/40 dark:hover:bg-accent/30"
                  >
                    <div>
                      <StreamingBadge name={s.service.name} />
                      {s.service.priceMonthly && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          月額{s.service.priceMonthly.toLocaleString()}円
                        </span>
                      )}
                    </div>
                    {s.url && (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-95"
                      >
                        視聴する
                      </a>
                    )}
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
