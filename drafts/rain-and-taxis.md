---
title: "My first answer about rain and taxis was wrong"
summary: "Two months of New York taxi rides said rain brings 10.6% more trips. A full year said 4.1%, and maybe nothing at all. Here is what changed the answer, step by step."
tags: [data engineering, analysis, statistics]
status: draft, waiting for Hozaifa's review
---

Does rain make New Yorkers take more taxis? It sounds like an easy question. I have asked my data four times this year, and I got four answers.

| What I had | Trips in the rain |
|---|---:|
| A plain average, two months | 2.9% fewer |
| A fair comparison, two months | 10.6% more |
| The same, with a third month | 4.0% more |
| The same, with a full year | 4.1% more, somewhere between −0.5% and +8.7% |

Each step taught me something, so here they are in order.

## The plain average had it backwards

I started with August and September 2026: about 6.8 million clean yellow taxi trips, joined hour by hour to the weather in Central Park.

The simple way is to take the average rainy hour and the average dry hour, and compare them. It said rain means **2.9% fewer** trips.

But rain doesn't spread itself evenly over the week. If much of it falls when the city is asleep, the average rainy hour looks quiet, and rain gets the blame for the clock.

So I compared like with like: each rainy hour against dry hours of the same month, the same weekday and the same hour. A rainy Tuesday at 6 pm against dry Tuesdays at 6 pm. Now rain meant **10.6% more** trips.

Same data, opposite answer.

## Then I found rides that were counted twice

While designing the final tables I wrote down one rule: one row is one ride. The data disagreed. In those two months, 194,489 rides were in the source twice, once as a flex fare and once as a normal meter trip.

Looking for exact copies had found nothing, because the two rows differ in payment type and total. With one row per ride, 10.6% became 10.1%.

A small change. The next one was not.

## One more month cut the answer by more than half

I added July. The code stayed the same. The answer went from 10.1% to **4.0%**.

![The rain effect at each step: 10.6% with two months, 10.1% after removing double rides, 4.0% with three months, and 4.1% with a full year, whose range runs from −0.5% to 8.7%.](/notes/rain-effect.svg)

The warning had been there from the start. August alone said about 18%, September alone about 5%. July said −3.6%. When the parts disagree that much, their average is not a finding yet. I wrote "no conclusion before the full year" in the project log and kept loading data.

## A year, and a range

The full year has 43.6 million clean rides and 544 rainy hours. It says **4.1% more** trips in the rain.

This time I also asked how far to trust it. The method is called a bootstrap, and the idea is simple:

1. Take the days of the year and pick from them at random. Some days come up twice, some not at all.
2. Calculate the rain effect again on that made-up year.
3. Do it 1,000 times, and keep the middle 95% of the answers.

They run from **−0.5% to +8.7%**. Rain probably brings a few more trips. But zero is inside the range, so "no effect" is still possible.

Snow looks much stronger, 18.2% fewer trips. It is also less certain: there were only 188 hours of it, and the range runs from −38.3% to +4.6%.

Month by month, the rain answer jumps between −9.1% in May and +19.5% in August. Only two months out of twelve, March and August, have a range that stays clear of zero. If I had started in March, I could have published a confident answer that the full year does not back up.

## What the number still doesn't say

- **It counts trips, not people waiting.** If everyone wants a taxi in the rain and none is free, the number of trips barely moves.
- **One weather point stands for the whole city.** It can rain in Queens and stay dry in Central Park.
- **The range covers luck in the days, nothing else.** Events and strikes are not in it.

I also didn't try other definitions of "rain" until the result looked better. Search long enough, and you always find something.

## What I take from it

- Compare like with like before you believe an average.
- If one more month can halve your answer, you don't have an answer yet.
- Give the range with the number. 10.6% on its own sounded surer than 4.1% with a range, and it was the wrong one.

You can filter the year yourself by month and borough in [the dashboard](/work/nyc-taxi-weather#live), and the [code and the weekly log](https://github.com/HozaifaMoustafa/nyc-taxi-weather-pipeline/tree/hozaifa/main) are public.
