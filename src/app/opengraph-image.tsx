import { ogCard, ogSize } from "@/lib/og";

export const alt = "unsent: someone left a message they never sent. tap to read.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ label: "unsent", line: "someone left a message they never sent. tap to read." });
}
