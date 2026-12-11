// The footer record's loudness, shared with the ring shader behind it.
// RecordPlayer connects its <audio> to an analyser on first play; FooterHeat reads the level
// each frame and fades the dots with it.

let analyser: AnalyserNode | null = null;
let bins: Uint8Array<ArrayBuffer> | null = null;
let playing = false;
let level = 0;
// Loudest recent reading, decaying slowly, and a running average of the song's energy.
let peak = 0.2;
let average = 0;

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

/**
 * How hard the song is hitting right now, 0 to 1: near 0 between beats, 1 on a strong kick.
 * Measured against the song's own recent average, so it follows the beat, not overall volume.
 * Snaps up on a hit, falls back quickly. 0 when paused.
 */
export function readRecordLevel(): number {
  let target = 0;
  if (playing && analyser && bins) {
    analyser.getByteFrequencyData(bins);
    // Bass (about 40 to 350 Hz: kick and bass) weighted over low mids (350 Hz to 1.7 kHz).
    let bass = 0;
    for (let i = 1; i <= 8; i++) bass += bins[i];
    let mid = 0;
    for (let i = 9; i <= 40; i++) mid += bins[i];
    const energy = (0.7 * bass) / (8 * 255) + (0.3 * mid) / (32 * 255);
    average += (energy - average) * 0.04;
    peak = Math.max(energy, peak * 0.995);
    const floor = average * 0.85;
    const range = Math.max(peak - floor, 0.02);
    const hit = Math.min(1, Math.max(0, (energy - floor) / range));
    // Square it, so only real hits light the dots fully.
    target = hit * hit;
  }
  level += (target - level) * (target > level ? 0.65 : 0.2);
  return level;
}

// Per-band state for readRecordBands: each band's running average, recent peak and output.
let bandAverage: Float32Array | null = null;
let bandPeak: Float32Array | null = null;
let bandLevel: Float32Array | null = null;

/**
 * The song split into `out.length` bands, log-spaced from about 90 Hz (band 0) to about 14 kHz
 * (the last), each 0 to 1. Like readRecordLevel, every band is measured against its own recent
 * average and peak, so quiet highs light up as readily as the bass. All fall to 0 when paused.
 */
export function readRecordBands(out: Float32Array) {
  const count = out.length;
  if (!bandLevel || bandLevel.length !== count) {
    bandAverage = new Float32Array(count);
    bandPeak = new Float32Array(count).fill(0.15);
    bandLevel = new Float32Array(count);
  }
  const live = playing && analyser && bins;
  if (live) analyser!.getByteFrequencyData(bins!);
  const top = bins ? Math.min(300, bins.length - 1) : 300;
  for (let k = 0; k < count; k++) {
    let target = 0;
    if (live) {
      // Edges from bin 2 (about 90 Hz) up, so the lowest bands are not all the same bin.
      const from = Math.floor(2 * Math.pow(top / 2, k / count));
      const to = Math.max(
        from,
        Math.floor(2 * Math.pow(top / 2, (k + 1) / count)) - 1,
      );
      let sum = 0;
      for (let i = from; i <= to; i++) sum += bins![i];
      const energy = sum / ((to - from + 1) * 255);
      bandAverage![k] += (energy - bandAverage![k]) * 0.05;
      bandPeak![k] = Math.max(energy, bandPeak![k] * 0.993);
      const floor = bandAverage![k] * 0.8;
      const range = Math.max(bandPeak![k] - floor, 0.03);
      const hit = Math.min(1, Math.max(0, (energy - floor) / range));
      target = hit * hit;
    }
    const level = bandLevel![k];
    bandLevel![k] = level + (target - level) * (target > level ? 0.6 : 0.18);
    out[k] = bandLevel![k];
  }
}
