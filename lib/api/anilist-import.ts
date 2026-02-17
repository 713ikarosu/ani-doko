import { fetchAllSeasonAnime } from "./anilist";
import { upsertAnime } from "@/lib/db/queries";
import { getCurrentSeason } from "@/lib/utils";
import type { AniListMedia, Season } from "@/types";

/** AniListのメディアデータをDBの行形式に変換 */
function mapAniListToRow(media: AniListMedia) {
  const studios = media.studios.edges
    .filter((e) => e.node.isAnimationStudio)
    .map((e) => e.node.name);

  return {
    anilist_id: media.id,
    title_ja: media.title.native ?? media.title.romaji ?? "不明",
    title_en: media.title.english ?? media.title.romaji ?? null,
    synopsis: media.description,
    cover_image_url: media.coverImage.extraLarge ?? media.coverImage.large,
    season: media.season,
    year: media.seasonYear,
    episodes: media.episodes,
    genres: media.genres,
    studios,
  };
}

/** 指定クールのアニメをAniListからインポート */
export async function importSeasonFromAniList(
  season: Season,
  year: number
): Promise<{ imported: number }> {
  console.log(`Fetching ${season} ${year} anime from AniList...`);
  const media = await fetchAllSeasonAnime(season, year);
  console.log(`Found ${media.length} anime. Upserting to DB...`);

  let imported = 0;
  for (const m of media) {
    const row = mapAniListToRow(m);
    await upsertAnime(row);
    imported++;
  }

  console.log(`Imported ${imported} anime.`);
  return { imported };
}

// スタンドアロン実行
if (require.main === module) {
  const { year, season } = getCurrentSeason();
  importSeasonFromAniList(season, year)
    .then((result) => {
      console.log("Done:", result);
      process.exit(0);
    })
    .catch((err) => {
      console.error("Error:", err);
      process.exit(1);
    });
}
