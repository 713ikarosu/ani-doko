import { BaseScraper, type ScrapedItem } from "./base";

/**
 * U-NEXT スクレイパー
 * 注意: CSSセレクタは実際のDOMを確認して調整が必要
 */
export class UnextScraper extends BaseScraper {
  readonly serviceName = "U-NEXT";
  readonly serviceId = 3;

  private static BASE_URL = "https://video.unext.jp";

  async scrape(animeTitle: string): Promise<ScrapedItem[]> {
    if (!this.page) throw new Error("Browser not initialized");

    await this.page.goto(
      `${UnextScraper.BASE_URL}/search?query=${encodeURIComponent(animeTitle)}&tab=VIDEO`,
      { waitUntil: "domcontentloaded" }
    );

    // 検索結果の読み込みを待機
    await this.page
      .waitForSelector("[class*='searchResult']", { timeout: 10000 })
      .catch(() => null);

    const results = await this.page.$$eval(
      "[class*='searchResult'] a[href*='/title/']",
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
          : `${UnextScraper.BASE_URL}${r.url}`,
      }));
  }
}
