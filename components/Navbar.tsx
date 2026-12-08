"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";

type Item = { label: string; href: string; note?: string };
type Column = { title: string; items: Item[] };
type Menu = { id: string; label: string; columns: Column[]; footer: Item[] };

// Content mirrors the live soundverse.ai menus (Dec 2026).
const MENUS: Menu[] = [
  {
    id: "products",
    label: "Products",
    columns: [
      {
        title: "For creators",
        items: [
          { label: "Music Makers", href: "/agent", note: "Make, finish and release songs with Agent One." },
          { label: "Mobile apps", href: "#", note: "Agent One on iPhone and Android." },
          { label: "Chrome extension", href: "/download/extension", note: "Agent One works in your signed-in music sites." },
          { label: "MCP", href: "#", note: "Make music from inside Claude and ChatGPT." },
        ],
      },
      {
        title: "For organizations",
        items: [
          { label: "Teams", href: "/business", note: "Shared workspaces, seats and admin for studios and brands." },
          { label: "Education", href: "/education", note: "Classroom-ready, with Google Classroom and teacher controls." },
          { label: "Labels", href: "/trace", note: "Trace attribution and catalog protection." },
          { label: "API", href: "/api-info", note: "Song, voice and video generation for your product." },
        ],
      },
    ],
    footer: [
      { label: "Talk to sales: enterprise, custom API limits, SSO", href: "/enterprise" },
      { label: "Moving from Suno? Bring your library", href: "/move-from-suno" },
    ],
  },
  {
    id: "features",
    label: "Features",
    columns: [
      {
        title: "Music & vocals",
        items: [
          { label: "AI Song Generator", href: "/ai-song-generator" },
          { label: "AI Music Generator", href: "/ai-music-generator" },
          { label: "AI Beat Maker", href: "/ai-beat-maker" },
          { label: "AI Singing Generator", href: "/ai-singing-voice-generator" },
          { label: "AI Lyrics Writer", href: "/song-lyrics-generator" },
          { label: "AI Speech Generator", href: "/text-to-speech" },
          { label: "Train Voice Clone", href: "/voice-cloning" },
        ],
      },
      {
        title: "Edit & release",
        items: [
          { label: "Stem splitter", href: "/stem-splitter-ai" },
          { label: "Remix", href: "/remix" },
          { label: "Extend music", href: "/extend-music" },
          { label: "Inpainting", href: "/inpainting" },
          { label: "Mastering", href: "/mastering" },
          { label: "Music video", href: "/music-video" },
          { label: "Cover art", href: "/cover-art" },
        ],
      },
      {
        title: "Studio",
        items: [
          { label: "Agent One", href: "/agent", note: "Your AI music team: one request, every tool." },
          { label: "AI Studio", href: "/product", note: "Record, arrange, mix and master in the browser." },
          { label: "Artist DNAs", href: "/dna", note: "License a sound, or train your own voice." },
        ],
      },
    ],
    footer: [{ label: "See all AI tools", href: "/features" }],
  },
  {
    id: "resources",
    label: "Resources",
    columns: [
      {
        title: "Company",
        items: [
          { label: "About", href: "/about" },
          { label: "Our team", href: "/team" },
          { label: "In the media", href: "/media" },
          { label: "Contact", href: "/contact" },
        ],
      },
      {
        title: "Learn",
        items: [
          { label: "Guides", href: "/blog" },
          { label: "Prompt Bible", href: "/prompt-bible" },
          { label: "What is an AI studio", href: "#" },
          { label: "Compare Soundverse", href: "/soundverse-vs-suno" },
        ],
      },
      {
        title: "Ethics & trust",
        items: [
          { label: "Provenance", href: "#", note: "Who made a track, from what, and whether it can be released." },
          { label: "Trace", href: "/trace", note: "How we measure similarity across mix, stems, melody and lyrics." },
          { label: "Spectrum of Creation", href: "/whitepaper/2", note: "Our rights and authorship framework." },
        ],
      },
      {
        title: "Programs",
        items: [
          { label: "Orbit", href: "/orbit", note: "Our accelerator for AI-first artists, with a cohort, mentors and a release." },
          { label: "Partner program", href: "/partner" },
        ],
      },
    ],
    footer: [],
  },
];

