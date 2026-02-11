# 個人開発サービス詳細仕様書

## アニメ配信横断検索サービス「あにどこ」(仮)

### 1. サービス概要

**コンセプト**: 「このアニメどこで見れる?」を5秒で解決する日本特化型配信検索エンジン

**ターゲットユーザー**:
- 20〜35歳のアニメファン
- 複数の配信サービスを使い分けている、または最適なサービスを探している層
- 毎クール新作アニメをチェックする習慣がある人

**ペルソナ**:

| | ペルソナA: 探索型 | ペルソナB: 効率重視型 | ペルソナC: 節約型 |
|---|---|---|---|
| **属性** | 25歳 社会人 | 30歳 社会人 | 22歳 大学生 |
| **契約サブスク** | dアニメ + Netflix | dアニメ + U-NEXT + Prime | dアニメのみ |
| **課題** | 「見たい作品がどのサービスにあるか毎回調べるのが面倒」 | 「今期アニメの配信状況を一覧で把握したい。1つずつサイトを確認するのは非効率」 | 「サブスク1つしか入れない。自分が見たい作品が一番多いサービスはどれ？」 |
| **あにどこの価値** | 1検索で解決 | 今期一覧で一括チェック | （フェーズ4）サブスク診断 |
| **利用頻度** | 週2〜3回 | クール初め集中 | 月1回 |

**コアバリュー（MVP）**:
1. **1検索で配信先がわかる**: 作品名を入れるだけで、どのサービスで視聴可能か一覧表示
2. **今期アニメに強い**: 毎クールの新作に最速対応。配信状況は可変バッチで最新化（クール開始前後: 毎日、安定期: 週1回）
3. **配信サービスへの直リンク**: 見つけたらすぐ視聴開始できる導線を提供（アフィリエイト収益の源泉）

**将来のコアバリュー（フェーズ4〜）**:
- サブスク最適化診断: 「あなたの視聴傾向だと○○がお得」

---

### 2. 機能要件

#### 2.1 MVP機能（フェーズ1〜3で実装）
- **横断検索**: アニメタイトルの部分一致検索で配信先を一覧表示（PostgreSQL ILIKE）
- **詳細ページ**: あらすじ + 配信サービス一覧（直リンク付き）
- **フィルタリング**: ジャンル、放送クール、配信サービス
- **今期アニメ一覧**: 放送中作品のみ表示（放送クール基準）
- **PWA対応**: ホーム画面追加、オフラインキャッシュ対応
- **SEO / OGP**: meta tags、sitemap、OGP画像
- **アフィリエイトリンク**: 配信サービスへの直リンクに設定

#### 2.2 フェーズ4機能（MVP公開後〜6ヶ月）
- **検索強化**: あいまい検索（pg_trgm）、インクリメンタルサジェスト
- **詳細ページ拡充**: キャスト情報、PV（YouTube埋め込み）、ユーザー評価
- **ユーザー登録**: 視聴リスト、お気に入り
- **サブスク診断**: 「あなたの視聴傾向だと○○がお得」（コアバリュー候補）
- **通知機能**: 新作配信開始アラート
- **コミュニティ**: 配信情報のユーザー投稿

#### 2.3 フェーズ5機能（6ヶ月後〜12ヶ月）
- **視聴履歴連携**: Annict/MAL連携
- **レコメンド**: 「これ見たならこれも」
- **価格比較**: レンタル価格の比較表示

---

### 3. 技術スタック

#### 3.1 フロントエンド
```typescript
// Package versions (MVP)
{
  "next": "15.x",
  "react": "19.x",
  "typescript": "5.x",
  "tailwindcss": "4.x",
  "@tanstack/react-query": "5.x",   // 検索等のクライアント側データ取得用
  "@ducanh2912/next-pwa": "10.x"    // next-pwaの後継（Next.js 15対応）
}
// フェーズ4で検討: zustand（ユーザー状態管理が必要になった場合）
```

**UI/UXライブラリ**:
- shadcn/ui: ヘッドレスコンポーネント
- Radix UI: アクセシビリティ対応
- Framer Motion: アニメーション

#### 3.2 バックエンド

**方針**: Server Components（初期表示・SEO重視ページ）+ API Routes（検索・スクレイパー連携）
- tRPCはフェーズ4でインタラクティブ操作が増えた段階で検討

