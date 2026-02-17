import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Season } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SEASON_LABELS: Record<Season, string> = {
  WINTER: "冬",
  SPRING: "春",
  SUMMER: "夏",
  FALL: "秋",
};

/** クール表示用文字列 (例: "2025年 冬") */
export function formatSeason(year: number, season: Season): string {
  return `${year}年 ${SEASON_LABELS[season]}`;
}

/** 現在のクール情報を取得 */
export function getCurrentSeason(): { year: number; season: Season } {
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12
  const year = now.getFullYear();

  let season: Season;
  if (month >= 1 && month <= 3) season = "WINTER";
  else if (month >= 4 && month <= 6) season = "SPRING";
  else if (month >= 7 && month <= 9) season = "SUMMER";
  else season = "FALL";

  return { year, season };
}

/** クエリパラメータからページネーション取得 */
export function parsePaginationParams(
  searchParams: Record<string, string | string[] | undefined>
): { limit: number; offset: number } {
  const limit = Math.min(
    Math.max(Number(searchParams.limit) || 20, 1),
    100
  );
  const offset = Math.max(Number(searchParams.offset) || 0, 0);
  return { limit, offset };
}
