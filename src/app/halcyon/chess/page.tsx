import type { Metadata } from "next";
import ChessTable from "@/components/halcyon/ChessTable";
import Onward from "@/components/halcyon/Onward";
import { hasDb } from "@/lib/db";

export const metadata: Metadata = {
  title: "Chess",
  description: "Play chess, white against red: against the computer, someone beside you, or a friend anywhere through a link.",
  alternates: { canonical: "/halcyon/chess" },
};

export default function ChessPage() {
  return (
    <main id="main" tabIndex={-1} className="hc-chesspage">
      <ChessTable online={hasDb()} />
      <Onward from="chess" />
    </main>
  );
}
