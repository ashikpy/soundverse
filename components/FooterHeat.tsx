"use client";

/*
 * The Soundverse mark through a heatmap material. Material adapted from Paper Shaders,
 * Apache License 2.0, https://github.com/paper-design/shaders.
 *
 * The mark becomes a signed distance field (computed once on the CPU), so its edges stay sharp
 * at any size, unlike Paper's own Heatmap, which rasterises the image to 1000px first.
 */

import { isRecordPlaying, readRecordFrame } from "@/lib/recordSignal";
import { useEffect, useRef, type CSSProperties } from "react";

// The hero shader's amber ramp (HeroWaves), stopping at the accent: the lighter cream steps
// flashed brighter than anything else on the page.
const AMBER_RAMP = ["#4a1f02", "#b85c06", "#fea306"];

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
#define PI 3.14159265359
#define TAU 6.28318530718
#define MATERIAL_OUTSIDE true
#define MATERIAL_REACH 0.3200
uniform sampler2D uField;
// The original logo's colour for each point of the field (amber at the top, through coral and
// pink, to purple and blue at the bottom); shown while the record plays.
uniform sampler2D uBrand;
// Party lights: how far the colours have moved round the palette; steps on each beat.
uniform float uParty;

// The logo's colours as a loop: amber, coral, pink, purple, blue, and back to amber.
vec3 partyColor(float t) {
  vec3 c0 = vec3(0.996, 0.639, 0.024);
  vec3 c1 = vec3(0.996, 0.322, 0.353);
  vec3 c2 = vec3(0.996, 0.247, 0.780);
  vec3 c3 = vec3(0.631, 0.357, 0.992);
  vec3 c4 = vec3(0.212, 0.478, 0.996);
  float x = fract(t) * 5.0;
  float f = smoothstep(0.0, 1.0, fract(x));
  if (x < 1.0) return mix(c0, c1, f);
  if (x < 2.0) return mix(c1, c2, f);
  if (x < 3.0) return mix(c2, c3, f);
  if (x < 4.0) return mix(c3, c4, f);
  return mix(c4, c0, f);
}
// The mark's diameter as a share of the canvas width (can be over 1: the mark overflows).
uniform float uMark;
// Entrance progress, 0 to 1: the dots grow in as a ripple from the centre outwards.
uniform float uIntro;
// Frame counter: reseeds the film grain every frame, as in the hero shader.
uniform float uSeed;
// The footer record: x is how far playback has faded in (0 to 1), y the song's loudness (0 to 1).
uniform vec2 uAudio;
// Visualiser: each logo dot's centre in field units (xy) and how hard its frequency band is
// hitting (z, 0 to 1). The centre dots carry the bass, the outer ring the highs.
uniform vec3 uDots[46];

// The band level at a point: the dots' levels, weighted towards the nearest dot, so each dot
// lights on its own and the glow between two dots blends their levels.
float dotEnergy(vec2 q) {
  float sum = 0.0;
  float total = 0.0;
  for (int i = 0; i < 46; i++) {
    vec2 v = q - uDots[i].xy;
    float d2 = dot(v, v);
    // Past this a dot's weight is under 1e-8: skip its exp, which most dots are for any pixel.
    if (d2 > 0.03) continue;
    float w = exp(-d2 / 0.0016);
    sum += uDots[i].z * w;
    total += w;
  }
  return total > 1e-6 ? sum / total : 0.0;
}
uniform vec2 uFieldScale;
uniform vec2 uResolution;
uniform float uTime;
uniform vec4 uMatP[8];
uniform vec4 uMatC[16];
uniform vec4 uSurface;
out vec4 outColor;
#define C_colors(k) uMatC[0 + (k)]
#define N_colors uMatP[0].x
#define C_base uMatC[10]
#define P_innerGlow uMatP[0].y
#define P_outerGlow uMatP[0].z
#define P_contour uMatP[0].w
#define P_angle uMatP[1].x
#define P_noise uMatP[1].y
#define P_speed uMatP[1].z

struct Surface {
  vec2 p;
  vec2 uv;
  vec2 frag;
  vec2 res;
  float unit;
  float px;
  float d;
  float aa;
  float cov;
  vec2 n;
  float slope;
  float time;
};

