import { NextResponse } from "next/server";
import { getStreamingServices } from "@/lib/db/queries";
import type { ApiErrorResponse } from "@/types";

export async function GET() {
  try {
    const services = await getStreamingServices();

    return NextResponse.json({
      data: services.map((s) => ({
        id: s.id,
        name: s.name,
        url: s.url,
        logoUrl: s.logo_url,
        priceMonthly: s.price_monthly,
        trialPeriodDays: s.trial_period_days,
      })),
    });
  } catch (error) {
    console.error("Streaming services error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "配信サービス情報の取得中にエラーが発生しました",
          status: 500,
        },
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
