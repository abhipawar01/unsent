import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col justify-center pb-16">
      <Link
        href="/read"
        className="rise group block rounded-2xl border border-line bg-card px-7 py-12 text-center shadow-[0_1px_0_#ebe6dd,0_16px_40px_-24px_rgba(45,42,38,0.3)] transition active:scale-[0.99]"
      >
        <p className="font-serif text-[1.7rem] leading-snug text-ink">
          someone left a message
          <br />
          they never sent.
        </p>
        <p className="breathe mt-8 text-sm text-soft group-hover:text-ink">tap to read.</p>
      </Link>

      <p className="mt-10 text-center text-sm leading-relaxed text-soft">
        one message. one stranger.
        <br />
        they read it once, and leave one kind line.
      </p>

      <p className="mt-6 text-center text-sm">
        <Link href="/write" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          or write your own
        </Link>
      </p>
    </div>
  );
}