const LINKS: Item[] = [
  { label: "Blog", href: "/blog" },
  { label: "Pricing", href: "/pricing" },
];

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={`size-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Logo() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="https://www.soundverse.ai/assets/soundverse_horizontal_colour.svg"
      alt="Soundverse"
      width={132}
      height={30}
      className="h-7 w-auto"
    />
  );
}

const navDelay = (sec: number) => ({ "--d": `${sec}s` }) as CSSProperties;

export default function Navbar() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const hoverOpen = (id: string) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(id);
  };
  const hoverClose = () => {
    closeTimer.current = window.setTimeout(() => setOpen(null), 160);
  };

  const active = MENUS.find((m) => m.id === open);

  return (
    <header
      ref={headerRef}
      className="absolute inset-x-0 top-0 z-30"
      onPointerLeave={(e) => e.pointerType === "mouse" && hoverClose()}
    >
      <div
        className={`transition-colors duration-200 ${
          active ? "bg-canvas" : "bg-transparent"
        }`}
      >
        <nav
          aria-label="Main"
          className="relative mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 md:px-6"
        >
          {/* Entrance: a hairline draws out from the centre, then the items drop in left to right. */}
          <span aria-hidden="true" className="nav-line pointer-events-none absolute inset-x-5 bottom-0 h-px md:inset-x-6" />
          <Link href="/" style={navDelay(0.05)} className="nav-enter nav-logo rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {MENUS.map((m, i) => (
              <li key={m.id} style={navDelay(0.2 + i * 0.06)} className="nav-enter" onPointerEnter={(e) => e.pointerType === "mouse" && hoverOpen(m.id)}>
                <button
                  type="button"
                  aria-expanded={open === m.id}
                  aria-controls={`menu-${m.id}`}
                  onClick={() => setOpen(open === m.id ? null : m.id)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-amber ${
                    open === m.id ? "text-cream" : "text-cream/80 hover:text-cream"
                  }`}
                >
                  {m.label}
                  <Chevron open={open === m.id} />
                </button>
              </li>
            ))}
            {LINKS.map((l, i) => (
              <li key={l.label} style={navDelay(0.2 + (MENUS.length + i) * 0.06)} className="nav-enter" onPointerEnter={() => setOpen(null)}>
                <a
                  href={l.href}
                  className="rounded-md px-3 py-2 text-sm text-cream/80 transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-amber"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-2 md:flex">
            <a
              href="/home"
              style={navDelay(0.55)}
              className="nav-enter rounded-md px-3 py-2 text-sm text-cream/80 transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-amber"
            >
              Sign in
            </a>
            <a
              href="/home"
              style={navDelay(0.62)}
              className="nav-enter nav-sheen relative overflow-hidden rounded-md bg-cream px-4 py-2 text-sm font-semibold text-canvas transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              Start creating free
            </a>
          </div>

          <button
            type="button"
            style={navDelay(0.2)}
            className="nav-enter flex size-10 items-center justify-center rounded-md text-cream md:hidden focus-visible:outline-2 focus-visible:outline-amber"
            aria-expanded={mobile}
            aria-controls="mobile-menu"
            aria-label={mobile ? "Close menu" : "Open menu"}
            onClick={() => setMobile((v) => !v)}
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
              {mobile ? (
                <path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" />
              ) : (
                <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </nav>

        {/* Desktop mega menu */}
        {active && (
          <div
            id={`menu-${active.id}`}
            className="hidden border-y border-white/8 bg-canvas md:block"
            onPointerEnter={() => hoverOpen(active.id)}
          >
            <div className="mx-auto max-w-[1200px] px-6 pt-8 pb-6">
              <div
                className="grid gap-10"
                style={{ gridTemplateColumns: `repeat(${active.columns.length}, minmax(0, 1fr))` }}
              >
                {active.columns.map((col) => (
                  <div key={col.title}>
                    <p className="mb-4 text-xs font-medium tracking-[0.08em] text-smoke uppercase">{col.title}</p>
                    <ul className="space-y-3">
                      {col.items.map((it) => (
                        <li key={it.label}>
                          <a href={it.href} className="group block rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber">
                            <span className="text-[15px] text-cream group-hover:text-amber">{it.label}</span>
                            {it.note && <span className="mt-0.5 block text-[13px] leading-snug text-smoke">{it.note}</span>}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {active.footer.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/8 pt-5">
                  {active.footer.map((f) => (
                    <a key={f.label} href={f.href} className="text-sm text-cream hover:text-amber focus-visible:outline-2 focus-visible:outline-amber">
                      {f.label} <span aria-hidden="true">→</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile sheet */}
      {mobile && (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-canvas px-5 pb-10 md:hidden">
          {MENUS.map((m) => (
            <details key={m.id} className="group border-b border-white/8">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-base text-cream [&::-webkit-details-marker]:hidden">
                {m.label}
                <span className="text-smoke group-open:rotate-180 transition-transform">
                  <Chevron open={false} />
                </span>
              </summary>
              <div className="space-y-6 pb-5">
                {m.columns.map((col) => (
                  <div key={col.title}>
                    <p className="mb-2 text-xs tracking-[0.08em] text-smoke uppercase">{col.title}</p>
                    <ul className="space-y-2">
                      {col.items.map((it) => (
                        <li key={it.label}>
                          <a href={it.href} className="text-[15px] text-cream">
                            {it.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          ))}
          {LINKS.map((l) => (
            <a key={l.label} href={l.href} className="block border-b border-white/8 py-4 text-base text-cream">
              {l.label}
            </a>
          ))}
          <div className="mt-8 grid gap-3">
            <a href="/home" className="rounded-md bg-cream py-3 text-center text-sm font-semibold text-canvas">
              Start creating free
            </a>
            <a href="/home" className="rounded-md border border-white/20 py-3 text-center text-sm text-cream">
              Sign in
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
