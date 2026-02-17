/** DB行型: streaming_services テーブル */
export interface StreamingServiceRow {
  id: number;
  name: string;
  url: string | null;
  logo_url: string | null;
  price_monthly: number | null;
  trial_period_days: number | null;
}

/** DB行型: streaming_availability テーブル */
export interface StreamingAvailabilityRow {
  id: number;
  anime_id: number;
  service_id: number;
  available: boolean;
  url: string | null;
  content_hash: string | null;
  last_checked: string;
}

/** API型: 配信サービスの配信状況 */
export interface StreamingServiceAvailability {
  service: {
    id: number;
    name: string;
    logoUrl: string | null;
    priceMonthly: number | null;
  };
  available: boolean;
  url: string | null;
  lastChecked: string;
}
