import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { StreamingBadge } from "@/components/streaming-badge";
import type { AnimeWithStreaming } from "@/types";

interface AnimeCardProps {
  anime: AnimeWithStreaming;
}

export function AnimeCard({ anime }: AnimeCardProps) {
  return (
    <Link href={`/anime/${anime.id}`}>
      <Card className="group overflow-hidden border-border/50 transition-all duration-300 ease-out hover:shadow-xl hover:shadow-primary/5 hover:scale-[1.02] dark:border-border/40 dark:hover:border-border/60">
        <div className="relative aspect-[3/4] overflow-hidden">
          {anime.coverImage ? (
            <Image
              src={anime.coverImage}
              alt={anime.titleJa}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted">
              <span className="text-muted-foreground text-sm">No Image</span>
            </div>
          )}
        </div>
        <CardContent className="p-3">
          <h3 className="mb-2 line-clamp-2 text-sm font-medium leading-tight">
            {anime.titleJa}
          </h3>
          {anime.streamingServices.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {anime.streamingServices
                .filter((s) => s.available)
                .map((s) => (
                  <StreamingBadge
                    key={s.service.id}
                    name={s.service.name}
                    url={s.url}
                  />
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
