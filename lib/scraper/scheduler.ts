import { createServerClient } from "@/lib/db/client";
import { upsertStreamingAvailability } from "@/lib/db/queries";
import { BaseScraper, type ScrapedItem } from "./base";
import { DAnimeScraper } from "./danime";
import { DmmTvScraper } from "./dmm";
import { UnextScraper } from "./unext";
import type { AnimeRow } from "@/types";

/** 全スクレイパー */
function createScrapers(): BaseScraper[] {
  return [new DAnimeScraper(), new DmmTvScraper(), new UnextScraper()];
}

/** 全スクレイパーを実行して配信情報を更新 */
export async function runAllScrapers(): Promise<{
  processed: number;
  updated: number;
  skipped: number;
}> {
  const supabase = createServerClient();
  const scrapers = createScrapers();

  // DBから全アニメを取得
  const { data: animeList, error } = await supabase
    .from("anime")
    .select("id, title_ja")
    .order("id");

  if (error) throw error;
  if (!animeList || animeList.length === 0) {
    console.log("No anime in database. Run AniList import first.");
    return { processed: 0, updated: 0, skipped: 0 };
  }

  let processed = 0;
  let updated = 0;
  let skipped = 0;

  for (const scraper of scrapers) {
    console.log(`\n--- Running ${scraper.serviceName} scraper ---`);

    try {
      await scraper.init();

      for (const anime of animeList as Pick<AnimeRow, "id" | "title_ja">[]) {
        processed++;
        try {
          const results = await scraper.scrape(anime.title_ja);
          const bestMatch = findBestMatch(results, anime.title_ja);

          if (bestMatch) {
            const contentHash = BaseScraper.computeHash(
              JSON.stringify({
                url: bestMatch.url,
                available: bestMatch.available,
              })
            );

            // 既存レコードのハッシュと比較
            const { data: existing } = await supabase
              .from("streaming_availability")
              .select("content_hash")
              .eq("anime_id", anime.id)
              .eq("service_id", scraper.serviceId)
              .single();

            if (existing?.content_hash === contentHash) {
              skipped++;
              continue;
            }

            await upsertStreamingAvailability({
              anime_id: anime.id,
              service_id: scraper.serviceId,
              available: bestMatch.available,
              url: bestMatch.url,
              content_hash: contentHash,
              last_checked: new Date().toISOString(),
            });
            updated++;
          }

          // レート制限回避のためのディレイ
          await new Promise((r) => setTimeout(r, 2000));
        } catch (err) {
          console.error(
            `Error scraping "${anime.title_ja}" on ${scraper.serviceName}:`,
            err
          );
        }
      }
    } finally {
      await scraper.close();
    }
  }

  console.log(
    `\nDone: ${processed} processed, ${updated} updated, ${skipped} skipped`
  );
  return { processed, updated, skipped };
}

/** タイトルの最も近い一致を探す */
function findBestMatch(
  results: ScrapedItem[],
  targetTitle: string
): ScrapedItem | null {
  if (results.length === 0) return null;

  // 完全一致を優先
  const exact = results.find((r) => r.animeTitle === targetTitle);
  if (exact) return exact;

  // 部分一致
  const partial = results.find(
    (r) =>
      r.animeTitle.includes(targetTitle) || targetTitle.includes(r.animeTitle)
  );
  if (partial) return partial;

  // 最初の結果をフォールバック
  return results[0];
}
