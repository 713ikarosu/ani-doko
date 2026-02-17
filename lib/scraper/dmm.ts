import { BaseScraper, type ScrapedItem } from "./base";

/**
 * DMM TV スクレイパー
 * 注意: CSSセレクタは実際のDOMを確認して調整が必要
 */
export class DmmTvScraper extends BaseScraper {
  readonly serviceName = "DMM TV";
  readonly serviceId = 2;

  private static BASE_URL = "https://tv.dmm.com";

  async scrape(animeTitle: string): Promise<ScrapedItem[]> {
    if (!this.page) throw new Error("Browser not initialized");

    await this.page.goto(
      `${DmmTvScraper.BASE_URL}/search/?searchterm=${encodeURIComponent(animeTitle)}`,
      { waitUntil: "domcontentloaded" }
    );

    // 検索結果の読み込みを待機
    await this.page
      .waitForSelector("[data-testid='search-result']", { timeout: 10000 })
      .catch(() => null);

    const results = await this.page.$$eval(
      "[data-testid='search-result'] a",
      (links) =>
        links.map((link) => ({
          animeTitle: link.textContent?.trim() ?? "",
          url: link.getAttribute("href") ?? "",
          available: true,
        }))
    );

    return results
      .filter((r) => r.animeTitle && r.url)
      .map((r) => ({
        ...r,
        url: r.url.startsWith("http")
          ? r.url
          : `${DmmTvScraper.BASE_URL}${r.url}`,
      }));
  }
}
