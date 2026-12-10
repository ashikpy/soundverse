"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { TRACKS, VIDEOS, type ShowcaseTrack } from "@/lib/showcase";
import { TitleHeat } from "./TitleHeat";

// "Made on Soundverse": the launch film framed in the middle of a collage of real community songs,
// laid out exactly as the Figma frame "MacBook Air - 3" (1280 x 2169). Tiles bleed off both edges
// and play on click, glowing with the music; faint outlined cells sit between them.
// Below 1280px it falls back to a simple stack.

type Box = { x: number; y: number; w: number; h: number };
// Optional crop of the cover inside its tile, as in Figma: image size and offset in % of the tile.
type Crop = { w: number; h: number; left: number; top: number };

const STAGE = { w: 1280, h: 2169 };
/** The collage is drawn LIFT px higher than the frame, so the title sits closer to the film.
 *  The title keeps its place; only the gap under it shrinks. */
const LIFT = 110;
const FILM: Box = { x: 217, y: 475, w: 845, h: 475 };

const byTitle = (title: string) => {
  const t = TRACKS.find((x) => x.title === title);
  if (!t) throw new Error(`Missing showcase track: ${title}`);
  return t;
};

const SONGS: { box: Box; track: ShowcaseTrack; crop?: Crop }[] = [
  {
    box: { x: -298, y: 673, w: 456, h: 456 },
    track: byTitle("Whispers Beneath the Willow"),
    crop: { w: 129, h: 129, left: -14.5, top: -14.5 },
  },
  {
    box: { x: 1121, y: 535, w: 355, h: 355 },
    track: byTitle("Whispers Beneath the Willow"),
    crop: { w: 126.69, h: 127, left: -14.7, top: -13.47 },
  },
  {
    box: { x: -19, y: 1129, w: 415, h: 415 },
    track: byTitle("Giggle Therapy Breakdown"),
  },
  {
    box: { x: 1166, y: 1817, w: 114, h: 114 },
    track: byTitle("Psychotic Therapy Session"),
    crop: { w: 123, h: 123, left: -11.48, top: -1.92 },
  },
  {
    box: { x: -49, y: 1663, w: 416, h: 415 },
    track: byTitle("Kajra Beats and Heart Steals"),
  },
  {
    box: { x: 439, y: 1901, w: 504, h: 505 },
    track: byTitle("East Village Chronicles"),
  },
  {
    box: { x: 1003, y: 1931, w: 396, h: 396 },
    track: byTitle("Silent Battles Between Us"),
  },
  {
    box: { x: 635, y: 1128, w: 653, h: 653 },
    track: byTitle("Crépuscule Perdu"),
  },
];

// Outlined cells: 1px #333 (white at 20% on black), solid so overlapping edges do not stack; straight from the frame's "Group 2".
const CELLS: Box[] = [
  { x: 158, y: 672, w: 60, h: 60 },
  { x: 158, y: 613, w: 60, h: 60 },
  { x: 1061, y: 890, w: 60, h: 60 },
  { x: 1061, y: 475, w: 60, h: 60 },
  { x: 337, y: 949, w: 120, h: 120 },
  { x: 456, y: 949, w: 120, h: 120 },
  { x: 456, y: 1068, w: 120, h: 120 },
  { x: 456, y: 1187, w: 120, h: 120 },
  { x: 455, y: 1366, w: 120, h: 120 },
  { x: 396, y: 1662, w: 120, h: 120 },
  { x: 515, y: 1781, w: 120, h: 120 },
  { x: 575, y: 949, w: 368, h: 120 },
  { x: 39, y: 553, w: 120, h: 120 },
  { x: -20, y: 613, w: 60, h: 60 },
  { x: -21, y: 553, w: 61, h: 61 },
  { x: 942, y: 949, w: 120, h: 120 },
  { x: 575, y: 1306, w: 60, h: 60 },
  { x: 396, y: 1485, w: 60, h: 60 },
  { x: 943, y: 1901, w: 60, h: 60 },
  { x: 337, y: 1544, w: 60, h: 60 },
  { x: 219, y: 1544, w: 119, h: 119 },
  { x: 337, y: 1603, w: 60, h: 60 },
  { x: 160, y: 1544, w: 60, h: 60 },
];

