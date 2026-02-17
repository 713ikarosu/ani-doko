# あにどこ 開発進捗

> 最終更新: 2026-02-12

---

## 現在のステータス

**フェーズ1（データ基盤構築）+ フェーズ2（コア機能）のスキャフォールディングが完了。**
コードはビルド・起動ともにエラー0で通る状態。ただしSupabase未接続のため、実データでの動作確認はまだ。

---

## 完了した作業

### Step 1: プロジェクト初期化
- Next.js 15.5.12 (App Router, Turbopack) でプロジェクト作成
- **パッケージマネージャは pnpm**（Volta経由で v10.29.3）
- 依存パッケージインストール済み
  - Runtime: `@supabase/supabase-js`, `@tanstack/react-query`, `framer-motion`, shadcn関連
  - Dev: `playwright`, `@playwright/test`, `tsx`
- Playwright Chromium インストール済み
- shadcn/ui 初期化 + コンポーネント追加（button, card, input, badge, skeleton, separator）
- `.env.local.example` 作成（5環境変数）
- `.gitignore` 更新（Playwright成果物、.env.local.example除外設定）
- `next.config.ts` に AniList 画像ドメイン追加

### Step 2: 型定義 & データベース層
- `types/anime.ts` — Season, AnimeRow(DB型), Anime(API型), AniListレスポンス型, `mapAnimeRow()`変換関数
- `types/streaming.ts` — StreamingServiceRow, StreamingAvailabilityRow, StreamingServiceAvailability
- `types/index.ts` — re-export + Pagination, ApiResponse<T>, ApiErrorResponse
- `supabase/schema.sql` — 3テーブル + インデックス + updated_atトリガー + 配信サービスマスターデータINSERT
- `lib/db/client.ts` — `createServerClient()` (service role), `createBrowserClient()` (anon)
- `lib/db/queries.ts` — searchAnime, getAnimeById, getSeasonAnime, getStreamingServices, upsertAnime, upsertStreamingAvailability
- `lib/utils.ts` — cn() + formatSeason(), getCurrentSeason(), parsePaginationParams()

### Step 3: AniList APIクライアント
- `lib/api/anilist.ts` — fetchSeasonAnime(), fetchAllSeasonAnime() (自動ページネーション + 700msディレイ)
- `lib/api/anilist-import.ts` — importSeasonFromAniList() + スタンドアロン実行対応

### Step 4: APIルート（5本）
- `app/api/anime/search/route.ts` — GET: 部分一致検索（q, genre, season, year, service, limit, offset）
- `app/api/anime/[id]/route.ts` — GET: アニメ詳細
- `app/api/anime/season/route.ts` — GET: クール別一覧
- `app/api/streaming/availability/route.ts` — GET: 配信サービス一覧
- `app/api/scraper/trigger/route.ts` — POST: スクレイパー起動（x-api-key認証）

### Step 5: ページコンポーネント & UI
- `components/query-provider.tsx` — QueryClientProviderラッパー（Client Component）
- `components/search-bar.tsx` — 検索バー（Client Component、/search?q=...にナビゲート）
- `components/anime-card.tsx` — アニメカード（カバー画像 + タイトル + 配信バッジ）
- `components/streaming-badge.tsx` — サービス別カラーバッジ（dアニメ=橙, DMM=青, U-NEXT=緑）
- `app/layout.tsx` — ルートレイアウト（lang="ja", QueryProvider, メタデータ）
- `app/(marketing)/page.tsx` — ランディングページ（タイトル + 検索バー）
- `app/(app)/layout.tsx` — アプリレイアウト（ヘッダー + ナビ + 検索バー）
- `app/(app)/search/page.tsx` — 検索結果（RSC、queries.ts直接呼び出し）
- `app/(app)/anime/[id]/page.tsx` — アニメ詳細（RSC、generateMetadataでOGP）
- `app/(app)/season/[year]/[season]/page.tsx` — クール別一覧（RSC）

### Step 6: スクレイパー & GitHub Actions
- `lib/scraper/base.ts` — BaseScraper抽象クラス（ブラウザ管理, SHA-256ハッシュ）
- `lib/scraper/danime.ts` — dアニメストア スクレイパー
- `lib/scraper/dmm.ts` — DMM TV スクレイパー
- `lib/scraper/unext.ts` — U-NEXT スクレイパー
- `lib/scraper/scheduler.ts` — 全スクレイパー実行 + diff検出（content_hash比較）
- `lib/scraper/run.ts` — スタンドアロン実行（AniListインポート → スクレイパー）
- `.github/workflows/scrape.yml` — Cron（クール開始月=毎日 / それ以外=日曜のみ, 2AM JST）

---

## 未着手の作業（次回以降のTODO）

### 最優先: Supabase接続 & 実データ投入
1. Supabaseプロジェクト作成（Region: Tokyo）
2. `.env.local` に環境変数を設定（`.env.local.example` を参照）
   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   SCRAPER_API_KEY=（任意の文字列を生成）
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
3. Supabase SQL Editor で `supabase/schema.sql` を実行
4. `pnpm exec tsx lib/api/anilist-import.ts` で今期アニメデータ投入
5. `http://localhost:3000` → 検索・詳細ページの動作確認

