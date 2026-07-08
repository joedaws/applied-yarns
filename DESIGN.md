# Vvell — Design & Content Spec

A static site (Hugo, v0.163 extended) that is a fiction archive for the world of **Vvell**,
presented as a faithful homage to the **Final Fantasy IX menu system**. Every page is a
game-menu screen: sheets of aged paper (ink text on cream) laid over a dark, softly rippling
water background, a help bar up top, a command menu, and the archivist's quill cursor on the
selected row.

Content is plain Markdown + frontmatter so the SSG can be swapped later; only `layouts/`
and `assets/` are Hugo-specific.

## The world (canon anchors)

- **The Vvell**: an immense, perfectly circular lake, ~200 miles across, unnervingly still,
  with no measured bottom. It dominates the known world. Everything orbits it.
- The inhabited shore-lands are called **the Ring**.
- Site sections: **Tales** (short fiction), **Bestiary** (creatures), **Peoples** (cultures),
  **Politics** (factions, treaties), **The Lake** (mysteries, apocrypha, depth-lore).

## Design tokens

Palette (FF9 gray-blue, tinted toward deep lakewater — dark-background chrome only):

| token        | value                         | use |
|--------------|-------------------------------|-----|
| `--abyss`    | `#070a14`                     | page background base |
| `--abyss-2`  | `#0d1526`                     | page background center glow (legacy; background now blends toward `#101d33`) |
| `--panel-hi` | `#5e6480`                     | (legacy window gradient top, unused by `.window` now) |
| `--panel-md` | `#4a4f66`                     | still used by the dark `.entry-row__emblem` stamp tile |
| `--panel-lo` | `#3b4056`                     | still used by the dark `.entry-row__emblem` stamp tile |
| `--bone`     | `#f1e9d6`                     | primary text on **dark** backgrounds only (wordmark, skip link) |
| `--lamp`     | `#f5a833` (light `#ffc45e`)   | amber on **dark** backgrounds only (wordmark hover, global focus outline) |
| `--haze`     | `#a8b0c8`                     | (legacy muted label on dark backgrounds; unused now that panels are paper) |
| `--ink`      | `#07080f`                     | outlines, skip-link background |

Paper / ink (the windows themselves — sheets of aged paper laid over the water):

| token           | value                        | use |
|-----------------|------------------------------|-----|
| `--paper-hi`    | `#efe6cf`                    | sheet gradient top |
| `--paper-md`    | `#e7dabb`                    | sheet gradient middle |
| `--paper-lo`    | `#dbcba4`                    | sheet gradient lower edge, aged |
| `--paper-shade` | `#c9b68c`                    | the sheet peeking out beneath (stacked-page shadow) |
| `--ink-strong`  | `#2e2517`                    | primary text on paper (iron-gall ink) |
| `--ink-soft`    | `#5f5138`                    | muted meta text on paper (labels, dates, summaries) |
| `--ember`       | `#9c5407`                    | burnt amber: headings/values on paper |
| `--ember-hot`   | `#7c3f03`                    | hover/selected intensification on paper |
| `--edge`        | `rgba(62,48,26,.55)`         | paper edge line (border) |
| `--rule`        | `rgba(78,60,30,.3)`          | row separators, like ledger rules |
| `--grain`       | SVG fractal-noise data-URI   | paper fiber texture, layered under the sheet gradient |

Type (Bunny Fonts, `font-display: swap`, real fallback stacks):
- **Prose**: Alegreya (400/500/700 + italic) — literary book face, this is a fiction archive.
- **UI/menu**: Alegreya Sans (400/500/700).
- **Wordmark & big headings**: Cinzel (600) — "VVELL" only in the wordmark and page titles, with wide letterspacing.

The FF9 text drop shadow now applies only to the **wordmark**, which still sits directly on
the dark water (`text-shadow: 1px 1px 0 rgba(7,8,15,.55)`). Text on the paper windows is flat
ink — no drop shadow; paper doesn't need one.

## The FF9 window (core component `.window`)

The window is now a sheet of aged paper laid over the dark water: a cream-to-tan gradient
with an SVG fractal-noise grain layered underneath for paper fiber, a thin warm edge line,
stacked-sheet offset shadows (as if another sheet peeks out beneath it), and a faint aged-edge
inset vignette. Each sheet also carries a sub-degree `rotate` (via the standalone `rotate`
property, not `transform`) so the panels read as loose, individually-placed records rather
than a rigid grid — up to `.55deg` on the command menu; e.g. the list sheets lean
`-.25deg`, the footer nav `-.4deg`.

