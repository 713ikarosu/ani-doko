import { NextRequest, NextResponse } from "next/server";
import { searchAnime } from "@/lib/db/queries";
import { parsePaginationParams } from "@/lib/utils";
import type { Season, ApiErrorResponse } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams);
    const { limit, offset } = parsePaginationParams(params);

    const result = await searchAnime({
      q: params.q,
      genre: params.genre,
      season: params.season as Season | undefined,
      year: params.year ? Number(params.year) : undefined,
      service: params.service ? Number(params.service) : undefined,
      limit,
      offset,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "検索中にエラーが発生しました",
          status: 500,
        },
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
