import type { CSSProperties } from "react";

type Logo = { src: string; alt: string; height: number };
type Item = { key: string; note: string; logos: Logo[] };

// Logos come from Wikimedia Commons (public/logos). They render as white silhouettes
// (brightness-0 invert) so differently coloured marks read as one set.
// Heights are tuned per mark so they look visually even, not mathematically equal.
const ITEMS: Item[] = [
  { key: "shark-tank", note: "As seen on", logos: [{ src: "/logos/shark-tank.svg", alt: "Shark Tank", height: 38 }] },
  {
    key: "latent",
    note: "#1 AI song in India",
    logos: [{ src: "/logos/indias-got-latent.svg", alt: "India's Got Latent", height: 38 }],
  },
  {
    key: "google",
    note: "Accelerator 2026",
    logos: [{ src: "/logos/google-for-startups.svg", alt: "Google for Startups", height: 20 }],
  },
  { key: "microsoft", note: "Live on Marketplace", logos: [{ src: "/logos/microsoft.svg", alt: "Microsoft", height: 26 }] },
  { key: "ipl", note: "Music collaboration", logos: [{ src: "/logos/ipl.svg", alt: "IPL", height: 30 }] },
  {
    key: "team",
    note: "Built by ex-team members",
    logos: [
      { src: "/logos/spotify.svg", alt: "Spotify", height: 24 },
      { src: "/logos/meta.svg", alt: "Meta", height: 20 },
      { src: "/logos/avicii.svg", alt: "Avicii", height: 16 },
    ],
  },
];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-end gap-16 pr-16 md:gap-20 md:pr-20">
      {ITEMS.map((item) => (
        <li key={item.key} className="flex shrink-0 flex-col items-center gap-3 whitespace-nowrap">
          <div className="flex h-10 items-center gap-6">
            {item.logos.map((logo) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={logo.src}
                src={logo.src}
                alt={hidden ? "" : logo.alt}
                style={{ height: logo.height }}
                className="w-auto opacity-70 brightness-0 invert"
              />
            ))}
          </div>
          <span className="text-[11px] tracking-[0.08em] text-smoke/80 uppercase">{item.note}</span>
        </li>
      ))}
    </ul>
  );
}

// Infinite marquee inside the content width: the row renders twice and shifts by -50%;
// edges fade out; pauses on hover; static under reduced motion.
export default function RecognitionMarquee() {
  return (
    <section aria-label="Recognition" style={{ "--d": "0.9s" } as CSSProperties} className="enter-soft mx-auto w-full max-w-[1000px] px-5 pt-2 pb-16 md:px-6">
      <p className="mb-8 text-center text-[11px] font-medium tracking-[0.16em] text-smoke uppercase">Recognition</p>
      <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}
