# Applied Yarns Landing Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reshape the site-root landing into a full-viewport, vertically-centered stage with a drifting spaced-triangle tessellation behind the existing aged-paper menu, whose buttons show a title and a wrapping description.

**Architecture:** Pure Hugo-template + CSS change, scoped to the atelier landing. A new fixed `.bg-triangles` layer (data-URI SVG tile, diagonal drift) is added only in `baseof.html`'s atelier branch, so `/vvell/` interior pages are untouched. The menu stays the `.window.atelier-window` paper sheet; landing-only CSS overrides center the column and give the entry-row buttons room + a wrapping description. No markup change to `home.html` is required (centering and triangles are handled in `baseof.html` + CSS).

**Tech Stack:** Hugo static site generator; hand-written CSS in `assets/css/menu.css` (Hugo-pipes minified + fingerprinted); no JS added.

## Global Constraints

- Scope is the **site-root landing only**. The `/vvell/` interior grid, help bar, and command menu must render unchanged. The atelier branch in `baseof.html` is the `else` branch (page is NOT `/vvell` and not one of its descendants) — put landing-only markup there.
- **Motion is drift-only.** No cursor/3D tilt. No JavaScript.
- Triangle color is the existing `--haze` (`#a8b0c8`); the layer is subtle (`opacity` ~0.15) and hollow (no fill).
- Respect `prefers-reduced-motion`: the existing global rule in `menu.css` forces `animation-duration` to ~0 — do not add motion that escapes it.
- Do not edit `layouts/partials/entry-row.html`, the vvell layouts, or content-copy front matter.
- Follow the file's existing conventions: CSS custom properties from `:root`, the `.atelier-*` block near the bottom of `menu.css`, deckle/paper aesthetic left intact.

---

## Task 1: Centered stage + drifting triangle tessellation

**Files:**
- Modify: `layouts/baseof.html` (atelier `else` branch, around lines 63-67)
- Modify: `assets/css/menu.css` (the `.atelier-*` block, around lines 820-843)
- Verify against generated: `public/index.html`, `public/vvell/index.html`

**Interfaces:**
- Consumes: existing CSS custom properties `--haze`, `--abyss`; existing `.bg-rings` layer (stays as the gradient base); existing `.atelier-col` / `.atelier-title` / `.atelier-window` structure emitted by `layouts/home.html`.
- Produces: a fixed `.bg-triangles` background layer and a vertically-centered `.atelier-col`. Task 2 relies only on the unchanged `.atelier-window` / `entry-row` markup, not on anything new here.

- [ ] **Step 1: Add the `.bg-triangles` layer to the atelier branch of `baseof.html`**

In `layouts/baseof.html`, the atelier branch currently reads:

```go-html-template
  {{- else }}
  <main id="main" class="atelier-col">
    {{ block "main" . }}{{ end }}
  </main>
  {{- end }}
```

Change it to add the triangle layer (it must live inside this `else` branch so it never renders on `/vvell/` pages):

```go-html-template
  {{- else }}
  <div class="bg-triangles" aria-hidden="true"></div>
  <main id="main" class="atelier-col">
    {{ block "main" . }}{{ end }}
  </main>
  {{- end }}
```

- [ ] **Step 2: Add the centering + triangle CSS in `menu.css`**

In `assets/css/menu.css`, find the atelier block that begins with the comment
`/* ---- Atelier landing (site root, outside the Vvell chrome) ----------------- */`
and the `.atelier-col` rule:

```css
.atelier-col {
  width: min(34rem, calc(100% - 2.5rem));
  margin: 16vh auto 4rem;
}
```

Replace that `.atelier-col` rule with a vertically-centered stage, and add the
`.bg-triangles` layer + drift keyframe immediately after it:

```css
.atelier-col {
  width: min(34rem, calc(100% - 2.5rem));
  margin-inline: auto;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-block: 4rem;
}

/* Drifting tessellation behind the landing menu: hollow, spaced, alternating
   up/down triangles in dim steel. Fixed and inset by one tile so the diagonal
   translate loop never exposes an edge. Sits above .bg-rings (later in the DOM,
   same negative z-index) and below the normal-flow .atelier-col content. */
.bg-triangles {
  position: fixed;
  inset: -180px;
  z-index: -1;
  pointer-events: none;
  opacity: .15;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cg fill='none' stroke='%23a8b0c8' stroke-width='1.5'%3E%3Cpolygon points='40,26 26,54 54,54'/%3E%3Cpolygon points='106,106 134,106 120,134'/%3E%3C/g%3E%3C/svg%3E");
  background-size: 160px 160px;
  animation: drift-triangles 20s linear infinite;
}

@keyframes drift-triangles {
  from { transform: translate(0, 0); }
  to   { transform: translate(160px, 160px); }
}
```

