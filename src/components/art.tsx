// hand-drawn bits: the unsent envelope, a red scribble underline, a tiny envelope mark.

type EnvelopeProps = { opening?: boolean; className?: string; stamped?: boolean };

/** a sketchy envelope with a postage stamp and a red "unsent" postmark */
export function Envelope({ opening, className, stamped = true }: EnvelopeProps) {
  return (
    <svg
      viewBox="0 0 260 190"
      className={`${opening ? "opening" : ""} ${className ?? ""}`}
      role="img"
      aria-label="a sealed envelope stamped unsent"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* a letter peeking out when it opens */}
      <g className="peek">
        <path d="M40 60 L218 54 L220 150 L42 154 Z" fill="#fffefa" stroke="#1f1d1a" strokeWidth="2" />
        <path d="M62 80 H196 M62 96 H188 M62 112 H170" stroke="#d9d0c1" strokeWidth="2" />
      </g>
      {/* body */}
      <path d="M18 38 L240 30 Q243 98 241 166 L21 172 Q16 104 18 38 Z" fill="#fffdf6" stroke="#1f1d1a" strokeWidth="2.6" />
      {/* a second, lighter pass for the sketchy look */}
      <path d="M20 41 L238 33 L239 163 L23 169 Z" stroke="#1f1d1a" strokeOpacity=".25" strokeWidth="1.2" />
      {/* bottom folds */}
      <path d="M21 170 L112 110 M240 165 L150 108" stroke="#1f1d1a" strokeOpacity=".55" strokeWidth="1.8" />
      {/* flap */}
      <path className="flap" d="M18 38 L128 116 L240 30 Z" fill="#fbf6ea" stroke="#1f1d1a" strokeWidth="2.6" />
      {stamped ? (
        <g>
          {/* postage stamp */}
          <g transform="rotate(4 208 62)">
            <rect x="190" y="40" width="36" height="44" rx="2" fill="#f3e6cf" stroke="#1f1d1a" strokeWidth="1.6" strokeDasharray="2.5 2.5" />
            <path d="M208 70 c-6-4-10-8-10-12 a5 5 0 0 1 10-2 a5 5 0 0 1 10 2 c0 4-4 8-10 12 z" fill="#cf4a3c" />
          </g>
          {/* postmark */}
          <g className="stamp-in">
            <circle cx="164" cy="122" r="27" fill="#fffdf6" fillOpacity=".7" stroke="#cf4a3c" strokeWidth="2.4" strokeOpacity=".9" />
            <circle cx="164" cy="122" r="21" stroke="#cf4a3c" strokeWidth="1.1" strokeOpacity=".7" />
            <text
              x="164"
              y="126"
              textAnchor="middle"
              fill="#cf4a3c"
              fillOpacity=".92"
              style={{ font: "700 12.5px var(--font-kalam), cursive", letterSpacing: "0.5px" }}
            >
              unsent
            </text>
            <path d="M98 110 q8 -5 16 0 t16 0 M96 122 q8 -5 16 0 t16 0 M98 134 q8 -5 16 0 t16 0" stroke="#cf4a3c" strokeOpacity=".75" strokeWidth="1.8" />
          </g>
        </g>
      ) : null}
    </svg>
  );
}

/** red hand-drawn underline. put it under a word with relative positioning */
export function Scribble({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 14" preserveAspectRatio="none" className={className} aria-hidden fill="none">
      <path
        className="draw"
        style={{ ["--len" as string]: 230 }}
        d="M3 9 C 40 3, 80 12, 120 6 S 180 4, 197 8"
        stroke="#cf4a3c"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** small envelope mark for the header */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 20" className={className} aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3.5 L26 2.5 L26.5 18 L2.5 18.5 Z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M2.5 4 L14 12 L26 3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="21.5" cy="13" r="3" stroke="#cf4a3c" strokeWidth="1.4" />
    </svg>
  );
}

/** a paper plane looping in on a dashed trail (desktop decoration) */
export function PaperPlane({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        className="draw"
        style={{ ["--len" as string]: 320 }}
        d="M6 104 C 40 96, 58 60, 40 48 C 24 38, 14 64, 38 70 C 70 78, 110 50, 150 40"
        stroke="#a39b90"
        strokeWidth="2"
        strokeDasharray="5 7"
      />
      <g transform="translate(150 22) rotate(-8)">
        <path d="M0 18 L62 0 L26 34 Z" fill="#fffefa" stroke="#1f1d1a" strokeWidth="2.2" />
        <path d="M62 0 L20 22 L26 34" stroke="#1f1d1a" strokeWidth="2" />
        <path d="M20 22 L18 30" stroke="#cf4a3c" strokeWidth="2" />
      </g>
    </svg>
  );
}
