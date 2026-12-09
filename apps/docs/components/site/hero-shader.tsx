import { onSettled, untrack } from "solid-js";
import { THEME_CHANGE_EVENT } from "@/lib/theme";

/*
 * The landing hero's backdrop: a wall of small glazed mosaic tiles, after the rainbow-tiled
 * walls of underground stations. Bands of colour in rainbow order lean and sway along the wall and
 * dissolve into each other tile by tile;
 * every tile is fired a shade differently, a darker band runs every few courses, the glaze catches
 * a lamp that follows the cursor, and now and then a light passes along it like a train.
 *
 * Plain WebGL with one fragment shader, no library. With an accent set, the accent joins the
 * palette. It stops drawing off
 * screen and in hidden tabs, draws one frame under reduced motion, and leaves the canvas empty
 * without WebGL, so the CSS glow behind it shows instead.
 */

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;     // canvas pixels, y up; far away when the cursor is elsewhere
uniform vec3 uAccent;    // joins the palette when an accent is set
uniform float uUseAccent;
uniform float uDark;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

// Glazed tiles in rainbow order, one colour per band along the wall.
vec3 zone(float i) {
  i = mod(i, 7.0);
  if (i < 1.0) return vec3(0.88, 0.20, 0.22);  // red
  if (i < 2.0) return vec3(0.96, 0.47, 0.14);  // orange
  if (i < 3.0) return vec3(0.98, 0.78, 0.20);  // yellow
  if (i < 4.0) return vec3(0.26, 0.70, 0.36);  // green
  if (i < 5.0) return vec3(0.12, 0.64, 0.78);  // cyan
  if (i < 6.0) return vec3(0.20, 0.36, 0.86);  // blue
  return vec3(0.56, 0.30, 0.80);               // violet
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float size = 24.0 * uDpr;
  float grout = 2.0 * uDpr;
  float t = uTime;

  // The wall slides slowly, like the view from a carriage pulling in.
  vec2 wp = px + vec2(t * 8.0 * uDpr, 0.0);
  vec2 cell = floor(wp / size);
  vec2 local = mod(wp, size) - size * 0.5;
  vec2 hb = vec2(size * 0.5 - grout);
  float d = roundBox(local, hb, 2.5 * uDpr);
  float face = 1.0 - smoothstep(-0.8, 0.8, d);

  // Zones run along the wall, with a ragged mosaic edge: near a boundary, tiles pick the
  // neighbouring colour at random, so one colour dissolves into the next.
  // Bands lean and sway like a ribbon, so the rainbow flows rather than standing in columns.
  float zoneW = 11.0;                                   // tiles per band
  float zx = cell.x / zoneW + cell.y * 0.06 + 0.45 * sin(cell.y * 0.22 + t * 0.25) + 0.2 * sin(cell.x * 0.05 - t * 0.15);
  float zi = floor(zx);
  float f = fract(zx);
  float r1 = hash(cell);
  float spill = smoothstep(0.5, 1.0, f);
  float zid = r1 < spill ? zi + 1.0 : zi;
  vec3 base = zone(zid);
  base = mix(base, uAccent, uUseAccent * step(0.5, hash(vec2(zid, 9.0))) * 0.9);

  // Every tile is fired a little differently: shade and a touch of hue drift.
  float shade = 0.78 + 0.34 * hash(cell + 2.0);
  base *= shade;
  // A few odd tiles: paler or darker, the way repaired walls look.
  float odd = hash(cell + 5.0);
  base = odd > 0.965 ? mix(base, vec3(0.95), 0.55) : odd < 0.03 ? base * 0.55 : base;

  // A station band: a darker course every so often.
  float band = step(mod(cell.y, 13.0), 0.5);
  base *= mix(1.0, 0.55, band);

  // Glaze: a soft overhead light, a sheen down each tile, and a lamp at the cursor.
  float over = 0.55 + 0.45 * smoothstep(0.0, uRes.y, px.y);
  float lamp = exp(-pow(distance(px, uMouse) / (180.0 * uDpr), 2.0));
  vec2 uv = local / hb;
  float sheen = pow(max(0.0, 1.0 - length(uv - vec2(-0.35, 0.4))), 3.0);
  float bevel = smoothstep(-3.0 * uDpr, 0.0, d);

  // A light passes along the wall now and then, like a train's windows going by.
  float pass = fract(t * 0.05);
  float trainX = (pass * 1.8 - 0.4) * uRes.x;
  float train = exp(-pow((px.x - trainX) / (uRes.x * 0.12), 2.0)) * smoothstep(0.0, 0.1, pass) * (1.0 - smoothstep(0.75, 0.9, pass));
  float flicker = 0.6 + 0.4 * step(0.5, fract(px.x / (90.0 * uDpr) + t * 2.0));

  vec3 col = base * (over * 0.85 + lamp * 0.6 + train * 0.5 * flicker);
  col += vec3(1.0) * sheen * (0.10 + 0.35 * lamp + 0.25 * train);
  col *= 1.0 - bevel * 0.35;

  // Behind the copy the tiles go quiet: dimmed per tile (measured at the tile's centre, so each
  // stays one flat shade with crisp edges) rather than faded per pixel, which reads as blur.
  vec2 centre = (cell + 0.5) * size - vec2(t * 8.0 * uDpr, 0.0);
  vec2 q = (centre - vec2(uRes.x * 0.5, uRes.y * 0.56)) / vec2(uRes.x * 0.36, uRes.y * 0.30);
  float quiet = 1.0 - smoothstep(0.55, 1.25, length(q));
  quiet = floor(quiet * 5.0 + hash(cell + 11.0) * 0.999) / 5.0;   // stepped, with mosaic dither
  col *= mix(1.0, 0.12, quiet);

  // On a light page the tiles stay true but a touch softer.
  col = mix(col * 0.92, col, uDark);
  float a = face * mix(0.85, 1.0, uDark);
  gl_FragColor = vec4(col * a, a);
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
