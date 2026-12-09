"use client";

import { type CSSProperties, useEffect, useId, useMemo, useRef, useState } from "react";
import { COMPOSER_EVENT, type ComposerSignal } from "@/components/HeroWaves";
import ShinyButton from "@/components/ui/shiny-button";

const PROMPTS = [
  "Create an energetic pop song with catchy hooks and a big summer chorus",
  "Compose a folk ballad about a long drive home, with a soft harmonica",
  "Make a lo-fi beat for late-night studying, warm vinyl crackle",
  "Score a 30-second cinematic intro for my travel vlog",
];

// One-tap starters shown under the composer.
const STARTERS = [
  { label: "Lo-fi study beat", prompt: "Make a chill lo-fi beat for late-night studying, warm vinyl crackle and soft piano" },
  { label: "Bollywood romance", prompt: "Write a romantic Bollywood song with strings, a sitar hook and a soaring chorus" },
  { label: "Trailer score", prompt: "Score an epic 30-second cinematic trailer with big drums and dark strings" },
  { label: "Drill with 808s", prompt: "Produce a dark UK drill beat with sliding 808s and a haunting flute melody" },
];

// Tell the hero waves what the composer is doing.
const signal = (type: ComposerSignal) =>
  window.dispatchEvent(new CustomEvent<ComposerSignal>(COMPOSER_EVENT, { detail: type }));

const MODES = ["Agent One", "Song", "Instrumental", "Voice", "Music video"];

// Keywords Agent One "hears" in the prompt, shown live as tags.
const VOCAB: { kind: string; words: string[] }[] = [
  {
    kind: "Genre",
    words: ["pop", "folk", "lo-fi", "cinematic", "rock", "hip hop", "rap", "drill", "edm", "house", "jazz", "classical", "bollywood", "ambient", "r&b", "country", "metal", "techno", "ballad", "trailer"],
  },
  {
    kind: "Mood",
    words: ["energetic", "chill", "warm", "late-night", "dreamy", "epic", "romantic", "dark", "happy", "soft", "sad", "haunting", "summer"],
  },
  {
    kind: "Sound",
    words: ["harmonica", "guitar", "piano", "808s", "strings", "synth", "drums", "vinyl", "sitar", "violin", "flute", "hooks", "chorus"],
  },
];

function hear(text: string) {
  const lower = text.toLowerCase();
  const tags: { kind: string; word: string }[] = [];
  for (const { kind, words } of VOCAB) {
    for (const word of words) {
      const re = new RegExp(`(^|[^a-z])${word.replace(/[.*+?^${}()|[\]\\&]/g, "\\$&")}([^a-z]|$)`);
      if (re.test(lower) && !tags.some((t) => t.word === word)) tags.push({ kind, word });
    }
  }
  const length = lower.match(/(\d+)\s*-?\s*(second|sec|minute|min)/);
  if (length) tags.push({ kind: "Length", word: `${length[1]} ${length[2].startsWith("m") ? "min" : "sec"}` });
  return tags.slice(0, 5);
}

// Types the example prompts into the placeholder; static under reduced motion.
function useTypedPrompt(enabled: boolean) {
  const [text, setText] = useState(PROMPTS[0]);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Start from the fully shown first prompt, then erase and type the next.
    let prompt = 0;
    let index = PROMPTS[0].length;
    let deleting = true;
    let timer = 0;
    const tick = () => {
      const full = PROMPTS[prompt];
      if (!deleting) {
        index += 1;
        setText(full.slice(0, index));
        if (index >= full.length) {
          deleting = true;
          timer = window.setTimeout(tick, 2600);
          return;
        }
        timer = window.setTimeout(tick, 38);
      } else {
        index -= 2;
        setText(full.slice(0, Math.max(0, index)));
        if (index <= 0) {
          deleting = false;
          prompt = (prompt + 1) % PROMPTS.length;
          timer = window.setTimeout(tick, 400);
          return;
        }
        timer = window.setTimeout(tick, 14);
      }
    };
    timer = window.setTimeout(tick, 2600);
    return () => window.clearTimeout(timer);
  }, [enabled]);

  return text;
}

