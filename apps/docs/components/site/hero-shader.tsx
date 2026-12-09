import { onSettled, untrack } from "solid-js";
import { THEME_CHANGE_EVENT } from "@/lib/theme";

/*
 * The landing hero's backdrop: a planet rising. A deep starfield in three layers twinkles and
 * shifts with the cursor; faint nebula haze drifts high in the sky; and the curve of a huge dark
 * planet rises behind the app window, its thin atmosphere lit from above like an eclipse. Now and
 * then a shooting star crosses. No rainbow: cool white and blue, and an accent, when set, tints
 * the atmosphere.
 *
 * Plain WebGL with one fragment shader, no library. It stops drawing off screen and in hidden
 * tabs, draws one frame under reduced motion, and leaves the canvas empty without WebGL.
 */

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;     // canvas pixels, y up; far away when the cursor is elsewhere
uniform vec3 uInk;       // the foreground colour
uniform vec3 uAccent;
uniform float uUseAccent;
uniform float uDark;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
  return v;
}

// One layer of stars: a cell grid with at most one star per cell, twinkling.
float stars(vec2 p, float cell, float density, float t) {
  vec2 c = floor(p / cell);
  vec2 f = p / cell - c;
  float h = hash(c);
  if (h > density) return 0.0;
  vec2 pos = vec2(hash(c + 1.3), hash(c + 7.7)) * 0.8 + 0.1;
  float r = length(f - pos) * cell;
  float size = 0.6 + 1.4 * hash(c + 3.1);
  float tw = 0.65 + 0.35 * sin(t * (0.8 + 2.0 * hash(c + 5.0)) + h * 40.0);
  return exp(-r * r / (size * size)) * tw;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float t = uTime;
  float u = uDpr;
  vec3 atmo = mix(vec3(0.62, 0.76, 1.0), uAccent, uUseAccent * 0.85);
  vec3 star = mix(uInk, vec3(1.0), 0.15);

  // Cursor parallax: deeper layers move less.
  vec2 m = uMouse.x < -1000.0 ? vec2(0.0) : (uMouse / uRes - 0.5);

  // The planet: a huge circle whose top edge sits behind the app window.
  vec2 pc = vec2(uRes.x * 0.5, -uRes.x * 1.55);
  float pr = uRes.x * 1.55 + uRes.y * 0.335;
  float dPlanet = distance(px, pc) - pr;          // < 0 inside
  float inside = 1.0 - smoothstep(-1.0 * u, 1.0 * u, dPlanet);

  // Stars in three depths, hidden behind the planet.
  float s = stars(px + m * 6.0 * u, 34.0 * u, 0.32, t)
          + stars(px + m * 14.0 * u + 17.0, 58.0 * u, 0.30, t * 1.2) * 0.9
          + stars(px + m * 26.0 * u + 41.0, 110.0 * u, 0.22, t * 0.9) * 1.2;
  s *= 1.0 - inside;

  // Faint nebula haze high in the sky, drifting.
  vec2 np = px / (uRes.y * 0.55) + vec2(t * 0.006, 0.0);
  float neb = smoothstep(0.45, 0.95, fbm(np * 1.6)) * smoothstep(0.25, 1.0, px.y / uRes.y);
  neb *= (1.0 - inside) * 0.16;

  // Atmosphere: a thin bright rim at the limb, brightest at the top, and a glow fading outward.
  vec2 dir = normalize(px - pc);
  float top = pow(max(dir.y, 0.0), 6.0);                         // light comes from above
  float rim = exp(-pow(max(dPlanet, 0.0) / (2.2 * u), 2.0)) * (1.0 - inside * 0.0);
  float halo = exp(-max(dPlanet, 0.0) / (130.0 * u)) * (1.0 - inside);
  float innerRim = exp(-pow(min(dPlanet, 0.0) / (12.0 * u), 2.0)) * inside;
  float glow = (rim * 1.3 + halo * 0.6 + innerRim * 0.3) * (0.25 + 0.75 * top);
  // A slow swell in the atmosphere, so it breathes.
  glow *= 0.9 + 0.1 * sin(t * 0.4);

  // The planet's night side: a faint surface texture lit near the limb.
  float surface = fbm((px - pc) / (u * 140.0)) * innerRim * 0.12;

  // A shooting star every so often, high in the sky.
  float cycle = t / 9.0;
  float k = floor(cycle), ph = fract(cycle);
  vec2 s0 = vec2(hash(vec2(k, 1.0)) * 0.7 + 0.15, 0.78 + hash(vec2(k, 2.0)) * 0.18) * uRes;
  vec2 sv = normalize(vec2(-0.85, -0.38)) * uRes.x * 0.35;
  vec2 head = s0 + sv * smoothstep(0.0, 0.12, ph);
  vec2 rel = px - head;
  float along = dot(rel, -normalize(sv));
  float across = abs(dot(rel, vec2(normalize(sv).y, -normalize(sv).x)));
  float trail = step(0.0, along) * exp(-along / (120.0 * u)) * exp(-across * across / (0.8 * u * u));
  trail *= step(ph, 0.14) * (1.0 - smoothstep(0.08, 0.14, ph)) * (1.0 - inside);

  // The cursor lights the dust a little.
  float lamp = exp(-pow(distance(px, uMouse) / (200.0 * u), 2.0)) * (1.0 - inside) * 0.05;

  vec3 col = star * (s + trail * 0.9) + atmo * (glow + neb + lamp) + atmo * surface;
  float body = inside * 0.035;                    // the planet's disc, just off the page colour
  // In light mode, ink the stars and soften the glow so they read on a pale page.
  col = mix(col * vec3(0.55, 0.62, 0.8), col, uDark);
  float a = clamp(max(max(col.r, col.g), col.b), 0.0, 1.0);
  a = max(a, body);
  gl_FragColor = vec4(col + uInk * body * (1.0 - uDark) * 0.0, a);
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
    const uInk = u("uInk");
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
      gl.uniform3fv(uInk, rgb("var(--foreground)"));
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
