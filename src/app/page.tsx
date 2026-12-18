import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Hero from "@/components/hero/Hero";
import Intro from "@/components/Intro";
import Pipeline from "@/components/Pipeline";
import Work from "@/components/Work";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Intro />
        <Pipeline />
        <Work />
        <Contact />
      </main>
    </>
  );
}