// A few cells get texture so the grid reads as a working canvas: diagonal hatching or a solid fill.
// Keyed by index into CELLS; all sit in open space, clear of the tiles.
const CELL_FILL: Record<number, string> = {
  5: "cell-hatch",
  10: "cell-hatch",
  14: "cell-hatch",
  18: "cell-hatch",
  21: "cell-hatch",
  11: "cell-dots",
  8: "bg-[#111]",
  16: "bg-[#1a1a1a]",
};

// Small product pieces placed inside some open cells (keyed by index into CELLS, clear of the top
// fade): creator avatars, app-style icon tiles and a voice-clone card.
type Decor =
  | { kind: "avatar"; size: number; src?: string }
  | { kind: "icon"; glyph: Glyph; tone: Tone };

// Creator faces from the Figma file (public/faces, 192px webp).
const DECOR: Record<number, Decor> = {
  4: { kind: "avatar", size: 72, src: "/faces/face-1.webp" },
  7: { kind: "avatar", size: 64, src: "/faces/face-2.webp" },
  9: { kind: "avatar", size: 72, src: "/faces/face-4.webp" },
  2: { kind: "avatar", size: 40, src: "/faces/face-6.webp" },
  17: { kind: "avatar", size: 40, src: "/faces/face-5.webp" },
  15: { kind: "icon", glyph: "mic", tone: "amber" },
  6: { kind: "icon", glyph: "wave", tone: "violet" },
  20: { kind: "icon", glyph: "globe", tone: "blue" },
};

const at = (b: Box, i = 0) =>
  ({ left: b.x, top: b.y, width: b.w, height: b.h, "--i": i }) as CSSProperties;

