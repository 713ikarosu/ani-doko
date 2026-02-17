import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatSeason } from "@/lib/utils";
import type { Season } from "@/types";

const SEASONS: Season[] = ["WINTER", "SPRING", "SUMMER", "FALL"];

function getAdjacentSeason(
  year: number,
  season: Season,
  direction: -1 | 1
): { year: number; season: Season } {
  const idx = SEASONS.indexOf(season);
  const newIdx = idx + direction;
  if (newIdx < 0) return { year: year - 1, season: "FALL" };
  if (newIdx > 3) return { year: year + 1, season: "WINTER" };
  return { year, season: SEASONS[newIdx] };
}

interface SeasonNavProps {
  year: number;
  season: Season;
}

export function SeasonNav({ year, season }: SeasonNavProps) {
  const prev = getAdjacentSeason(year, season, -1);
  const next = getAdjacentSeason(year, season, 1);

  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/season/${prev.year}/${prev.season.toLowerCase()}`}>
          <ChevronLeft className="size-4" />
          {formatSeason(prev.year, prev.season)}
        </Link>
      </Button>
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/season/${next.year}/${next.season.toLowerCase()}`}>
          {formatSeason(next.year, next.season)}
          <ChevronRight className="size-4" />
        </Link>
      </Button>
    </div>
  );
}
