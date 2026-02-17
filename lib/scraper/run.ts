import { importSeasonFromAniList } from "@/lib/api/anilist-import";
import { runAllScrapers } from "./scheduler";
import { getCurrentSeason } from "@/lib/utils";

/**
 * スタンドアロン実行スクリプト
 * 1. AniListから今期アニメをインポート
 * 2. 全スクレイパーを実行して配信情報を更新
 *
 * Usage: npx tsx lib/scraper/run.ts
 */
async function main() {
  const { year, season } = getCurrentSeason();

  console.log("=== あにどこ スクレイパー ===");
  console.log(`Target: ${year} ${season}\n`);

  // Step 1: AniList インポート
  console.log("Step 1: AniList からアニメデータをインポート...");
  const importResult = await importSeasonFromAniList(season, year);
  console.log(`  → ${importResult.imported} anime imported\n`);

  // Step 2: スクレイパー実行
  console.log("Step 2: 配信情報をスクレイピング...");
  const scrapeResult = await runAllScrapers();
  console.log(`  → ${scrapeResult.updated} updated, ${scrapeResult.skipped} skipped\n`);

  console.log("=== 完了 ===");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
