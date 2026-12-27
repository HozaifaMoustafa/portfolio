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
  bg: string;
  ink: string;
  /** ISO date posted. Leave out when unknown. */
  date?: string;
};

// In the order of their colour, which turns out to be the order of a day: night, sea, sky, dusk, dark. `bg` and `ink` come from the photo.
// Files are in public/halcyon/photos/<id>.webp, cut from Instagram screenshots: swap in originals when they arrive.
export const PHOTOS: Photo[] = [
  { id: "crescent", bg: "#0d1f52", ink: "#cfdcff", w: 714, h: 1072, alt: "A crescent moon alone in a deep blue night", place: "Alexandria", date: "2020-10-11" },
  { id: "fishing", bg: "#1d4a5e", ink: "#f3dcb8", w: 1080, h: 712, alt: "A man and a boy, seen from behind, fishing from a stone block above dark blue water", caption: "إصبر بُنيّ وتوكّل على خالقك", lang: "ar", place: "Alexandria Beach", date: "2020-10-03" },
  { id: "trianon", bg: "#63b3c6", ink: "#0f272f", w: 1080, h: 1340, alt: "The pink Trianon building on a busy corner under a turquoise sky", caption: "Trianon.", place: "Alexandria" },
  { id: "crow", bg: "#b6cbe0", ink: "#1b2430", w: 1080, h: 1342, alt: "A hooded crow resting on the branch of a tall pine", caption: "Banshee", date: "2019-11-02" },
  { id: "san-stefano", bg: "#829ba6", ink: "#0c1a1f", w: 1080, h: 546, alt: "The San Stefano towers rising into heavy grey clouds", place: "San Stefano, Alexandria" },
  { id: "gulls", bg: "#3f6067", ink: "#f1f4f4", w: 1080, h: 1072, alt: "Two gulls flying over a rough green sea", caption: "Farewell to another winter.", date: "2022-03-10" },
  { id: "umbrella", bg: "#a9a9b8", ink: "#201f29", w: 1080, h: 1071, alt: "One beach umbrella standing alone between the sand and a pale pink sky", date: "2019-10-18" },
  { id: "bougainvillea", bg: "#98154f", ink: "#ffe9f2", w: 1080, h: 713, alt: "Deep pink bougainvillea spilling over a white wooden pergola", date: "2019-11-19" },
  { id: "boats", bg: "#dba09a", ink: "#2b2027", w: 715, h: 1072, alt: "Three small boats on calm water after sunset", place: "Gleem, Alexandria", date: "2020-10-09" },
  { id: "shoreline", bg: "#e3bf95", ink: "#38281a", w: 1080, h: 1071, alt: "Waves breaking along an empty beach in warm evening light", date: "2019-10-18" },
  { id: "palm", bg: "#cfc5b0", ink: "#22211f", w: 1080, h: 1342, alt: "A palm tree in silhouette with a thin crescent moon above it", date: "2019-10-31" },
  { id: "last-sunset", bg: "#e08f52", ink: "#221407", w: 894, h: 1342, alt: "The last edge of the sun on the sea horizon, seen over dark breakwater rocks", caption: "Last sunset before winter.", place: "Al Montazah, Alexandria", date: "2020-10-30" },
  { id: "lighthouse", bg: "#e9a92f", ink: "#241803", w: 894, h: 1343, alt: "The Montaza lighthouse and moored yachts against a golden sunset", caption: "Lovely sunset before winter", place: "Al Montazah, Alexandria", date: "2020-10-22" },
  { id: "dawn", bg: "#8a500f", ink: "#fff0d2", w: 1080, h: 713, alt: "Orange dawn under long thin clouds, with a dark rooftop at the right", caption: "بعد كل ليلة مظلمة.. هناك فجر جديد", lang: "ar", place: "Bani Bakar, Kafr El Sheikh", date: "2019-05-28" },
  { id: "red-dusk", bg: "#7d2413", ink: "#ffdcc9", w: 1080, h: 803, alt: "Traffic lights and headlights under a burning red dusk and a crescent moon", place: "Alexandria", date: "2022-01-04" },
  { id: "night-crossing", bg: "#3a1a17", ink: "#f3cdb4", w: 1080, h: 802, alt: "People crossing a wet street in front of headlights, with a thin moon above", place: "Alexandria", date: "2022-01-04" },
  { id: "chess", bg: "#3d2f26", ink: "#e9dccb", w: 1080, h: 600, alt: "Clear glass chess pieces facing blue glass ones across a board", caption: "Waiting for the champ", date: "2021-09-22" },
  { id: "gleem-sand", bg: "#5a473e", ink: "#efe4da", w: 715, h: 1070, alt: "A small wave reaching rough, footprinted sand at dusk", caption: "Goal is to die with memories, not dreams.", place: "Gleem, Alexandria", date: "2020-10-07" },
  { id: "black-sea", bg: "#141414", ink: "#d8d8d8", w: 1080, h: 1071, alt: "A dark wave rising in black and white, with ship lights along the horizon", caption: "Feeling", place: "Alexandria", date: "2022-01-06" },
  { id: "alexander", bg: "#ececec", ink: "#1c1c1c", w: 1080, h: 597, alt: "A black and white bust of Alexander the Great against bright clouds", caption: "Alexander The Great.", date: "2021-12-05" },
];

export type Book = { title: string; author: string; year: number; note?: string; leather: string };
/** `note` is one line from Hozaifa on why the book matters. Only his words. */
export const SHELVES: { name: string; books: Book[] }[] = [
  {
    name: "Novels",
    books: [
      { title: "A Song of Ice and Fire", author: "George R. R. Martin", year: 1996, leather: "#3f6172" },
      { title: "The Lord of the Rings", author: "J. R. R. Tolkien", year: 1954, leather: "#3f6b43" },
      { title: "Dune", author: "Frank Herbert", year: 1965, leather: "#b8742a" },
    ],
  },
  {
    name: "Manga",
    books: [
      { title: "Monster", author: "Naoki Urasawa", year: 1994, leather: "#8e2430" },
      { title: "Hunter × Hunter", author: "Yoshihiro Togashi", year: 1998, leather: "#2f7a5c" },
    ],
  },
  {
    name: "Tech",
    books: [{ title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", year: 2017, leather: "#a5402c" }],
  },
];

/**
 * Hozaifa's own lines. `original` is the language he wrote it in; the other language, if present, is a translation,
 * and the page says so, because translation changes the poetry. The Words world opens by itself with the first entry.
 */
export type Line = { id: string; original: "ar" | "en"; ar?: string; en?: string; date?: string };
export const LINES: Line[] = [];

export type WorldId = "novel" | "library" | "photos" | "words" | "chess" | "lessons";
/** The places on the map. A place without `href` shows its `soon` text and can't be entered. */
export const WORLDS: { id: WorldId; name: string; href?: string; soon?: string }[] = [
  { id: "novel", name: "The novel", href: "/halcyon/novel" },
  { id: "library", name: "The library", href: "/halcyon/library" },
  { id: "photos", name: "Photos", href: "/halcyon/photos" },
  { id: "words", name: "Words", ...(LINES.length ? { href: "/halcyon/words" } : { soon: "Not reached yet" }) },
  { id: "chess", name: "Chess", href: "/halcyon/chess" },
  { id: "lessons", name: "Lessons", soon: "Not reached yet" },
];
