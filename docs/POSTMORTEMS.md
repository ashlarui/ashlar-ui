# Postmortems

Past failures, one row each, newest first. Search by module or symptom before debugging.

| Date | Module | Symptom | Cause | Fix / guard |
| --- | --- | --- | --- | --- |
| 2026-12-08 | apps/playground | `vite build` failed: `'vite' does not provide an export named 'Visitor'` | `@solidjs/vite-plugin` 3 needs Vite 8 (Rolldown/Oxc) but Vite 7 was installed | Use `vite-plus` / `@voidzero-dev/vite-plus-core` 8, or `@astrojs/solid-js` 8 (which brings Vite 8) |
| 2026-12-07 | ui/segmented-control | Thumb sat a few px off vertically | Absolute children ignore the track's padding | Measure the item's `offsetTop` / `offsetHeight` as well as its left and width |
| 2026-12-08 | apps/docs | Choosing another example in the studio changed the hash but not the preview | Solid 2 `<Show>` without `keyed` keeps its child across truthy values, so the first demo component stayed mounted | `Demo` uses `<Show keyed>` and remounts when the component changes |
| 2026-12-08 | ui/segmented-control | `PRIMITIVE_IN_EFFECT_CALLBACK` halted hydration when option labels were JSX | An inline `options` array compiles to a getter that creates elements on each read, and `place()` read it inside the effect callback, ResizeObserver and event handlers | Read `props.options` once through `createMemo`; callbacks use the memo |
