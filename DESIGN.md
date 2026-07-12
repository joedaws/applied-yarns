# Vvell — Design & Content Spec

A static site (Hugo, v0.163 extended) that is a fiction archive for the world of **Vvell**,
presented as a faithful homage to the **Final Fantasy IX menu system**. Every page is a
game-menu screen: sheets of aged paper (ink text on cream) laid over a dark, softly rippling
water background, a help bar up top, a command menu, and the archivist's quill cursor on the
selected row.

Content is plain Markdown + frontmatter so the SSG can be swapped later; only `layouts/`
and `assets/` are Hugo-specific.

## The world (canon anchors)

- **The Vvell**: an immense, perfectly circular lake with no measured bottom. It dominates
  the known world. Everything orbits it. (All further canon lives in `WORLD.md`.)
- Site structure: the site root is **Applied Yarns**, a spare landing listing writing
  projects; Vvell lives under `/vvell/`. Vvell's sections: **Dispatches** (a
  linear serial — Norm Bool's story, read front-to-back MSPA-style with in-world
  datelines, a big "==>" next link, and a localStorage Resume bookmark),
  **Bestiary** (creatures), **Peoples** (cultures), **Politics** (factions,
  treaties), **The Lake** (mysteries, apocrypha, depth-lore). The in-world
  calendar is canon in `WORLD.md`; its name tables live in
  `data/vvell/calendar.yaml`; full mechanics in
  `docs/superpowers/specs/2026-07-10-mspa-story-design.md`.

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
| `--paper-shade` | `#c9b68c`                    | legacy/unused — was the stacked-page shadow, retired for the rough-edge deckle |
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

The window is a single sheet of handmade paper laid over the dark water, with a **rough,
deckled edge** — the sheet's contour itself is slightly irregular, like torn or moulded
paper, rather than a crisp rect with a stacked second-sheet shadow (that stacked-sheet look
is retired). The paint — cream-to-tan gradient, SVG fractal-noise grain, thin warm edge
line, aged-edge inset vignette — lives entirely on a `::before` layer, which is run through
an SVG displacement filter (`<svg class="defs-only">`, inlined in `layouts/baseof.html`
right after `<body>`): a `feTurbulence` fractal-noise field pushes the layer's silhouette
around via `feDisplacementMap`. Three filters — `#rough-a` (seed 7), `#rough-b` (seed 23),
`#rough-c` (seed 41) — share the same recipe (`baseFrequency="0.018 0.028"`, 4 octaves,
`scale="9"`) so adjacent sheets don't share an identical deckle. The `.window` element
itself keeps layout, padding and text color only — never filtered, so text is never
distorted. Each sheet also carries a sub-degree `rotate` (via the standalone `rotate`
property, not `transform`) so the panels read as loose, individually-placed records rather
than a rigid grid — up to `.55deg` on the command menu; e.g. the list sheets lean
`-.25deg`, the footer nav `-.4deg`, the sources window `.3deg`.

```css
.window {
  position: relative;
  isolation: isolate; /* keeps ::before's z-index: -1 contained */
  padding: 1rem 1.25rem;
  color: var(--ink-strong);
  --sheet: linear-gradient(168deg, var(--paper-hi), var(--paper-md) 55%, var(--paper-lo));
  --rough: url('#rough-a');
}

.window::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 1px solid var(--edge);
  border-radius: 3px;
  background: var(--grain), var(--sheet);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 250, .35),
    inset 0 0 22px rgba(122, 96, 52, .16);
  filter:
    var(--rough)
    drop-shadow(0 10px 18px rgba(0, 0, 0, .5))
    drop-shadow(7px 9px 12px rgba(0, 0, 0, .28));
}
```

The border and inset vignette ride the filtered `::before`, so the edge line and aged
shading go wavy with the deckle — intentional. The cast shadow is a `drop-shadow()` chain
placed *after* the displacement in the `filter` list, so it follows the rough silhouette
instead of betraying a straight rect underneath (a plain `box-shadow` on `.window` would do
exactly that, so it's gone entirely). `--rough` is assigned per window kind alongside the
rotation rules: help-bar and footer-nav get `#rough-b`, the command menu and the sources
window get `#rough-c`, and the main reading sheets (roster/list/prose) keep the default
`#rough-a`.

**Overlap.** The top-of-page sheets sit clear of one another now — only the **footer nav**
still rides up over the main sheet's lower edge, via a negative margin (`-1rem`, softened to
`-.5rem` below 880px) and a `z-index` of 2 over the main column's 1. Grid/flex items accept
`z-index` without `position`, and the rotations already create stacking contexts, so the
footer nav's corner still reads as a page laid across the sheet beneath it. The
`drop-shadow()` chain on its `::before`, following its own rough contour, is the cast shadow
that sells that overlap.