// Entrance: erode the mark so each dot starts at nothing and grows to full size, starting at the
// centre and reaching the outer ring last. Applied to every field read, so the glow stays in step.
float introErode(vec2 q) {
  if (uIntro >= 1.0) return 0.0;
  float k = clamp((uIntro * 1.7 - length(q) * 1.1) / 0.6, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  return (1.0 - k) * 0.16;
}

// Hover: the pointer in canvas pixels (y down) and its strength, 0 to 1, eased in and out.
uniform vec3 uCursor;
// The pointer in field units, set at the top of main().
vec2 g_cursor = vec2(0.0);
const float HOVER_R = 0.07;

// How close a point is to the pointer: 1 under it, falling off over about one dot's width.
float hoverAt(vec2 q) {
  if (uCursor.z < 0.001) return 0.0;
  vec2 v = q - g_cursor;
  return uCursor.z * exp(-dot(v, v) / (HOVER_R * HOVER_R));
}

// Visualiser: x is the kick's flash (1 on a kick, then decaying), y the mark's spin in radians.
uniform vec2 uKick;
// How much the dots under this pixel swell (field units, negative shrinks), set in main() from
// the music before the field is read, so the material's glow and edges follow the size.
float g_swell = 0.0;

float shapeAt(vec2 q) {
  // Dots near the pointer swell a little, read through every field lookup so glow follows.
  return texture(uField, q * uFieldScale + 0.5).r + introErode(q) - 0.006 * hoverAt(q) - g_swell;
}

const float m_box = 1.6;

float m_sst(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

float m_lst(float a, float b, float x) {
  return clamp((x - a) / (b - a), 0.0, 1.0);
}

float m_circle(vec2 uv, vec2 c, vec2 r) {
  return 1.0 - m_sst(r.x, r.y, length(uv - c));
}

float m_cdf(float x) {
  float y = x * 0.70710678;
  float y2 = y * y;
  float e = sqrt(1.0 - exp(-y2 * (1.27323954 + 0.147 * y2) / (1.0 + 0.147 * y2)));
  return 0.5 + 0.5 * sign(y) * e;
}

float m_shadow(vec2 uv, float t, float contour) {
  vec2 su = uv;
  float posY = mix(-1.0, 2.0, t);
  su.y -= 0.5;
  float grow = m_sst(0.0, 0.8, posY) * m_lst(1.4, 0.9, posY);
  su *= vec2(1.0, 1.0 + 1.5 * grow);
  su.y += 0.5;
  float outerR = 1.0 - 0.3 * (m_sst(0.1, 0.2, t) * (1.0 - m_sst(0.2, 0.5, t)));
  float s = m_circle(su, vec2(0.5, posY - 0.2), vec2(0.4, outerR));
  s = pow(s, 1.4) * 1.2;
  float pos = posY - uv.y;
  float flat_ = m_lst(-0.4, 0.0, pos) * (1.0 - m_sst(0.0, 1.2, pos));
  flat_ = pow(flat_, 3.0);
  s = mix(flat_, s, 1.0 - m_sst(0.0, 0.3, pos));
  float ang = -2.0 - t * TAU;
  float right = m_circle(uv, vec2(0.95 - 0.2 * cos(ang), 0.4 - 0.1 * sin(ang)), vec2(0.15, 0.3));
  s = mix(s, 0.0, right * m_sst(0.6, 0.7, t) * (1.0 - m_sst(0.8, 0.9, t)));
  float top = m_circle(uv, vec2(0.5, 0.19), vec2(0.05, 0.25));
  top += 2.0 * contour * m_circle(uv, vec2(0.5, 0.19), vec2(0.2, 0.5));
  top *= 0.55 * m_sst(0.2, 0.3, t) * (1.0 - m_sst(0.3, 0.45, t));
  s = mix(s, 0.0, top);
  float leaf = m_circle(uv, vec2(0.53, 0.13), vec2(0.08, 0.19));
  leaf = mix(leaf, 0.0, 1.0 - m_sst(0.4, 0.54, uv.x));
  leaf = mix(0.0, leaf, m_sst(0.0, 0.2, uv.y));
  leaf *= m_sst(0.5, 1.1, posY) * m_sst(1.5, 1.3, posY);
  s += leaf;
  float bottom = m_sst(0.0, 0.4, t) * (1.0 - m_sst(0.6, 0.8, t));
  s = mix(s, 0.0, bottom * m_circle(uv, vec2(0.52, 0.92), vec2(0.09, 0.25)));
  float drift = m_sst(0.0, 0.6, t) * (1.0 - m_sst(0.6, 1.0, t));
  s = mix(s, 0.5, m_circle(uv, vec2(0.0, 1.2 - 0.5 * drift), vec2(0.1, 0.3)));
  s = mix(s, 0.0, m_circle(uv, vec2(1.0, 0.5 + 0.5 * drift), vec2(0.1, 0.3)));
  float rise = m_sst(0.3, 0.4, t);
  s = mix(s, 1.0, m_circle(uv, vec2(0.95, 0.2 + 0.2 * rise * m_sst(0.7, 0.5, t)), vec2(0.07, 0.22)));
  s = mix(s, 1.0, m_circle(uv, vec2(0.95, 0.2 + 0.2 * rise * (1.0 - m_sst(0.5, 0.7, t))), vec2(0.07, 0.22)));
  s /= max(1e-4, m_sst(1.0, 0.85, uv.y));
  return min(s, 1.0);
}

// Per-pixel dither (interleaved gradient noise). The original sin hash on frag * 0.01 drew
// visible grain at footer size.
float m_hash(vec2 p) {
  return fract(52.9829189 * fract(dot(floor(p), vec2(0.06711056, 0.00583715))));
}

// Half-width of the dots' soft edge, in field units.
const float EDGE = 0.022;

vec4 material(Surface s) {
  vec2 tex = s.p / (1.75 * m_box) + 0.5;
  float t = 0.1 * s.time * P_speed - 0.3;
  float t1 = fract(t);
  float t2 = fract(t + 1.0 / 3.0);
  float t3 = fract(t + 2.0 / 3.0);
  float a = -P_angle * PI / 180.0;
  vec2 c = tex - 0.5;
  vec2 au = vec2(c.x * cos(a) - c.y * sin(a), c.x * sin(a) + c.y * cos(a)) + 0.5;

  // Soft edge, like the hero's heat: each dot fades out over EDGE field units either side of its
  // outline (about 35px at desktop footer size), and the grain in main() breaks the fade up.
  float shape = smoothstep(-EDGE, EDGE, s.d);
  float sigma = 0.15 * m_box;
  float r = sigma * 0.65;
  float soft = sigma * 0.9;
  float big = m_cdf(s.d / soft) * 0.2;
  big += m_cdf(shapeAt(s.p + vec2(r, 0.0)) / soft) * 0.2;
  big += m_cdf(shapeAt(s.p - vec2(r, 0.0)) / soft) * 0.2;
  big += m_cdf(shapeAt(s.p + vec2(0.0, r)) / soft) * 0.2;
  big += m_cdf(shapeAt(s.p - vec2(0.0, r)) / soft) * 0.2;
  float small = m_cdf(s.d / (0.004 * m_box));
  float outerBlur = shape * (1.0 - big);
  float innerBlur = (1.0 - shape) * big;
  float contour = (1.0 - shape) * small;

  float inner = 0.8 + 0.8 * innerBlur;
  inner = mix(inner, 0.0, m_shadow(au, t1, innerBlur));
  inner = mix(inner, 0.0, m_shadow(au, t2, innerBlur));
  inner = mix(inner, 0.0, m_shadow(au, t3, innerBlur));
  inner *= 2.0 * P_innerGlow;
  inner += P_contour * 2.0 * contour;
  // Floor: while the light sweep passes, a dot dims but stays readable instead of going black.
  inner = max(inner, 0.6);
  inner = min(1.0, inner) * (1.0 - shape);

  float band = fract(t1 * 3.0 - 0.1);
  float outer = 0.9 * pow(outerBlur, 0.8);
  float y = fract(au.y - band);
  outer *= 0.5 + m_sst(0.3, 0.65, y) * (1.0 - m_sst(0.65, 1.0, y));
  outer *= 5.0 * P_outerGlow * P_outerGlow;

  inner = pow(inner, 1.2);
  float heat = clamp(inner + outer, 0.0, 1.0);
  heat += (0.005 + 0.35 * P_noise) * (m_hash(s.frag) - 0.5);

  float n = N_colors;
  float mixer = heat * n;
  vec4 g = C_colors(0);
  g.rgb *= g.a;
  float fade = clamp(mixer, 0.0, 1.0);
  for (int i = 2; i <= 10; i++) {
    if (float(i) > n) break;
    float m = clamp(mixer - float(i - 1), 0.0, 1.0);
    vec4 k = C_colors(i - 1);
    k.rgb *= k.a;
    g = mix(g, k, m);
  }
  vec3 col = g.rgb * fade;
  float alpha = g.a * fade;
  float back = C_base.a * s.cov;
  col += C_base.rgb * back * (1.0 - alpha);
  alpha += back * (1.0 - alpha);
  col += 0.02 * alpha * (m_hash(s.frag + 7.0) - 0.5);
  if (alpha < 1e-4) return vec4(0.0);
  return vec4(col / alpha, alpha);
}

// Film grain, the hero shader's speckle: white noise per device pixel, new every frame.
uint g_hashu(uint x) {
  x ^= x >> 16u; x *= 0x7feb352du;
  x ^= x >> 15u; x *= 0x846ca68bu;
  x ^= x >> 16u; return x;
}
float g_speckle(vec2 p, float seed) {
  ivec2 c = ivec2(floor(p));
  uint h = g_hashu(uint(c.x) * 0x9e3779b9u ^ g_hashu(uint(c.y) + 0x7f4a7c15u + uint(seed) * 0x632be5abu));
  return float(h) / 4294967295.0;
}
// Same strength as the hero (Heatwave's default grain).
const float GRAIN = 0.25;

void main() {
  // The field is the mark plus a 0.3 margin on each side (1.6x its size), so the mark spans
  // 2 / 1.6 = 1.25 units; size a unit so that span is uMark of the canvas width.
  // While playing, the whole mark punches in a little on each kick and turns slowly.
  float unit = uResolution.x * uMark / 1.25 * (1.0 + 0.045 * uKick.x * uAudio.x);
  vec2 frag = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  float cs = cos(uKick.y);
  float sn = sin(uKick.y);
  mat2 spin = mat2(cs, -sn, sn, cs);
  vec2 p = spin * ((frag - uResolution * 0.5) / unit);
  g_cursor = spin * ((uCursor.xy - uResolution * 0.5) / unit);
  float px = 1.0 / unit;
  // Far from every dot even the largest swell shows nothing: skip the music lookup there.
  float d = shapeAt(p);
  if (d >= MATERIAL_REACH + 0.03) {
    outColor = vec4(0.0);
    return;
  }
  // Each dot follows its ring's band (inner bass, middle mids, outer highs) and the ripples
  // passing through it: loud dots swell, quiet ones shrink.
  float energy = dotEnergy(p);
  g_swell = uAudio.x * (energy - 0.4) * 0.028;
  d = shapeAt(p);
  float aa = clamp(length(vec2(dFdx(d), dFdy(d))), px * 0.5, px * 1.5);
  Surface s;
  s.p = p;
  s.uv = frag / uResolution;
  s.frag = frag;
  s.res = uResolution;
  s.unit = unit;
  s.px = px;
  s.d = d;
  s.aa = aa;
  s.cov = 1.0 - smoothstep(-EDGE, EDGE, d);
  s.slope = 0.0;
  s.n = vec2(0.0);
  s.time = uTime;

  // Far from every dot nothing shows (the material only reaches MATERIAL_REACH out), so skip
  // the material and its five field lookups for the black between dots.
  if (d >= MATERIAL_REACH && s.cov <= 0.0) {
    outColor = vec4(0.0);
    return;
  }
  vec4 m = material(s);
  float reach = 1.0 - smoothstep(MATERIAL_REACH * 0.55, MATERIAL_REACH, d);
  float a = clamp(MATERIAL_OUTSIDE ? m.a * max(reach, s.cov) : m.a * s.cov, 0.0, 1.0);
  // Dissolve the soft edge into specks, as the hero's ramp does: jitter the opacity hardest
  // where it is halfway, and not at all inside the dot or out in the black.
  float jitter = g_speckle(gl_FragCoord.xy + 13.0, uSeed) - 0.5;
  a = clamp(a + jitter * 4.0 * a * (1.0 - a) * 0.9, 0.0, 1.0);
  // Grain only where the dots are, so the black around them stays clean, as in the hero.
  float speck = (g_speckle(gl_FragCoord.xy, uSeed) - 0.5) * GRAIN;
  // While the record plays, each dot's opacity follows its energy, and a kick flashes the
  // whole mark brighter. Paused, they stay as they were.
  float flash = uKick.x * uAudio.x;
  a *= mix(1.0, 0.12 + 0.88 * energy, uAudio.x);
  a = min(1.0, a * (1.0 + 0.5 * flash));
  // While playing, each dot takes its colour from the original logo, keeping the material's
  // shading: the heat colour's brightness scales the brand colour.
  vec3 heat = clamp(m.rgb, 0.0, 1.0);
  // Party lights: every dot shows its own colour from the logo's palette, and the whole set
  // moves along the palette on each beat.
  float slot = texture(uBrand, p * uFieldScale + 0.5).a;
  vec3 brand = partyColor(slot + uParty);
  float shade = dot(heat, vec3(0.2126, 0.7152, 0.0722)) / 0.55;
  heat = mix(heat, clamp(brand * shade, 0.0, 1.0), uAudio.x);
  // Dots near the pointer warm toward cream.
  vec3 lit = mix(heat, vec3(1.0, 0.88, 0.62), 0.45 * hoverAt(p));
  lit = mix(lit, vec3(1.0), 0.25 * flash);
  vec3 col = (lit + speck) * a;
  outColor = vec4(clamp(col, 0.0, a), a);
}
`;

const toRgba = (value: string): number[] => {
  const hex = String(value || "#ffffff").replace("#", "");
  const full =
    hex.length <= 4
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  const channel = (i: number) => parseInt(full.slice(i, i + 2), 16) / 255;
  return [
    channel(0),
    channel(2),
    channel(4),
    full.length >= 8 ? channel(6) : 1,
  ];
};

// One pass of the Felzenszwalb squared distance transform along a row or column.
const solve = (
  grid: Float64Array,
  offset: number,
  stride: number,
  length: number,
  f: Float64Array,
  v: Int32Array,
  z: Float64Array,
) => {
  for (let i = 0; i < length; i++) f[i] = grid[offset + i * stride];
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < length; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < length; q++) {
    while (z[k + 1] < q) k++;
    grid[offset + q * stride] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
};

const distances = (grid: Float64Array, width: number, height: number) => {
  const size = Math.max(width, height);
  const f = new Float64Array(size);
  const v = new Int32Array(size);
  const z = new Float64Array(size + 1);
  for (let x = 0; x < width; x++) solve(grid, x, width, height, f, v, z);
  for (let y = 0; y < height; y++) solve(grid, y * width, 1, width, f, v, z);
};

// Length of the entrance ripple.
const INTRO_MS = 2200;

type Field = { data: Float32Array; width: number; height: number };

// Rasterise the mark's alpha and turn it into a signed distance field (negative inside).
// Margin added on each side of the mark in the field, as a share of its long side.
const PAD = 0.3;

// Centre (x, y, in the mark's 538 x 553 viewBox) and colour of each dot in the original colour
// logo, soundverse.ai/assets/soundverse_horizontal_colour.svg.
const BRAND_DOTS: [number, number, string][] = [
  [268.2, 33.1, "#fea306"],
  [96.6, 111.4, "#fd9413"],
  [146.6, 166.2, "#fd673d"],
  [174.1, 55.2, "#fd9410"],
  [200.6, 125.8, "#fd9210"],
  [268.2, 109.3, "#fe9a0d"],
  [335.9, 125.8, "#fd8f13"],
  [362.2, 55.3, "#fe7c2b"],
  [390.2, 166.2, "#fd5851"],
  [440.1, 111.4, "#fe4b71"],
  [33.4, 284.5, "#fd5462"],
  [49.8, 191.4, "#fd9312"],
  [112.8, 224.2, "#fd545b"],
  [165.3, 245.4, "#fe4e62"],
  [187.5, 206.0, "#fd6245"],
  [223.8, 179.4, "#fd861a"],
  [267.9, 168.7, "#fe950c"],
  [313.5, 179.2, "#ff8e11"],
  [349.2, 206.1, "#fd673c"],
  [371.5, 244.9, "#fe525a"],
  [424.0, 224.6, "#fd496f"],
  [487.0, 191.4, "#fe43be"],
  [503.6, 284.4, "#f54aec"],
  [53.6, 373.0, "#fe4781"],
  [105.5, 289.5, "#fd468e"],
  [123.5, 353.9, "#fc42bb"],
  [161.9, 291.8, "#fd458d"],
  [167.3, 406.6, "#f952f0"],
  [175.2, 336.0, "#fd41c7"],
  [208.6, 368.2, "#f953f3"],
  [249.7, 386.2, "#ed4ff9"],
  [289.5, 386.3, "#e14ff8"],
  [328.3, 368.2, "#ef4af3"],
  [361.4, 335.9, "#fe3fc7"],
  [369.8, 406.8, "#b25afc"],
  [375.0, 291.8, "#fe428c"],
  [414.0, 354.0, "#dc4fee"],
  [431.6, 289.4, "#fd3fac"],
  [483.4, 372.9, "#a15bfd"],
  [104.5, 449.8, "#fe43ad"],
  [184.7, 498.1, "#dc51f7"],
  [230.5, 439.5, "#cb53fc"],
  [268.8, 519.4, "#7864fd"],
  [305.8, 439.4, "#975efd"],
  [352.0, 498.2, "#367afe"],
  [432.4, 449.7, "#4e72fe"],
];
const BRAND_VIEW = { w: 538, h: 553 };

// The mark is three rings of dots: small ones round the centre, medium ones, and large ones
// outside. Each ring is one frequency band and lights as a whole: the inner ring the bass, the
// middle ring the mids and vocals, the outer ring the highs. Radii are from the colour logo,
// in BRAND_DOTS order.
const DOT_RADII = [
  33.1, 33.2, 24.0, 33.2, 23.8, 24.2, 23.9, 33.2, 24.2, 33.4, 33.4, 33.5, 23.3,
  15.4, 15.3, 15.1, 15.0, 15.1, 15.2, 14.9, 23.5, 33.8, 33.6, 33.5, 23.6, 23.9,
  15.6, 24.4, 15.5, 15.0, 15.3, 15.1, 15.1, 15.3, 24.1, 15.3, 24.0, 23.7, 33.5,
  33.6, 33.3, 24.4, 33.4, 24.5, 33.4, 33.5,
];
const DOT_BANDS = DOT_RADII.map((r) => (r < 20 ? 0 : r < 29 ? 1 : 2));

// Beat ripples: each beat sends a wave out from the mark's centre, lighting each dot as it
// passes. Distance of each dot from the centre, in viewBox units.
const DOT_DIST = BRAND_DOTS.map(([x, y]) =>
  Math.hypot(x - BRAND_VIEW.w / 2, y - BRAND_VIEW.h / 2),
);
// How fast the wave travels (viewBox units per ms: centre to outer ring in about 0.45 s), how
// wide its crest is, and where it has faded out.
const RIPPLE_SPEED = 0.65;
const RIPPLE_WIDTH = 55;
const RIPPLE_END = 380;

// A small RGBA texture over the same area as the field, each texel blending the nearest logo
// dots' colours, so a dot shows its own colour and the glow between dots shades smoothly.
const brandColors = (field: Field) => {
  const pad = Math.round(1000 * PAD);
  const markW = field.width - pad * 2;
  const markH = field.height - pad * 2;
  const width = 128;
  const height = Math.round((width * field.height) / field.width);
  // Each dot also gets its own place on the party palette, spread by the golden ratio so
  // neighbouring dots land on different colours.
  const dots = BRAND_DOTS.map(([x, y, hex], index) => {
    const n = parseInt(hex.slice(1), 16);
    const slot = ((index * 0.618034) % 1) * 255;
    return [x, y, (n >> 16) & 255, (n >> 8) & 255, n & 255, slot];
  });
  const data = new Uint8Array(width * height * 4);
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const x =
        ((((i + 0.5) / width) * field.width - pad) / markW) * BRAND_VIEW.w;
      const y =
        ((((j + 0.5) / height) * field.height - pad) / markH) * BRAND_VIEW.h;
      let r = 0;
      let g = 0;
      let b = 0;
      let total = 0;
      let slot = 0;
      for (const [dx, dy, dr, dg, db, ds] of dots) {
        const d2 = (x - dx) ** 2 + (y - dy) ** 2 + 1;
        const w = 1 / (d2 * d2);
        r += dr * w;
        g += dg * w;
        b += db * w;
        slot += ds * w;
        total += w;
      }
      const o = (j * width + i) * 4;
      data[o] = r / total;
      data[o + 1] = g / total;
      data[o + 2] = b / total;
      data[o + 3] = slot / total;
    }
  }
  return { data, width, height };
};

const loadField = (src: string) =>
  new Promise<Field>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const long = 1000;
      const ratio = image.width / image.height || 1;
      const markW = Math.round(ratio >= 1 ? long : long * ratio);
      const markH = Math.round(ratio >= 1 ? long / ratio : long);
      // Empty margin around the mark, so the field never ends at a dot's edge: past the texture
      // the sampler repeats its border, which drew streaks out of dots that touched it.
      const pad = Math.round(long * PAD);
      const width = markW + pad * 2;
      const height = markH + pad * 2;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return reject(new Error("no 2d context"));
      context.drawImage(image, pad, pad, markW, markH);
      const pixels = context.getImageData(0, 0, width, height).data;
      const outer = new Float64Array(width * height);
      const inner = new Float64Array(width * height);
      for (let i = 0; i < width * height; i++) {
        const a = pixels[i * 4 + 3] / 255;
        const edge = 0.5 - a;
        outer[i] = a >= 1 ? 0 : a <= 0 ? 1e20 : edge > 0 ? edge * edge : 0;
        inner[i] = a <= 0 ? 0 : a >= 1 ? 1e20 : edge < 0 ? edge * edge : 0;
      }
      distances(outer, width, height);
      distances(inner, width, height);
      const unit = Math.min(width, height) / 2;
      const data = new Float32Array(width * height);
      for (let i = 0; i < data.length; i++)
        data[i] = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / unit;
      resolve({ data, width, height });
    };
    image.onerror = reject;
    image.src = src;
  });

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

type Props = {
  src?: string;
  className?: string;
  style?: CSSProperties;
  colors?: string[];
  base?: string;
  innerGlow?: number;
  outerGlow?: number;
  contour?: number;
  angle?: number;
  noise?: number;
  speed?: number;
};

export default function FooterHeat({
  src = "/soundverse-mark.svg",
  className,
  style,
  colors = AMBER_RAMP,
  base = "#000000",
  innerGlow = 0.5,
  outerGlow = 0,
  contour = 0.5,
  angle = 0,
  noise = 0,
  speed = 0.5,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useRef({
    colors,
    base,
    innerGlow,
    outerGlow,
    contour,
    angle,
    noise,
    speed,
  });
  useEffect(() => {
    settings.current = {
      colors,
      base,
      innerGlow,
      outerGlow,
      contour,
      angle,
      noise,
      speed,
    };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!canvas || !gl) return undefined;
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const texture = gl.createTexture();
    const brandTexture = gl.createTexture();
    let field: Field | null = null;
    let frame = 0;
    let alive = true;
    let visible = false;
    let mark = 0.75;
    const started = performance.now();
    let introStart: number | null = null;
    let grainFrame = 0;
    let playMix = 0;
    const dotUniform = new Float32Array(BRAND_DOTS.length * 3);
    let party = 0;
    let kick = 0;
    let spin = 0;
    let spinTarget = 0;
    let partyTarget = 0;
    let ripples: { start: number; strength: number }[] = [];
    // Pointer in CSS pixels relative to the canvas: current (x, y, z) and target (tx, ty, tz).
    const hover = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
    // The canvas sits behind the footer's content, so listen on its parent.
    const area = canvas.parentElement ?? canvas;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      hover.tx = e.clientX - rect.left;
      hover.ty = e.clientY - rect.top;
      // Jump to the pointer on entry, so the glow does not slide in from the last spot.
      if (hover.z < 0.01) {
        hover.x = hover.tx;
        hover.y = hover.ty;
      }
      hover.tz = 1;
    };
    const onLeave = () => {
      hover.tz = 0;
    };
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const pack = (o: typeof settings.current) => {
      const params = new Float32Array(32);
      const palette = new Float32Array(64);
      const list = o.colors.slice(0, 10);
      list.forEach((value, index) => palette.set(toRgba(value), index * 4));
      params[0] = list.length;
      palette.set(toRgba(o.base), 40);
      params[1] = o.innerGlow;
      params[2] = o.outerGlow;
      params[3] = o.contour;
      params[4] = o.angle;
      params[5] = o.noise;
      params[6] = o.speed;
      return { params, palette };
    };

    const render = (now: number) => {
      frame = 0;
      if (!field || !visible) return;
      frame = requestAnimationFrame(render);
      // 1.5x on Retina: the dots' edges are soft and grainy now, so 2x bought nothing visible and
      // cost 1.8x the pixels.
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        // Mark size comes from the --mark CSS variable, so breakpoints can change it.
        mark =
          parseFloat(getComputedStyle(canvas).getPropertyValue("--mark")) ||
          0.75;
      }
      const { params, palette } = pack(settings.current);
      const fieldUnit = Math.min(field.width, field.height) / 2;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uniform("uResolution"), width, height);
      gl.uniform1f(uniform("uMark"), mark);
      gl.uniform2f(
        uniform("uFieldScale"),
        fieldUnit / field.width,
        fieldUnit / field.height,
      );
      gl.uniform1f(uniform("uTime"), (now - started) / 1000);
      // The entrance starts the first frame the footer is on screen with the field ready.
      if (introStart === null) introStart = now;
      const intro = reduced ? 1 : Math.min(1, (now - introStart) / INTRO_MS);
      gl.uniform1f(uniform("uIntro"), intro);
      gl.uniform1f(uniform("uSeed"), ++grainFrame);
      // Fade the song reaction in and out over about half a second, so play and pause do not snap.
      playMix += ((isRecordPlaying() ? 1 : 0) - playMix) * 0.06;
      // The song as heard: three ring levels and any kick, delayed to match the speakers.
      const { bands: bandLevels, beat } = readRecordFrame(now);
      // On each kick the colours glide one place along the palette and a ripple starts from
      // the centre; between kicks the colours drift very slowly.
      if (isRecordPlaying()) {
        if (beat > 0) {
          partyTarget += 0.2;
          if (!reduced)
            ripples.push({ start: now, strength: 0.6 + 0.4 * beat });
        }
        partyTarget += 0.0003;
      }
      party += (partyTarget - party) * 0.08;
      // Kick flash and zoom: full on a kick, gone in about a quarter of a second. The mark
      // turns slowly while playing and is nudged round a little on each kick.
      kick = reduced ? 0 : Math.max(kick * 0.86, beat);
      if (!reduced) spinTarget += playMix * 0.0025 + beat * 0.05;
      // Paused, it settles back upright (the nearest whole turn).
      if (!isRecordPlaying())
        spinTarget = Math.round(spinTarget / (Math.PI * 2)) * Math.PI * 2;
      spin += (spinTarget - spin) * 0.12;
      gl.uniform2f(uniform("uKick"), kick, spin);
      ripples = ripples.filter(
        (r) => (now - r.start) * RIPPLE_SPEED < RIPPLE_END + RIPPLE_WIDTH,
      );
      {
        const pad = Math.round(1000 * PAD);
        const markW = field.width - pad * 2;
        const markH = field.height - pad * 2;
        BRAND_DOTS.forEach(([x, y], i) => {
          dotUniform[i * 3] =
            (pad + (x / BRAND_VIEW.w) * markW - field!.width / 2) / fieldUnit;
          dotUniform[i * 3 + 1] =
            (pad + (y / BRAND_VIEW.h) * markH - field!.height / 2) / fieldUnit;
          // The ring's own band, or a passing ripple's crest, whichever is brighter. The
          // ripple weakens as it spreads.
          let wave = 0;
          for (const r of ripples) {
            const front = (now - r.start) * RIPPLE_SPEED;
            const off = (DOT_DIST[i] - front) / RIPPLE_WIDTH;
            const fade = 1 - 0.45 * Math.min(1, front / RIPPLE_END);
            wave = Math.max(wave, r.strength * fade * Math.exp(-off * off));
          }
          dotUniform[i * 3 + 2] = Math.max(bandLevels[DOT_BANDS[i]], wave);
        });
      }
      gl.uniform3fv(uniform("uDots"), dotUniform);
      gl.uniform1f(uniform("uParty"), party);
      gl.uniform2f(uniform("uAudio"), reduced ? 0 : playMix, bandLevels[0]);
      // Ease the hover toward the pointer, and in or out as it enters or leaves.
      hover.x += (hover.tx - hover.x) * 0.2;
      hover.y += (hover.ty - hover.y) * 0.2;
      hover.z += (hover.tz - hover.z) * 0.08;
      gl.uniform3f(
        uniform("uCursor"),
        hover.x * ratio,
        hover.y * ratio,
        hover.z,
      );
      gl.uniform4fv(uniform("uMatP"), params);
      gl.uniform4fv(uniform("uMatC"), palette);
      gl.uniform4f(uniform("uSurface"), 0.04, 0, 0, 0);
      gl.uniform1i(uniform("uField"), 0);
      gl.uniform1i(uniform("uBrand"), 1);
      gl.clearColor(0, 0, 0, 0);
      // Shade only the part of the canvas on screen (plus a margin for fast scrolls): the ring
      // block is taller than the viewport, and the rest was costing as much again per frame.
      const rect = canvas.getBoundingClientRect();
      const margin = 120;
      const top = Math.max(0, -rect.top - margin);
      const bottom = Math.min(
        rect.height,
        window.innerHeight - rect.top + margin,
      );
      if (bottom <= top) return;
      const scale = height / rect.height;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(
        0,
        Math.floor((rect.height - bottom) * scale),
        width,
        Math.ceil((bottom - top) * scale),
      );
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    let requested = false;
    const load = () => {
      requested = true;
      loadField(src)
        .then((result) => {
          if (!alive) return;
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.R16F,
            result.width,
            result.height,
            0,
            gl.RED,
            gl.FLOAT,
            result.data,
          );
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          const brand = brandColors(result);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, brandTexture);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA8,
            brand.width,
            brand.height,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            brand.data,
          );
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.activeTexture(gl.TEXTURE0);
          field = result;
          start();
        })
        .catch(() => {});
    };

    // Build the field (a few hundred ms of work) only as the footer nears the screen, and
    // animate only while it is on screen.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !requested) {
          load();
          near.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);

    return () => {
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      alive = false;
      io.disconnect();
      near.disconnect();
      cancelAnimationFrame(frame);
      gl.deleteTexture(texture);
      gl.deleteTexture(brandTexture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        display: "block",
        ...style,
      }}
    />
  );
}
