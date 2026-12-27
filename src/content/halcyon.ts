/*
 * The Halcyon Continent: Hozaifa's other side. Everything shown there comes from this file.
 * This repo is public: never put unpublished novel text, titles or characters here.
 */

export type Photo = {
  id: string;
  w: number;
  h: number;
  /** What the photo shows, for people who can't see it. */
  alt: string;
  /** Hozaifa's own caption from when it was posted. */
  caption?: string;
  lang?: "ar";
  place?: string;
  /** ISO date posted. Leave out when unknown. */
  date?: string;
};

// Oldest first. Files are in public/halcyon/photos/<id>.webp, cut from Instagram screenshots: swap in originals when they arrive.
export const PHOTOS: Photo[] = [
  { id: "dawn", w: 1080, h: 713, alt: "Orange dawn under long thin clouds, with a dark rooftop at the right", caption: "بعد كل ليلة مظلمة.. هناك فجر جديد", lang: "ar", place: "Bani Bakar, Kafr El Sheikh", date: "2019-05-28" },
  { id: "shoreline", w: 1080, h: 1071, alt: "Waves breaking along an empty beach in warm evening light", date: "2019-10-18" },
  { id: "umbrella", w: 1080, h: 1071, alt: "One beach umbrella standing alone between the sand and a pale pink sky", date: "2019-10-18" },
  { id: "palm", w: 1080, h: 1342, alt: "A palm tree in silhouette with a thin crescent moon above it", date: "2019-10-31" },
  { id: "crow", w: 1080, h: 1342, alt: "A hooded crow resting on the branch of a tall pine", caption: "Banshee", date: "2019-11-02" },
  { id: "bougainvillea", w: 1080, h: 713, alt: "Deep pink bougainvillea spilling over a white wooden pergola", date: "2019-11-19" },
  { id: "fishing", w: 1080, h: 712, alt: "A man and a boy, seen from behind, fishing from a stone block above dark blue water", caption: "إصبر بُنيّ وتوكّل على خالقك", lang: "ar", place: "Alexandria Beach", date: "2020-10-03" },
  { id: "gleem-sand", w: 715, h: 1070, alt: "A small wave reaching rough, footprinted sand at dusk", caption: "Goal is to die with memories, not dreams.", place: "Gleem, Alexandria", date: "2020-10-07" },
  { id: "boats", w: 715, h: 1072, alt: "Three small boats on calm water after sunset", place: "Gleem, Alexandria", date: "2020-10-09" },
  { id: "crescent", w: 714, h: 1072, alt: "A crescent moon alone in a deep blue night", place: "Alexandria", date: "2020-10-11" },
  { id: "lighthouse", w: 894, h: 1343, alt: "The Montaza lighthouse and moored yachts against a golden sunset", caption: "Lovely sunset before winter", place: "Al Montazah, Alexandria", date: "2020-10-22" },
  { id: "last-sunset", w: 894, h: 1342, alt: "The last edge of the sun on the sea horizon, seen over dark breakwater rocks", caption: "Last sunset before winter.", place: "Al Montazah, Alexandria", date: "2020-10-30" },
  { id: "chess", w: 1080, h: 600, alt: "Clear glass chess pieces facing blue glass ones across a board", caption: "Waiting for the champ", date: "2021-09-22" },
  { id: "trianon", w: 1080, h: 1340, alt: "The pink Trianon building on a busy corner under a turquoise sky", caption: "Trianon.", place: "Trianon, Alexandria" },
  { id: "alexander", w: 1080, h: 597, alt: "A black and white bust of Alexander the Great against bright clouds", caption: "Alexander The Great.", date: "2021-12-05" },
  { id: "san-stefano", w: 1080, h: 546, alt: "The San Stefano towers rising into heavy grey clouds", place: "San Stefano, Alexandria" },
  { id: "night-crossing", w: 1080, h: 802, alt: "People crossing a wet street in front of headlights, with a thin moon above", place: "Alexandria", date: "2022-01-04" },
  { id: "red-dusk", w: 1080, h: 803, alt: "Traffic lights and headlights under a burning red dusk and a crescent moon", place: "Alexandria", date: "2022-01-04" },
  { id: "black-sea", w: 1080, h: 1071, alt: "A dark wave rising in black and white, with ship lights along the horizon", caption: "Feeling", place: "Alexandria", date: "2022-01-06" },
  { id: "gulls", w: 1080, h: 1072, alt: "Two gulls flying over a rough green sea", caption: "Farewell to another winter.", date: "2022-03-10" },
];

export type Book = { title: string; author: string; year: number; note?: string; color: string; ink: string; h: number; w: number };
/** `note` is one line from Hozaifa on why the book matters. Only his words. */
export const SHELVES: { name: string; books: Book[] }[] = [
  {
    name: "Novels",
    books: [
      { title: "A Song of Ice and Fire", author: "George R. R. Martin", year: 1996, color: "#2f5d73", ink: "#fff4f1", h: 96, w: 62 },
      { title: "The Lord of the Rings", author: "J. R. R. Tolkien", year: 1954, color: "#3d6b45", ink: "#ffe19a", h: 100, w: 70 },
      { title: "Dune", author: "Frank Herbert", year: 1965, color: "#ffb52e", ink: "#4a1236", h: 88, w: 56 },
    ],
  },
  {
    name: "Manga",
    books: [
      { title: "Monster", author: "Naoki Urasawa", year: 1994, color: "#fff4f1", ink: "#a3142b", h: 82, w: 48 },
      { title: "Hunter × Hunter", author: "Yoshihiro Togashi", year: 1998, color: "#4fae7b", ink: "#1f0518", h: 82, w: 48 },
    ],
  },
  {
    name: "Tech",
    books: [{ title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", year: 2017, color: "#e0263c", ink: "#fff4f1", h: 98, w: 60 }],
  },
];

/** Songs by other artists are linked, never hosted. */
export const SONGS = [
  { title: "Chicago", by: "Michael Jackson", href: "https://open.spotify.com/search/Chicago%20Michael%20Jackson" },
  { title: "Departure!", by: "Masatoshi Ono, from Hunter × Hunter", href: "https://open.spotify.com/search/departure%21%20Masatoshi%20Ono" },
];

/**
 * Hozaifa's own lines. `original` is the language he wrote it in; the other language, if present, is a translation,
 * and the page says so, because translation changes the poetry. The Words world opens by itself with the first entry.
 */
export type Line = { id: string; original: "ar" | "en"; ar?: string; en?: string; date?: string };
export const LINES: Line[] = [];

export type WorldId = "novel" | "library" | "music" | "lessons" | "photos" | "chess" | "words";
export const WORLDS: { id: WorldId; name: string; line: string; href?: string; soon?: string }[] = [
  { id: "novel", name: "The novel", line: "A story in chapters", soon: "First chapter soon" },
  { id: "library", name: "The library", line: "Novels, manga and tech", href: "/halcyon/library" },
  { id: "music", name: "Music", line: "Birds on strings", href: "/halcyon/music" },
  { id: "photos", name: "Photos", line: "Alexandria, mostly at sunset", href: "/halcyon/photos" },
  { id: "words", name: "Words", line: "Lines I wrote", ...(LINES.length ? { href: "/halcyon/words" } : { soon: "Soon" }) },
  { id: "chess", name: "Chess", line: "Play a game", href: "/halcyon/chess" },
  { id: "lessons", name: "Lessons", line: "Teaching, on stage", soon: "Soon" },
];
