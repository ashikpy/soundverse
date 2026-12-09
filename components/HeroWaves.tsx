"use client";

import { useEffect, useRef, useState } from "react";
import Heatwave from "@/components/Heatwave";

// Amber ramp built from the logo's first stop (#fea306), dark to light.
const AMBER_RAMP = ["#4a1f02", "#b85c06", "#fea306", "#ffdc8f", "#fff8ec"];

export type ComposerSignal = "focus" | "blur" | "key";
export const COMPOSER_EVENT = "sv:composer";

// The waves start pouring in while the composer unrolls (see the hero entrance CSS in globals.css),
// so they wash in underneath content that is already landing rather than after it.
const DROP_MS = 500;

const CALM = { heat: 1, speed: 0.6, mouse: 1 };
const LIVE = { heat: 1.4, speed: 1.3, mouse: 1.8 };

// Hero background that reacts to the composer: while it is active the waves glow
// brighter and run faster (eased, not snapped), and every focus/keystroke sends a ripple.
export default function HeroWaves() {
  const [dropped, setDropped] = useState(false);
  const [active, setActive] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [mix, setMix] = useState(0); // 0 = calm, 1 = live
  const mixRef = useRef(0);

  // Entrance: mount the shader (which plays its own pour-in) at DROP_MS, then send one ripple
  // through it. Reduced motion skips the wait.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let dropTimer = 0;
    let pulseTimer = 0;
    const drop = () => {
      const wait = reduce ? 0 : Math.max(0, DROP_MS - (performance.now() - start));
      dropTimer = window.setTimeout(() => {
        setDropped(true);
        pulseTimer = window.setTimeout(() => setPulse((p) => p + 1), 500);
      }, wait);
    };
    drop();
    return () => {
      window.clearTimeout(dropTimer);
      window.clearTimeout(pulseTimer);
    };
  }, []);

  useEffect(() => {
    let last = 0;
    const onSignal = (e: Event) => {
      const type = (e as CustomEvent<ComposerSignal>).detail;
      if (type === "focus") {
        setActive(true);
        setPulse((p) => p + 1);
      } else if (type === "blur") {
        setActive(false);
      } else if (type === "key") {
        const now = performance.now();
        if (now - last > 250) {
          last = now;
          setPulse((p) => p + 1);
        }
      }
    };
    window.addEventListener(COMPOSER_EVENT, onSignal);
    return () => window.removeEventListener(COMPOSER_EVENT, onSignal);
  }, []);

  // Ease between calm and live over ~700ms.
  useEffect(() => {
    const target = active ? 1 : 0;
    let raf = 0;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const next = mixRef.current + (target - mixRef.current) * (1 - Math.exp(-dt / 0.22));
      mixRef.current = Math.abs(target - next) < 0.002 ? target : next;
      setMix(mixRef.current);
      if (mixRef.current !== target) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const lerp = (a: number, b: number) => a + (b - a) * mix;

  if (!dropped) return null;

  return (
    <Heatwave
      colors={AMBER_RAMP}
      source="top"
      spacing={0.85}
      spread={1.5}
      heat={lerp(CALM.heat, LIVE.heat)}
      speed={lerp(CALM.speed, LIVE.speed)}
      mouseStrength={lerp(CALM.mouse, LIVE.mouse)}
      pulse={pulse}
      mouseInteraction
      clickWave
    />
  );
}
