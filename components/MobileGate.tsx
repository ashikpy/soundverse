"use client";

import { useState } from "react";

const SITE_URL = "https://soundverse-one.vercel.app";
// Walkthrough video (Google Drive). Leave empty to hide the button.
const WALKTHROUGH_URL =
  "https://drive.google.com/file/d/1IkFjpDFpj_2gL8lDJVXAppCdHl7yVaY0/view?usp=sharing";

/**
 * Shown instead of the site on phones. The concept is a desktop demo: its shaders and audio are
 * built for a big screen, so a phone visitor gets a short note, a link to send to their laptop and,
 * once set, the walkthrough video. Visibility is pure CSS (`.mobile-gate` in globals.css), so the
 * desktop site never flashes first.
 */
export default function MobileGate() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: fall back to the system share sheet, which can also send it to a laptop.
      navigator.share?.({ url: SITE_URL }).catch(() => {});
    }
  }

  return (
    <div className="mobile-gate min-h-svh flex-col bg-canvas px-6 py-10 text-cream">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/soundverse-logo-white.svg"
        alt="Soundverse"
        width={2459}
        height={553}
        className="h-6 w-auto self-start"
      />

      <div className="my-auto py-12">
        <p className="text-xs font-medium tracking-[0.16em] text-smoke uppercase">
          Desktop demo
        </p>
        <h1 className="mt-4 font-display text-[clamp(1.6rem,8vw,2.4rem)] leading-[1.05] font-bold uppercase">
          Best on a bigger screen.
        </h1>
        <p className="mt-5 max-w-[26rem] text-base leading-relaxed text-smoke">
          This is a demo of a soundverse.ai redesign, built around big-screen
          shaders and audio. So the phone version is left out on purpose. Open
          it on your laptop to see it properly.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            onClick={copy}
            className="h-12 rounded-full bg-amber px-6 text-sm font-semibold text-canvas transition-colors active:bg-amber-hover"
          >
            {copied ? "Link copied" : "Copy link"}
          </button>
          {WALKTHROUGH_URL && (
            <a
              href={WALKTHROUGH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center rounded-full border border-white/15 px-6 text-sm font-semibold"
            >
              Watch the walkthrough
            </a>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-smoke/70">
          soundverse-one.vercel.app
        </p>
      </div>

      <p className="text-[12px] text-smoke">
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
    </div>
  );
}
