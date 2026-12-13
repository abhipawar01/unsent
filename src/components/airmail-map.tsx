import world from "@/data/world.json";
import type { AirmailData } from "@/lib/airmail";

const POINTS = world.points as unknown as Record<string, [number, number]>;
const RED = "#cf4a3c";
const BLUE = "#3d5a80";
const INK = "#1f1d1a";

/** a quadratic arc from a to b that bows upward, like a flight path */
function arc([x1, y1]: [number, number], [x2, y2]: [number, number]) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy);
  // perpendicular, flipped so the bow points up the page
  let nx = -dy / d;
  let ny = dx / d;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const lift = Math.min(160, d * 0.32);
  const cx = mx + nx * lift;
  const cy = my + ny * lift;
  return { d: `M${x1} ${y1} Q${cx.toFixed(0)} ${cy.toFixed(0)} ${x2} ${y2}`, len: d };
}

/**
 * the airmail map: a sketchy world on letter paper. red postmarks where letters were written,
 * red-and-blue airmail routes to where a stranger read them, tiny envelopes in flight.
 */
export function AirmailMap({ data, here, id }: { data: AirmailData; here: string | null; id: string }) {
  const max = Math.max(1, ...data.origins.map((o) => o.count));
  const tinted = new Map(data.origins.map((o) => [o.country, o.count]));
  const routes = data.routes
    .filter((r) => r.from !== r.to && POINTS[r.from] && POINTS[r.to])
    .map((r, i) => ({ ...r, i, ...arc(POINTS[r.from], POINTS[r.to]) }));
  const homes = new Set(data.routes.filter((r) => r.from === r.to).map((r) => r.from));
  const herePt = here ? POINTS[here] : null;

  return (
    <svg
      viewBox={`0 0 ${world.width} ${world.height}`}
      className="block h-auto w-full"
      role="img"
      aria-label={`a hand-drawn world map showing where unsent letters were written and read: ${data.letters} letters, ${data.crossed} crossed a border`}
    >
      <defs>
        {/* wobble every line a little so the map looks drawn by hand */}
        <filter id={`${id}-sketch`} x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="3.2" />
        </filter>
        <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={RED} strokeWidth="2.2" strokeOpacity=".55" />
        </pattern>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={RED} stopOpacity=".35" />
          <stop offset="1" stopColor={RED} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the globe's edge and a faint graticule */}
      <g filter={`url(#${id}-sketch)`}>
        <path d={world.sphere} fill="#fbf7ee" stroke={INK} strokeOpacity=".5" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <path d={world.graticule} fill="none" stroke="#d9cfbd" strokeWidth=".6" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
        {world.countries.map((c, i) => (
          <path
            key={i}
            d={c.d}
            fill={c.id && tinted.has(c.id) ? `url(#${id}-hatch)` : "#fffefa"}
            stroke={INK}
            strokeOpacity=".72"
            strokeWidth=".8"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>

      {/* airmail routes: alternating red and blue dashes, like the border of an airmail envelope */}
      {routes.map((r) => (
        <g key={`r${r.i}`}>
          <path d={r.d} fill="none" stroke={RED} strokeWidth={1.6 + Math.min(r.count, 6) * 0.35} strokeDasharray="7 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={r.d} fill="none" stroke={BLUE} strokeWidth={1.6 + Math.min(r.count, 6) * 0.35} strokeDasharray="7 7" strokeDashoffset="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          {/* a tiny envelope in flight */}
          <g>
            <animateMotion dur={`${(3.5 + r.len / 140).toFixed(1)}s`} begin={`-${((r.i * 1.3) % 4).toFixed(1)}s`} repeatCount="indefinite" rotate="auto" path={r.d} />
            <rect x="-7" y="-5" width="14" height="10" rx="1" fill="#fffefa" stroke={INK} strokeWidth="1.3" />
            <path d="M-7 -5 L0 1 L7 -5" fill="none" stroke={INK} strokeWidth="1.1" />
          </g>
        </g>
      ))}

      {/* postmarks where letters were written */}
      {data.origins.map((o) => {
        const p = POINTS[o.country];
        if (!p) return null;
        const r = 5 + Math.sqrt(o.count / max) * 9;
        return (
          <g key={o.country} transform={`translate(${p[0]} ${p[1]})`}>
            <circle r={r * 2.4} fill={`url(#${id}-glow)`}>
              <animate attributeName="r" values={`${r * 1.6};${r * 2.6};${r * 1.6}`} dur="3.2s" repeatCount="indefinite" />
            </circle>
            <circle r={r} fill="none" stroke={RED} strokeWidth="2" />
            <circle r={r * 0.45} fill={RED} />
            {homes.has(o.country) ? <circle r={r + 4} fill="none" stroke={BLUE} strokeWidth="1.4" strokeDasharray="3 3" /> : null}
          </g>
        );
      })}

      {/* you are here */}
      {herePt ? (
        <g transform={`translate(${herePt[0]} ${herePt[1]}) scale(1.7)`} data-here-x={herePt[0]}>
          <path d="M0 0 C -9 -12, -9 -22, 0 -24 C 9 -22, 9 -12, 0 0 Z" fill={INK} />
          <circle cy="-16" r="3.5" fill="#fffefa" />
          <text
            x="12"
            y="-24"
            fill={INK}
            style={{ font: "700 24px var(--font-kalam), cursive" }}
          >
            you
          </text>
          <path d="M12 -18 q 14 2 22 -4" stroke={RED} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      ) : null}
    </svg>
  );
}

export function airmailCaption(data: AirmailData) {
  const countries = data.origins.length;
  if (data.letters === 0) return "no letters yet. yours could be the first to fly.";
  const parts = [`${data.letters.toLocaleString()} ${data.letters === 1 ? "letter" : "letters"} from ${countries} ${countries === 1 ? "country" : "countries"}`];
  if (data.crossed > 0) parts.push(`${data.crossed.toLocaleString()} crossed a border to be read`);
  return parts.join(" · ");
}