```typescript
// API Routes (Next.js App Router)
app/
├── api/
│   ├── anime/
│   │   ├── [id]/route.ts          // GET: アニメ詳細
│   │   ├── search/route.ts        // GET: 検索（クライアント側から呼び出し）
│   │   └── season/route.ts        // GET: クール別一覧
│   ├── streaming/
│   │   └── availability/route.ts  // GET: 配信状況
│   └── scraper/
│       └── trigger/route.ts       // POST: スクレイパー起動（要認証: API Key）
```
// フェーズ4で追加: streaming/report/route.ts（ユーザーによる配信情報報告）

**外部API**:
| API | 役割 | 取得データ | 更新タイミング |
|-----|------|-----------|--------------|
| AniList GraphQL API | メタデータの主データソース | タイトル、あらすじ、ジャンル、カバー画像、クール情報 | クール開始時にバッチ取得 |
| しょぼいカレンダーAPI | 放送スケジュール | 放送日時、放送局、話数進行 | 週次で同期 |
| Annict GraphQL API | 配信情報の補完 | 配信サービス情報（スクレイピングで取れない分の補完） | 週次で同期 |

#### 3.3 データベース

##### MVPスキーマ
```sql
-- Supabase (PostgreSQL)

CREATE TABLE anime (
  id SERIAL PRIMARY KEY,
  anilist_id INTEGER UNIQUE,
  title_ja VARCHAR(255) NOT NULL,
  title_en VARCHAR(255),
  synopsis TEXT,
  cover_image_url VARCHAR(500),    -- MVP: AniListの画像URL / 成長期: R2のURL
  season VARCHAR(20), -- 'WINTER', 'SPRING', 'SUMMER', 'FALL'
  year INTEGER,
  episodes INTEGER,
  genres TEXT[], -- Array of genre names
  studios TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE streaming_services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL, -- 'dアニメストア', 'DMM TV', 'U-NEXT'
  url VARCHAR(255),
  logo_url VARCHAR(500),
  price_monthly INTEGER, -- 円
  trial_period_days INTEGER
);

CREATE TABLE streaming_availability (
  id SERIAL PRIMARY KEY,
  anime_id INTEGER REFERENCES anime(id) ON DELETE CASCADE,
  service_id INTEGER REFERENCES streaming_services(id) ON DELETE CASCADE,
  available BOOLEAN DEFAULT true,
  url VARCHAR(500),            -- Direct link to anime on service
  content_hash VARCHAR(64),    -- SHA-256 hash for diff detection (skip update if unchanged)
  last_checked TIMESTAMP DEFAULT NOW(),
  UNIQUE(anime_id, service_id)
);

-- Indexes
CREATE INDEX idx_anime_season_year ON anime(season, year);
-- MVP: ILIKE検索はデータ量が少ないためインデックス不要（数千件規模）
-- フェーズ4: pg_trgm拡張を有効化し、以下のインデックスであいまい検索にも対応
-- CREATE INDEX idx_anime_title_ja ON anime USING gin (title_ja gin_trgm_ops);
CREATE INDEX idx_availability_anime ON streaming_availability(anime_id);
CREATE INDEX idx_availability_service ON streaming_availability(service_id);
```

##### フェーズ4拡張スキーマ
```sql
-- ユーザー機能（フェーズ4で追加）
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE user_watchlist (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  anime_id INTEGER REFERENCES anime(id) ON DELETE CASCADE,
  status VARCHAR(20), -- 'watching', 'completed', 'plan_to_watch'
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, anime_id)
);

-- ユーザー投稿による配信情報（フェーズ4で追加）
ALTER TABLE streaming_availability ADD COLUMN user_submitted BOOLEAN DEFAULT false;
```

#### 3.4 スクレイピング

**方針**: TypeScript（Playwright）をメインに統一。複雑なデータ処理が必要な場合のみPythonを併用

