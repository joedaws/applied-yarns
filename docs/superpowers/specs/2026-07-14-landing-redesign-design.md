# Applied Yarns landing redesign — design

**Date:** 2026-07-14
**Status:** Approved (design), pending implementation

## Goal

Reshape the site-root landing page so it feels like the centered, full-screen
"pause menu" stage of `../joedaws.github.io`, but with two deliberate
differences:

1. The scrolling tessellation behind the panel is **spaced, alternating
   up/down triangles** — not the reference's tiled computer icon.
2. The menu panel itself stays the existing **aged-paper `.window` sheet**
   (deckle edges, grain, iron-gall ink) rather than the reference's cream
   FF-menu panel. The menu "reads like paper."

Each menu entry is a **button with room for a title** (e.g. `Vvell`) **and a
short description** (the section summary). One button today (`vvell`); more
sections become more rows automatically.

## Decisions (from brainstorming)

- **Motion:** drift only. The triangle field scrolls diagonally forever. No
  mouse/cursor tilt on the panel.
- **Triangles:** hollow, outlined, spaced, alternating up/down. Dim steel/haze
  color over the dark water.
- **Scope:** the site-root landing only. Keep the `Applied Yarns` Cinzel title
  above the paper menu. The `/vvell/` interior pages are untouched.
- **Copy:** leave the existing section summaries as the button descriptions
  (`vvell` → "A fiction archive for the world of an unfathomable lake.").
  Editable later in `content/vvell/_index.md`. Keep the intro note line
  ("A shelf of writing projects.") inside the paper sheet.

## Current state (for reference)

- Hugo site. Root landing = `layouts/home.html`, wrapped by `baseof.html` in the
  **atelier branch** (`<main class="atelier-col">`) — the branch used when the
  page is *not* under `/vvell/`.
- `home.html` renders: `<h1 class="atelier-title">` → `.window.atelier-window`
  containing `.atelier-note` (the summary) + `.roster-window__list` of
  `site.Home.Sections`, each via the `entry-row.html` partial.
- `entry-row.html` already renders emblem + `.entry-row__title` +
  `.entry-row__meta` (the summary), so title + description already exists; the
  meta is currently `white-space: nowrap` + ellipsis.
- Background: `.bg-rings` (fixed, dark radial gradient + lakewater ripples),
  rendered globally in `baseof.html` above the vvell/atelier split.
- Reference (`joedaws.github.io`): `.bg-near` is a fixed, full-screen tiled SVG
  (130×130 computer) animated by a `translate(130px,130px)` keyframe (9s);
  panel is flex-centered in the viewport with `overflow: hidden`.

## Design

### 1. Stage (centering)

The landing becomes a full-viewport, vertically-centered column. Scoped to the
landing via `.atelier-col` (landing-only class):

- `.atelier-col`: `min-height: 100vh; display: flex; flex-direction: column;
  justify-content: center;` and drop the current `margin: 16vh auto 4rem` top
  anchor (keep horizontal centering + max width). This centers the title +
  paper menu in the viewport like the reference.

The existing `.bg-rings` stays as the dark-water gradient base.

### 2. Triangle tessellation layer (`.bg-triangles`)

- Added as `<div class="bg-triangles" aria-hidden="true"></div>` inside the
  **atelier branch** of `baseof.html` only (so it never appears on `/vvell/`
  interior pages). Sits above `.bg-rings`, below the centered content.
- Fixed, full-screen, `pointer-events: none`, `z-index` below the panel and
  above `.bg-rings`. Inset by one tile (e.g. `inset: -180px`) so the diagonal
  translate loop never reveals an edge.
- `background-image`: a data-URI SVG tile of hollow, spaced triangles —
  up-pointing and down-pointing alternating within the tile so the repeat reads
  as an alternating field with gaps between shapes. Stroke = `--haze`
  (`#a8b0c8`), thin, no fill. Tile ~160×160 (tune for spacing).
- `opacity` ~0.15 so it's subtle over the dark water and never competes with the
  amber paper.
- Drift: `@keyframes drift-triangles { from { transform: translate(0,0) }
  to { transform: translate(<tile>, <tile>) } }`, `linear infinite`, ~20s
  (calmer than the reference's 9s). Diagonal ↘.
- Reduced motion: the existing global `@media (prefers-reduced-motion: reduce)`
  rule already forces `animation-duration` to ~0, freezing the field. No extra
  rule needed; confirm during verify.

### 3. Title

Unchanged: `.atelier-title` "Applied Yarns" in Cinzel, on the water, above the
sheet (keeps its existing drop shadow).

### 4. Paper menu + buttons

The menu stays the `.window.atelier-window` aged-paper sheet — the "reads like
paper" element. Inside, unchanged order: `.atelier-note` intro line, then the
button list.

Each **button** is the existing `entry-row.html` (emblem + title + description).
Landing-only overrides, scoped under `.atelier-window` so the `/vvell/` roster
rows are unaffected:

- Roomier hit target: increase `.atelier-window .entry-row__link` padding.
- Larger title: bump `.atelier-window .entry-row__title` size.
- **Let the description wrap:** `.atelier-window .entry-row__meta {
  white-space: normal; overflow: visible; text-overflow: clip; }` so a full
  sentence fits instead of being truncated.

No markup change needed to add title/description — the partial already provides
both. Adding a second site section later automatically adds a second button.

## Files touched

- `layouts/home.html` — landing markup (stage wrapper if needed; keep title,
  note, roster list).
- `layouts/baseof.html` — add `.bg-triangles` div in the atelier (`else`)
  branch only.
- `assets/css/menu.css` — extend the `.atelier-*` block: centering stage,
  `.bg-triangles` tile + `drift-triangles` keyframe, roomier button overrides,
  wrapping description.

No changes to `entry-row.html`, the vvell layouts, or content copy.

## Verification

- `hugo` (or the project build) completes without errors.
- Load the landing (`/`): "Applied Yarns" title centered; paper sheet reads as
  paper; the `vvell` button shows title + a wrapped one-sentence description;
  triangles drift diagonally behind the panel; no horizontal scrollbar.
- Load `/vvell/`: interior grid, help bar, command menu unchanged; no triangle
  field, no centering change.
- With `prefers-reduced-motion: reduce`, the triangle field is static.

## Out of scope

- Cursor/3D tilt parallax (explicitly declined).
- Multi-layer depth parallax.
- Changing the reference's cream FF-menu styling onto our menu (we keep paper).
- Editing section summary copy (done later in content front matter).
