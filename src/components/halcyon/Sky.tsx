/** The red night behind every Halcyon page: a river of light and a fixed field of stars, drawn once on the server. */
const W = 1600;
const H = 1000;
const stars = (() => {
  let s = 99;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 230 }, () => {
    const c = r();
    return { x: (r() * W).toFixed(0), y: (r() * H).toFixed(0), r: (0.6 + r() * r() * 2.4).toFixed(1), f: c < 0.22 ? "#ffb52e" : c < 0.48 ? "#ff8a94" : "#ffe3df", o: (0.25 + r() * 0.6).toFixed(2) };
  });
})();
const band = (o: number, w: number) => {
  const top: string[] = [];
  const low: string[] = [];
  for (let x = -40; x <= W + 40; x += 40) {
    const y = 740 - x * 0.32 + 60 * Math.sin(x / 260 + o) + o * 20;
    top.push(`${x} ${(y - w * (1 + 0.35 * Math.sin(x / 120 + o))).toFixed(0)}`);
    low.unshift(`${x} ${(y + w * (1 + 0.35 * Math.sin(x / 150 + o * 2))).toFixed(0)}`);
  }
  return `M${top.join("L")}L${low.join("L")}Z`;
};

export default function Sky() {
  return (
    <svg className="hc-sky" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <path d={band(0, 190)} fill="#3a0a26" opacity=".9" />
      <path d={band(0.7, 120)} fill="#5a0f30" opacity=".75" />
      <path d={band(1.5, 62)} fill="#8c1a3c" opacity=".5" />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.f} opacity={s.o} />
      ))}
    </svg>
  );
}
