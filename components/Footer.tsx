import FooterHeat from "@/components/FooterHeat";
import RecordPlayer from "@/components/RecordPlayer";

// The top few pages per group; the full list lives in the navbar menus.
const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Agent One", href: "/agent" },
      { label: "AI Studio", href: "/product" },
      { label: "Artist DNAs", href: "/dna" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Create",
    links: [
      { label: "AI Song Generator", href: "/ai-song-generator" },
      { label: "AI Music Generator", href: "/ai-music-generator" },
      { label: "Stem splitter", href: "/stem-splitter-ai" },
      { label: "Mastering", href: "/mastering" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Partner program", href: "/partner" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

// Profiles linked from soundverse.ai.
const SOCIALS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/soundverseai" },
  { label: "Instagram", href: "https://www.instagram.com/soundverse.ai" },
  { label: "YouTube", href: "https://www.youtube.com/@SoundverseAI" },
  { label: "X", href: "https://twitter.com/soundverse_ai" },
];

/**
 * Footer: the Soundverse mark, larger than the screen, glowing in the heatmap shader, with a
 * spinning record that plays the showcase songs in its hollow centre, and the links in a frosted card, styled like
 * the hero composer, floating over the ring's lower edge.
 */
export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-black [container-type:inline-size]">
      {/* The ring overflows the screen; the call to action sits in its hollow centre, which is
          a third of the ring's diameter. --mark is that diameter as a share of the width. */}
      {/* Taller than the screen (by 2x the room wanted above the call to action) so the ring fills
          the space under the song section instead of leaving an empty band. */}
      <div className="relative flex h-[calc(max(760px,100svh)+320px)] items-center justify-center sm:h-[calc(max(760px,100svh)+680px)]">
        <FooterHeat className="absolute inset-0 -z-10 size-full [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_72%,transparent)] [--mark:2.8] sm:[--mark:1.45]" />

        {/* The record fills about 70% of the ring's hollow centre: the hollow is a third of the
            mark, and the mark is 2.8x the width on phones, 1.45x from sm up. */}
        <RecordPlayer
          src="/audio/chai-ki-tapri.mp3"
          title="Chai Ki Tapri (Rapped Version)"
          coverArt="/record-cover.webp"
          className="size-[64cqw] sm:size-[34cqw] sm:max-w-[560px] sm:max-h-[560px]"
        />
      </div>

      {/* The card floats over the ring's lower dots, which glow through its glass. */}
      {/* From sm up the card rises over the record's lower half: its top sits exactly at the ring
          block's centre, where the record is centred. */}
      <div className="relative -mt-28 px-5 pb-10 sm:mt-[calc((max(760px,100svh)+680px)/-2)] md:px-6">
        <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-2xl border border-white/12 bg-[rgba(10,10,12,0.45)] bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,rgba(255,255,255,0.015)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_25px_50px_-12px_rgba(0,0,0,0.6)] backdrop-blur-2xl backdrop-saturate-150">
          {/* Header row, like the composer's mode bar. */}
          <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3 sm:px-5">
            {/* The navbar's logo, all white. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG logo */}
            <img
              src="/soundverse-logo-white.svg"
              alt="Soundverse"
              width={2459}
              height={553}
              className="h-6 w-auto"
            />
            <a
              href="mailto:hello@soundverse.ai"
              className="text-[12px] text-smoke transition-colors hover:text-cream"
            >
              hello@soundverse.ai
            </a>
          </div>

          {/* Body: the tagline leads, then three short link columns. */}
          <div className="grid gap-10 px-4 pt-7 pb-9 sm:px-5 md:grid-cols-[1.7fr_repeat(3,1fr)] md:gap-8">
            <p className="max-w-[22rem] text-2xl leading-snug font-medium text-balance text-cream">
              Your agentic studio, from musical idea to audience.
            </p>
            <nav aria-label="Footer" className="contents">
              {COLUMNS.map((col) => (
                <div key={col.title}>
                  <h3 className="text-[11px] font-medium tracking-[0.12em] text-smoke/80 uppercase">
                    {col.title}
                  </h3>
                  <ul className="mt-4 flex flex-col gap-2.5">
                    {col.links.map((l) => (
                      <li key={l.href}>
                        <a
                          href={l.href}
                          className="text-sm text-cream/85 transition-colors hover:text-amber"
                        >
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          {/* Bottom row, like the composer's action row: socials as its pill buttons. */}
          <div className="flex flex-col gap-3 border-t border-white/8 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <p className="px-1 text-[12px] text-smoke">
              Designed and built by{" "}
              <a
                href="https://ashikpy.xyz"
                target="_blank"
                rel="noopener"
                className="text-cream underline decoration-white/30 underline-offset-4 transition-colors hover:text-amber"
              >
                Ash
              </a>
              . Unofficial redesign concept. Not affiliated with Soundverse.
            </p>
            <ul className="flex flex-wrap gap-2">
              {SOCIALS.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-9 items-center rounded-full border border-white/12 px-3.5 text-[13px] text-cream transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-amber"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
