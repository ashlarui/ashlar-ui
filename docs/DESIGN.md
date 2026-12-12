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

## 8. Motion is the signature

Every component moves in the way that fits what it does. A radio's dot travels to the new choice, a menu grows out of its trigger, and a drawer slides on its own curve. Each component's motion is the best version among the reference libraries, rebuilt in our tokens; the per-component list is the Motion map in `skills/ashlar-design/references/motion.md`, and a component is not done until its row there is met.

- Input-aware: under the pointer things glide; from the keyboard highlights jump and popups appear at once (`lib/glide.ts`).
- Springs settle without bounce (`SPRING_THUMB`, `SPRING_PANEL`); a small overshoot only for a pop in place.
- Every pressable control dips on press: buttons 0.97, icon buttons 0.94, checkboxes and radios 0.92, large cards 0.98 or more.
- Exits are quicker and quieter than entrances.
- Under `prefers-reduced-motion`, positions jump and only opacity fades; the state change is never dropped.

## 9. Accessible by default

Real roles (`radiogroup`/`radio`, `button`), roving focus with arrows, Home and End, visible `focus-visible:ring-2 ring-ring`, and labels on icon-only buttons.
