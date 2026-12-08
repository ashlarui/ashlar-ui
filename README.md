# solid-ashlar

Dense, calm, accessible UI components for **SolidJS 2.0**, with design tokens you own.

Principles:

- **Open code.** A shadcn-compatible registry: copy components into your app and edit them, or import them from the workspace packages.
- **Native desktop density.** 32px default controls, a 13px UI type scale, flat fills, no press scale.
- **Tokens only.** Every colour, radius and shadow comes from the theme. The default accent is neutral; switch it with `data-accent="blue|green|orange|rose|violet"`.
- **Motion with restraint.** Quick springs that settle without bounce, and a cross-fade under `prefers-reduced-motion`.
- **Accessible.** Real roles, roving focus, and keyboard support on every control.

## Packages

| Package | Contents |
| --- | --- |
| `@solid-ashlar/tokens` | `globals.css` (theme tokens, utilities), `theme-accents.css`, `typeset.css`, `fonts.css` |
| `@solid-ashlar/core` | Shared primitives (`ControlSizeContext`, `useControlSize`) |
| `@solid-ashlar/ui` | Components (`button`, `segmented-control`, …) and libs (`cn`, motion presets) |
| `packages/registry` | `registry.json` for the shadcn CLI |
| `apps/docs` | Astro documentation site with live component pages |

## Development

Start with [AGENTS.md](./AGENTS.md) and [docs/CONTRIBUTING.md](./docs/CONTRIBUTING.md).

```bash
pnpm install
pnpm typecheck
pnpm dev        # docs site on http://localhost:4321
pnpm build
```

## Usage

```css
/* app.css */
@import "@solid-ashlar/tokens/styles/globals.css";
@source "../node_modules/@solid-ashlar/ui/src";
```

```tsx
import { Button } from "@solid-ashlar/ui/components/button";
import { SegmentedControl } from "@solid-ashlar/ui/components/segmented-control";
```

## License

MIT. Third-party material and its licences are listed in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