```css
.window {
  position: relative;
  border: 1px solid var(--edge);
  border-radius: 3px;
  background:
    var(--grain),
    linear-gradient(168deg, var(--paper-hi), var(--paper-md) 55%, var(--paper-lo));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 250, .35),
    inset 0 0 22px rgba(122, 96, 52, .16),
    4px 5px 0 -2px var(--paper-shade),
    4px 5px 0 -1px rgba(62, 48, 26, .45),
    0 12px 28px rgba(0, 0, 0, .55),
    8px 10px 22px rgba(0, 0, 0, .35);
  padding: 1rem 1.25rem;
  color: var(--ink-strong);
}
```

**Overlap.** The top-of-page sheets sit clear of one another now — only the **footer nav**
still rides up over the main sheet's lower edge, via a negative margin (`-1rem`, softened to
`-.5rem` below 880px) and a `z-index` of 2 over the main column's 1. Grid/flex items accept
`z-index` without `position`, and the rotations already create stacking contexts, so the
footer nav's corner still reads as a page laid across the sheet beneath it. The final
`8px 10px 22px` layer of the box-shadow is the cast shadow that sells that overlap.

Variant `.window--deep` (for prose panels): brighter reading-sheet gradient
(`#f2ead6` → `#e9debf` → `--paper-lo`), same border/shadow, more padding.

