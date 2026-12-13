import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

const fontsP = Promise.all([
  readFile(join(process.cwd(), "assets/Newsreader-Regular.ttf")),
  readFile(join(process.cwd(), "assets/Newsreader-Italic.ttf")),
]);

/** a quiet paper card: small label, a big serif line, and the wordmark. */
export async function ogCard({ label, line }: { label: string; line: string }) {
  const [regular, italic] = await fontsP;
  const size = line.length > 110 ? 46 : line.length > 60 ? 56 : 68;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FDFCF9",
          padding: "72px 88px",
          fontFamily: "Newsreader",
          color: "#2d2a26",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#7d766d", fontStyle: "italic" }}>{label}</div>
        <div style={{ display: "flex", fontSize: size, lineHeight: 1.25, maxWidth: 1000 }}>{line}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", fontSize: 40, fontStyle: "italic" }}>unsent</div>
          <div style={{ display: "flex", fontSize: 24, color: "#b3aca2" }}>one message. one stranger. one kind line.</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Newsreader", data: regular, style: "normal", weight: 400 },
        { name: "Newsreader", data: italic, style: "italic", weight: 400 },
      ],
    },
  );
}
