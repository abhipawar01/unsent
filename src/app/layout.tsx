import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "unsent",
  description: "the message you never sent. a stranger reads it and sends back one kind line.",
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
    <html lang="en" className={`${newsreader.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6">
          <header className="flex items-center justify-between py-6 text-sm text-soft">
            <Link href="/" className="font-serif text-lg italic text-ink">
              unsent
            </Link>
            <Link href="/mine" className="hover:text-ink">
              your unsent
            </Link>
          </header>
          <main className="flex flex-1 flex-col">{children}</main>
          <footer className="py-8 text-center text-xs text-faint">
            no accounts. no names. just kindness.
          </footer>
        </div>
      </body>
    </html>
  );
}
