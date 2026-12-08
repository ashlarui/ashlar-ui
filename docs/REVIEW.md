# Review checklist

Each item can be checked mechanically. Cite the decision a finding breaks.

- [ ] Uses Solid 2 APIs only; no `solid-js/web`, `splitProps` or `mergeProps` (`D-001`).
- [ ] No palette classes, hex colours or accent-tinted selected states in `packages/ui` or `apps/docs` (`D-002`).
- [ ] No component files copied into `packages/registry/`; every new item points at workspace files (`D-003`).
- [ ] No provenance phrases outside `THIRD_PARTY_NOTICES.md` (`D-004`).
- [ ] Docs pages are `.astro`, and Solid islands use library components (`D-005`).
- [ ] PR targets `dev`, and the title and commits are scoped Conventional Commits (`D-006`).
- [ ] New components have a registry item, a demo, a `content/docs/<name>.ts` page, and keyboard support.
- [ ] `pnpm typecheck && pnpm build` pass; visual changes come with light and dark screenshots.
