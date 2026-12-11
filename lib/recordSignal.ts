// The footer record's sound, shared with the ring shader behind it.
// RecordPlayer connects its <audio> to an analyser on first play; FooterHeat reads one frame
// of analysis per animation frame: three band levels for the ring's three rings, and the kicks.

let analyser: AnalyserNode | null = null;
let bins: Uint8Array<ArrayBuffer> | null = null;
let playing = false;

export function setRecordAnalyser(node: AnalyserNode) {
  analyser = node;
  bins = new Uint8Array(node.frequencyBinCount);
}

export function setRecordPlaying(value: boolean) {
  playing = value;
}

export function isRecordPlaying() {
  return playing;
}

// Bin ranges (at 1024-point FFT, about 47 Hz a bin) for the three rings: bass (kick and bass,
// ~47-330 Hz), mids (vocals and snare body, ~380 Hz-2.8 kHz), highs (hats and air, ~3-12 kHz).
const BANDS: [number, number][] = [
  [1, 7],
  [8, 60],
  [64, 256],
];
// How fast each band's light rises and falls per frame. The highs fall slowest, so hats
// shimmer instead of flickering.
const ATTACK = [0.55, 0.4, 0.3];
const RELEASE = [0.09, 0.07, 0.05];
// At most one kick in this long (150 BPM), so off-beat bass notes between kicks are skipped.
const MIN_BEAT_GAP = 400;

export type RecordFrame = {
  /** Each ring's level, 0 to 1: bass, mids, highs. */
  bands: [number, number, number];
  /** Strength of a kick that landed since the last frame, 0 to 1; 0 if none. */
  beat: number;
};

type Sample = { t: number; bands: [number, number, number]; beat: number };

const peak = [0.3, 0.2, 0.1];
const average = [0, 0, 0];
const level = [0, 0, 0];
let previousBass = 0;
let fluxAverage = 0.01;
let lastBeat = -Infinity;
const history: Sample[] = [];

/**
 * Analyse the song now, and return what was analysed `latency` ago: the speakers play sound
 * later than the analyser hears it (by tens of ms, or 150 ms and more on Bluetooth), so the
 * ring is delayed by the same amount to land on the beat you hear.
 */
export function readRecordFrame(now: number): RecordFrame {
  const sample: Sample = { t: now, bands: [0, 0, 0], beat: 0 };
  if (playing && analyser && bins) {
    analyser.getByteFrequencyData(bins);
    const energy = BANDS.map(([from, to]) => {
      let sum = 0;
      for (let i = from; i <= to; i++) sum += bins![i];
      return sum / ((to - from + 1) * 255);
    });
    for (let k = 0; k < 3; k++) {
      // Measured between the band's running average (the song's bed: the ring rests there)
      // and its recent peak (full light), so a dense, loud mix still has room to move.
      average[k] += (energy[k] - average[k]) * 0.02;
      peak[k] = Math.max(energy[k], peak[k] * 0.995, average[k] + 0.02);
      const shaped = Math.min(
        1,
        Math.max(0, (energy[k] - average[k]) / (peak[k] - average[k])),
      );
      level[k] +=
        (shaped - level[k]) * (shaped > level[k] ? ATTACK[k] : RELEASE[k]);
      sample.bands[k] = level[k];
    }
    // A kick is a sudden rise in bass well above its usual rises.
    const flux = Math.max(0, energy[0] - previousBass);
    previousBass = energy[0];
    fluxAverage += (flux - fluxAverage) * 0.03;
    if (flux > fluxAverage * 3 + 0.02 && now - lastBeat > MIN_BEAT_GAP) {
      lastBeat = now;
      sample.beat = Math.min(1, flux / (fluxAverage * 5 + 0.03));
    }
  } else {
    for (let k = 0; k < 3; k++) {
      level[k] *= 0.9;
      sample.bands[k] = level[k];
    }
  }
  history.push(sample);

  const context = analyser?.context as AudioContext | undefined;
  const latency =
    1000 * ((context?.outputLatency || 0) + (context?.baseLatency || 0));
  // Hand back the newest sample at least `latency` old. Older ones are dropped, keeping any
  // kick they carried, so no kick is lost when several samples come due in one frame.
  let beat = 0;
  while (history.length > 1 && history[1].t <= now - latency) {
    beat = Math.max(beat, history.shift()!.beat);
  }
  const current = history[0];
  if (current.t <= now - latency) {
    beat = Math.max(beat, current.beat);
    current.beat = 0;
  }
  return { bands: current.bands, beat };
}
