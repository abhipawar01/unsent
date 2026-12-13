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
      <p className="font-hand text-xl leading-snug text-pencil">
        someone left a message they never sent{shared.to ? ` to ${shared.to}` : ""}.
        <br />a stranger wrote back:
      </p>
      <blockquote className="tape relative mt-8 rotate-[-0.8deg] rounded-[3px] border border-[#eadfc4] bg-[#fbf3dc] px-7 py-10 font-hand text-[1.8rem] leading-snug text-ink shadow-[0_16px_36px_-22px_rgba(60,45,25,0.5)]">
        “{shared.reply}”
      </blockquote>
      <Link href="/" className={`${btn} mt-10`}>
        read someone&apos;s unsent
      </Link>
    </div>
  );
}