### スクレイパー調整
- **CSSセレクタは仮の値**。各配信サイトの実際のDOMを確認して調整が必要
  - `lib/scraper/danime.ts` — `.itemModuleIn`, `.itemTitle a`
  - `lib/scraper/dmm.ts` — `[data-testid='search-result']`
  - `lib/scraper/unext.ts` — `[class*='searchResult']`, `a[href*='/title/']`
- 調整後 `pnpm exec tsx lib/scraper/run.ts` で動作確認

### フェーズ3: 公開準備（spec.md参照）
- [ ] PWA設定（`@ducanh2912/next-pwa`）
- [ ] SEO最適化（sitemap, robots.txt, OGP画像）
- [ ] アフィリエイトリンク設定
- [ ] パフォーマンスチューニング
- [ ] Sentry導入
- [ ] Vercelデプロイ

---

## アーキテクチャ早見表

```
ブラウザ
  ↓ (Client Component: SearchBar のみ)
Next.js App Router (RSC)
  ↓ queries.ts を直接呼び出し（APIルート経由しない）
Supabase (PostgreSQL)
  ↑
スクレイパー (Playwright / GitHub Actions)
  ↑
AniList GraphQL API (メタデータソース)
```

**設計ポイント:**
- DB型(snake_case) / API型(camelCase) を分離、`mapAnimeRow()` で変換
- 全Supabaseクエリを `lib/db/queries.ts` に集約
- スクレイパーは `BaseScraper` を継承（新サービス追加が容易）
- `content_hash` による差分スクレイピング（変更なし=DBスキップ）

---

## コマンド早見表

```bash
pnpm run dev          # 開発サーバー起動（Turbopack）
pnpm run build        # プロダクションビルド
pnpm run lint         # ESLint
pnpm exec tsx lib/api/anilist-import.ts   # AniListから今期アニメをインポート
pnpm exec tsx lib/scraper/run.ts          # インポート + スクレイパー全実行
```

---

## ディレクトリ構成

```
ani-doko/
├── .env.local.example          # 環境変数テンプレート
├── .github/workflows/
│   └── scrape.yml              # スクレイパーCron
├── app/
│   ├── layout.tsx              # ルートレイアウト (lang="ja", QueryProvider)
│   ├── globals.css             # Tailwind + shadcn CSS変数
│   ├── (marketing)/
│   │   └── page.tsx            # ランディングページ
│   ├── (app)/
│   │   ├── layout.tsx          # アプリレイアウト (ヘッダー+ナビ)
│   │   ├── search/page.tsx     # 検索結果 (RSC)
│   │   ├── anime/[id]/page.tsx # アニメ詳細 (RSC)
│   │   └── season/[year]/[season]/page.tsx  # クール別一覧 (RSC)
│   └── api/
│       ├── anime/[id]/route.ts
│       ├── anime/search/route.ts
│       ├── anime/season/route.ts
│       ├── scraper/trigger/route.ts
│       └── streaming/availability/route.ts
├── components/
│   ├── ui/                     # shadcn (button, card, input, badge, skeleton, separator)
│   ├── anime-card.tsx
│   ├── query-provider.tsx
│   ├── search-bar.tsx
│   └── streaming-badge.tsx
├── lib/
│   ├── api/
│   │   ├── anilist.ts          # AniList GraphQLクライアント
│   │   └── anilist-import.ts   # AniList → DB インポート
│   ├── db/
│   │   ├── client.ts           # Supabaseクライアント (server/browser)
│   │   └── queries.ts          # 全DBクエリ集約
│   ├── scraper/
│   │   ├── base.ts             # BaseScraper 抽象クラス
│   │   ├── danime.ts           # dアニメストア
│   │   ├── dmm.ts              # DMM TV
│   │   ├── unext.ts            # U-NEXT
│   │   ├── scheduler.ts        # 全スクレイパー実行+diff検出
│   │   └── run.ts              # スタンドアロン実行スクリプト
│   └── utils.ts                # cn(), formatSeason(), getCurrentSeason(), parsePaginationParams()
├── supabase/
│   └── schema.sql              # DBスキーマ + マスターデータ
├── types/
│   ├── anime.ts                # アニメ関連型 + AniListレスポンス型
│   ├── streaming.ts            # 配信サービス関連型
│   └── index.ts                # re-export + 共通型
├── docs/
│   ├── spec.md                 # サービス詳細仕様書
│   └── progress.md             # この進捗ドキュメント
├── next.config.ts
├── package.json
├── tsconfig.json
├── components.json             # shadcn設定
├── eslint.config.mjs
└── postcss.config.mjs
```

---

## 技術スタック（確定版）

| カテゴリ | 技術 | バージョン |
|---|---|---|
| Runtime | Node.js | 20.x |
| Package Manager | pnpm | 10.x (Volta) |
| Framework | Next.js | 15.5.12 |
| React | React | 19.1.0 |
| Language | TypeScript | 5.x |
| CSS | Tailwind CSS | 4.x |
| UI | shadcn/ui + Radix UI | latest |
| Animation | Framer Motion | 12.x (未使用、インストール済み) |
| DB | Supabase (PostgreSQL) | - |
| Data Fetching | @tanstack/react-query | 5.x |
| Scraping | Playwright | 1.58.x |
| CI/CD | GitHub Actions | - |
