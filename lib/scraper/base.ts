import { chromium, type Browser, type Page } from "playwright";
import { createHash } from "crypto";

export interface ScrapedItem {
  animeTitle: string;
  url: string;
  available: boolean;
}

/**
 * スクレイパー基底クラス
 * 新しい配信サービスを追加する場合はこのクラスを継承する
 */
export abstract class BaseScraper {
  protected browser: Browser | null = null;
  protected page: Page | null = null;

  /** サービス名 */
  abstract readonly serviceName: string;
  /** DB上のサービスID */
  abstract readonly serviceId: number;

  /** ブラウザを起動 */
  async init(): Promise<void> {
    this.browser = await chromium.launch({ headless: true });
    const context = await this.browser.newContext({
      locale: "ja-JP",
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    });
    this.page = await context.newPage();
  }

  /** ブラウザを閉じる */
  async close(): Promise<void> {
    await this.browser?.close();
    this.browser = null;
    this.page = null;
  }

  /** アニメタイトルで検索して配信情報を取得 */
  abstract scrape(animeTitle: string): Promise<ScrapedItem[]>;

  /** コンテンツハッシュを計算（diff検出用） */
  static computeHash(content: string): string {
    return createHash("sha256").update(content).digest("hex");
  }

  /** 安全にスクレイピング実行（ブラウザのライフサイクルを管理） */
  async run(animeTitle: string): Promise<ScrapedItem[]> {
    try {
      await this.init();
      return await this.scrape(animeTitle);
    } finally {
      await this.close();
    }
  }
}
