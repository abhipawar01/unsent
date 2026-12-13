import type { Metadata, Viewport } from "next";
import { Inter, Kalam, Newsreader } from "next/font/google";
import Link from "next/link";
import { Mark } from "@/components/art";
import { HeaderCount } from "@/components/stats";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});
const kalam = Kalam({ variable: "--font-kalam", subsets: ["latin"], weight: ["300", "400", "700"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "unsent · the message you never sent",
  description: "write the message you never sent. one stranger reads it, once, and sends back one kind line.",
  openGraph: {
    title: "unsent",
    description: "someone left a message they never sent. tap to read.",
    siteName: "unsent",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "unsent",
    description: "someone left a message they never sent. tap to read.",
  },
};

export const viewport: Viewport = {
  themeColor: "#FDFCF9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${newsreader.variable} ${kalam.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6">
          <header className="flex items-center justify-between py-5">
            <Link href="/" className="flex items-center gap-2 text-ink">
              <Mark className="h-5 w-7" />
              <span className="font-hand text-2xl font-bold leading-none">unsent</span>
            </Link>
            <div className="flex items-center gap-4">
              <HeaderCount />
              <Link
                href="/mine"
                className="font-hand text-lg text-pencil underline decoration-rule decoration-2 underline-offset-4 hover:text-ink hover:decoration-post"
              >
                yours
              </Link>
            </div>
          </header>
          <main className="flex flex-1 flex-col">{children}</main>
          <footer className="py-8 text-center text-xs leading-relaxed text-faint">
            be gentle. a real person reads every message.
            <br />
            no accounts · no names · only your country is shown
          </footer>
        </div>
      </body>
    </html>
  );
}
