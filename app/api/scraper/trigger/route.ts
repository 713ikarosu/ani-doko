import { NextRequest, NextResponse } from "next/server";
import type { ApiErrorResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get("x-api-key");
    const expectedKey = process.env.SCRAPER_API_KEY;

    if (!expectedKey || apiKey !== expectedKey) {
      return NextResponse.json(
        {
          error: {
            code: "UNAUTHORIZED",
            message: "無効なAPIキーです",
            status: 401,
          },
        } satisfies ApiErrorResponse,
        { status: 401 }
      );
    }

    // スクレイパーを非同期で起動
    const jobId = crypto.randomUUID();

    // 動的にインポートしてスクレイパーを起動（レスポンスはすぐ返す）
    import("@/lib/scraper/scheduler").then(({ runAllScrapers }) => {
      runAllScrapers().catch((err) =>
        console.error("Scraper run failed:", err)
      );
    });

    return NextResponse.json(
      { data: { jobId, status: "started" } },
      { status: 202 }
    );
  } catch (error) {
    console.error("Scraper trigger error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "スクレイパーの起動中にエラーが発生しました",
          status: 500,
        },
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
