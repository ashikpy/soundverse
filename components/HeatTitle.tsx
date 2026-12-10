"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { TitleHeat } from "./TitleHeat";

/**
 * Display title with the cursor heat trail (TitleHeat) and a progressive blur at both ends.
 * Each letter is a [data-eq] span: TitleHeat masks the letters, and the song player drives
 * them as an equaliser.
 */
export default function HeatTitle({
  text,
  id,
  className = "",
  style,
}: {
  text: string;
  id?: string;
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
      id={id}
      aria-label={text}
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
        {text.split(" ").map((word, w) => (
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
