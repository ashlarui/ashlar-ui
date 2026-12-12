# Review checklist

Each item can be checked mechanically. Cite the decision a finding breaks.

- [ ] Uses Solid 2 APIs only; no `solid-js/web`, `splitProps` or `mergeProps` (`D-001`).
- [ ] No palette classes, hex colours or accent-tinted selected states in `packages/ui` or `apps/docs` (`D-002`).
- [ ] No component files copied into `packages/registry/`; every new item points at workspace files (`D-003`).
- [ ] No provenance phrases outside `THIRD_PARTY_NOTICES.md` (`D-004`).
- [ ] Docs pages are `.astro`, and Solid islands use library components (`D-005`).
- [ ] PR targets `dev`, and the title and commits are scoped Conventional Commits (`D-006`).
- [ ] Focus, dismiss and listbox behaviour come from a Kobalte primitive where one exists (`D-007`).
- [ ] One component per name, styled with tokens: no `*-clean` duplicates, injected CSS or hex colours (`D-008`).
- [ ] No new Kobalte props (`as`, Kobalte names or types) in a public API, and `aria-label` reaches the trigger or input (`D-009`).
- [ ] A Pro item has `meta.pro: true` and no checkout, licence or gating code, and is not rebuilt from another library's paid item (`D-010`).
- [ ] No Pro source, example or docs page in this repository; Pro items are only listed on the Pro guide page (`D-011`).
- [ ] Product kind matches `D-015`: a single part is `registry:ui`, a section or page is `registry:block` (free or Pro), and a whole app is a Pro template outside `/r`; no single page is labelled a template.
- [ ] Pricing copy matches `D-016` and `D-026`: Solo (USD 149, one developer) and Team (USD 349, up to 10 developers in one company), both one-time, lifetime updates scoped to the SolidJS edition, and no subscription, per-seat or other-framework promise.
- [ ] Payment and licence code goes through Stripe Managed Payments and Komori, and `/r/pro/*` checks the key signature and revocation list without calling Komori per request (`D-017`).
- [ ] Pro source reaches the browser only from the Worker for a signed-in entitled buyer, with `private, no-store`; entitlement writes are idempotent; licence-key claim exists on `/account` (`D-018`).
- [ ] No login, licence or gating code in this repository, and docs do not describe how keys are checked or revoked; templates ship from their own private repositories, never `ashlar-ui-pro` (`D-019`).
- [ ] Links to the docs site use `https://ashlarui.com`, never `ashlarui.pages.dev` or `ashlarui.github.io` (`D-020`).
- [ ] Release changes follow `D-021`: squash into `dev`; release notes reach `dev` as the changelog entry through a `docs(changelog)` PR; a `chore(release): vX.Y.Z` merge commit into `main`; version only in the `vX.Y.Z` tag, created from that changelog entry; production deploys only a `v*` tag from `main`.
- [ ] Refund copy and code follow `D-022`: 14 days, no questions; a refund revokes the licence key, the Worker entitlement and template access, and the pricing page, terms and Komori agree.
- [ ] Licence copy follows `D-023`: Pro items allowed in end products, not in public repositories, packages or kits; the licence ends on refund, with no use in new work after it.
- [ ] Pro docs changes follow `D-024`: no source maps, `?raw` imports or code tabs that show Pro source, and the private deploy's Pro source check still runs.
- [ ] Licence copy defines a developer per `D-027`: an individual who accesses or writes code with Pro source, counted per person, not concurrently; end users and CI do not count; Solo is one person, Team is one company.
- [ ] Upgrade copy follows `D-028`: Solo to Team at any time for the price difference, handled by refunding the full Solo order (or a one-time code once ASH-57 ships), never by partial refunds on the Team order.
- [ ] Licence copy follows `D-029`: licensor is the owner trading as Niskan516 Labs, Hong Kong law, AI training banned but AI coding assistants allowed, 14-day cure, purchases keep their licence version.
- [ ] Pricing changes follow `D-030`: Team steps with Solo (349/449/549 against 149/199/249), and no payment link or pricing page goes public before buyer sign-in serves Pro source.
- [ ] Table changes follow `D-033`: core features (keyboard, virtualization, headers, tree rows, server mode) go in the free `table`; range selection, clipboard, grouping, master-detail, Excel export and pivot go in the Pro `data-grid` on top of the core; every feature works from the keyboard and with a screen reader.
- [ ] Entitlement changes follow `D-031`: pushes are HMAC-signed and queued with the licence change; revocation is read from the Worker's D1, never from Komori per request; only key hashes leave Komori.
- [ ] Komori admin changes follow `D-025`: SolidJS 2 and AshlarUI components from the registries, missing parts filed as AshlarUI issues rather than built as Komori-only copies, and no new React screens.
- [ ] New components have a registry item, a demo, a `content/docs/<name>.ts` page, and keyboard support.
- [ ] `pnpm typecheck && pnpm build` pass; visual changes come with light and dark screenshots.
