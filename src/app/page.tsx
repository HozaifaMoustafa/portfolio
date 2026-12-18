import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Hero from "@/components/hero/Hero";
import Intro from "@/components/Intro";
import Pipeline from "@/components/Pipeline";
import Work from "@/components/Work";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Pipeline />
        <Work />
        <div className="h-[60vh] bg-night" aria-hidden />
      </main>
    </>
  );
}
