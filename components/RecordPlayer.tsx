"use client";

/*
 * Spinning record with a swinging tonearm. Adapted from Componentry's Music Player
 * (https://componentry.dev/docs/components/music-player): framer-motion swapped for a CSS
 * transition, the click target made a real button, the glare kept still while the disc turns,
 * and the tonearm redrawn as a pivoting arm whose stylus lands on the outer groove.
 */

import { useEffect, useRef, useState } from "react";
import { setRecordAnalyser, setRecordPlaying } from "@/lib/recordSignal";

// Tonearm geometry, in the record's own box (0 to 100 across). The pivot sits on the seam: centred
// on the footer card's top edge, which crosses the record's centre (y = 50), and a clear gap past
// the record's rim (x = 100), as a tonearm sits beside the platter. Playing, the stylus rests on the
// outer groove of the visible top half; at rest the arm swings 30° up, off the record.
const PIVOT = { x: 120, y: 50 };
const STYLUS = { x: 82, y: 22 };
const REST_DEG = 30;
// Width of the Soundverse mark at the pivot, in the same units.
const MARK = 16;

export default function RecordPlayer({
  src,
  title,
  coverArt,
  className = "",
}: {
  /** The song to play. It loops until paused. */
  src: string;
  /** Song name, for the button's label. */
  title: string;
  /** Image for the record face. */
  coverArt: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) audio.play().catch(() => setPlaying(false));
    else audio.pause();
    setRecordPlaying(playing);
  }, [playing]);

  useEffect(
    () => () => {
      setRecordPlaying(false);
      contextRef.current?.close();
    },
    [],
  );

  // Route the song through an analyser so the ring behind can follow its loudness. Built on the
  // first click, since browsers only start audio contexts from a user gesture.
  const toggle = () => {
    const audio = audioRef.current;
    if (audio && !contextRef.current) {
      try {
        const context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.3;
        context.createMediaElementSource(audio).connect(analyser);
        // Play at half volume. The gain sits after the analyser, so the ring still reads the
        // song at full level.
        const volume = context.createGain();
        volume.gain.value = 0.5;
        analyser.connect(volume).connect(context.destination);
        contextRef.current = context;
        setRecordAnalyser(analyser);
      } catch {
        // No Web Audio: the song still plays, the ring just does not react.
      }
    }
    contextRef.current?.resume();
    setPlaying((p) => !p);
  };

  // Arm direction, pivot to stylus, for placing the headshell and counterweight along it.
  const dx = STYLUS.x - PIVOT.x;
  const dy = STYLUS.y - PIVOT.y;
  // Rounded: server and browser maths differ in the last digit, which broke hydration.
  const round = (v: number) => Math.round(v * 1000) / 1000;
  const len = round(Math.hypot(dx, dy));
  const angle = round((Math.atan2(dy, dx) * 180) / Math.PI);

  return (
    // Sized by className (the button fills it), so the parent sets the record's size.
    <div className={`relative ${className}`}>
      <audio ref={audioRef} src={src} preload="none" loop />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        aria-pressed={playing}
        className="group relative size-full cursor-pointer rounded-full select-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-amber"
      >
        {/* Tonearm: drawn in the record's box and turned about its pivot. Its z-20 lifts it above
            the footer card (no ancestor up to the footer makes a stacking context), so the base
            sits on the card while the record stays behind it. Rests off the record,
            swings in so the stylus meets the outer groove while playing. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]"
        >
          <defs>
            <linearGradient id="tonearm-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e4e4e7" />
              <stop offset="0.5" stopColor="#a1a1aa" />
              <stop offset="1" stopColor="#52525b" />
            </linearGradient>
            {/* The Soundverse mark as a mask, so it can be filled with any colour. */}
            <mask id="tonearm-mark" maskContentUnits="userSpaceOnUse">
              <image
                href="/soundverse-mark.svg"
                x={PIVOT.x - MARK / 2}
                y={PIVOT.y - (MARK * 553) / 538 / 2}
                width={MARK}
                height={(MARK * 553) / 538}
              />
            </mask>
          </defs>
          {/* Dark puck under the mark, so it reads on the frosted card. */}
          <circle
            cx={PIVOT.x}
            cy={PIVOT.y}
            r={MARK * 0.62}
            fill="#0a0a0c"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="0.5"
          />
          <g
            style={{
              transformBox: "view-box",
              transformOrigin: `${PIVOT.x}px ${PIVOT.y}px`,
              transform: `rotate(${playing ? 0 : REST_DEG}deg)`,
            }}
            className="transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          >
            <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${angle})`}>
              {/* Arm tube, starting at the mark's rim so it reads as driven by it */}
              <rect
                x={MARK * 0.62}
                y="-0.75"
                width={round(len - 4 - MARK * 0.62)}
                height="1.5"
                rx="0.75"
                fill="url(#tonearm-metal)"
              />
              {/* Headshell, angled slightly as on a real arm, with the stylus at its tip */}
              <g transform={`translate(${round(len - 4)} 0) rotate(-18)`}>
                <rect
                  x="0"
                  y="-1.6"
                  width="6"
                  height="3.2"
                  rx="0.6"
                  fill="#d4d4d8"
                  stroke="#71717a"
                  strokeWidth="0.3"
                />
                <rect
                  x="4.2"
                  y="-1.6"
                  width="1.4"
                  height="3.2"
                  fill="#f59e0b"
                  opacity="0.85"
                />
              </g>
            </g>
            {/* The Soundverse mark is the pivot: it turns with the arm and lights amber while the
                record plays. */}
            <rect
              x={PIVOT.x - MARK}
              y={PIVOT.y - MARK}
              width={MARK * 2}
              height={MARK * 2}
              mask="url(#tonearm-mark)"
              className={`transition-[fill] duration-700 ${playing ? "fill-amber" : "fill-cream"}`}
            />
          </g>
        </svg>

        {/* The disc turns slowly at rest; a second spin layered inside speeds it up while playing. */}
        <span
          aria-hidden="true"
          className="record-spin absolute inset-0 rounded-full"
        >
          <span
            className="record-spin record-spin--play absolute inset-0 overflow-hidden rounded-full border-8 border-white/10 bg-black shadow-xl shadow-black/30"
            style={{ animationPlayState: playing ? "running" : "paused" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative, sized by the disc */}
            <img
              src={coverArt}
              alt=""
              decoding="async"
              className="absolute inset-0 size-full object-cover opacity-90"
            />
            {/* Grooves */}
            <span className="absolute inset-0 rounded-full border border-black/20 bg-[radial-gradient(circle,transparent_20%,rgba(0,0,0,0.4)_21%,transparent_22%,transparent_35%,rgba(0,0,0,0.5)_36%,transparent_37%,transparent_50%,rgba(0,0,0,0.3)_51%,transparent_52%,transparent_65%,rgba(0,0,0,0.6)_66%,transparent_67%,transparent_80%,rgba(0,0,0,0.4)_81%,transparent_82%)]" />
            {/* Centre label and spindle hole */}
            <span className="absolute top-1/2 left-1/2 flex size-1/3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 shadow-inner">
              <span className="size-4 rounded-full border border-black/40 bg-zinc-600 shadow-inner" />
            </span>
          </span>
        </span>

        {/* Glare stays still, so the disc reads as turning under a light. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(135deg,rgba(255,255,255,0.4)_0%,transparent_40%,transparent_60%,rgba(255,255,255,0.2)_100%)]"
        />
      </button>
    </div>
  );
}
