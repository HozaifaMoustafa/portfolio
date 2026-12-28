"use client";

import { useEffect, useState } from "react";
import hours from "@/content/taxi-hours.json";

/*
 * New York right now, read with the project's own rules. The weather is live (Open-Meteo, asked by the visitor's
 * browser, because shared servers run into its daily limit). The rides are averages from the project's year:
 * the city publishes trips about two months late, so nobody has them live.
 */

const URL =
  "https://api.open-meteo.com/v1/forecast?latitude=40.7794&longitude=-73.9692&timezone=America%2FNew_York&forecast_days=1&hourly=temperature_2m,precipitation,snowfall";
const EVERY = 10 * 60_000;

type Weather = { date: string; temp: number[]; rain: number[]; snow: number[] };
type Kind = "snow" | "rain" | "dry" | "drizzle";

/** The same limits as spark/rain_effect.py in the taxi repo. */
const kindOf = (w: Weather, h: number): Kind => (w.snow[h] > 0 ? "snow" : w.rain[h] >= 0.5 ? "rain" : w.rain[h] < 0.1 ? "dry" : "drizzle");

const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const signed = (v: number) => `${v > 0 ? "+" : "−"}${Math.abs(v)}%`;

function newYork(at: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "long" })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, month: p.month, hour: Number(p.hour), clock: `${p.hour}:${p.minute}`, weekday: p.weekday, weekend: p.weekday === "Saturday" || p.weekday === "Sunday" };
}

const SKY: Record<Kind, string> = { snow: "snowing", rain: "raining", dry: "dry", drizzle: "drizzling, too lightly to count as rain" };

function reading(kind: Kind) {
  if (kind === "dry") return "A dry hour is what the project compares everything else with, so expect a normal one.";
  if (kind === "drizzle") return "The project leaves hours like this out: neither dry nor properly wet.";
  const e = hours.effect[kind];
  return `The project's best answer for ${kind} is ${signed(e.best)} rides, but the truth could be anywhere from ${signed(e.low)} to ${signed(e.high)}.`;
}

