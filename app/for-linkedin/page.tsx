import type { Metadata } from "next";
import HeatTitle from "@/components/HeatTitle";

export const metadata: Metadata = {
  title: "Heatmap — Soundverse",
};

/** A single word with the song section title's heat trail and edge blur, centred on the page. */
export default function ForLinkedIn() {
  return (
    <main className="grid flex-1 min-h-svh place-items-center bg-canvas px-5">
      <HeatTitle text="heatmap" />
    </main>
  );
}