Note: the global `@media (prefers-reduced-motion: reduce)` rule already in this
file (`*, *::before, *::after { animation-duration: .001ms !important; ... }`)
freezes `.bg-triangles`. Do not add a separate reduced-motion rule.

- [ ] **Step 3: Build the site**

Run: `hugo --gc --minify -d public`
Expected: build completes with no errors; `public/index.html` and
`public/vvell/index.html` are (re)written.

- [ ] **Step 4: Verify the landing has the triangle layer and `/vvell/` does not**

Run: `grep -c 'bg-triangles' public/index.html public/vvell/index.html`
Expected: `public/index.html:1` (or higher) and `public/vvell/index.html:0` —
proving the layer is scoped to the landing.

- [ ] **Step 5: Visual confirmation**

Run: `hugo server` (or the project's usual dev command) and open the site root.
Confirm: the "Applied Yarns" title + paper menu are vertically centered; hollow
triangles drift diagonally (↘) behind the panel, spaced with gaps, dim steel;
no horizontal scrollbar. Open `/vvell/` and confirm the interior grid, help bar,
and command menu are unchanged with no triangle field.

- [ ] **Step 6: Commit**

```bash
git add layouts/baseof.html assets/css/menu.css
git commit -m "feat(landing): centered stage with drifting triangle tessellation

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 2: Roomier paper buttons with wrapping description

**Files:**
- Modify: `assets/css/menu.css` (append landing-only overrides to the `.atelier-*` block)
- Verify against generated: `public/index.html`

**Interfaces:**
- Consumes: the existing `entry-row.html` output inside `.atelier-window` —
  `.entry-row__link`, `.entry-row__title`, `.entry-row__meta` (the meta is the
  section summary). These global classes are defined earlier in `menu.css` with
  `white-space: nowrap` + ellipsis on both title and meta.
- Produces: no new selectors other tasks depend on; this is the final task.

- [ ] **Step 1: Add the landing-only button overrides in `menu.css`**

In `assets/css/menu.css`, immediately after the `.atelier-note` rule (end of the
atelier block), add overrides scoped under `.atelier-window` so the `/vvell/`
roster rows keep their compact single-line style:

```css
/* Landing buttons: roomier than the vvell roster rows, and the description
   (entry-row__meta = the section summary) is allowed to wrap to a full
   sentence instead of nowrap-ellipsis. Scoped to the landing sheet only. */
.atelier-window .entry-row__link {
  padding-block: .8rem;
}
.atelier-window .entry-row__title {
  font-size: 1.15rem;
  white-space: normal;
}
.atelier-window .entry-row__meta {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
  font-size: .9rem;
  line-height: 1.35;
}
```

- [ ] **Step 2: Build the site**

Run: `hugo --gc --minify -d public`
Expected: build completes with no errors.

- [ ] **Step 3: Verify the button renders title + description**

Run: `grep -o 'entry-row__title[^<]*</span><span class="entry-row__meta">[^<]*' public/index.html`
Expected: output contains the `vvell` title followed by the summary text
("A fiction archive for the world of an unfathomable lake."), confirming both
title and description are present in the button. (If the grep's exact tag order
does not match Hugo's minified output, fall back to
`grep -o 'entry-row__meta[^<]*<[^>]*>[^<]*' public/index.html` and confirm the
summary sentence appears.)

- [ ] **Step 4: Visual confirmation**

Run: `hugo server` and open the site root. Confirm the `vvell` button shows a
larger title and the full one-sentence description on its own line(s) — wrapped,
not truncated with an ellipsis — inside the paper sheet. Confirm `/vvell/` roster
rows still render compact single-line meta (unchanged).

- [ ] **Step 5: Commit**

```bash
git add assets/css/menu.css
git commit -m "feat(landing): roomier paper buttons with wrapping description

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Self-Review notes

- **Spec coverage:** stage/centering → Task 1 Step 2; triangle tessellation
  (drift-only, alternating up/down, spaced, haze, subtle) → Task 1 Steps 1-2;
  scope to landing only → Task 1 Step 1 (atelier branch) + Step 4 grep proof;
  title unchanged → no change (kept); paper menu unchanged aesthetic → no change
  to `.window`; buttons title + wrapping description → Task 2; reduced-motion →
  Task 1 Step 2 note (relies on existing global rule); no content-copy change →
  respected.
- **No placeholders:** all CSS/markup shown in full; grep commands are exact.
- **Type/name consistency:** `.bg-triangles`, `drift-triangles`,
  `.atelier-col`, `.atelier-window` used identically across tasks.
