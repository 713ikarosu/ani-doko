import { NextRequest, NextResponse } from "next/server";
import { getSeasonAnime } from "@/lib/db/queries";
import { parsePaginationParams } from "@/lib/utils";
import type { Season, ApiErrorResponse } from "@/types";

const VALID_SEASONS = new Set<string>(["WINTER", "SPRING", "SUMMER", "FALL"]);

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams);
    const { limit, offset } = parsePaginationParams(params);

    const season = params.season?.toUpperCase();
    const year = Number(params.year);

    if (!season || !VALID_SEASONS.has(season)) {
      return NextResponse.json(
        {
          error: {
            code: "BAD_REQUEST",
            message:
              "seasonパラメータは WINTER, SPRING, SUMMER, FALL のいずれかを指定してください",
            status: 400,
          },
        } satisfies ApiErrorResponse,
        { status: 400 }
      );
    }

    if (isNaN(year) || year < 1900 || year > 2100) {
      return NextResponse.json(
        {
          error: {
            code: "BAD_REQUEST",
            message: "yearパラメータに有効な年を指定してください",
            status: 400,
          },
        } satisfies ApiErrorResponse,
        { status: 400 }
      );
    }

    const result = await getSeasonAnime({
      season: season as Season,
      year,
      limit,
      offset,
    });

    return NextResponse.json({
      data: {
        season,
        year,
        anime: result.data,
      },
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Season anime error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "データ取得中にエラーが発生しました",
          status: 500,
        },
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