Variant `.window--deep` (for prose panels): only overrides `--sheet` (brighter reading-sheet
gradient, `#f2ead6` → `#e9debf` → `--paper-lo`) and padding; border, shadow and deckle filter
are inherited from the base `.window`/`.window::before` rules.

Mobile command-menu pills (below 880px) get the same restructuring at pill scale: the paper
— grained cream-to-tan gradient, 1px `--edge` border — moves onto a filtered pseudo-element
too. Since the quill cursor already owns `::before` on the pill link, the paper rides
`::after` instead, filtered with `#rough-pill` (same recipe, smaller `scale="5"`, more
generous filter region since the element is small) plus one small `drop-shadow()`. The
stacked-shade layer is gone. Because the paper now sits behind the pill in its own layer,
the hover/selected amber ink wash is just a plain `background` gradient on the pill element
itself — no need to re-declare the grain+gradient stack under it, as the old beveled-pill
rule had to. The `.command-menu__status` readout gets the identical `::before` treatment
(no quill conflict there, so it doesn't need `::after`). `[aria-current]` behavior is
unchanged.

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
down-right at the row's label (mirrored from the Dispatches emblem so it aims at the text),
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
  Dispatches / Bestiary / Peoples / Politics / The Lake / Freewrites (site sections sorted by
  `menu_weight`), plus a small separated "Vvell" (home) entry at top and a second, matching
  "About" entry at the bottom (both `<ul class="command-menu__home">`, ruled off with
  `border-bottom`/`--rule`) — `aria-current="page"` on the active section or page — with the
  archive's **status readout** ruled off at the foot of the same sheet: `Location`
  (`Vvell — the shore`), `Words` (a Gil-readout-style total, `48,210`), and `Surveyed`
  (today's build date).
- Skip link, visible `:focus-visible`, semantic landmarks (`nav`, `main`).

### Home (`layouts/home.html`) — the FF9 main menu

```
+--------------------------------------------------------------+
| help bar: "Select a record. The lake keeps the rest."         |
+-----------------------------------------+--------------------+
| ROSTER window (featured entries,        |  COMMAND window    |
| like party-member rows):                |   > Dispatches          |
|  [emblem] Title                         |     Bestiary       |
|           Dispatches · summary line          |     Peoples        |
|  [emblem] Title                         |     Politics       |
|           Bestiary · summary line       |     The Lake       |
|  ... (5-6 newest entries)               |  ----------------  |
|                                         |  Location ...Ring  |
|                                         |  Surveyed 7.7.2026 |
+-----------------------------------------+--------------------+
```

Roster rows: left square **emblem tile** (36px, inline SVG per section: wave for Lake,
claw for Bestiary, banner for Politics, quill for Dispatches, ring for Peoples — simple 2-color
marks, cream on panel-dark; this tile alone keeps the old dark bevel, like an inked stamp
block on the page), title inherits the sheet's ink, section + one-line summary beneath in
small `--ink-soft`. No per-entry word count in list rows. Whole row is the
link; quill cursor + amber ink-wash highlight on hover/focus. A small "VVELL" Cinzel
wordmark sits above the roster window or in the help bar's left edge.

The roster pool (`layouts/home.html`) is `site.RegularPages` filtered to `Section != ""`
(drops root-level pages like About, which have no section) and then to `Params.raw != true`
(drops Freewrites entries) — so raw freewriting sessions and the About page never surface
as "new to the record"; only the polished Dispatches/Bestiary/Peoples/Politics/Lake entries do.

### Section list (`layouts/_default/list.html`)

One `.window`: title (Cinzel, amber) and summary in a ruled-off head, then the entry rows
(same row anatomy as roster, dates shown small) beneath. Command menu persists right.

### Single entry (`layouts/_default/single.html`)

Help bar shows the entry's `summary`. Prose in `.window--deep`: title (Cinzel amber),
section + date + estimated reading time metadata line (`--ink-soft`; reading time derived
from word count, never the raw count), then body set in Alegreya,
`max-width: 68ch`, ~1.05rem/1.7. When the entry's frontmatter sets `raw: true`, the meta
line appends ` · raw freewrite, unedited` after the reading time (this is how Freewrites
entries are marked in place, since the section as a whole isn't visually distinct from
Dispatches/Bestiary/etc). Below: a footer menu row — `◀ previous`, `Back to
<section>`, `next ▶` — styled as quill-cursor menu items.

**Sources window** (conditional, between the prose article and the footer nav). When an
entry's frontmatter carries a `sources` list, an `<aside class="window sources-window">`
renders after `.prose-window` and before `.footer-nav`, listing the freewriting sessions
the entry was worked up from:

```
+-----------------------------------------------+
| Sources                                        |
| Worked up from the raw freewriting sessions:   |
|  The First Freewrite Title (underlined link)   |
|  Another Session Title (underlined link)       |
+-----------------------------------------------+
```

- `.sources-window__title` — "Sources", `h2`, `1rem`.
- `.sources-window__note` — one line, `--ink-soft`, `.9rem`: "Worked up from the raw
  freewriting sessions:".
- `.sources-window__list` — unstyled `<ul>`; each `<li>` links to `/freewrites/<slug>/`
  (resolved via `site.GetPage (printf "/freewrites/%s" .)` for each entry in `sources`,
  with a build-time `warnf` if a slug doesn't resolve). Link text is the freewrite's own
  title (`.menu-label` span); `data-help` is set to the freewrite's `summary`, falling back
  to its title. Links are plain underlined `--ink-strong`, turning `--ember-hot` on
  hover/focus (no quill cursor here — this is a citation list, not a menu). Uses `#rough-c`
  and `rotate: .3deg` (see the window component section above), `margin-top: 1.1rem` to
  clear the prose sheet above it.

### About (`content/about.md`)

A root-level page (no section — lives directly under `content/`, not in one of the six
`content/<section>/` folders), rendered through the same `layouts/page.html` as any other
entry: title, prose in `.window--deep`, footer nav. It has no `.CurrentSection`, so the
meta line's section link is simply omitted, and — being root-level — it's excluded from
the home roster (see below). Reached via the second `command-menu__home`-style entry at
the foot of the command menu, not via the section list. Its `summary` frontmatter doubles
as the About link's `data-help` fallback text and as ad hoc copy explaining the archive's
editorial process (freewrites → LLM drafting/synthesis against canon → author review) and
pointing to Freewrites and to entries' Sources notes.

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
title: "The Ninth Crossing"
summary: "A ferryman counts his crossings, and the lake counts with him."  # ≤120 chars, feeds the help bar
date: 2026-03-14
raw: true                        # optional; marks a page as an unedited freewriting session
sources: ["ninth-crossing-freewrite"]  # optional; slugs of freewrites under content/freewrites/
---
```

- `raw: true` marks a page as an unedited freewriting session: the single-page meta line
  appends " · raw freewrite, unedited", and the page is excluded from the home roster. It's
  set on every entry under `content/freewrites/`, but the field itself isn't
  section-specific — it's what the templates actually check.
- `sources` is a list of freewrite slugs (the `content/freewrites/<slug>.md` filename, no
  extension), set on a polished entry to cite the raw session(s) it was worked up from. Each
  slug is resolved against `content/freewrites/` and rendered as a link in that entry's
  Sources window (see Single entry, above). Unset or empty on entries that don't cite a
  freewrite — the Sources window only renders `{{ with .Params.sources }}`.

Sections under `content/`: `dispatches/`, `bestiary/`, `peoples/`, `politics/`, `lake/`,
`freewrites/`. Each has an `_index.md` with `title`, `summary` (used as the section's
list-page intro, and as the help bar's text when its command-menu link is hovered/focused),
and `menu_weight` for command-menu order (Dispatches 1 … The Lake 5, Freewrites 6). Freewrites is
a section like any other — its `_index.md` and entries render through the same
`layouts/section.html` list-window / `layouts/page.html` prose-window as Dispatches et al. — its
entries are simply all `raw: true`, which is what excludes them from the home roster and
labels them in place. `content/about.md` is the one page that sits outside this list
entirely (root-level, no section — see About, above).

## Hugo specifics

- `hugo.toml`: `title = "Vvell"`, `baseURL = "https://example.org/"`, disable taxonomies/RSS
  kinds not needed; `[markup.goldmark.renderer] unsafe = false`.
- CSS via `resources.Get "css/menu.css" | minify | fingerprint`; same for JS.
- No word counts shown anywhere; single entries show `.ReadingTime` instead.
- Command menu built from `site.Sections` (all six: Dispatches, Bestiary, Peoples, Politics,
  The Lake, Freewrites) ordered by `menu_weight`, plus the two hardcoded `command-menu__home`
  entries (Vvell/home at top, About at bottom) that aren't sections at all.

## Copy voice

Grounded literary fantasy. Interface copy is quiet and diegetic — the site is an archive
kept by someone on the Vvell's shore ("Select a record. The lake keeps the rest."). Never
marketing-speak. Errors/empty states give direction in the archivist's voice.
