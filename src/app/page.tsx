import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Hero from "@/components/hero/Hero";
import Intro from "@/components/Intro";
import Pipeline from "@/components/Pipeline";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Pipeline />
        <div className="h-[60vh] bg-night" aria-hidden />
      </main>
    </>
  );
}
