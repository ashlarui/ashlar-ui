# Decisions

Settled architecture and governance choices, why each exists, and what it forbids. Append-only: never edit or delete an old row. To supersede one, add a new row that says what it replaces. If a task needs to reverse a decision, stop and ask the owner.

| # | Decision | Why | Forbids | Owner | Date |
| --- | --- | --- | --- | --- | --- |
| `D-001` | Target SolidJS 2.0 only (`solid-js` and `@solidjs/web` ^2), with `motion`'s vanilla `animate()` for animation | The Solid 2 ecosystem is thin, and Solid 1 libraries (e.g. `@tanstack/solid-table` 9) don't run on it | Solid 1 APIs (`solid-js/web`, `splitProps`, `mergeProps`, `createComputed`) and React-bound animation libraries | sinhong2011 | 2026-12-08 |
| `D-002` | The default theme is neutral OKLCH surfaces with translucent hairlines, a neutral default accent switched by `data-accent`, and `frame-*` / `rounded-inner` concentric radii | One calm, monochrome base that every accent and both modes stay consistent with | Palette classes or hex colours in components, blue as the default primary, and accent-tinted selected states | sinhong2011 | 2026-12-08 |
| `D-003` | Workspace packages (`packages/ui`, `packages/core`, `packages/tokens`) are the single source; `packages/registry/registry.json` lists the items and points at those files | Prevents duplicated implementations drifting apart | Copies of component files under `packages/registry/` | sinhong2011 | 2026-12-08 |
| `D-004` | Third-party provenance appears only in `THIRD_PARTY_NOTICES.md` | Keeps code, UI copy and docs clean while keeping licences honoured in one place | Provenance phrasing in code comments, UI copy or demo data; removing a notice while its material is still used | sinhong2011 | 2026-12-08 |
| `D-005` | The docs site is Astro with `@astrojs/solid-js`: static `.astro` chrome, with Solid islands only where a page is interactive, built from the library's own components | Ships little JavaScript and makes the docs the library's first consumer | Writing custom docs widgets where a library component fits, or a client-side SPA router for the docs | sinhong2011 | 2026-12-08 |
| `D-006` | PRs target `dev`; `main` changes only by merging `dev` or `hotfix/*`; scoped Conventional Commits are enforced in CI | Keeps `main` releasable and the history readable | Direct pushes to `main` and scopeless commit subjects | sinhong2011 | 2026-12-08 |
| `D-007` | Kobalte (`@kobalte/core` ^2.1) is the primitive layer for behaviour-heavy parts (dialog, popover, menu, select, combobox, slider, tabs, toast, OTP, number field); components style it with tokens | Kobalte 2.1 runs on Solid 2 and covers the primitives the components need, so focus, keyboard and ARIA come from one tested source | Hand-rolled focus traps, dismiss layers or listbox keyboard handling where a Kobalte primitive exists | sinhong2011 | 2026-12-08 |
| `D-008` | One component per name. Its structure, tokens and Tailwind classes follow the library's design system; extra behaviour that only the second reference library has (e.g. Badge `tone`, `dot`, `live`, `count`) is added to the same component. Items that exist only there are added in the same token style, without injected `<style>` blocks or hex colours | Two sources, one coherent library: one API and one visual language per part | Parallel `*-clean` / `*-classic` duplicates of a component, injected CSS strings, and per-component colour variables outside the token set | sinhong2011 | 2026-12-08 |

## How to add one

1. Record decisions that change architecture, workflow or contributor boundaries, not one-off implementation details.
2. Name the owner and the exact date (`YYYY-MM-DD`).
3. Say what the decision forbids, so reviewers can enforce it mechanically.
4. Add a matching check to [`REVIEW.md`](REVIEW.md) that cites the `D-###`.
