"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * Heat trail for the section title. The cursor leaves heat on the letters; heated letters take an
 * ember-to-amber ramp (hotter in their thick middles, darker at the rim) and soften at the edges,
 * then cool back to plain text. Drawn in WebGL over the real text, which stays in the DOM.
 */

const PAD = 40; // room around the title for the soft halo of heated letters
const TRAIL = 16; // cursor samples kept
const SIGMA = 58; // px: how wide a sample spreads heat
const COOL = 0.22; // s: how fast heat fades

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D uSharp;
uniform sampler2D uSoft;
uniform vec2 uSize;
uniform vec3 uTrail[${TRAIL}];
uniform float uSigma;
uniform float uCool;

// The hero shader's amber ramp (HeroWaves AMBER_RAMP): #4a1f02 #b85c06 #fea306 #ffdc8f #fff8ec.
vec3 ramp(float v) {
  vec3 c0 = vec3(0.290, 0.122, 0.008);
  vec3 c1 = vec3(0.722, 0.361, 0.024);
  vec3 c2 = vec3(0.996, 0.639, 0.024);
  vec3 c3 = vec3(1.000, 0.863, 0.561);
  vec3 c4 = vec3(1.000, 0.973, 0.925);
  if (v < 0.35) return mix(c0, c1, v / 0.35);
  if (v < 0.65) return mix(c1, c2, (v - 0.35) / 0.30);
  if (v < 0.88) return mix(c2, c3, (v - 0.65) / 0.23);
  return mix(c3, c4, (v - 0.88) / 0.12);
}

void main() {
  vec2 st = vec2(uv.x, 1.0 - uv.y);
  vec2 px = st * uSize;
  float sum = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec3 t = uTrail[i];
    vec2 d = px - t.xy;
    sum += exp(-dot(d, d) / (2.0 * uSigma * uSigma)) * exp(-t.z / uCool);
  }
  float heat = 1.0 - exp(-sum * 1.4);

  float sharp = texture2D(uSharp, st).a;
  float soft = texture2D(uSoft, st).a;
  float depth = smoothstep(0.45, 0.9, soft);

  float shape = max(sharp, smoothstep(0.2, 0.7, soft) * heat * 0.7);
  float v = heat * mix(0.5, 1.0, depth);
  float a = shape * smoothstep(0.03, 0.3, heat);
  gl_FragColor = vec4(ramp(v) * a, a);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

function texture(gl: WebGLRenderingContext, unit: number) {
  const t = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

export function TitleHeat({
  target,
}: {
  target: RefObject<HTMLElement | null>;
}) {
  const hostRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const title = target.current;
    const host = hostRef.current;
    if (!title || !host) return;
    const ok =
      matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ok) return;

    // WebGL is only set up the first time the cursor reaches the title, not on page load.
    const setup = (): (() => void) | undefined => {
      // A fresh canvas per mount: a context lost in cleanup can't be reused.
      const canvas = document.createElement("canvas");
      host.appendChild(canvas);
      const gl = canvas.getContext("webgl", {
        premultipliedAlpha: true,
        alpha: true,
      });
      if (!gl) {
        canvas.remove();
        return;
      }

      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        canvas.remove();
        return;
      }
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const sharpTex = texture(gl, 0);
      const softTex = texture(gl, 1);
      gl.uniform1i(gl.getUniformLocation(prog, "uSharp"), 0);
      gl.uniform1i(gl.getUniformLocation(prog, "uSoft"), 1);
      gl.uniform1f(gl.getUniformLocation(prog, "uSigma"), SIGMA);
      gl.uniform1f(gl.getUniformLocation(prog, "uCool"), COOL);
      const uSize = gl.getUniformLocation(prog, "uSize");
      const uTrail = gl.getUniformLocation(prog, "uTrail");

      const sharp = document.createElement("canvas");
      const soft = document.createElement("canvas");
      let w = 0;
      let h = 0;

      // Mask: draw every letter where the browser laid it out, so the heat lines up with the text.
      const buildMask = () => {
        const box = title.getBoundingClientRect();
        w = Math.round(box.width) + PAD * 2;
        h = Math.round(box.height) + PAD * 2;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = sharp.width = soft.width = Math.round(w * dpr);
        canvas.height = sharp.height = soft.height = Math.round(h * dpr);
        canvas.style.display = "block";
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;

        const ctx = sharp.getContext("2d")!;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#fff";
        for (const el of title.querySelectorAll<HTMLElement>("[data-eq]")) {
          const cs = getComputedStyle(el);
          ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          const ch = (el.textContent ?? "").toUpperCase();
          const m = ctx.measureText(ch);
          const r = el.getBoundingClientRect();
          const asc = m.fontBoundingBoxAscent;
          const desc = m.fontBoundingBoxDescent;
          const x = r.left - box.left + PAD;
          const y = r.top - box.top + PAD + (r.height - (asc + desc)) / 2 + asc;
          ctx.fillText(ch, x, y);
        }

        const sctx = soft.getContext("2d")!;
        sctx.setTransform(1, 0, 0, 1, 0, 0);
        sctx.clearRect(0, 0, soft.width, soft.height);
        sctx.filter = `blur(${Math.round(4 * dpr)}px)`;
        sctx.drawImage(sharp, 0, 0);
        sctx.filter = "none";

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sharpTex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          sharp,
        );
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, softTex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          soft,
        );
        gl.uniform2f(uSize, w, h);
      };

      // Trail of cursor samples: x, y (px in canvas space) and the time they were laid.
      const pts: { x: number; y: number; t: number }[] = [];
      const data = new Float32Array(TRAIL * 3);
      let raf = 0;

      const draw = () => {
        const now = performance.now();
        let live = false;
        for (let i = 0; i < TRAIL; i++) {
          const p = pts[i];
          const age = p ? (now - p.t) / 1000 : 99;
          if (age < COOL * 5) live = true;
          data[i * 3] = p ? p.x : -9999;
          data[i * 3 + 1] = p ? p.y : -9999;
          data[i * 3 + 2] = age;
        }
        gl.uniform3fv(uTrail, data);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        raf = live ? requestAnimationFrame(draw) : 0;
      };

      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const last = pts[0];
        if (last && Math.hypot(last.x - x, last.y - y) < 6) {
          last.t = performance.now();
        } else {
          pts.unshift({ x, y, t: performance.now() });
          if (pts.length > TRAIL) pts.pop();
        }
        if (!raf) raf = requestAnimationFrame(draw);
      };

      let ready = false;
      document.fonts.ready.then(() => {
        ready = true;
        buildMask();
      });
      const ro = new ResizeObserver(() => ready && buildMask());
      ro.observe(title);
      title.addEventListener("pointermove", onMove);
      return () => {
        ro.disconnect();
        title.removeEventListener("pointermove", onMove);
        cancelAnimationFrame(raf);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    };

    let teardown: (() => void) | undefined;
    const start = () => {
      title.removeEventListener("pointerenter", start);
      teardown = setup();
    };
    title.addEventListener("pointerenter", start);
    return () => {
      title.removeEventListener("pointerenter", start);
      teardown?.();
    };
  }, [target]);

  return (
    <span
      ref={hostRef}
      aria-hidden="true"
      className="title-heat pointer-events-none absolute"
      style={{ left: -PAD, top: -PAD }}
    />
  );
}
