# Design rules

## 1. Colour with theme tokens

Use `bg-card`, `text-muted-foreground`, `bg-success-subtle`, `var(--chart-3)`. Never palette classes (`bg-zinc-100`, `text-green-600`) or hex values in a component; `strict-tokens.css` removes the default palette so they produce no CSS. `white`/`black` only for scrims.

## 2. Put text on a solid in its foreground token

`bg-primary text-primary-foreground`. Hover a filled control to `bg-primary-hover`, press to `bg-primary-active`, never `/90`. Coloured text off a solid uses the `-text` role (`text-destructive-text`).

## 3. Fill for state, surface for panels

`secondary`, `muted` and `accent` are translucent fills for hover, selected and tracks. Anything that floats or holds content uses an opaque surface: `bg-card`, `bg-popover`, `bg-background`.

## 4. Selected states stay neutral

Selected and active items use a neutral fill (`bg-fill-active text-foreground`, or a raised thumb), never accent-coloured text on an accent-tinted background. Colour carries meaning (success, destructive, warning) or focus.

## 5. Elevate with shadow tokens, not borders plus shadows

`shadow-raised` for resting cards and controls, `shadow-surface` for popovers and menus, `shadow-xl` for dialogs and drawers, `shadow-well` for fields and tracks, `shadow-chip` for keys. Dividers inside a surface are `border-border`.

## 6. Desktop density

Controls are 24 / 28 / 32 / 36px (`xs`, `sm`, `default`, `lg`); 32px is the default. UI text is 13px (`text-ui`). A `ControlSizeContext` sizes a whole row.

## 7. Concentric radii

Containers use `frame-*` with `frame-p-*`; their children use `rounded-inner`. Controls use `rounded-control` (`-md` at sm, `-sm` at xs). Never exceed `--radius-max`.

## 8. Motion with restraint

Springs settle without bounce (`SPRING_THUMB`, `SPRING_PANEL` in `lib/motion.ts`). Under `prefers-reduced-motion`, cross-fade instead of moving. Buttons do not scale when pressed.

## 9. Accessible by default

Real roles (`radiogroup`/`radio`, `button`), roving focus with arrows, Home and End, visible `focus-visible:ring-2 ring-ring`, and labels on icon-only buttons.
