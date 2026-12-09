"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { TRACKS, VIDEOS, type ShowcaseTrack } from "@/lib/showcase";

// "Made on Soundverse": the launch film framed in the middle of a collage of real community songs,
// laid out exactly as the Figma frame "MacBook Air - 3" (1280 x 2169). Tiles bleed off both edges
// and play on click, glowing with the music; faint outlined cells sit between them.
// Below 1280px it falls back to a simple stack.

type Box = { x: number; y: number; w: number; h: number };
// Optional crop of the cover inside its tile, as in Figma: image size and offset in % of the tile.
type Crop = { w: number; h: number; left: number; top: number };

const STAGE = { w: 1280, h: 2169 };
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
  8: "bg-[#111]",
  16: "bg-[#1a1a1a]",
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
      className="relative overflow-hidden bg-black"
    >
      {/* 1280px and up: the collage, positioned exactly as in the frame */}
      <div
        className="relative hidden min-[80rem]:block"
        style={{ height: STAGE.h }}
      >
        <div
          ref={stageRef}
          className={`made-stage absolute top-0 left-1/2 -translate-x-1/2 ${inView ? "in" : ""}`}
          style={{ width: STAGE.w, height: STAGE.h }}
        >
          <Heading className="absolute top-[147px] left-1/2 w-[1161px] -translate-x-1/2" />

          {CELLS.map((b, i) => (
            <div
              key={`c${i}`}
              aria-hidden="true"
              className={`sv-tile absolute border border-[#333] ${CELL_FILL[i] ?? ""}`}
              style={at(b, 1)}
            />
          ))}

          <div className="sv-tile absolute" style={at(FILM, 0)}>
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
              />
            </div>
          ))}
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
            <div key={t.id} className="size-60 shrink-0 snap-start">
              <SongTile track={t} player={player} alwaysShowInfo />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Heading({ className = "" }: { className?: string }) {
  return (
    <h2
      id="made-title"
      className={`text-center font-display text-[clamp(2rem,6.25vw,5rem)] leading-[1.32] font-semibold tracking-[-0.05em] text-white uppercase ${className}`}
    >
      Hear what one prompt makes
    </h2>
  );
}

/* ---------- Film ---------- */

function FilmFrame({ onPlay }: { onPlay: () => void }) {
  const film = VIDEOS[0];
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative size-full overflow-hidden border border-[#ffdd8f] bg-black">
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
}: {
  track: ShowcaseTrack;
  player: Player;
  crop?: Crop;
  compact?: boolean;
  alwaysShowInfo?: boolean;
}) {
  const on = player.current === track.id;
  const show = on || alwaysShowInfo;
  return (
    <div
      className={`song-tile group/song relative size-full overflow-hidden bg-[#6c6c6c] ${on ? "is-playing" : ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={track.art}
        alt=""
        loading="lazy"
        className={crop ? "absolute max-w-none" : "size-full object-cover"}
        style={
          crop
            ? {
                width: `${crop.w}%`,
                height: `${crop.h}%`,
                left: `${crop.left}%`,
                top: `${crop.top}%`,
              }
            : undefined
        }
      />

      <button
        type="button"
        onClick={() => player.toggle(track)}
        aria-label={
          on ? `Pause ${track.title}` : `Play ${track.title} by ${track.user}`
        }
        className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber"
      />

      {/* Info bar: slides up on hover; stays while playing. Tiny tiles get only the play state. */}
      {compact ? (
        <span
          className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${
            on ? "opacity-100" : "opacity-0 group-hover/song:opacity-100"
          }`}
        >
          <span className="size-2.5 rounded-full bg-amber" />
        </span>
      ) : (
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 border-t border-white/10 bg-[rgba(10,10,12,0.78)] p-4 backdrop-blur-xl transition-[opacity,transform] duration-300 ease-out ${
            show
              ? "translate-y-0 opacity-100"
              : "translate-y-3 opacity-0 group-hover/song:translate-y-0 group-hover/song:opacity-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-full ${on ? "bg-amber text-canvas" : "bg-cream text-canvas"}`}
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
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-cream">
                {track.title}
              </span>
              <span className="block truncate text-[12px] text-smoke">
                @{track.user} · {track.bpm} BPM
              </span>
            </span>
          </div>
          <p className="mt-3 line-clamp-2 text-[12px] leading-snug text-cream/70">
            “{track.prompt}”
          </p>
          {on && (
            <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
              <span
                className="block h-full bg-amber"
                style={{ width: `${player.progress * 100}%` }}
              />
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Player ---------- */

// One shared <audio> for every tile. While a song plays, a Web Audio analyser reads its low end
// and writes --level (0-1) onto the section, which drives the playing tile's amber glow.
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
    if (!current || !graph) {
      root.style.setProperty("--level", "0");
      return;
    }
    let raf = 0;
    let level = 0;
    const tick = () => {
      graph.analyser.getByteFrequencyData(graph.data);
      let sum = 0;
      for (let i = 0; i < 12; i++) sum += graph.data[i];
      const target = Math.min(1, Math.max(0, (sum / 12 / 255 - 0.35) / 0.55));
      level += (target - level) * 0.35;
      root.style.setProperty("--level", level.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [current, rootRef]);

  useEffect(() => () => audioRef.current?.pause(), []);

  return { current, progress, toggle, stop };
}
