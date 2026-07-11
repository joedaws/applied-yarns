# Story-first command menu — design

2026-07-11. Approved in conversation.

## Problem

Arriving on `/vvell/` from the Atelier hub, the serial is not prominent: the
command menu lists Dispatches as one section link among six. The story should
lead the navigation, enumerated per-dispatch, without spoiling or listing the
entire (eventually long) serial.

## Decision summary

Split the shared command menu (`layouts/partials/command-menu.html`) into a
**story group** (enumerated dispatches, windowed to the reader's position) and
an **archive group** (all other sections). Windowing is client-side
progressive enhancement over a fully server-rendered list (approach A of
three considered; see Alternatives).

## Nav structure

Top to bottom, on every vvell page:

1. **Vvell** home link — unchanged.
2. **Story group**:
   - A "Dispatches" heading row linking to `/vvell/dispatches/` (the contents
     page).
   - An "earlier dispatches…" row linking to the contents page, hidden by
     default; JS reveals it when the window does not start at the first
     dispatch.
   - An ordered list of **every** dispatch in story order, via the existing
     `partialCached "vvell/story-order.html"` partial. Each row:
     - label: `N · Title` where N is the 1-based story-order index;
     - `data-help`: the dispatch `summary` (falling back to title), matching
       existing menu rows;
     - a machine-readable index (e.g. `data-story-index`) for the JS.
   - Rows past the first 10 are hidden by **default CSS** (so the no-JS and
     first-visit states are correct without any script).
3. **Archive group**: the existing `menu_weight` loop with the Dispatches
   section filtered out — Bestiary, Peoples, Politics, The Lake, Freewrites —
   then the About row, all unchanged in markup style.
4. Status readout (`command-menu__status`) — unchanged.

## Windowing behavior (JS, in `assets/js/menu.js`)

Reader position, in priority order:

1. If the current page is itself a dispatch (its URL matches a row), that row
   is the position.
2. Otherwise the `vvell:bookmark` localStorage entry (already written by
   `layouts/dispatch.html`), matched by URL against the rows.
3. Otherwise no position: leave the default first-10 window.

With a position at index `i`, show rows `i` through `i + 9` and hide the
rest. The positioned row gets the existing `aria-current` treatment (amber
ink + quill cursor styles already keyed to `aria-current` in `menu.css`).
When `i > 0`, reveal the "earlier dispatches…" row.

Edge cases:

- Bookmark URL matches no row (dispatch renamed/removed): treat as no
  position.
- Fewer than 10 dispatches: all visible (window larger than list).
- Position near the end: show current + whatever remains; do **not**
  back-fill earlier rows to pad to 10.
- `localStorage` throws (private mode): treat as no position.

## Mobile (< 880px, the pill layout)

The enumerated list is hidden entirely via CSS. In its place the story group
renders two pills:

- **Dispatches** → contents page (this is the heading row restyled as a
  pill, consistent with other section pills);
- **Resume ▸** → the reader's current dispatch (JS, from the same position
  logic); labeled **Begin** and pointing at the first dispatch when there is
  no position. Without JS this pill falls back to the first dispatch labeled
  "Begin" (server-rendered default).

## Out of scope / unchanged

- `vvell-home.html` "New to the record" roster.
- Dispatches contents page (`story-landing.html`), including its own
  Begin/Resume links.
- `dispatch.html` footer nav, `==>` next link, and the bookmark writer.
- Numbering assumes in-world dates (story order) are stable once published;
  inserting a dispatch mid-stream renumbers later rows, which is accepted.

## Alternatives considered

- **B — JS-only from a JSON manifest**: smallest HTML, but the story section
  is empty without JS and flashes on load; rejected.
- **C — server-rendered first 10 + inline JSON re-render**: better page
  weight at scale but duplicates row markup in JS; rejected for now.
  **Graduation path**: if the serial grows past a few hundred dispatches,
  move to C — the windowing contract in this spec stays the same.

## Verification

`hugo build` clean, then serve (`hugo server`) and check:

1. Fresh visitor (no localStorage): first 10 dispatches listed (currently
   all 2), no "earlier dispatches…" row, no row highlighted.
2. Visit a dispatch, return to another vvell page: window starts at that
   dispatch, it carries `aria-current`, "earlier…" row appears iff it is not
   the first.
3. On a dispatch page itself, the nav highlights that dispatch regardless of
   bookmark staleness.
4. JS disabled: first 10, "earlier…" row absent, mobile pill says "Begin".
5. Narrow viewport: no enumerated list; Dispatches + Begin/Resume pills
   present alongside the other section pills.
