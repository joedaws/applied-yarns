# Vvell Book-Mode Reading — Design

**Date:** 2026-07-14
**Status:** Approved (pending spec review)

## Problem

Long Vvell prose pages (dispatches and other reading pages) scroll as one tall
`.prose-window` panel. On fast scroll, panels render blank for a beat before
their paper appears. Root cause: every `.window` draws its sheet on a
`::before` pseudo-element running a live SVG `feTurbulence` + `feDisplacementMap`
filter (`--rough`, the deckle edge) plus two `drop-shadow`s. That filter is not
on the compositor fast path, so each window entering the viewport during a fast
scroll must be re-rasterized before it can paint — and the paper lives on that
filtered layer, so until it's ready the panel looks empty. Long pages have many
such windows, compounding the lag.

## Direction

Rather than optimize the scroll, change the reading model: paginate long Vvell
prose into fixed-length "leaves" the reader turns like a book. Fixed-length
pages mean only the current leaf is on screen, so the filter cost stops
mattering — there is no long stack of filtered windows to rasterize. The
blanking problem dissolves as a side effect of the new reading model.

## Decisions (locked)

- **Page splitting:** auto-fit reflow. The browser measures and flows the
  rendered prose into fixed viewport-height leaves. No per-post authoring; plain
  markdown as today.
- **Scope:** all Vvell prose reading pages (dispatches, lake, bestiary, peoples,
  politics, freewrites — anything using the `.prose-window` layouts), but only
  **when the content overflows one leaf**. Short pages stay a single panel.
- **Turn feel:** page-curl flip (pragmatic version — see §5).
- **No-JS fallback:** degrade to the current continuous scroll. JS progressively
  upgrades eligible pages; the site stays fully functional without JS.

## Principle & degradation

Pure progressive enhancement. Server output is unchanged: `.prose-window`
renders the whole `{{ .Content }}`. With no JS, or before `book.js` runs, it is
the current scrolling panel. JS then upgrades `[data-book]` prose windows into a
paginated book. Nothing about the build, the markdown, or the writing workflow
changes.

## Components

- **Layout hook.** Add `data-book` to the `.prose-window` article in
  `layouts/dispatch.html` and `layouts/page.html`. Explicit opt-in; a page can
  later suppress it via front matter (`book: false`) if ever needed. Both
  layouts already share the identical `.prose-window > .prose-body >
  {{ .Content }}` structure, so one hook covers dispatches and all other prose.
  List/landing layouts have no `.prose-body` and are naturally excluded.
- **`assets/js/book.js`.** New self-contained module, separate from `menu.js`
  (single purpose). Runs only when a `[data-book]` prose window is present.
  Pipeline: detect eligibility → measure → paginate into leaves → build controls
  → wire the flip → handle resize.
- **`assets/css/book.css`** (or a fenced section of `menu.css`). Styles for
  `.book`, `.leaf`, the curl animation, the controls, the quill turn-icon, and
  the alchemical next-dispatch glyph. Loaded the same way `menu.css` is
  (minify + fingerprint in `baseof.html`).

## Eligibility ("conditionally, when long")

After measuring, if the prose fits within one leaf height, do nothing — it stays
a single fixed panel. Only content that overflows one screen becomes a book.
Short pages never get dead controls.

## Pagination (auto-fit reflow)

- **Leaf size.** Width = the prose-window content width. Height =
  `viewport − chrome/frame margins`, clamped to a comfortable maximum measure.
  Fixed per layout.
- **Packing.** Clone the content's block children into an off-screen leaf of the
  target size; append blocks until `scrollHeight` exceeds the leaf, then close it
  and start the next. A single block taller than one leaf (a rare long
  paragraph) is split at sentence/word boundaries so no leaf overflows — this
  keeps leaves truly fixed-length.
- **Reflow.** On resize / orientation change (debounced), re-paginate and
  restore the reader to the leaf containing the block they were reading.

## Page-curl flip & quill affordance

- Leaves are real DOM nodes stacked at the same position; only the top two exist
  visually at once. Turning "next" rotates the top leaf around its **left spine**
  (`rotateY`, `transform-origin: left`), revealing the next leaf beneath.
- **Pragmatic realism (locked):** front face = the real page text; back face =
  paper texture. Readers do not scan the back mid-flip, and this keeps the flip
  to one animated element.
- **Anti-jank.** During the flip the moving leaf drops the live SVG deckle
  filter for a pre-baked shadow and rides its own compositor layer.
  `prefers-reduced-motion` swaps the curl for an instant / crossfade turn.
- **Turn affordance.** A quill-family icon matching the existing `quill-bob`
  menu cursor — a small quill/dip-nib flourish at the lower corners (‹ prev
  left, › next right) — plus a page counter (`3 / 6`). Same gentle bob on hover
  so it reads as kin to the menu quill.

## Controls & access

Click/tap the corner quills, keyboard **←/→** (Home/End = first/last), and
**swipe** on touch. An **"unfold" escape hatch** returns to continuous scroll,
which also serves find-in-page (Ctrl+F), printing, and readers who prefer it. A
print stylesheet forces the continuous view.

## After-matter & next-dispatch glyph

- The **book contains the prose only.** The existing Sources / next-dispatch /
  footer-nav / subscribe panels remain as normal panels below the book, exactly
  as today. (Pulling "next dispatch" into a final turnable leaf is a possible
  phase 2, not v1.)
- **Next-dispatch affordance.** Replace the `==>` ASCII arrow in the
  `.story-next` panel (`layouts/dispatch.html`) with an **alchemical glyph in
  the favicon's family** — the site's iconography is alchemical (favicon =
  Water 🜄 + Fire 🜂 element triangles under a bar). The glyph should read as
  forward/onward and match the favicon's hand: stroked, rounded linecaps, using
  the same light/dark palette vars. Default candidate: a single ascending
  (fire) element triangle rendered as a small inline SVG echoing the favicon;
  exact glyph finalized during implementation.

## Testing

Local Hugo, verified on:

- A genuinely long dispatch (*A Rumor of Relics*) — pagination correctness,
  no leaf overflow, no dropped/duplicated content.
- A short page — stays a single panel, no controls.
- No-JS — continuous scroll fallback intact.
- `prefers-reduced-motion` — instant/crossfade turn.
- Resize / orientation — re-pagination restores reading position.
- Keyboard (←/→, Home/End), touch swipe, and the unfold escape hatch.
- Before/after scroll profile confirming the blanking is gone.

## Out of scope (v1)

- Next-dispatch as a turnable closing leaf (phase 2).
- Persisting leaf position across visits (bookmark stays URL-level as today).
- Author-inserted manual page breaks.