export default function TaxiNow() {
  // Null until the page runs in the browser: the server doesn't know the visitor's "now".
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    const load = () =>
      fetch(URL)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((j: { hourly: { time: string[]; temperature_2m: number[]; precipitation: number[]; snowfall: number[] } }) => {
          if (!live) return;
          // Keyed by local hour, so a day with a clock change still lines up.
          const w: Weather = { date: j.hourly.time[0].slice(0, 10), temp: Array(24).fill(0), rain: Array(24).fill(0), snow: Array(24).fill(0) };
          j.hourly.time.forEach((t, i) => {
            const h = Number(t.slice(11, 13));
            w.temp[h] = j.hourly.temperature_2m[i];
            w.rain[h] = j.hourly.precipitation[i];
            w.snow[h] = j.hourly.snowfall[i];
          });
          setWeather(w);
          setFailed(false);
        })
        .catch(() => live && setFailed(true));
    const first = setTimeout(() => {
      setNow(new Date());
      void load();
    });
    const clock = setInterval(() => setNow(new Date()), 15_000);
    const refresh = setInterval(() => void load(), EVERY);
    return () => {
      live = false;
      clearTimeout(first);
      clearInterval(clock);
      clearInterval(refresh);
    };
  }, []);

  const ny = now ? newYork(now) : null;
  const month = ny ? hours.months[ny.month as keyof typeof hours.months] : null;
  const rides = month && ny ? (ny.weekend ? month.weekend : month.weekday) : null;
  // Around midnight the loaded day can be yesterday's: wait for the refresh instead of showing the wrong hours.
  const w = weather && ny && weather.date === ny.date ? weather : null;
  const kind = w && ny ? kindOf(w, ny.hour) : null;
  const top = rides ? Math.max(...rides) : 1;
  const monthName = month ? new Date(`${month.month}-15T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }) : "";
  const wet = w ? w.rain.map((_, h) => kindOf(w, h)) : null;

  return (
    <section aria-labelledby="now-title" className="px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)]">
      <div className="cab-card mx-auto max-w-6xl overflow-hidden rounded-3xl">
        <div aria-hidden className="checker" />
        <div className="p-5 sm:p-8 md:p-10">
        <h2 id="now-title" className="font-sans text-[clamp(28px,3.4vw,42px)] font-bold leading-[1.1] tracking-tight">
          New York right now
        </h2>
        {/* Room for the live text is kept, so nothing jumps when it arrives. */}
        <div className="mt-6 grid min-h-[15rem] content-start gap-x-12 gap-y-6 sm:min-h-[9rem] md:grid-cols-[auto_1fr]">
          <p className="flex items-baseline gap-4">
            {/* The lit sign on a cab's roof. */}
            <span className="rounded-xl border-2 border-starlight bg-[#fffbe9] px-4 py-2 font-sans text-5xl font-bold leading-none tracking-tight tabular-nums">{ny?.clock ?? "--:--"}</span>
            {w && ny && <span className="text-3xl text-muted">{Math.round(w.temp[ny.hour])}°C</span>}
          </p>
          <div>
            <p className="max-w-[48ch] text-lg leading-relaxed">
              {rides && ny ? (
                <>
                  {kind && <>It is {SKY[kind]}. </>}
                  On a {ny.weekend ? "weekend" : "weekday"} like this, about <strong className="font-bold">{n0(Math.round(rides[ny.hour] / 100) * 100)} yellow taxi rides</strong> start in this hour.
                </>
              ) : (
                "Reading the clock and the sky…"
              )}
            </p>
            {kind && <p className="mt-2 max-w-[60ch] leading-relaxed text-muted">{reading(kind)}</p>}
            {failed && !w && <p className="mt-2 text-muted">The weather service isn&apos;t answering, so only the usual rides are shown.</p>}
          </div>
        </div>

        <figure className="mt-8">
          <div
            role="img"
            aria-label={
              rides && ny
                ? `Usual rides in each hour of a ${ny.weekend ? "weekend day" : "weekday"} in ${monthName}. Quietest at ${rides.indexOf(Math.min(...rides))}:00 with ${n0(Math.min(...rides))}, busiest at ${rides.indexOf(top)}:00 with ${n0(top)}.${
                    wet ? ` Wet hours today: ${wet.flatMap((k, h) => (k === "rain" || k === "snow" ? [`${h}:00 ${k}`] : [])).join(", ") || "none"}.` : ""
                  }`
                : "Usual rides in each hour of the day"
            }
            className="flex items-end gap-[2px] sm:gap-1.5"
          >
            {Array.from({ length: 24 }, (_, h) => {
              const on = ny?.hour === h;
              const k = wet?.[h];
              return (
                <div key={h} className="min-w-0 flex-1">
                  {/* Rain or snow in this hour: a taller drop means more water. */}
                  <div className="flex h-9 items-end justify-center">
                    {w && (k === "rain" || k === "snow") && (
                      <span className={`block w-full max-w-2.5 ${k === "snow" ? "rounded-full border-2 border-starlight bg-[#ffffff]" : "rounded-full bg-(--rain)"}`} style={{ height: `${Math.min(100, 28 + w.rain[h] * 18)}%` }} />
                    )}
                  </div>
                  <div className="mt-1 flex h-36 items-end sm:h-44">
                    <span
                      className={`block w-full rounded-t-[4px] transition-[height] duration-700 ease-out ${on ? "bg-feather" : "bg-dust/55"}`}
                      style={{ height: rides ? `${((rides[h] / top) * 100).toFixed(1)}%` : "4%" }}
                    />
                  </div>
                  <p className={`mt-2 text-center text-xs tabular-nums ${on ? "font-semibold text-starlight" : "text-dim"} ${on || (h % 6 === 0 && Math.abs(h - (ny?.hour ?? -9)) > 1) ? "" : "max-sm:invisible"}`}>{h}</p>
                </div>
              );
            })}
          </div>
          <figcaption className="mt-6 grid gap-3 text-sm leading-relaxed text-muted">
            <span className="flex flex-wrap gap-x-6 gap-y-2">
              <span className="flex items-center gap-2">
                <span aria-hidden className="h-3 w-2.5 rounded-t-[3px] bg-feather" /> Usual rides, this hour
              </span>
              <span className="flex items-center gap-2">
                <span aria-hidden className="h-3 w-2.5 rounded-t-[3px] bg-dust/55" /> Usual rides, other hours
              </span>
              {wet?.includes("rain") && (
                <span className="flex items-center gap-2">
                  <span aria-hidden className="h-3.5 w-2 rounded-full bg-(--rain)" /> Rain today, 0.5 mm an hour or more
                </span>
              )}
              {wet?.includes("snow") && (
                <span className="flex items-center gap-2">
                  <span aria-hidden className="h-3.5 w-2 rounded-full border-2 border-starlight bg-[#ffffff]" /> Snow today
                </span>
              )}
              {wet && !wet.includes("rain") && !wet.includes("snow") && <span>No rain or snow today</span>}
            </span>
            <span className="max-w-[75ch]">
              The weather and the clock are live; the hours still to come are a forecast. The rides are not live: the city publishes them about two months late, so these are the averages
              {monthName && <> of {monthName}</>} from the project&apos;s data. Weather by{" "}
              <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="text-feather-soft underline underline-offset-4">
                Open-Meteo
              </a>
              , the project&apos;s own source.
            </span>
          </figcaption>
        </figure>
        </div>
      </div>
    </section>
  );
}
