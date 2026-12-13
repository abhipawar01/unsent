import { getSharedReply } from "@/lib/shared";
import { ogCard, ogSize } from "@/lib/og";

export const alt = "a stranger's kind reply to an unsent message";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shared = await getSharedReply(id);
  return ogCard({
    label: shared?.to ? `to: ${shared.to} · a stranger wrote back` : "a stranger wrote back",
    line: shared ? `“${shared.reply}”` : "someone left a message they never sent.",
    note: Boolean(shared),
  });
}
