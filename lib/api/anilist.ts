import type {
  AniListResponse,
  AniListMedia,
  Season,
} from "@/types";

const ANILIST_ENDPOINT = "https://graphql.anilist.co";

const SEASON_ANIME_QUERY = `
query ($season: MediaSeason, $seasonYear: Int, $page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      hasNextPage
      currentPage
      lastPage
      total
    }
    media(
      season: $season
      seasonYear: $seasonYear
      type: ANIME
      sort: POPULARITY_DESC
    ) {
      id
      title {
        native
        english
        romaji
      }
      description(asHtml: false)
      coverImage {
        large
        extraLarge
      }
      season
      seasonYear
      episodes
      genres
      studios {
        edges {
          node {
            name
            isAnimationStudio
          }
        }
      }
    }
  }
}
`;

/** AniList APIにGraphQLリクエストを送信 */
async function fetchAniList(
  query: string,
  variables: Record<string, unknown>
): Promise<AniListResponse> {
  const res = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`AniList API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

/** 指定クールのアニメを1ページ取得 */
export async function fetchSeasonAnime(
  season: Season,
  year: number,
  page = 1,
  perPage = 50
): Promise<{
  media: AniListMedia[];
  hasNextPage: boolean;
  total: number;
}> {
  const response = await fetchAniList(SEASON_ANIME_QUERY, {
    season,
    seasonYear: year,
    page,
    perPage,
  });

  const pageData = response.data.Page;
  return {
    media: pageData.media,
    hasNextPage: pageData.pageInfo.hasNextPage,
    total: pageData.pageInfo.total,
  };
}

/** 指定クールの全アニメを自動ページネーションで取得（700msディレイ） */
export async function fetchAllSeasonAnime(
  season: Season,
  year: number
): Promise<AniListMedia[]> {
  const allMedia: AniListMedia[] = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const result = await fetchSeasonAnime(season, year, page);
    allMedia.push(...result.media);
    hasNextPage = result.hasNextPage;
    page++;

    if (hasNextPage) {
      await new Promise((resolve) => setTimeout(resolve, 700));
    }
  }

  return allMedia;
}
