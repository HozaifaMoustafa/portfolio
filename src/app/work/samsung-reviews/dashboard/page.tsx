import type { Metadata } from "next";
import Image from "next/image";
import Nav from "@/components/Nav";
import ProjectTabs from "@/components/ProjectTabs";
import Dashboard, { type ReviewData } from "@/components/reviews/Dashboard";
import SortReviews from "@/components/reviews/SortReviews";
import ModelSection, { type ModelScores } from "@/components/reviews/ModelSection";
import raw from "@/content/samsung-reviews.json";
import models from "@/content/samsung-reviews-models.json";

/*
 * The Samsung reviews dashboard. samsung-reviews.json and samsung-reviews-models.json are copies of
 * results/dashboard.json and results/models.json in the amazon-review-sentiment repo, and
 * public/work/samsung-reviews/model.json is its results/browser_model.json. Counts only, no review text.
 */

const description = "An interactive dashboard of what unhappy Samsung phone buyers write about on Amazon, with the model that spots them. Try it on your own text.";

export const metadata: Metadata = {
  title: "Samsung reviews dashboard",
  description,
  alternates: { canonical: "/work/samsung-reviews/dashboard" },
  openGraph: { title: "Samsung reviews dashboard", description },
};

const data = raw as ReviewData;
const small = models.methods.find((m) => m.key === "browser")!;
const scores: ModelScores = { ...models, methods: models.methods.filter((m) => m.key !== "browser") };

export default function ReviewsDashboardPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="reviews bg-night pt-20 text-starlight outline-none">
        <header className="border-b-8 border-[#ff9900] bg-[#034ea2] px-[max(5vw,16px)] pt-6 pb-14 text-[#ffffff]">
          <div className="mx-auto max-w-6xl">
            <ProjectTabs slug="samsung-reviews" current="dashboard" />
            <div className="grid items-end gap-x-14 gap-y-10 lg:grid-cols-[1fr_minmax(0,27rem)]">
              <div>
                <div className="mt-8 flex w-fit items-center gap-6 rounded-xl bg-[#ffffff] px-5 py-3">
                  <Image src="/work/samsung-logo.webp" alt="Samsung" width={723} height={240} unoptimized className="h-9 w-auto" />
                  <Image src="/work/amazon-logo.webp" alt="Amazon" width={794} height={240} unoptimized className="h-7 w-auto translate-y-0.5" />
                </div>
                <h1 className="mt-7 max-w-3xl text-balance font-sans text-[clamp(34px,4.6vw,58px)] font-bold leading-[1.05] tracking-tight">
                  What makes Samsung phone buyers unhappy?
                </h1>
                <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-[#d3e2f5]">
                  {models.reviews.toLocaleString("en-US")} Amazon reviews, {data.years[0]} to {data.years.at(-1)}. Filter them by phone and year, then try the model on your own words.
                </p>
                <a href="#model" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#ff9900] px-6 text-sm font-bold text-[#0f1111] transition-colors hover:bg-[#ffb84d]">
                  Try the model
                </a>
                <p className="mt-6 text-sm text-[#d3e2f5]">An independent project by Hozaifa Moustafa and Asma Magdy, not a Samsung or Amazon product.</p>
              </div>
              <SortReviews total={models.reviews} unhappy={models.unhappy} />
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[calc(72rem+2*max(5vw,16px))] px-[max(5vw,16px)] pt-8 pb-[clamp(72px,9vw,120px)]">
          <Dashboard data={data} />
          <ModelSection scores={scores} modelSrc="/work/samsung-reviews/model.json" />

          <section aria-labelledby="about-data" className="mt-16 border-t border-line pt-10">
            <h2 id="about-data" className="font-sans text-2xl font-semibold tracking-tight">
              About this data
            </h2>
            <div className="mt-4 grid max-w-[68ch] gap-4 text-base leading-relaxed text-muted">
              <p>
                We collected 4,892 rows of public reviews in 2024. Only {models.reviews.toLocaleString("en-US")} are left here: the search also returned cases, chargers and other
                brands, and Amazon repeats one review under every colour and size of a phone.
              </p>
              <p>It is a sample, not every review, and it is English only. A buyer counts as unhappy when they gave 1 or 2 stars.</p>
              <p>
                Subjects are found with word lists, so a review can touch several or none. The model you can try is a smaller version of the word weights: it found{" "}
                {Math.round(small.found * 100)}% on the same test.
              </p>
              <p>The reviews belong to the people who wrote them, so this page holds counts only and no review text.</p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