```typescript
// lib/scraper/danime.ts
import { chromium } from 'playwright';

export class DAnimeScraper {
  private static BASE_URL = 'https://animestore.docomo.ne.jp';

  async scrapeAvailability(animeTitle: string) {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    await page.goto(`${DAnimeScraper.BASE_URL}/animestore/sc_d_pc`);
    await page.fill('input[name="searchKey"]', animeTitle);
    await page.click('button[type="submit"]');
    await page.waitForSelector('.searchResultList');

    const results = await page.$$eval('.itemModule', (items) =>
      items.map((item) => ({
        title: item.querySelector('.itemModuleTitle')?.textContent ?? '',
        url: item.querySelector('a')?.getAttribute('href') ?? '',
        available: true,
        lastChecked: new Date().toISOString(),
      }))
    );

    await browser.close();
    return results;
  }
}

// 実行: GitHub Actions
// - クール開始前後（1月/4月/7月/10月 ±2週間）: 毎日深夜 2:00 JST
// - 安定期: 週1回（日曜深夜 2:00 JST）
// - 差分更新: 変更がないレコードはDB更新をスキップしコスト最適化
```

**スクレイピング対象サービス（MVP）**:
1. dアニメストア
2. DMM TV
3. U-NEXT

**フェーズ4で追加予定**:
4. Amazon Prime Video（Product Advertising API使用）
5. Netflix（非公式API / スクレイピング）
6. Crunchyroll

#### 3.5 インフラ

```yaml
# インフラ構成
Frontend & API:
  - Platform: Vercel
  - Plan: Hobby(無料) → Pro($20/month)
  - Region: Tokyo
  - CDN: Automatic

Database:
  - Platform: Supabase
  - Plan: Free(500MB) → Pro($25/month)
  - Region: Tokyo
  - Backups: Daily automatic

Scraping:
  - Platform: GitHub Actions(無料枠)
  - Frequency: 可変（クール開始前後: Daily 2AM JST / 安定期: Weekly Sun 2AM JST）
  - 差分更新: 変更なしレコードはスキップ
  - Backup: Vercel Cron(Pro plan)

Storage:
  - Images(MVP): AniList画像URLをnext/imageで直接参照
  - Images(成長期): Cloudflare R2にミラーリング(無料枠10GB)
  - Cache: Vercel Edge Cache

Monitoring:
  - Sentry: Error tracking(無料枠)
  - Vercel Analytics: Built-in
```

---

### 4. ディレクトリ構造

```
ani-doko/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx              # Landing page
│   │   └── about/page.tsx
│   ├── (app)/
│   │   ├── layout.tsx
│   │   ├── search/page.tsx       # Search results (RSC)
│   │   ├── anime/[id]/page.tsx   # Anime detail (RSC)
│   │   └── season/[year]/[season]/page.tsx  # クール別一覧 (RSC)
│   ├── api/
│   │   ├── anime/
│   │   │   ├── [id]/route.ts
│   │   │   ├── search/route.ts
│   │   │   └── season/route.ts
│   │   ├── streaming/
│   │   │   └── availability/route.ts
│   │   └── scraper/
│   │       └── trigger/route.ts  # POST: 要API Key認証
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                       # shadcn components
│   ├── anime-card.tsx
│   ├── streaming-badge.tsx
│   └── search-bar.tsx            # クライアントコンポーネント
├── lib/
│   ├── api/
│   │   ├── anilist.ts           # AniList API client
│   │   ├── annict.ts
│   │   └── syobocal.ts
│   ├── db/
│   │   ├── client.ts            # Supabase client
│   │   └── queries.ts
│   ├── scraper/                 # TypeScriptスクレイパー（メイン）
│   │   ├── danime.ts
│   │   ├── dmm.ts
│   │   ├── unext.ts
│   │   └── scheduler.ts
│   └── utils.ts
├── types/
│   ├── anime.ts                 # アニメ関連の型定義
│   ├── streaming.ts             # 配信サービス関連の型定義
│   └── index.ts                 # re-export
├── public/
│   ├── manifest.json            # PWA manifest
│   └── icons/
├── .github/
│   └── workflows/
│       └── scrape.yml           # GitHub Actions（可変頻度バッチ）
├── next.config.mjs
├── tailwind.config.ts
├── package.json
└── tsconfig.json
```

---

### 5. API設計

#### 5.1 REST Endpoints

##### 共通仕様

**ページネーション**（リスト系エンドポイント共通）:
```typescript
// クエリパラメータ
?limit=20&offset=0

// レスポンスに含まれるページネーション情報
{
  "data": [...],
  "pagination": {
    "total": 150,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

**エラーレスポンス**:
```typescript
// 共通エラー形式
{
  "error": {
    "code": "NOT_FOUND",          // エラーコード
    "message": "Anime not found", // 人間向けメッセージ
    "status": 404                 // HTTPステータスコード
  }
}

