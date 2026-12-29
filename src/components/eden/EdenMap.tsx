import map from "@/content/eden-map.json";
import EdenRoutes, { type Place } from "./EdenRoutes";

/*
 * Why the question is hard, on a map: one greenhouse in Antarctica, four in Europe.
 * The coastlines are drawn here on the server, so only this page carries them; EdenRoutes adds the flights and the choice.
 * `swing` is fit_temp_daily_sd in results/windows.csv of the project's repo (commit b2977ce): how far the indoor
 * temperature usually is from its own average over two days, in the training windows.
 */

const PLACES: Place[] = [
  { id: "eden", name: "EDEN ISS", where: "Antarctica", swing: 1.26, near: "12,000 km" },
  { id: "bleiswijk", name: "Bleiswijk", where: "Netherlands", swing: 2.22, near: "1,100 km" },
  { id: "alava", name: "Álava", where: "Spain", swing: 3.55, near: "100 km" },
  { id: "navarra", name: "Navarra", where: "Spain", swing: 5.98, near: "100 km" },
  { id: "cartagena", name: "Cartagena", where: "Spain", swing: 4.9, near: "570 km" },
];

export default function EdenMap() {
  const [cx, cy, r] = map.globe.disc;
  return (
    <EdenRoutes
      places={PLACES}
      globe={{ at: map.globe.at, flights: map.globe.flights }}
      europe={{ size: map.europe.size as [number, number], at: map.europe.at, flights: map.europe.flights }}
      globeLand={
        <>
          <circle cx={cx} cy={cy} r={r} fill="var(--night-deep)" stroke="var(--line)" strokeWidth="2" />
          <path d={map.globe.grid} fill="none" stroke="var(--line)" strokeOpacity=".55" />
          <path d={map.globe.land} fill="var(--land)" />
        </>
      }
      europeLand={
        <>
          <path d={map.europe.land} fill="var(--land)" />
          <path d={map.europe.borders} fill="none" stroke="var(--night-deep)" strokeWidth="1.5" />
        </>
      }
    />
  );
}
