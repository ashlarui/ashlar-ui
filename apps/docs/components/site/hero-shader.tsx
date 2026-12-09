import { onSettled, untrack } from "solid-js";
import { THEME_CHANGE_EVENT } from "@/lib/theme";

/*
 * The landing hero's backdrop, drawn on the GPU with the MIT `shaders` engine (shaders/js, so it
 * doesn't depend on a framework binding): a slow mesh gradient in the theme's own colours, seen
 * through a wall of glass blocks (ashlar: dressed stone laid in courses), under a little film grain.
 *
 * Colours come from the tokens and follow theme and accent changes. It pauses off screen (the
 * engine observes the canvas), holds still under reduced motion, and leaves the canvas empty when
 * WebGPU isn't available, so the CSS glow behind it shows instead. Telemetry is off.
 */

/** Any CSS colour (oklch, color-mix, var()) as #rrggbb, read back through a 1px canvas. */
function toHex(css: string, probe: CanvasRenderingContext2D) {
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return "#" + [r, g, b].map((v) => v!.toString(16).padStart(2, "0")).join("");
}

function palette(probe: CanvasRenderingContext2D) {
  const read = (expr: string) => {
    const el = document.createElement("span");
    el.style.color = expr;
    el.style.display = "none";
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return toHex(c, probe);
  };
  const dark = document.documentElement.classList.contains("dark");
  // Neutral's primary is plain white or black, so neutral uses the foreground for a graphite wash.
  const ink = document.documentElement.hasAttribute("data-accent") ? "var(--primary)" : "var(--foreground)";
  const mix = (pct: number) => read(`color-mix(in oklab, ${ink} ${pct}%, var(--background))`);
  const stops = dark ? [read("var(--background)"), mix(26), mix(70), mix(12)] : [read("var(--background)"), mix(14), mix(42), mix(6)];
  return stops.map((color, i) => ({ color, position: i / (stops.length - 1) }));
}

export default function HeroShader(props: { class?: string }) {
  let canvas!: HTMLCanvasElement;
  const cls = untrack(() => props.class);

  onSettled(() => {
    let disposed = false;
    let instance: { update(id: string, p: Record<string, unknown>): void; destroy(): void } | undefined;
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sync = () => {
      if (!instance) return;
      instance.update("mesh", { stops: palette(probe) });
    };

    // The engine pins a canvas without an inline size to its first measured pixels; keep it fluid.
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    (async () => {
      const { createShader, isWebGPUSupported } = await import("shaders/js");
      if (disposed || !(await isWebGPUSupported())) return;
      const stops = palette(probe);
      const shader = await createShader(
        canvas,
        {
          components: [
            {
              type: "GlassTiles",
              id: "tiles",
              props: { tileCount: 14, intensity: 1.4, roundness: 0.15 },
              children: [
                {
                  type: "MeshGradient",
                  id: "mesh",
                  props: { stops, count: 5, smoothness: 3, swirl: 0.45, drift: 0.4, speed: still ? 0 : 0.6, seed: 7 },
                },
              ],
            },
            { type: "FilmGrain", id: "grain", props: { strength: 0.25, animated: false } },
          ],
        },
        { disableTelemetry: true, colorSpace: "srgb", onReady: () => canvas.setAttribute("data-ready", "") },
      );
      if (disposed) return shader.destroy();
      instance = shader;
    })().catch(() => {});

    window.addEventListener(THEME_CHANGE_EVENT, sync);
    return () => {
      disposed = true;
      window.removeEventListener(THEME_CHANGE_EVENT, sync);
      instance?.destroy();
    };
  });

  return <canvas ref={canvas} aria-hidden="true" class={cls} />;
}
