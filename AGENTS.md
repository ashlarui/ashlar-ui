# AshlarUI — start here
<!-- repo-governance: v1 -->

SolidJS 2.0 component library (`@ashlar-ui/*`), shadcn-compatible registry and Astro documentation site in a pnpm workspace. Design rules live in [`docs/DESIGN.md`](docs/DESIGN.md) (read before any UI change); the owner guards the decisions in [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Align before you work

Open with three lines: what the user gets, the smallest change that delivers it, and what will show it worked.

- Anything a run can answer, answer by running it; only product and preference calls go to the owner.
- Reversible, inside one module: restate, then go.
- Irreversible, public, cross-module, releasing, or new surface: restate and wait.

## The smallest complete change

Take the first option that works: does it need to exist → is it already here → does the platform give it → is it an installed dependency → one line → the minimum. Never cut accessibility, contrast or keyboard support. A known limit gets `shortcut: <limit>, <when to upgrade>`. End reports with anything skipped and the risk.

## SolidJS 2.0 rules

- JSX types come from `@solidjs/web`; there is no `solid-js/web`.
- `createEffect(compute, effect)` takes two functions; the effect returns nothing or a cleanup.
- `onSettled` returns its cleanup. Calling `onCleanup` inside it throws.
- No `batch`, `createComputed`, `mergeProps` or `splitProps`: use `merge` and `omit`.
- A context is its own provider: `<ControlSizeContext value="sm">`.
- Animate with `motion`'s vanilla `animate()` on refs, never a React binding.
- A prop that may hold JSX is a getter that builds new elements on each read. Read it through `createMemo` before touching it from effects, observers or event handlers.
- `<Show>` without `keyed` keeps its child across truthy values; use `keyed` when the child must change with the value.

## Modules

| Module | What it owns | Docs |
| --- | --- | --- |
| `apps/docs` | Astro docs site, component studio pages, examples | [`apps/docs/README.md`](apps/docs/README.md) |
| `packages/ui` | Components and libs (`cn`, motion presets) | [`packages/ui/README.md`](packages/ui/README.md) |
| `packages/tokens` | Theme CSS (`globals.css`, `theme-accents.css`, `typeset.css`) | [`packages/tokens/README.md`](packages/tokens/README.md) |
| `packages/core` | Platform-independent primitives (no DOM imports) | [`packages/core/README.md`](packages/core/README.md) |
| `packages/registry` | `registry.json`: the item list, categories and dependencies | [`packages/registry/README.md`](packages/registry/README.md) |

## Commands

| What | Command |
| --- | --- |
| Install | `pnpm install` |
| Docs dev server | `pnpm dev` (http://localhost:4321) |
| Typecheck | `pnpm typecheck` |
| Build docs | `pnpm build` |

## Documents

| When | Read |
| --- | --- |
| Starting a change | [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md): branches (`dev`), commits, verification |
| Any UI change | [`docs/DESIGN.md`](docs/DESIGN.md): tokens, density, radius, motion |
| Writing or changing a component | [`skills/ashlar-ui/SKILL.md`](skills/ashlar-ui/SKILL.md): prop contracts, tokens, motion, Solid 2, the Kobalte boundary |
| Composing blocks, templates or pages, or choosing motion | [`skills/ashlar-design/SKILL.md`](skills/ashlar-design/SKILL.md): surfaces, density, motion patterns, page and dashboard structure, screen review |
| Before merging | [`docs/REVIEW.md`](docs/REVIEW.md): checkable review criteria |
| Releasing | [`docs/RELEASING.md`](docs/RELEASING.md): `scripts/release.sh`, the changelog entry and the tag |
| Settled choices | [`docs/DECISIONS.md`](docs/DECISIONS.md): append-only, never reverse without the owner |
| Past failures | [`docs/POSTMORTEMS.md`](docs/POSTMORTEMS.md): search by module or symptom |
| Third-party attribution | [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md): the only place provenance appears |

## Needs the owner

`.github/workflows/*`, npm releases, direct `main` changes, and removing anything from `THIRD_PARTY_NOTICES.md`.
