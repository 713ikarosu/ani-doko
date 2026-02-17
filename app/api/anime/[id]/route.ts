import { NextResponse } from "next/server";
import { getAnimeById } from "@/lib/db/queries";
import type { ApiErrorResponse } from "@/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const animeId = Number(id);

    if (isNaN(animeId)) {
      return NextResponse.json(
        {
          error: {
            code: "BAD_REQUEST",
            message: "IDは数値である必要があります",
            status: 400,
          },
        } satisfies ApiErrorResponse,
        { status: 400 }
      );
    }

    const anime = await getAnimeById(animeId);

    if (!anime) {
      return NextResponse.json(
        {
          error: {
            code: "NOT_FOUND",
            message: "アニメが見つかりませんでした",
            status: 404,
          },
        } satisfies ApiErrorResponse,
        { status: 404 }
      );
    }

    return NextResponse.json({ data: anime });
  } catch (error) {
    console.error("Get anime error:", error);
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
