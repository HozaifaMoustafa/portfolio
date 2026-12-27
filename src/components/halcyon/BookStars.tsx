const P = [[100, 170], [14, 150], [14, 76], [100, 100], [186, 76], [186, 150], [100, 60], [60, 44], [140, 44], [100, 10]];
const L = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3], [3, 6], [3, 7], [3, 8], [6, 9]];

/** The open-book constellation: the first thing seen, on the home doorway and at the start of the flight. */
export default function BookStars({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-6 -14 212 200" className={`hc-con ${className}`} aria-hidden>
      {L.map(([a, b], i) => (
        <path key={i} className="hc-ln" pathLength={1} style={{ animationDelay: `${i * 60}ms` }} d={`M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}`} />
      ))}
      {P.map(([x, y], i) =>
        i === 9 || i === 3 ? (
          <path key={i} d={`M${x} ${y - 17}Q${x + 2.4} ${y - 2.4} ${x + 17} ${y}Q${x + 2.4} ${y + 2.4} ${x} ${y + 17}Q${x - 2.4} ${y + 2.4} ${x - 17} ${y}Q${x - 2.4} ${y - 2.4} ${x} ${y - 17}Z`} />
        ) : (
          <circle key={i} cx={x} cy={y} r={4} />
        ),
      )}
    </svg>
  );
}
