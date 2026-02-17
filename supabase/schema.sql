-- ============================================
-- あにどこ データベーススキーマ (MVP)
-- ============================================

-- アニメマスター
CREATE TABLE anime (
  id SERIAL PRIMARY KEY,
  anilist_id INTEGER UNIQUE,
  title_ja VARCHAR(255) NOT NULL,
  title_en VARCHAR(255),
  synopsis TEXT,
  cover_image_url VARCHAR(500),
  season VARCHAR(20),  -- 'WINTER', 'SPRING', 'SUMMER', 'FALL'
  year INTEGER,
  episodes INTEGER,
  genres TEXT[],
  studios TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 配信サービスマスター
CREATE TABLE streaming_services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  url VARCHAR(255),
  logo_url VARCHAR(500),
  price_monthly INTEGER,      -- 円
  trial_period_days INTEGER
);

-- 配信状況
CREATE TABLE streaming_availability (
  id SERIAL PRIMARY KEY,
  anime_id INTEGER REFERENCES anime(id) ON DELETE CASCADE,
  service_id INTEGER REFERENCES streaming_services(id) ON DELETE CASCADE,
  available BOOLEAN DEFAULT true,
  url VARCHAR(500),
  content_hash VARCHAR(64),   -- SHA-256 hash for diff detection
  last_checked TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(anime_id, service_id)
);

-- ============================================
-- インデックス
-- ============================================

CREATE INDEX idx_anime_season_year ON anime(season, year);
CREATE INDEX idx_anime_anilist_id ON anime(anilist_id);
CREATE INDEX idx_availability_anime ON streaming_availability(anime_id);
CREATE INDEX idx_availability_service ON streaming_availability(service_id);

-- ============================================
-- updated_at 自動更新トリガー
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_anime_updated_at
  BEFORE UPDATE ON anime
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- 配信サービス マスターデータ
-- ============================================

INSERT INTO streaming_services (name, url, price_monthly, trial_period_days) VALUES
  ('dアニメストア', 'https://animestore.docomo.ne.jp', 550, 31),
  ('DMM TV', 'https://tv.dmm.com', 550, 30),
  ('U-NEXT', 'https://video.unext.jp', 2189, 31);
