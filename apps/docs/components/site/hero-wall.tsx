import { For, createSignal, onSettled } from "solid-js";

/*
 * The landing hero's backdrop, drawn from the mark: a wall of dressed stone in running bond.
 * The stones are a faint fill of the foreground with real joints between them; every so often a
 * few stones near the middle are "set" and glow in the accent (a quiet grey when neutral), then
 * settle back, like the mark's capstone. Under reduced motion one still set of stones stays lit.
 */

const W = 112; // stone width
const H = 44; // course height
const J = 6; // joint
const COLS = 18;
const ROWS = 15;
const VIEW_W = COLS * (W + J);
const VIEW_H = ROWS * (H + J);

type Stone = { x: number; y: number; w: number; key: number; weight: number };

/* Courses alternate full stones with a half-stone offset; short stones close the ends. */
const STONES: Stone[] = (() => {
  const out: Stone[] = [];
  for (let r = 0; r < ROWS; r++) {
    const y = r * (H + J);
    let x = r % 2 ? -(W + J) / 2 : 0;
    let c = 0;
    while (x < VIEW_W) {
      const cx = x + W / 2 - VIEW_W / 2;
      const cy = y + H / 2;
      // Stones near the top centre (behind the headline) are the likeliest to light.
      const weight = Math.exp(-(cx * cx) / (2 * 520 * 520) - (cy * cy) / (2 * 380 * 380));
      out.push({ x, y, w: W, key: r * 100 + c, weight });
      x += W + J;
      c++;
    }
  }
  return out;
})();

/** A weighted pick of `n` distinct stones, so lit stones gather behind the copy. */
function pick(n: number): Set<number> {
  const chosen = new Set<number>();
  const total = STONES.reduce((s, st) => s + st.weight, 0);
  while (chosen.size < n) {
    let t = Math.random() * total;
    for (const st of STONES) {
      t -= st.weight;
      if (t <= 0) {
        chosen.add(st.key);
        break;
      }
    }
  }
  return chosen;
}

export default function HeroWall(props: { class?: string }) {
  const [lit, setLit] = createSignal<Set<number>>(new Set());

  onSettled(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLit(pick(7));
      return;
    }
    // Each beat sets a new stone and lets the oldest one settle, so a handful glow at any time.
    let order: number[] = [];
    const beat = () => {
      const next = [...pick(1)][0]!;
      if (order.includes(next)) return;
      order = [...order, next].slice(-6);
      setLit(new Set(order));
    };
    for (let i = 0; i < 5; i++) beat();
    let id = 0;
    const start = () => (id ||= window.setInterval(beat, 1100));
    const stop = () => {
      clearInterval(id);
      id = 0;
    };
    const onVis = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  });

  return (
    <svg
      aria-hidden="true"
      class={props.class}
      viewBox={`${-VIEW_W / 2} 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMin slice"
    >
      <For each={STONES}>
        {(s) => (
          <rect
            x={s.x - VIEW_W / 2}
            y={s.y}
            width={s.w}
            height={H}
            rx={5}
            class="landing-stone"
            data-lit={lit().has(s.key) ? "" : undefined}
          />
        )}
      </For>
    </svg>
  );
}
