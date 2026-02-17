import { BaseScraper, type ScrapedItem } from "./base";

/**
 * dアニメストア スクレイパー
 * 注意: CSSセレクタは実際のDOMを確認して調整が必要
 */
export class DAnimeScraper extends BaseScraper {
  readonly serviceName = "dアニメストア";
  readonly serviceId = 1;

  private static BASE_URL = "https://animestore.docomo.ne.jp";

  async scrape(animeTitle: string): Promise<ScrapedItem[]> {
    if (!this.page) throw new Error("Browser not initialized");

    await this.page.goto(
      `${DAnimeScraper.BASE_URL}/animestore/sch_pc?searchKey=${encodeURIComponent(animeTitle)}`,
      { waitUntil: "domcontentloaded" }
    );

    // 検索結果の読み込みを待機
    await this.page
      .waitForSelector(".itemModuleIn", { timeout: 10000 })
      .catch(() => null);

    const results = await this.page.$$eval(".itemModuleIn", (items) =>
      items.map((item) => ({
        animeTitle:
          item.querySelector(".itemTitle a")?.textContent?.trim() ?? "",
        url: item.querySelector(".itemTitle a")?.getAttribute("href") ?? "",
        available: true,
      }))
    );

    return results
      .filter((r) => r.animeTitle && r.url)
      .map((r) => ({
        ...r,
        url: r.url.startsWith("http")
          ? r.url
          : `${DAnimeScraper.BASE_URL}${r.url}`,
      }));
  }
}