// エラーコード一覧
// BAD_REQUEST (400): 不正なリクエストパラメータ
// NOT_FOUND (404): リソースが見つからない
// RATE_LIMITED (429): レートリミット超過
// INTERNAL_ERROR (500): サーバー内部エラー
```

##### エンドポイント詳細

```typescript
// GET /api/anime/search
// クエリパラメータ:
//   q        - 検索キーワード（部分一致）
//   genre    - ジャンル絞り込み（例: "Action", "Romance"）
//   season   - 放送クール（"WINTER" | "SPRING" | "SUMMER" | "FALL"）
//   year     - 放送年（例: 2024）
//   service  - 配信サービスID（例: 1）
//   limit    - 取得件数（デフォルト: 20）
//   offset   - オフセット（デフォルト: 0）
//
// 例: /api/anime/search?q=進撃の巨人&genre=Action&season=SPRING&year=2013&limit=20&offset=0
{
  "data": [
    {
      "id": 1,
      "titleJa": "進撃の巨人",
      "titleEn": "Attack on Titan",
      "coverImage": "https://...",
      "season": "SPRING",
      "year": 2013,
      "genres": ["Action", "Drama"],
      "streamingServices": [
        {
          "name": "dアニメストア",
          "available": true,
          "url": "https://..."
        }
      ]
    }
  ],
  "pagination": { "total": 1, "limit": 20, "offset": 0, "hasMore": false }
}

// GET /api/anime/[id]
{
  "data": {
    "id": 1,
    "titleJa": "進撃の巨人",
    "titleEn": "Attack on Titan",
    "synopsis": "...",
    "episodes": 25,
    "coverImage": "https://...",
    "season": "SPRING",
    "year": 2013,
    "genres": ["Action", "Drama"],
    "streamingAvailability": [
      {
        "service": {
          "id": 1,
          "name": "dアニメストア",
          "logoUrl": "https://...",
          "priceMonthly": 550
        },
        "url": "https://...",
        "lastChecked": "2024-01-15T12:00:00Z"
      }
    ]
  }
}

// GET /api/anime/season/2024/winter?limit=50&offset=0
{
  "data": {
    "season": "WINTER",
    "year": 2024,
    "anime": [...]
  },
  "pagination": { "total": 45, "limit": 50, "offset": 0, "hasMore": false }
}

// POST /api/scraper/trigger
// Headers: { "X-API-Key": "..." }
// 認証: 環境変数に設定したAPI Keyと一致する場合のみ実行可
// Response: 202 Accepted
{
  "data": { "jobId": "abc-123", "status": "started" }
}
```

#### 5.2 フェーズ4で追加予定のエンドポイント

```typescript
// POST /api/streaming/report
// ユーザーによる配信情報の報告
// Request body:
{
  "animeId": 1,
  "serviceId": 2,
  "available": true,
  "url": "https://..."
}
// Response: 201 Created
{
  "data": { "id": 123, "status": "pending_review" }
}
```

#### 5.3 tRPC（フェーズ4で検討）

> MVPではREST API Routesを使用。インタラクティブ操作（リアルタイム検索、フィルタ連動等）が
> 増えるフェーズ4以降で、型安全性とDXの向上のためtRPC導入を検討する。

```typescript
// フェーズ4での導入イメージ
// lib/trpc/routers/anime.ts
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';

