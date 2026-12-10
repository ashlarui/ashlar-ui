# Contributing

Follow [`AGENTS.md`](../AGENTS.md) and [`DESIGN.md`](DESIGN.md) before any UI change.

## Setup

```bash
pnpm install
pnpm dev        # docs site on http://localhost:4321 (keep one instance running)
```

## Which branch

| Change | Branch | Base |
| --- | --- | --- |
| Fix | `fix/<slug>` | `dev` |
| Feature | `feat/<slug>` | `dev` |
| Refactor | `refactor/<slug>` | `dev` |
| Docs, chore, tests | `<type>/<slug>` | `dev` |
| Hotfix | `hotfix/<slug>` | `main` (merge into `main` and `dev`) |
| Release | `dev` → `main` PR, merge commit ([`RELEASING.md`](RELEASING.md)) | `main` |

One branch, one kind. Never commit or push directly to `main`.

## Adding a component

1. Write it in `packages/ui/src/components/<name>.tsx`, using only theme tokens (see [`DESIGN.md`](DESIGN.md)).
2. Add its item to `packages/registry/registry.json` with `meta.category` (Foundations, Forms, Overlays, Display, Navigation, Text, Motion, Data, Charts, Blocks).
3. Add the main demo at `apps/docs/registry/examples/<name>-demo.tsx` and named examples at `apps/docs/registry/examples/<name>/<id>.tsx`.
4. Add the page at `apps/docs/content/docs/<name>.ts` (a `ComponentDoc`; see `apps/docs/lib/doc-types.ts`).
5. Run `pnpm typecheck && pnpm build`, then check the page in light and dark mode.

## Verify

- `pnpm typecheck`: every workspace package.
- `pnpm build`: the static docs site, which renders every component on the server.
- Known baseline: `pnpm build` warns that `Astro.request.headers` is unavailable on prerendered pages with Solid islands. The warning comes from the renderer (`@astrojs/solid-js` 8), not our code, and the output is unaffected.
- Check visual changes in the browser in light and dark mode, with at least the neutral and blue accents.

## Commit

Enforced on pull requests by `.github/workflows/commitlint.yml` (`commitlint.config.mjs`):

```
<type>(<scope>): <subject>
```

- A non-empty `(<scope>)` is required: the component name (e.g. `segmented-control`) or `site|registry|tokens|core|docs|ci`.
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Subject in the imperative mood, without a trailing period.

The body says what changed and why, the exact commands you ran, and anything you did not run.

## Pull request

- The title follows Conventional Commits; one change kind per PR, into `dev`.
- Include light and dark screenshots for visual changes.

## Stop and ask

Before reversing a decision in [`DECISIONS.md`](DECISIONS.md), changing `.github/workflows/*` or the branch and release model, publishing to npm, or making a public claim.
