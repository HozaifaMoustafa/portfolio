import { Alegreya, Amiri, IM_Fell_English } from "next/font/google";

// IM Fell is cut from type used in the 1600s, the same age as the map.
const fell = IM_Fell_English({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fell" });
const alegreya = Alegreya({ subsets: ["latin"], variable: "--font-alegreya" });
const amiri = Amiri({ weight: "400", subsets: ["arabic"], variable: "--font-amiri", preload: false });

/** Puts the three families on an element as CSS variables. */
export const FONTS = `${fell.variable} ${alegreya.variable} ${amiri.variable}`;
