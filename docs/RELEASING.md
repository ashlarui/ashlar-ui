# Releasing

A release is an annotated `vX.Y.Z` tag on `main` (`D-021`). The tag is the only place the version lives: nothing in
the repository is bumped. Free and Pro share one version: a minor release adds items, a patch fixes them, and a major
release breaks props.

| Branch | Deploys |
| --- | --- |
| `dev` | UAT, https://uat.ashlarui.com |
| `main` at the newest `vX.Y.Z` tag | Production, https://ashlarui.com |

Both deploys run from the private `ashlar-ui-pro` repository, which polls this one every 10 minutes. This repository
holds no deploy secret (`D-012`).

## Steps

1. Feature PRs squash into `dev`, so their titles are the commit subjects the notes are drafted from. Write the
   title for someone reading the changelog: `feat(kanban): add column limits`.
2. Draft the notes and open the changelog PR into `dev`:

   ```bash
   scripts/release.sh 0.2.0 --dry-run   # print the draft
   scripts/release.sh 0.2.0             # write it, edit it, open "docs(changelog): add v0.2.0"
   ```

   The draft groups PR titles merged into `dev` since the last tag: `feat` under Added, `fix` under Fixed, and
   `perf`, `refactor` and `style` under Changed. `!` or `BREAKING CHANGE` goes under Breaking. `docs`, `chore`,
   `ci`, `test` and `build` are left out. It is written as `## vX.Y.Z — YYYY-MM-DD` at the top of
   `apps/docs/content/guides/changelog.mdx`, and the script opens it in `$EDITOR`. Rewrite it in plain sentences,
   most important first, with item names in bold. Name Pro items, but never show their source (`D-012`). For the
   first release there is no tag, so pass `--since <commit>`.
3. When the changelog PR is merged, open the release PR:

   ```bash
   scripts/release.sh 0.2.0 --open-release
   ```

   It opens `chore(release): v0.2.0` from `dev` to `main`, with the entry as its body. Merge it with a
   **merge commit**.
4. `.github/workflows/release.yml` runs on `main`. It reads the newest changelog entry. When there's no tag for that
   version yet, it creates the annotated tag `vX.Y.Z` on the merge commit, with the entry as the tag message, and
   publishes a GitHub release with the same text. It is safe to re-run from **Actions › Release › Run workflow**.
5. Within 10 minutes, `ashlar-ui-pro` sees the new tag. It builds `main` at that tag with Pro, deploys
   https://ashlarui.com, and tags its own `main` with the same version. https://ashlarui.com/build.txt shows the
   commit that is live.
