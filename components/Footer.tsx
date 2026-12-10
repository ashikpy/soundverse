import FooterHeat from "@/components/FooterHeat";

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
 * Footer: the Soundverse mark, larger than the screen, glowing in the heatmap shader, with the
 * closing call to action set in its hollow centre, and the links in a frosted card, styled like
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
        <FooterHeat className="absolute inset-0 -z-10 size-full [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_72%,transparent)] [--mark:3.2] sm:[--mark:1.7]" />

        <div className="flex w-full flex-col items-center px-5 text-center sm:w-[49cqw] sm:px-0">
          <p className="text-xs font-medium tracking-[0.16em] text-smoke uppercase">
            Your next song
          </p>
          <h2 className="mt-5 font-display text-2xl leading-[1.05] font-bold text-cream uppercase sm:text-[clamp(1.75rem,4cqw,3.75rem)]">
            Is one prompt away.
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-smoke sm:text-base">
            1,000 free tokens · No credit card
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href="/home"
              className="rounded-md bg-cream px-5 py-3 text-sm font-semibold whitespace-nowrap text-canvas transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              Start creating free
            </a>
            <a
              href="/enterprise"
              className="rounded-md border border-white/15 bg-black/40 px-5 py-3 text-sm font-semibold whitespace-nowrap text-cream backdrop-blur-md transition-colors hover:border-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              Talk to sales
            </a>
          </div>
        </div>
      </div>

      {/* The card floats over the ring's lower dots, which glow through its glass. */}
      <div className="relative -mt-28 px-5 pb-10 md:px-6">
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
              © 2026 Soundverse. All rights reserved.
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
