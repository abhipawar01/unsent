import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

const fontsP = Promise.all(
  ["Kalam-Regular.ttf", "Kalam-Bold.ttf", "Newsreader-Regular.ttf"].map((f) => readFile(join(process.cwd(), "assets", f))),
);

const INK = "#1f1d1a";
const PENCIL = "#6b645b";
const POST = "#cf4a3c";

/** ruled letter paper: a handwritten label, one big handwritten line, the unsent mark. */
export async function ogCard({ label, line, note = false }: { label: string; line: string; note?: boolean }) {
  const [kalam, kalamBold, newsreader] = await fontsP;
  const size = line.length > 110 ? 50 : line.length > 60 ? 62 : 76;
  const rules = Array.from({ length: 9 }, (_, i) => 70 + i * 62);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: note ? "#fbf3dc" : "#fdfcf9", fontFamily: "Kalam", color: INK }}>
        {rules.map((y) => (
          <div key={y} style={{ position: "absolute", left: 0, right: 0, top: y, height: 2, background: note ? "#efe2bf" : "#efe8dc" }} />
        ))}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 120, width: 2, background: "rgba(207,74,60,0.3)" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", padding: "56px 90px 52px 170px" }}>
          <div style={{ display: "flex", fontSize: 34, color: PENCIL }}>{label}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: size, fontWeight: 700, lineHeight: 1.2, maxWidth: 940 }}>{line}</div>
            <svg width="300" height="22" viewBox="0 0 200 14" style={{ marginTop: 6 }}>
              <path d="M3 9 C 40 3, 80 12, 120 6 S 180 4, 197 8" stroke={POST} strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <svg width="56" height="40" viewBox="0 0 28 20">
                <path d="M2 3.5 L26 2.5 L26.5 18 L2.5 18.5 Z" stroke={INK} strokeWidth="1.8" fill="none" strokeLinejoin="round" />
                <path d="M2.5 4 L14 12 L26 3" stroke={INK} strokeWidth="1.8" fill="none" strokeLinejoin="round" />
                <circle cx="21.5" cy="13" r="3" stroke={POST} strokeWidth="1.4" fill="none" />
              </svg>
              <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>unsent</div>
            </div>
            <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: 24, color: PENCIL }}>
              one message · one stranger · one kind line
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Kalam", data: kalam, style: "normal", weight: 400 },
        { name: "Kalam", data: kalamBold, style: "normal", weight: 700 },
        { name: "Newsreader", data: newsreader, style: "normal", weight: 400 },
      ],
    },
  );
}
