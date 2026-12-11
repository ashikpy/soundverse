import Composer from "@/components/Composer";
import Footer from "@/components/Footer";
import HeroWaves from "@/components/HeroWaves";
import MadeOnSoundverse from "@/components/MadeOnSoundverse";
import MobileGate from "@/components/MobileGate";
import Navbar from "@/components/Navbar";
import RecognitionMarquee from "@/components/RecognitionMarquee";
import type { CSSProperties } from "react";

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

// Headline lines, split into words so each one can drop out of its own mask.
const HEADLINE = [
  ["From", "musical", "idea"],
  ["to", "audience."],
];

export default function Home() {
  return (
    <>
      <MobileGate />
      {/* Desktop demo: hidden on phones, where MobileGate shows instead. */}
      <main className="desktop-only flex-1 bg-canvas">
        <section className="relative isolate flex flex-col overflow-hidden">
          <Navbar />

          {/* Waves fill the whole hero; a dark ellipse behind the copy keeps text readable. */}
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <HeroWaves />
            {/* Blend the top edge into the canvas and the bottom into the next section. */}
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-canvas to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_44%_34%_at_50%_34%,#101012_58%,transparent_100%)] max-sm:bg-[radial-gradient(ellipse_75%_32%_at_50%_34%,#101012_60%,transparent_100%)]" />
            {/* Hero fills the first screen; the fade on its bottom edge hands over to the carousel just below the fold. */}
            <div className="absolute inset-x-0 -bottom-1 h-[30%] bg-[linear-gradient(to_bottom,transparent_0%,rgba(16,16,18,0.25)_15%,rgba(16,16,18,0.55)_35%,rgba(16,16,18,0.8)_55%,rgba(16,16,18,0.95)_75%,#101012_92%)]" />
          </div>

          <div className="hero-stage mx-auto flex min-h-svh w-full max-w-[1200px] flex-col items-center justify-center px-5 pt-24 pb-8 text-center md:px-6">
            <p
              className="enter-eyebrow text-xs font-medium tracking-[0.16em] text-smoke uppercase"
              style={delay(0.05)}
            >
              Your agentic studio
            </p>

            <h1 className="mt-5 font-display text-[clamp(1.5rem,4.6vw,3.75rem)] leading-[1.05] font-bold tracking-normal text-balance text-cream uppercase">
              {HEADLINE.map((line, li) => (
                <span
                  key={li}
                  className="hero-line"
                  style={delay(0.1 + li * 0.15)}
                >
                  {li > 0 && <br className="hidden sm:block" />}
                  {li > 0 && " "}
                  {line.map((word, wi) => (
                    <span key={word}>
                      {wi > 0 && " "}
                      <span className="hero-word-mask">
                        {/* Each line slams down: line 1 lands at 0.2s, line 2 at 0.35s. */}
                        <span
                          className="hero-word"
                          style={delay(0.1 + li * 0.15)}
                        >
                          {word}
                        </span>
                      </span>
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <p
              className="enter-wash mt-6 max-w-[34rem] text-base leading-relaxed text-smoke sm:text-lg"
              style={delay(0.35)}
            >
              Edit your content seamlessly with Soundverse Agent One. Simply
              create, edit, distribute music and reach millions of people.
            </p>

            <div className="mt-10 w-full max-w-[44rem]">
              <Composer />
            </div>
          </div>
        </section>

        <RecognitionMarquee />
        <MadeOnSoundverse />
        <Footer />
      </main>
    </>
  );
}