export const animeRouter = router({
  search: publicProcedure
    .input(z.object({
      query: z.string(),
      limit: z.number().default(20),
      offset: z.number().default(0)
    }))
    .query(async ({ input, ctx }) => {
      // Implementation
    }),

  getById: publicProcedure
    .input(z.number())
    .query(async ({ input, ctx }) => {
      // Implementation
    }),

  getCurrentSeason: publicProcedure
    .query(async ({ ctx }) => {
      // Implementation
    })
});
```

---

### 6. 収益化

#### 6.1 マネタイズ戦略

**主要収益源**:
1. **アフィリエイトリンク（メイン）**: 配信サービスへの送客で成果報酬を得る
   - 対象: Amazon Primeアソシエイト、A8.net経由のVODプログラム等
   - 導線: 配信先一覧の「視聴する」ボタンにアフィリエイトリンクを設定
   - **要調査**: dアニメストア、DMM TV、U-NEXTの各アフィリエイトプログラムの有無と条件
2. **Google AdSense（補助）**: 検索結果ページ・詳細ページに広告枠を設置
   - アニメ系サイトのRPM目安: ¥100〜300/1000PV
3. **プレミアム機能（将来）**: サブスク診断、広告非表示等

**収益内訳見込み**:
- アフィリエイト: 60%
- Google AdSense: 30%
- プレミアム機能（フェーズ5〜）: 10%

#### 6.2 収益見込み

> **前提条件**: SEO流入がメイン。月間PV数は類似サービスの成長カーブを参考にした目安値

| 期間 | 月間PV（想定） | 月間収益（想定） | 備考 |
|------|---------------|-----------------|------|
| Month 1-3 | 1,000〜5,000 | ¥0〜5,000 | SEO立ち上がり期。コンテンツ拡充 |
| Month 4-6 | 5,000〜20,000 | ¥5,000〜30,000 | 検索流入が増加 |
| Month 7-12 | 20,000〜100,000 | ¥30,000〜100,000 | 季節イベント（新クール開始）でスパイク |
| 1年後〜 | 100,000〜 | ¥50,000〜150,000 | 安定期。プレミアム機能で単価UP |

---

### 7. 開発ロードマップ

#### フェーズ1: データ基盤構築（最優先）
- [ ] Next.js + TypeScript プロジェクト作成
- [ ] Supabase セットアップ（DB スキーマ作成）
- [ ] AniList API 統合 → 今期アニメデータの投入
- [ ] Playwright スクレイパー実装（dアニメストア、DMM TV、U-NEXT）
- [ ] GitHub Actions 設定（可変頻度バッチ + 差分更新）
- [ ] 配信サービスマスターデータ投入

#### フェーズ2: コア機能実装（実データで開発）
- [ ] 検索機能（部分一致検索）
- [ ] アニメ詳細ページ（あらすじ + 配信先一覧）
- [ ] 今期アニメ一覧ページ
- [ ] レスポンシブデザイン

#### フェーズ3: 公開準備
- [ ] PWA設定（manifest, service worker, オフラインキャッシュ）
- [ ] SEO最適化（meta tags, sitemap, OGP）
- [ ] アフィリエイトリンク設定
- [ ] パフォーマンスチューニング
- [ ] Vercel デプロイ → MVP公開

#### フェーズ4: 機能拡充（MVP公開後〜6ヶ月）
- [ ] 検索強化（あいまい検索、サジェスト）
- [ ] 詳細ページ拡充（PV、評価、キャスト）
- [ ] ユーザー登録 + 視聴リスト
- [ ] サブスク診断機能
- [ ] コミュニティ機能（配信情報投稿）
- [ ] スクレイピング対象追加（Amazon Prime Video、Netflix、Crunchyroll）

#### フェーズ5: 成長期（6ヶ月後〜12ヶ月）
- [ ] 視聴履歴連携（Annict/MAL）
- [ ] レコメンド機能
- [ ] レンタル価格比較
- [ ] プレミアム機能（サブスク診断Pro、広告非表示）
- [ ] R2への画像ミラーリング移行

---

### 8. コスト見積もり

**初期投資**:
| 項目 | 費用 |
|------|------|
| ドメイン(.jp) | ¥3,000/年 |
| ロゴ作成 | ¥5,000（Fiverr等） |

**月額コスト（MVP期）**:
| サービス | プラン | 費用 |
|----------|--------|------|
| Vercel | Hobby | ¥0 |
| Supabase | Free（500MB） | ¥0 |
| GitHub Actions | 無料枠（2,000分/月） | ¥0 |
| Sentry | Free | ¥0 |
| **合計** | | **¥0/月** |

> **画像配信**: MVP期はAniListの画像URLを `next/image` 経由で直接参照（Cloudflare R2は不使用）

**月額コスト（成長期）**:
| サービス | プラン | 費用 |
|----------|--------|------|
| Vercel | Pro | ¥2,400 |
| Supabase | Pro | ¥3,000 |
| Cloudflare R2 | Free（10GB） | ¥0 |
| Sentry | Free | ¥0 |
| **合計** | | **¥5,400/月** |

> **成長期の移行ポイント**: R2へのカバー画像ミラーリング開始、AniList依存からの脱却
