import { onSettled, untrack } from "solid-js";
import { THEME_CHANGE_EVENT } from "@/lib/theme";

/*
 * The landing hero's backdrop: a rainbow ring laid in small glazed mosaic tiles, after the
 * rainbow-tiled station walls of Hong Kong. Seven bands, red outside to violet inside, wrap the
 * copy in a wide oval; the copy sits in its opening on clean ground. Band edges are ragged the way
 * hand-set mosaic is, every tile is fired a shade differently, loose grey tiles scatter outward
 * and thin out, a slow shimmer travels over the arch, and the glaze catches a lamp at the cursor.
 *
 * Plain WebGL with one fragment shader, no library. With an accent set, the accent becomes the
 * innermost band. It stops drawing off screen and in hidden tabs, draws one frame under reduced
 * motion, and leaves the canvas empty without WebGL, so the CSS glow behind it shows instead.
 */

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;     // canvas pixels, y up; far away when the cursor is elsewhere
uniform vec3 uAccent;
uniform float uUseAccent;
uniform float uDark;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

// Rainbow, outermost band first.
vec3 band(float i) {
  if (i < 1.0) return vec3(0.90, 0.22, 0.24);  // red
  if (i < 2.0) return vec3(0.97, 0.49, 0.16);  // orange
  if (i < 3.0) return vec3(0.98, 0.80, 0.22);  // yellow
  if (i < 4.0) return vec3(0.27, 0.72, 0.38);  // green
  if (i < 5.0) return vec3(0.13, 0.66, 0.80);  // cyan
  if (i < 6.0) return vec3(0.22, 0.38, 0.88);  // blue
  return mix(vec3(0.58, 0.32, 0.82), uAccent, uUseAccent);  // violet, or the accent
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float t = uTime;
  // Smaller tiles on narrower screens, so a full rainbow still fits.
  float size = clamp(uRes.x / uDpr / 60.0, 13.0, 22.0) * uDpr;
  float grout = 2.0 * uDpr;

  vec2 cell = floor(px / size);
  vec2 local = mod(px, size) - size * 0.5;
  vec2 hb = vec2(size * 0.5 - grout);
  float face = 1.0 - smoothstep(-0.8, 0.8, roundBox(local, hb, 2.5 * uDpr));
  vec2 centre = (cell + 0.5) * size;

  // A wide oval ring around the copy: the opening clears the headline, and the seven bands fill
  // the rest of the width out to the edges.
  vec2 o = vec2(uRes.x * 0.5, uRes.y * 0.80);
  float r0 = uRes.x * 0.30;
  float bw = uRes.x * 0.03;
  float rOut = r0 + bw * 7.0;
  vec2 rel = (centre - o) * vec2(1.0, 1.0 / 0.85);
  float dist = length(rel);
  // Ragged, hand-set edges: each tile's radius is nudged a little.
  float j = (hash(cell) - 0.5) * bw * 0.35;
  float k = (rOut - (dist + j)) / bw;            // 0 at the outer edge, 7 at the inner
  float inArch = step(0.0, k) * step(k, 7.0);

  float shade = 0.80 + 0.30 * hash(cell + 2.0);
  vec3 col = band(floor(k)) * shade;
  // Now and then a pale tile, like a repair.
  float odd = hash(cell + 5.0);
  col = odd > 0.985 ? mix(col, vec3(1.0), 0.5) : col;

  // A shimmer travels over the arch from one foot to the other, then rests.
  float ang = atan(-rel.y, rel.x);                              // 0 right, pi/2 bottom, pi left
  ang = ang < 0.0 ? ang + 6.28318 : ang;
  float sweep = fract(t * 0.06) * 7.5 - 0.6;                    // goes round, then rests
  float shimmer = exp(-pow((ang - sweep) / 0.35, 2.0));
  col *= 0.78 + 0.55 * shimmer;

  // Loose neutral tiles scatter outward from the arch and thin out; none inside it.
  float out_ = (dist - rOut) / (uRes.x * 0.12);
  float loose = step(0.0, out_) * step(hash(cell + 9.0), 0.55 * (1.0 - smoothstep(0.0, 1.0, out_)));
  vec3 grey = mix(vec3(0.20), vec3(0.80), 1.0 - uDark) * (0.75 + 0.5 * hash(cell + 4.0));
  // Near the arch the loose tiles borrow its colour.
  grey = mix(grey, band(0.0) * 0.6, 0.35 * (1.0 - smoothstep(0.0, 0.15, out_)));

  float lamp = exp(-pow(distance(px, uMouse) / (160.0 * uDpr), 2.0));
  vec2 uv = local / hb;
  float sheen = pow(max(0.0, 1.0 - length(uv - vec2(-0.35, 0.4))), 3.0);

  vec3 tile = inArch > 0.5 ? col : grey;
  float on = max(inArch, loose);
  tile *= 1.0 + lamp * 0.5;
  tile += vec3(1.0) * sheen * (0.08 + 0.3 * lamp + 0.15 * shimmer * inArch);

  float a = face * on * mix(0.9, 1.0, uDark) * (inArch > 0.5 ? 1.0 : mix(0.5, 0.35, uDark) + 0.4 * lamp);
  gl_FragColor = vec4(tile * a, a);
}`;


/** Any CSS colour as 0..1 RGB, resolved through the computed style and a 1px canvas. */
function rgb(expr: string): [number, number, number] {
  const el = document.createElement("span");
  el.style.color = expr;
  el.style.display = "none";
  document.body.append(el);
  const c = getComputedStyle(el).color;
  el.remove();
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  probe.fillStyle = c;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return [r! / 255, g! / 255, b! / 255];
}

export default function HeroShader(props: { class?: string }) {
  let canvas!: HTMLCanvasElement;
  const cls = untrack(() => props.class);

  onSettled(() => {
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes");
    const uDpr = u("uDpr");
    const uTime = u("uTime");
    const uMouse = u("uMouse");
    const uAccent = u("uAccent");
    const uUseAccent = u("uUseAccent");
    const uDark = u("uDark");

    let running = false;
    let raf = 0;
    let dpr = 1;
    const t0 = performance.now() - 30_000; // start mid-sweep

    // The lamp eases toward the cursor rather than snapping to it.
    const target = { x: -1e4, y: -1e4 };
    const lamp = { x: -1e4, y: -1e4 };

    const frame = (now: number) => {
      if (target.x < -1e3) Object.assign(lamp, target);
      else if (lamp.x < -1e3) Object.assign(lamp, target);
      else {
        lamp.x += (target.x - lamp.x) * 0.08;
        lamp.y += (target.y - lamp.y) * 0.08;
      }
      gl.uniform1f(uTime, still ? 30 : (now - t0) / 1000);
      gl.uniform2f(uMouse, lamp.x, lamp.y);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.setAttribute("data-ready", "");
    };
    const redraw = () => !running && frame(performance.now());

    const sync = () => {
      const root = document.documentElement;
      gl.uniform1f(uDark, root.classList.contains("dark") ? 1 : 0);
      gl.uniform1f(uUseAccent, root.hasAttribute("data-accent") ? 1 : 0);
      gl.uniform3fv(uAccent, rgb("var(--primary)"));
      redraw();
    };
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDpr, dpr);
      redraw();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      target.x = (e.clientX - r.left) * dpr;
      target.y = (r.bottom - e.clientY) * dpr;
    };
    const onLeave = () => Object.assign(target, { x: -1e4, y: -1e4 });

    const loop = (now: number) => {
      frame(now);
      raf = requestAnimationFrame(loop);
    };
    let visible = true;
    const start = () => {
      if (running || still || document.hidden || !visible) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible) start();
      else stop();
    });
    const onVis = () => (document.hidden ? stop() : start());
    const ro = new ResizeObserver(resize);

    sync();
    resize();
    io.observe(canvas);
    ro.observe(canvas);
    start();
    window.addEventListener(THEME_CHANGE_EVENT, sync);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener(THEME_CHANGE_EVENT, sync);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  });

  return <canvas ref={canvas} aria-hidden="true" class={cls} style={{ width: "100%", height: "100%" }} />;
}