export default function Composer() {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [mode, setMode] = useState(MODES[0]);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typed = useTypedPrompt(!focused && value === "");
  const tags = useMemo(() => hear(value || (focused ? "" : typed)), [value, focused, typed]);

  const applyStarter = (prompt: string) => {
    setValue(prompt);
    inputRef.current?.focus();
  };

  return (
    <div className="relative w-full">
      {/* Amber bloom that swells behind the card while the composer is active. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-x-14 -inset-y-10 -z-10 rounded-[48px] bg-[radial-gradient(ellipse_at_center,rgba(254,163,6,0.28),rgba(254,163,6,0.08)_45%,transparent_70%)] blur-2xl transition-[opacity,transform] duration-700 ease-out ${
          focused ? "scale-100 opacity-100 motion-safe:animate-[bloom_2.4s_ease-in-out_infinite]" : "scale-90 opacity-0"
        }`}
      />
      <form
        ref={formRef}
        onSubmit={(e) => e.preventDefault()}
        style={{ "--d": "0.5s" } as CSSProperties}
        className="composer-unfold group relative w-full overflow-hidden rounded-2xl border border-white/12 bg-[rgba(10,10,12,0.82)] bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,rgba(255,255,255,0.015)_100%)] text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_25px_50px_-12px_rgba(0,0,0,0.6)] backdrop-blur-2xl backdrop-saturate-150 transition-[border-color,box-shadow] duration-300 focus-within:border-amber/40 focus-within:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_0_4px_rgba(254,163,6,0.08),0_25px_50px_-12px_rgba(0,0,0,0.6)]"
      >
        {/* Amber light that orbits the card edge while the composer is active. */}
        <span aria-hidden="true" className="composer-orbit pointer-events-none" />
        {/* Entrance: a scan line leads the card open, then one lap of edge light runs round it. */}
        <span aria-hidden="true" className="composer-scan" style={{ "--d": "0.5s" } as CSSProperties} />
        <span aria-hidden="true" className="composer-orbit composer-orbit-intro pointer-events-none" />
        {/* Amber hairline that lights up across the top edge on focus. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-amber to-transparent opacity-0 transition-opacity duration-300 group-focus-within:opacity-100"
        />

        {/* Header: who is listening, and the offer. */}
        <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-2.5 sm:px-5">
          <div className="relative">
            <label htmlFor={`${id}-mode`} className="sr-only">
              Mode
            </label>
            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 flex size-2 -translate-y-1/2">
              <span className="absolute inline-flex size-full rounded-full bg-amber opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-amber" />
            </span>
            <select
              id={`${id}-mode`}
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="h-8 cursor-pointer appearance-none rounded-full bg-transparent pr-7 pl-7 text-[13px] font-semibold text-cream transition-colors hover:bg-white/6 focus-visible:outline-2 focus-visible:outline-amber"
            >
              {MODES.map((m) => (
                <option key={m} value={m} className="bg-surface text-cream">
                  {m}
                </option>
              ))}
            </select>
            <svg aria-hidden="true" viewBox="0 0 12 12" className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-smoke" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="hidden text-[12px] text-smoke sm:block">
            1,000 free tokens <span aria-hidden="true">·</span> No credit card <span aria-hidden="true">·</span> Cancel
            anytime
          </p>
        </div>

        <div className="px-4 pt-4 sm:px-5">
          <label htmlFor={id} className="sr-only">
            Describe the music you want to make
          </label>
          <textarea
            id={id}
            ref={inputRef}
            rows={2}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              signal("key");
            }}
            onFocus={() => {
              setFocused(true);
              signal("focus");
            }}
            onBlur={() => {
              setFocused(false);
              signal("blur");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder={focused ? "Describe a song, a beat, a voice or a video…" : typed}
            className="block min-h-16 w-full resize-none bg-transparent text-lg leading-relaxed text-cream outline-none placeholder:text-smoke/90"
          />

          {/* What Agent One picks up from the prompt, live. */}
          <div className="mt-2 flex h-7 items-center gap-2 overflow-hidden" aria-live="polite">
            {tags.length > 0 && (
              <span className="shrink-0 text-[11px] font-medium tracking-[0.12em] text-smoke/80 uppercase">Hears</span>
            )}
            {tags.map((t) => (
              <span
                key={t.kind + t.word}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber/25 bg-amber/8 px-2.5 py-1 text-[12px] text-cream motion-safe:animate-[tag-in_240ms_ease-out]"
              >
                <span className="text-amber/90">{t.kind}</span>
                <span className="capitalize">{t.word}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Toolbar */}
        <div className="mt-3 flex items-center gap-2 px-3 pb-3 sm:px-4 sm:pb-4">
          <button
            type="button"
            aria-label="Add audio, image or lyrics"
            className="flex size-9 items-center justify-center rounded-full border border-white/12 text-cream transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-amber"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M8 3v10M3 8h10" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Hum or record a melody"
            className="flex h-9 items-center gap-2 rounded-full border border-white/12 px-3.5 text-[13px] text-cream transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-amber"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="5.5" y="1.75" width="5" height="8" rx="2.5" />
              <path d="M3 7.5a5 5 0 0 0 10 0M8 12.5v2" strokeLinecap="round" />
            </svg>
            Hum it
          </button>

          <div className="ml-auto flex items-center gap-4">
            <ShinyButton
              label="Create"
              onClick={() => formRef.current?.requestSubmit()}
              fillColor="#101012"
              labelColor="#f7f4ef"
              accentColor="#fea306"
              accentSoftColor="#ffdc8f"
              cornerRadius={9999}
              className="px-5! py-2! text-sm! font-semibold!"
            />
          </div>
        </div>
      </form>

      {/* Starters use the same frosted glass; the dark tint keeps them readable over the waves. */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {STARTERS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            style={{ "--d": `${0.85 + Math.abs(i - (STARTERS.length - 1) / 2) * 0.06}s` } as CSSProperties}
            onClick={() => applyStarter(s.prompt)}
            className="enter-pop rounded-full border border-white/12 bg-[rgba(12,12,14,0.68)] px-3.5 py-1.5 text-[13px] text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl backdrop-saturate-150 transition-colors hover:border-amber/40 hover:text-white focus-visible:outline-2 focus-visible:outline-amber"
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-[12px] text-smoke sm:hidden">1,000 free tokens · No credit card</p>
    </div>
  );
}
