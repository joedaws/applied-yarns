# Vvell — Design & Content Spec

A static site (Hugo, v0.163 extended) that is a fiction archive for the world of **Vvell**,
presented as a faithful homage to the **Final Fantasy IX menu system**. Every page is a
game-menu screen: beveled gradient window panels over a dark water background, a help bar
up top, a command menu, and a pointing glove cursor on the selected row.

Content is plain Markdown + frontmatter so the SSG can be swapped later; only `layouts/`
and `assets/` are Hugo-specific.

## The world (canon anchors)

- **The Vvell**: an immense, perfectly circular lake, ~200 miles across, unnervingly still,
  with no measured bottom. It dominates the known world. Everything orbits it.
- The inhabited shore-lands are called **the Ring**.
- Site sections: **Tales** (short fiction), **Bestiary** (creatures), **Peoples** (cultures),
  **Politics** (factions, treaties), **The Lake** (mysteries, apocrypha, depth-lore).

## Design tokens

Palette (FF9 gray-blue, tinted toward deep lakewater):

| token        | value                         | use |
|--------------|-------------------------------|-----|
| `--abyss`    | `#070a14`                     | page background base |
| `--abyss-2`  | `#0d1526`                     | page background center glow |
| `--panel-hi` | `#5e6480`                     | window gradient top |
| `--panel-md` | `#4a4f66`                     | window gradient middle |
| `--panel-lo` | `#3b4056`                     | window gradient bottom |
| `--bone`     | `#f1e9d6`                     | primary text (cream) |
| `--lamp`     | `#f5a833` (light `#ffc45e`)   | amber: values, selected labels, headings |
| `--haze`     | `#a8b0c8`                     | muted labels, metadata |
| `--ink`      | `#07080f`                     | outlines, text shadows |

Type (Google Fonts, `font-display: swap`, real fallback stacks):
- **Prose**: Alegreya (400/500/700 + italic) — literary book face, this is a fiction archive.
- **UI/menu**: Alegreya Sans (400/500/700).
- **Wordmark & big headings**: Cinzel (600) — "VVELL" only in the wordmark and page titles, with wide letterspacing.

All text on panels gets `text-shadow: 1px 1px 0 rgba(7,8,15,.55)` (FF9 text drop shadow).

## The FF9 window (core component `.window`)

Layered bevel, done with a border-gradient trick:

```css
.window {
  border: 3px solid transparent;
  border-radius: 10px;
  background:
    linear-gradient(170deg, var(--panel-hi), var(--panel-md) 45%, var(--panel-lo)) padding-box,
    linear-gradient(180deg, #d8dbea, #6b7089 40%, #454a61) border-box;
  box-shadow:
    0 0 0 1px var(--ink),
    inset 0 0 0 1px rgba(16,18,31,.8),
    0 6px 24px rgba(0,0,0,.5);
}
```

Variant `.window--deep` (for prose panels): slightly darker gradient, more padding.

## Page background (signature, part 1)

Deep-water radial: `radial-gradient(ellipse at 50% 30%, var(--abyss-2), var(--abyss) 70%)`,
overlaid with **faint concentric depth rings** — the circular lake as a sounding chart —
via `repeating-radial-gradient(circle at 50% 38%, transparent 0 88px, rgba(140,170,200,.045) 88px 90px)`.
Fixed attachment on desktop. Subtle; must never fight the panels.

## Glove cursor (signature, part 2)

FF9's pointing glove, as an inline SVG data-URI on `::before` of menu rows on
`:hover`, `:focus-visible`, and `[aria-current="page"]`. Cream `#efe6d0` mitten pointing
right, dark `#07080f` outline, ~22px, slight drop shadow. Gentle 0.6s alternate `translateX(0→3px)`
bob animation, disabled under `prefers-reduced-motion`. Rows also get FF9's selection
treatment: a soft horizontal highlight bar `linear-gradient(90deg, rgba(255,255,255,.14), transparent)`
and the label turns `--lamp-light`.

Menu rows reserve left padding (~34px) so the glove has a home and rows don't shift.

## Layouts

### Base chrome (every page)

- Top: **help bar** — a shallow full-width `.window` containing one line of muted text
  (`#help-bar`). Default text comes from the page's `summary`/section description.
- Right column (desktop ≥ 880px): the **command menu** `.window` — vertical list:
  Tales / Bestiary / Peoples / Politics / The Lake, plus a small separated "Vvell" (home)
  entry at top. `aria-current="page"` on the active section. Below it, a small **status
  window**: total site word count styled like a Gil readout (`48,210 words`) and today's
  build date.
- Bottom-left (home) / bottom (other pages): small **location window**: `Location` label in
  `--haze`, value `Vvell — the Ring` in `--lamp`.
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
|  ... (5-6 newest entries)               +--------------------+
+----------------------+                  |  STATUS window     |
| LOCATION window      |                  |  Words   48,210    |
| Vvell — the Ring     |                  |  Surveyed 7.7.2026 |
+----------------------+------------------+--------------------+
```

Roster rows: left square **emblem tile** (36px, inline SVG per section: wave for Lake,
claw for Bestiary, banner for Politics, quill for Tales, ring for Peoples — simple 2-color
marks, cream on panel-dark), title in `--bone`, section + one-line summary beneath in
small `--haze`, word count right-aligned in `--lamp` like an HP value. Whole row is the
link; glove cursor + highlight on hover/focus. A small "VVELL" Cinzel wordmark sits above
the roster window or in the help bar's left edge.

### Section list (`layouts/_default/list.html`)

Section title (Cinzel, amber) in a shallow header window, then a `.window` of entry rows
(same row anatomy as roster, dates shown small). Command menu persists right.

### Single entry (`layouts/_default/single.html`)

Help bar shows the entry's `summary`. Prose in `.window--deep`: title (Cinzel amber),
section + date + word count metadata line (`--haze`), then body set in Alegreya,
`max-width: 68ch`, ~1.05rem/1.7. Below: a footer menu row — `◀ previous`, `Back to
<section>`, `next ▶` — styled as glove-cursor menu items.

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
Each has an `_index.md` with `title`, `summary` (used as the section's help-bar text and
list-page intro), and `menu_weight` for command-menu order (Tales 1 … The Lake 5).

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