Mobile command-menu pills (below 880px) get the same paper treatment at pill scale: 1px
`--edge` border, grained cream-to-tan gradient, and a small stacked-shade + drop shadow in
place of the old beveled pill. A hovered/selected pill re-declares its full background with
the amber ink wash layered on top of the paper grain+gradient stack (the shared selection
rule's `background` shorthand would otherwise wipe the paper out from under it).

## Page background (signature, part 1)

Deep-water radial: `radial-gradient(ellipse at 50% 30%, #101d33, var(--abyss) 72%)`,
overlaid with **faint concentric depth rings** — the circular lake as a sounding chart —
via `repeating-radial-gradient(circle at 50% 38%, transparent 0 88px, rgba(140,170,200,.06) 88px 90px)`.
Topmost in the stack, a faint **lamplight glow**:
`radial-gradient(55rem 32rem at 12% 0%, rgba(245,168,51,.075), transparent 68%)` — warm amber
seeping in from the top-left corner where the VVELL wordmark sits, as if the records are lit
by the archivist's lamp. It warms the dark water toward the paper without brightening it.
The element is `position: fixed`, so it never needs `background-attachment` tricks on mobile.

Layered on top: two **staggered expanding ripple rings** (`.bg-rings::before`/`::after`), thin
low-opacity circles (`rgba(150,180,210,.14)`) that scale from `.05` to `1` and fade out over a
16s linear loop, the second delayed 8s behind the first — as if something disturbs the still
water at a slow, steady interval. Disabled (`animation: none; opacity: 0`) under
`prefers-reduced-motion: reduce`. Subtle; must never fight the panels.

## Quill cursor (signature, part 2)

The archivist's quill rests beside the row under the pointer, as an inline SVG data-URI
(`--quill`) on `::before` of menu rows on `:hover` and `:focus-visible` only. Cream
`#efe6d0` feather with a dark `#07080f` ink outline, plume upper-left, nib pointing
down-right at the row's label (mirrored from the Tales emblem so it aims at the text),
~22px, slight drop shadow. Same gentle 0.6s alternate `translateX(0→3px)` bob animation
(`quill-bob`), disabled under `prefers-reduced-motion`. It replaced the FF9 pointing glove
when the panels became paper — a quill beside a ledger row reads truer than a glove on
parchment. Rows also get the selection treatment, adapted for paper: a soft horizontal
amber ink wash `linear-gradient(90deg, rgba(156,84,7,.14), transparent)` and the label
turns `--ember-hot`. `[aria-current="page"]` gets the ink wash and a bold `--ember-hot`
label too, but not the quill — the quill belongs to the hand doing the pointing, not to
the page already settled on; the active row should read as arrived, not still bobbing.

Menu rows reserve left padding (~34px) so the quill has a home and rows don't shift.

## Layouts

### Base chrome (every page)

- Top: **help bar** — a shallow full-width `.window` containing one line of muted text
  (`#help-bar`). Default text is the archivist's line on home and section screens
  ("Select a record. The lake keeps the rest." / "The archive is quiet here.") and a
  single entry's own `summary` on entry pages, so the line never just repeats a summary
  already shown in the list head above. Hover/focus of a `data-help` element swaps it.
- Right column (desktop ≥ 880px): a single **command menu** `.window` — vertical list:
  Tales / Bestiary / Peoples / Politics / The Lake, plus a small separated "Vvell" (home)
  entry at top, `aria-current="page"` on the active section — with the archive's **status
  readout** ruled off at the foot of the same sheet: `Location` (`Vvell — the Ring`),
  `Words` (a Gil-readout-style total, `48,210`), and `Surveyed` (today's build date).
- Skip link, visible `:focus-visible`, semantic landmarks (`nav`, `main`).

### Home (`layouts/home.html`) — the FF9 main menu

```
+--------------------------------------------------------------+
| help bar: "Select a record. The lake keeps the rest."         |
+-----------------------------------------+--------------------+
| ROSTER window (featured entries,        |  COMMAND window    |
| like party-member rows):                |   > Tales          |
|  [emblem] Title            1,240 wd     |     Bestiary       |
|           Tales · summary line          |     Peoples        |
|  [emblem] Title              680 wd     |     Politics       |
|           Bestiary · summary line       |     The Lake       |
|  ... (5-6 newest entries)               |  ----------------  |
|                                         |  Location ...Ring  |
|                                         |  Words     48,210  |
|                                         |  Surveyed 7.7.2026 |
+-----------------------------------------+--------------------+
```

Roster rows: left square **emblem tile** (36px, inline SVG per section: wave for Lake,
claw for Bestiary, banner for Politics, quill for Tales, ring for Peoples — simple 2-color
marks, cream on panel-dark; this tile alone keeps the old dark bevel, like an inked stamp
block on the page), title inherits the sheet's ink, section + one-line summary beneath in
small `--ink-soft`, word count right-aligned in `--ember` like an HP value. Whole row is the
link; quill cursor + amber ink-wash highlight on hover/focus. A small "VVELL" Cinzel
wordmark sits above the roster window or in the help bar's left edge.

### Section list (`layouts/_default/list.html`)

One `.window`: title (Cinzel, amber) and summary in a ruled-off head, then the entry rows
(same row anatomy as roster, dates shown small) beneath. Command menu persists right.

### Single entry (`layouts/_default/single.html`)

Help bar shows the entry's `summary`. Prose in `.window--deep`: title (Cinzel amber),
section + date + word count metadata line (`--ink-soft`), then body set in Alegreya,
`max-width: 68ch`, ~1.05rem/1.7. Below: a footer menu row — `◀ previous`, `Back to
<section>`, `next ▶` — styled as quill-cursor menu items.

### Responsive

Below 880px: command menu moves under the help bar as a wrapping row of pill-window
buttons; roster/content full width; depth rings stay. No horizontal scroll ever.

## JS (`assets/js/menu.js`, vanilla, ~50 lines, deferred)

1. Elements with `data-help="..."` update `#help-bar` text on `mouseenter`/`focus`;
   restore the default on leave.
2. Arrow Up/Down move focus within the command menu.
No frameworks. Site must be fully functional with JS disabled.

## Content model (portable)

```yaml
---
title: "The Ferryman's Ninth Crossing"
summary: "A Kethrin ferryman counts his crossings, and the lake counts with him."  # ≤120 chars, feeds the help bar
date: 2026-03-14
---
```

Sections under `content/`: `tales/`, `bestiary/`, `peoples/`, `politics/`, `lake/`.
Each has an `_index.md` with `title`, `summary` (used as the section's list-page intro,
and as the help bar's text when its command-menu link is hovered/focused), and
`menu_weight` for command-menu order (Tales 1 … The Lake 5).

## Hugo specifics

- `hugo.toml`: `title = "Vvell"`, `baseURL = "https://example.org/"`, disable taxonomies/RSS
  kinds not needed; `[markup.goldmark.renderer] unsafe = false`.
- CSS via `resources.Get "css/menu.css" | minify | fingerprint`; same for JS.
- Total word count: sum `.WordCount` over `site.RegularPages`; format with `lang.FormatNumber`
  or a thousands-separator approach.
- Command menu built from the five sections' `_index` pages ordered by `menu_weight`.

## Copy voice

Grounded literary fantasy. Interface copy is quiet and diegetic — the site is an archive
kept by someone on the Ring ("Select a record. The lake keeps the rest."). Never
marketing-speak. Errors/empty states give direction in the archivist's voice.
