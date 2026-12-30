import { IBM_Plex_Sans_Arabic } from "next/font/google";
import Arabic from "@/components/Arabic";
import Nav from "@/components/Nav";

/* The Arabic pages: right to left, in one Arabic typeface. The menu and the footer are still in English. */
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-plex-arabic" });

export default function ArabicLayout({ children }: LayoutProps<"/ar">) {
  return (
    <>
      <Nav />
      <div lang="ar" dir="rtl" className={`${plex.variable} arabic`}>
        <Arabic>{children}</Arabic>
      </div>
    </>
  );
}
