import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSharedReply } from "@/lib/shared";
import { btn } from "@/lib/styles";

export async function generateMetadata({ params }: PageProps<"/s/[id]">): Promise<Metadata> {
  const { id } = await params;
  const shared = await getSharedReply(id);
  if (!shared) return { title: "unsent" };
  const title = "a stranger wrote back · unsent";
  return {
    title,
    description: shared.reply,
    openGraph: { title, description: shared.reply },
    twitter: { card: "summary_large_image", title, description: shared.reply },
  };
}

export default async function SharedPage({ params }: PageProps<"/s/[id]">) {
  const { id } = await params;
  const shared = await getSharedReply(id);
  if (!shared) notFound();

  return (
    <div className="rise m-auto flex w-full flex-col items-center pb-16 text-center">
      <p className="text-sm text-soft">
        someone left a message they never sent{shared.to ? ` to ${shared.to}` : ""}.
        <br />a stranger wrote back:
      </p>
      <blockquote className="mt-8 rounded-2xl border border-line bg-card px-7 py-10 font-serif text-2xl leading-snug text-ink shadow-[0_1px_0_#ebe6dd,0_16px_40px_-24px_rgba(45,42,38,0.3)]">
        “{shared.reply}”
      </blockquote>
      <Link href="/" className={`${btn} mt-10`}>
        read someone&apos;s unsent
      </Link>
    </div>
  );
}
