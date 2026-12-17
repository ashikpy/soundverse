import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://soundverse-one.vercel.app"),
  title: "Soundverse — From musical idea to audience",
  description:
    "Soundverse is the AI studio where music, video, lyrics and voice are generated from a prompt and directed by Agent One.",
  // Link previews say it is a concept, so a shared link never passes for the real site. The image is
  // app/opengraph-image.jpg, which X also falls back to.
  openGraph: {
    type: "website",
    url: "/",
    title: "Soundverse, redesigned",
    description:
      "An unofficial landing page concept, designed and built by Ash. Not affiliated with Soundverse.",
  },
  twitter: {
    card: "summary_large_image",
  },
  // An unofficial redesign concept: keep it out of search results so it never competes with the
  // real soundverse.ai.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <head>
        {/* Panchang (display face) is served by Fontshare; next/font cannot load it. */}
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          rel="preconnect"
          href="https://cdn.fontshare.com"
          crossOrigin=""
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=panchang@600,700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