export default function MadeOnSoundverse() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const player = usePlayer(sectionRef);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="made-title"
      className="relative overflow-clip bg-[linear-gradient(to_bottom,var(--background)_0,#000_280px)]"
    >
      {/* 1280px and up: the collage, positioned exactly as in the frame */}
      <div
        className="relative hidden [content-visibility:auto] min-[80rem]:block"
        style={{ height: STAGE.h - LIFT }}
      >
        <div
          ref={stageRef}
          className={`made-stage absolute top-0 left-1/2 -translate-x-1/2 ${inView ? "in" : ""}`}
          style={{ width: STAGE.w, height: STAGE.h, top: -LIFT }}
        >
          <Heading
            className="absolute left-1/2 w-[1161px] -translate-x-1/2"
            style={{ top: 147 + LIFT }}
          />

          {/* Film shadow in the hero shader's language: an ember-to-amber heat glow under the film,
              dithered with grain. It sits above the top edge fade (z-5) so it wraps the whole film,
              and below the film itself (z-10). */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-[6]"
            style={at(FILM)}
          >
            <span className="film-heat absolute" />
          </div>

          {CELLS.map((b, i) => (
            <div
              key={`c${i}`}
              aria-hidden="true"
              className={`sv-tile absolute flex items-center justify-center border border-[#333] ${CELL_FILL[i] ?? ""}`}
              style={at(b, 1)}
            >
              {DECOR[i] && <CellDecor decor={DECOR[i]} />}
            </div>
          ))}

          <div className="sv-tile absolute z-10" style={at(FILM, 0)}>
            <FilmFrame onPlay={player.stop} />
          </div>

          {SONGS.map((s, i) => (
            <div
              key={`s${i}`}
              className="sv-tile absolute"
              style={at(s.box, 2 + i)}
            >
              <SongTile
                track={s.track}
                crop={s.crop}
                player={player}
                compact={s.box.w < 200}
                bleed={{
                  left: Math.max(0, -s.box.x),
                  right: Math.max(0, s.box.x + s.box.w - STAGE.w),
                }}
              />
            </div>
          ))}

          {/* Edge fades: the collage melts in beside the film's top edge and out at the bottom.
              The film sits above the top fade (z-10), so only the cells and tiles around it fade. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[-400px] z-[5] bg-gradient-to-b from-black from-15% to-transparent"
            style={{ top: FILM.y - 40, height: 300 }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[-400px] -bottom-1 z-20 h-[364px] bg-gradient-to-t from-black from-10% to-transparent"
          />
        </div>
      </div>

      {/* Below 1280px: heading, film, then a swipeable row of songs */}
      <div className="px-5 py-20 min-[80rem]:hidden md:px-6">
        <Heading />
        <div className="mx-auto mt-10 aspect-video w-full max-w-[845px]">
          <FilmFrame onPlay={player.stop} />
        </div>
        <div className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 md:-mx-6 md:scroll-px-6 md:px-6">
          {TRACKS.map((t) => (
            <div key={t.id} className="relative size-60 shrink-0 snap-start">
              <SongTile track={t} player={player} alwaysShowInfo />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const TITLE = "Hear what one prompt makes";

// The title doubles as the equaliser: while a song plays, each letter stretches from its baseline
// with its own slice of the spectrum (--eq, set by usePlayer); at rest it is the plain Figma title.
function Heading({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  // Pin the edge blurs to where the letters end: the lines are narrower than the title box.
  useEffect(() => {
    const box = textRef.current;
    if (!box) return;
    const fit = () => {
      const b = box.getBoundingClientRect();
      const rects = [...box.querySelectorAll("[data-eq]")].map((el) =>
        el.getBoundingClientRect(),
      );
      if (!rects.length) return;
      const l = Math.min(...rects.map((c) => c.left));
      const r = Math.max(...rects.map((c) => c.right));
      box.style.setProperty("--text-l", `${l - b.left}px`);
      box.style.setProperty("--text-r", `${b.right - r}px`);
    };
    document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  return (
    <h2
      ref={ref}
      id="made-title"
      aria-label={TITLE}
      style={style}
      className={`text-center font-display text-[clamp(1.5rem,4.6vw,3.75rem)] leading-[1.05] font-bold tracking-normal text-balance text-cream uppercase ${className.includes("absolute") ? "" : "relative"} ${className}`}
    >
      <span ref={textRef} aria-hidden="true" className="relative inline-block">
        {/* Progressive blur at both ends: five stacked bands, each blurring more and reaching
            less far in, so the blur ramps up smoothly toward the outer edge. */}
        <span
          className="edge-blur edge-blur--l"
          style={{ "--i": 0, "--b": "1px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--r"
          style={{ "--i": 0, "--b": "1px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--l"
          style={{ "--i": 1, "--b": "2px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--r"
          style={{ "--i": 1, "--b": "2px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--l"
          style={{ "--i": 2, "--b": "4px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--r"
          style={{ "--i": 2, "--b": "4px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--l"
          style={{ "--i": 3, "--b": "8px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--r"
          style={{ "--i": 3, "--b": "8px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--l"
          style={{ "--i": 4, "--b": "16px" } as CSSProperties}
        />
        <span
          className="edge-blur edge-blur--r"
          style={{ "--i": 4, "--b": "16px" } as CSSProperties}
        />
        {TITLE.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((ch, c) => (
                <span key={c} data-eq className="eq-char">
                  {ch}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
      <TitleHeat target={ref} />
    </h2>
  );
}

/* ---------- Cell pieces ---------- */

type Glyph = "mic" | "wave" | "globe";
type Tone = "amber" | "violet" | "blue";

// Glossy capsule icons: muted body with a soft sheen, dark rim, inner bevel, no outer glow.
// --hi/--mid/--lo build the body (lit from the top left), --glyph tints the symbol.
const TONES: Record<Tone, Record<string, string>> = {
  amber: {
    "--hi": "#e9b366",
    "--mid": "#b9761c",
    "--lo": "#5c3609",
    "--glyph": "#ffe7b8",
  },
  violet: {
    "--hi": "#9a76c9",
    "--mid": "#5f3a91",
    "--lo": "#2b1747",
    "--glyph": "#e9c8ff",
  },
  blue: {
    "--hi": "#7fb9e3",
    "--mid": "#3d7fb4",
    "--lo": "#183d5e",
    "--glyph": "#d8f0ff",
  },
};

function CellDecor({ decor }: { decor: Decor }) {
  if (decor.kind === "avatar") {
    return (
      <span
        className="block overflow-hidden rounded-full bg-[#1a1a1d] ring-1 ring-white/12"
        style={{ width: decor.size, height: decor.size }}
      >
        {decor.src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={decor.src} alt="" className="size-full object-cover" />
        )}
      </span>
    );
  }
  if (decor.kind === "icon") {
    return (
      <span className="gloss-icon" style={TONES[decor.tone] as CSSProperties}>
        <GlyphSvg name={decor.glyph} />
      </span>
    );
  }

  return null;
}

function GlyphSvg({ name }: { name: Glyph }) {
  const props = {
    width: 30,
    height: 30,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
    className: "gloss-glyph",
  };
  if (name === "mic")
    return (
      <svg {...props}>
        <rect
          x="8"
          y="2.5"
          width="8"
          height="12.5"
          rx="4"
          fill="currentColor"
        />
        <path
          d="M5 11.5a7 7 0 0 0 14 0M12 18.5V21.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  if (name === "wave")
    return (
      <svg {...props}>
        {[
          [3.5, 9.5, 5],
          [8, 6, 12],
          [12.5, 3, 18],
          [17, 7, 10],
          [21.5, 10, 4],
        ].map(([x, y, h]) => (
          <rect
            key={x}
            x={x - 1.4}
            y={y}
            width="2.8"
            height={h}
            rx="1.4"
            fill="currentColor"
          />
        ))}
      </svg>
    );
  return (
    <svg {...props}>
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M3.5 12h17M12 3c2.6 2.4 3.9 5.4 3.9 9s-1.3 6.6-3.9 9c-2.6-2.4-3.9-5.4-3.9-9S9.4 5.4 12 3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

/* ---------- Film ---------- */

function FilmFrame({ onPlay }: { onPlay: () => void }) {
  const film = VIDEOS[0];
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative isolate size-full">
      <div className="relative size-full overflow-hidden border border-[#ffdd8f] bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]">
        {playing ? (
          <iframe
            className="size-full"
            src={`https://www.youtube-nocookie.com/embed/${film.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={film.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              onPlay();
              setPlaying(true);
            }}
            aria-label={`Play video: ${film.title}`}
            className="group/film absolute inset-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={film.poster}
              alt=""
              className="absolute inset-0 size-full object-cover"
            />
            {/* Play affordance: hidden until hover/focus, so the frame reads like the design at rest. */}
            <span className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 scale-90 items-center justify-center rounded-full bg-white opacity-0 shadow-[0_16px_48px_rgba(0,0,0,0.35)] transition duration-300 ease-out group-hover/film:scale-100 group-hover/film:opacity-100 group-focus-visible/film:scale-100 group-focus-visible/film:opacity-100">
              <svg
                viewBox="0 0 12 14"
                aria-hidden="true"
                className="h-auto w-[20px] pl-[3px]"
              >
                <path
                  d="M1.5 1.2v11.6a.6.6 0 0 0 .92.5l9-5.8a.6.6 0 0 0 0-1L2.42.7a.6.6 0 0 0-.92.5Z"
                  fill="#101012"
                />
              </svg>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Songs ---------- */

type Player = ReturnType<typeof usePlayer>;

function SongTile({
  track,
  player,
  crop,
  compact = false,
  alwaysShowInfo = false,
  bleed = { left: 0, right: 0 },
}: {
  track: ShowcaseTrack;
  player: Player;
  crop?: Crop;
  compact?: boolean;
  alwaysShowInfo?: boolean;
  /** How far the tile runs past the stage edges, so its text stays on screen. */
  bleed?: { left: number; right: number };
}) {
  const on = player.current === track.id;
  const show = on || alwaysShowInfo;
  const tileRef = useRef<HTMLDivElement>(null);
  const [born, setBorn] = useState(false);

  // The entrance runs once, the first time the tile scrolls well into view.
  useEffect(() => {
    const el = tileRef.current;
    if (!el || born) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setBorn(true);
          io.disconnect();
        }
      },
      // Fires once the tile's top passes 85% down the viewport (a deeper line left the last tile,
      // near the page end, unable to reach it). The root reaches far above the viewport so a tile
      // already scrolled past (a jump or a reload partway down) counts too. A ratio threshold
      // would miss tiles that run off the sides of the screen.
      { rootMargin: "100000px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [born]);
  const imgStyle: CSSProperties | undefined = crop
    ? {
        width: `${crop.w}%`,
        height: `${crop.h}%`,
        left: `${crop.left}%`,
        top: `${crop.top}%`,
      }
    : undefined;
  return (
    <>
      <div
        ref={tileRef}
        className={`song-tile group/song relative size-full overflow-hidden bg-[#0b0b0c] ${on ? "is-playing" : ""} ${born ? "is-born" : ""}`}
      >
        {/* Entrance: an amber line traces the border, then the cover zooms in. */}
        <span className="song-media absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={track.art}
            alt=""
            loading="lazy"
            decoding="async"
            className={`transition-transform duration-700 ease-out group-hover/song:scale-[1.03] ${crop ? "absolute max-w-none" : "size-full object-cover"}`}
            style={imgStyle}
          />
        </span>

        <button
          type="button"
          onClick={() => player.toggle(track)}
          aria-label={
            on ? `Pause ${track.title}` : `Play ${track.title} by ${track.user}`
          }
          className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber"
        />

        {/* Info: rises on hover, stays while playing. Tiny tiles get only the play state. */}
        {compact ? (
          <span
            className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${
              on ? "opacity-100" : "opacity-0 group-hover/song:opacity-100"
            }`}
          >
            <span className="size-2.5 rounded-full bg-amber" />
          </span>
        ) : (
          <>
            {/* Hover: no slab. A scrim rises from the bottom of the cover and the prompt (the input
              that made this song) leads, with the title, creator and play control quietly below. */}
            <span
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-[linear-gradient(to_top,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.6)_45%,transparent_100%)] transition-opacity duration-500 ease-out ${
                show ? "opacity-100" : "opacity-0 group-hover/song:opacity-100"
              }`}
            />
            <div
              className={`song-info pointer-events-none absolute inset-x-0 bottom-0 p-5 ${show ? "is-shown" : ""}`}
              style={{
                paddingLeft: 20 + bleed.left,
                paddingRight: 20 + bleed.right,
              }}
            >
              <p className="song-info-line line-clamp-3 max-w-[34ch] text-[15px] leading-[1.4] font-medium tracking-[-0.01em] text-cream">
                {track.prompt}
              </p>
              <div className="song-info-line mt-4 flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-[13px] text-white/55">
                  <span className="text-white/85">{track.title}</span>
                  <span className="mx-1.5 text-white/25">/</span>@{track.user}
                </span>
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${on ? "bg-amber text-canvas" : "bg-white/12 text-cream ring-1 ring-white/15 backdrop-blur-md"}`}
                >
                  {on ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="size-3.5"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      className="ml-0.5 size-3.5"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M7 4.5v15l12.5-7.5z" />
                    </svg>
                  )}
                </span>
              </div>
            </div>
            {on && (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
                <span
                  className="block h-full bg-amber"
                  style={{ width: `${player.progress * 100}%` }}
                />
              </span>
            )}
          </>
        )}
      </div>
      {/* Border trace: two amber comets leave the top-left corner in opposite directions, drawing
        the frame behind them, and meet at the bottom-right. Runs once. */}
      <svg
        aria-hidden="true"
        className={`song-trace pointer-events-none absolute inset-0 size-full overflow-visible ${born ? "is-born" : ""}`}
      >
        <rect
          className="trace-glow"
          width="100%"
          height="100%"
          pathLength={1}
        />
        <rect
          className="trace-line"
          width="100%"
          height="100%"
          pathLength={1}
        />
        <rect
          className="trace-head trace-head--cw"
          width="100%"
          height="100%"
          pathLength={1}
        />
        <rect
          className="trace-head trace-head--ccw"
          width="100%"
          height="100%"
          pathLength={1}
        />
      </svg>
    </>
  );
}

/* ---------- Player ---------- */

// One shared <audio> for every tile. While a song plays, a Web Audio analyser reads it: the low end
// becomes --level (0-1) on the section, which drives the playing tile's amber glow, and the spectrum
// is spread across the title's letters as --eq (0-1), low frequencies on the left.
function usePlayer(rootRef: React.RefObject<HTMLElement | null>) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const graphRef = useRef<{
    ctx: AudioContext;
    analyser: AnalyserNode;
    data: Uint8Array<ArrayBuffer>;
  } | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const getAudio = () => {
    if (audioRef.current) return audioRef.current;
    const a = new Audio();
    a.crossOrigin = "anonymous"; // storage.soundverse.ai sends Access-Control-Allow-Origin: *
    a.preload = "none";
    a.addEventListener("timeupdate", () =>
      setProgress(a.duration ? a.currentTime / a.duration : 0),
    );
    a.addEventListener("ended", () => setCurrent(null));
    audioRef.current = a;
    return a;
  };

  const connect = (a: HTMLAudioElement) => {
    if (graphRef.current) {
      void graphRef.current.ctx.resume();
      return;
    }
    try {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.7;
      ctx.createMediaElementSource(a).connect(analyser);
      analyser.connect(ctx.destination);
      graphRef.current = {
        ctx,
        analyser,
        data: new Uint8Array(analyser.frequencyBinCount),
      };
    } catch {
      // No Web Audio: the song still plays, just without the reactive glow.
    }
  };

  const toggle = (t: ShowcaseTrack) => {
    const a = getAudio();
    if (current === t.id) {
      a.pause();
      setCurrent(null);
      return;
    }
    connect(a);
    a.src = t.audio;
    setProgress(0);
    setCurrent(t.id);
    a.play().catch(() => setCurrent(null));
  };

  const stop = () => {
    audioRef.current?.pause();
    setCurrent(null);
  };

  // Drive --level from the analyser while something plays.
  useEffect(() => {
    const root = rootRef.current;
    const graph = graphRef.current;
    if (!root) return;
    const letters = [...root.querySelectorAll<HTMLElement>("[data-eq]")];
    const settle = () => {
      root.removeAttribute("data-playing");
      root.style.setProperty("--level", "0");
      letters.forEach((el) => el.style.setProperty("--eq", "0"));
    };
    if (!current || !graph) {
      settle();
      return;
    }
    root.setAttribute("data-playing", "");
    // Each letter listens to one bin, log-spaced from bass to treble, with its own running peak
    // (auto-gain) so quiet treble letters move as much as loud bass ones.
    const count = letters.length / 2; // desktop and mobile titles share the same letters
    const bins = letters.map((_, k) => {
      // Bins 1-16 (~170 Hz to ~2.8 kHz, where these mixes carry energy), scrambled so neighbouring
      // letters react to different parts of the sound rather than a left-to-right ramp.
      return 1 + (((k % count) * 7) % 16);
    });
    const peaks = letters.map(() => 1);
    const eq = letters.map(() => 0);
    let raf = 0;
    let level = 0;
    const tick = () => {
      graph.analyser.getByteFrequencyData(graph.data);
      letters.forEach((el, k) => {
        const v = graph.data[bins[k]];
        peaks[k] = Math.max(peaks[k] * 0.995, v, 24);
        const target = Math.max(0, (v / peaks[k] - 0.3) / 0.7);
        eq[k] += (target - eq[k]) * (target > eq[k] ? 0.6 : 0.18);
        el.style.setProperty("--eq", eq[k].toFixed(3));
      });
      let sum = 0;
      for (let i = 0; i < 12; i++) sum += graph.data[i];
      const target = Math.min(1, Math.max(0, (sum / 12 / 255 - 0.35) / 0.55));
      level += (target - level) * 0.35;
      root.style.setProperty("--level", level.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      settle();
    };
  }, [current, rootRef]);

  useEffect(() => () => audioRef.current?.pause(), []);

  return { current, progress, toggle, stop };
}
