export type {
  Season,
  AnimeRow,
  Anime,
  AnimeWithStreaming,
  AniListMedia,
  AniListMediaTitle,
  AniListStudio,
  AniListPageInfo,
  AniListPageResponse,
  AniListResponse,
} from "./anime";

export { mapAnimeRow } from "./anime";

export type {
  StreamingServiceRow,
  StreamingAvailabilityRow,
  StreamingServiceAvailability,
} from "./streaming";

/** ページネーション情報 */
export interface Pagination {
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/** 成功レスポンス */
export interface ApiResponse<T> {
  data: T;
  pagination?: Pagination;
}

/** エラーレスポンス */
export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    status: number;
  };
}
