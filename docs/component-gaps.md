# Component gaps against BoardUI

Measured 2026-12-10. BoardUI's free component pages were fetched and their example sections
counted (every `h2` after Installation). AshlarUI's examples were counted from
`apps/docs/content/docs/*.ts`. BoardUI Pro items are excluded and must not be rebuilt.

## Headline numbers

| | AshlarUI | BoardUI |
| --- | --- | --- |
| Component and block pages | 166 | 108 (about 60 free) |
| Extra examples, total | 263 | not comparable (Pro pages included) |
| Pages with no extra example | 57 | a few chart cards |

AshlarUI has more parts. The gap is depth: BoardUI shows each part in more states, sizes and real
compositions, and almost every interactive page ends with the same two sections, **Right-to-left**
and **Keyboard and accessibility**.

## 1. Missing parts (free on BoardUI)

| BoardUI | Closest AshlarUI part | Plan |
| --- | --- | --- |
| Close Button | none (inline `XIcon` buttons) | Add `close-button` (sizes, in a dialog header) |
| File Upload | none | Add `file-upload` (drop zone, list, validation, file-type icons) |
| Search Field | `search-button` (opens the palette) | Add `search-field` (sizes, loading, clear) |
| Tag Group | `tag-input` | Add `tag-group` (selectable and removable tags, keyboard) |
| Counter | `badge` | Add a count variant to `badge`, or `counter` |
| Notification Center | `alert`, `toast` | Add block: list, filters, mark read |
| Settings Modal | `settings-section` | Add block: dialog with sidebar pages |
| Auth Card | none | Add block: sign in / sign up / code, providers |
| Chat Starter | `chat-composer` | Add block: empty chat with suggestions |
| Announcement | `banner` (0 examples) | Fill `banner` examples instead |

## 2. Thin pages (both libraries have the part; BoardUI shows much more)

| Part | AshlarUI examples | BoardUI examples | Add |
| --- | --- | --- | --- |
| Tree View | 0 | 5 | controlled, multi-select, sizes and icons, RTL, keyboard |
| Progress | 0 | 4 | sizes, circle, value label, RTL |
| Stat Card | 0 | 3 | variants, sparkline, your own data |
| Usage Meter | 0 | 4 | tones, dashes, thresholds, RTL |
| Carousel | 0 | 2 | card widths, alignment and controls |
| Combobox | 2 | 7 | multiple, sections, custom values, controlled, sizes, RTL, keyboard |
| Tag Input | 1 | 5 | triggers, tokens in text, removing |
| Alert | 1 | 5 | states, icons and avatars, actions, position, timed dismissal |
| Thinking Loader | 1 | 5 | each animation style, label and timer |
| Accordion | 1 | 5 | contained, separated with icons, controlled, RTL, keyboard |
| Separator | 1 | 4 | variants, alignment, with content |
| Dialog | 4 | 7 | confirm by typing, long content, sizes, RTL |
| Command | 1 | 3 | your own search, RTL, keyboard |
| Input OTP | 1 | 3 | controlled, length and grouping, paste and autofill |
| Calendar | 2 | 4 | ranges, limits and unavailable days, RTL |
| Time Picker | 1 | 4 | hour cycle and seconds, limits, RTL |
| Number Input | 2 | 4 | formatting, limits and steps, RTL |
| Avatar | 1 | 3 | sizes, initial tints, photo |

## 3. Pages with no examples at all (57)

- **Charts (16):** candlestick, profit-loss, composed, waterfall, ring, gauge, live line, scatter,
  radar, radial, box plot, funnel, sankey, sunburst, gantt, choropleth.
- **Motion (7):** magnetic, sortable stack, pull to refresh, smooth scroll, scroll progress,
  scroll to, scroll reveal.
- **Text (8):** reveal, shimmer, scramble, number ticker, animated number, digit swap, marquee,
  cascade.
- **Display and others:** collapsible, banner, stat card, usage meter, timeline, resizable,
  progress, carousel, tree view, chat message, chat history, and more.

Each needs at least: one real composition, a sizes or tones example, and, for motion, a
reduced-motion note with a live toggle.

## 4. Page template changes (every interactive part)

1. **Right-to-left** example: render the part inside `dir="rtl"`.
2. **Keyboard and accessibility** section with a key table, already partly in `accessibility`.
3. **Sizes** and **States** examples wherever the part has them.
4. One **real composition** (an account menu, a meeting scheduler, a model picker), not only the
   bare part.
5. **Interactive playground**: the studio already exists; make sure every part exposes its main
   props there (variant, size, disabled, loading).

## 5. Categories

BoardUI groups into Foundations (colour, typography), Components, Blocks, Charts and Pages.
AshlarUI has 11 categories. Suggested changes:

- Add **Color** and **Typography** foundation pages that explain the token system, as BoardUI does.
- Fold **Effects** (one part) into **Motion**.
- Keep **Blocks** for the new auth, notification center, settings modal and chat starter.

## Suggested order

1. Page template (RTL, keyboard, sizes, states) applied to the 18 thin pages in section 2.
2. The six missing primitives: close button, file upload, search field, tag group, counter,
   banner examples.
3. Examples for the 57 empty pages, charts first.
4. The four blocks: auth card, notification center, settings modal, chat starter.
5. Color and Typography foundation pages.
