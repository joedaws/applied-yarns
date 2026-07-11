# MSPA-Style Linear Story + Multi-Project Restructure — Design

**Date:** 2026-07-10
**Status:** Approved pending spec review

## Goal

Turn Dispatches into a linear serial in the manner of MS Paint Adventures: each
dispatch is one entry in a single ordered story, dated in the world's own calendar,
read front-to-back with a prominent "next" link, and the reader's position is
remembered between visits. The reference sections (Politics, Peoples, Bestiary, The
Lake) remain browsable archives. The site also restructures so other writing
projects can live alongside Vvell.

## 1. The Vvell calendar (new canon — goes into WORLD.md)

A lunar year of **16 cycles** (months). Each cycle is one full lunation of
**8 weeks** (the eight phases of the moon), each week **4 days**, each day
**4 watches** — a 32-day cycle, a 512-day year. Cycle names are Welsh numerals
used as proper names; week and day names are loose anglicizations of Welsh
roots; watch names are plain English (Welsh roots noted for heritage).

**Cycles** (short names derived from the Welsh numerals one–sixteen):
The following Welsh numerals inspire the names of the cycles (which are like months):
Un, Dau, Tri, Pedwar, Pump, Chwech, Saith, Wyth, Naw, Deg, Unarddeg, Deuddeg,
Triarddeg, Pedwarddeg, Pymtheg, Unarbymtheg.

| #  | Name |
|----|------|
| 1  | Un   |
| 2  | Da   |
| 3  | Ti   | 
| 4  | Wa   | 
| 5  | Pu   |
| 6  | Ce   |
| 7  | Sa   | 
| 8  | Wy   | 
| 9  | Na   |
| 10 | De   |
| 11 | Ud   |
| 12 | Du   |
| 13 | Ta   |
| 14 | Pe   |
| 15 | Py   |
| 16 | Ar   |

**Weeks** (the eight moon phases, in order through the lunation):

| # | Name | Phase | Welsh root |
|---|--------|-----------------|--------------------|
| 1 | Neyd   | new moon        | newydd (new)       |
| 2 | Egin   | waxing crescent | egin (young shoot) |
| 3 | Hanr   | first quarter   | hanner (half)      |
| 4 | Bron   | waxing gibbous  | bron (almost)      |
| 5 | Llan   | full moon       | llawn (full)       |
| 6 | Cill   | waning gibbous  | cil (on the wane)  |
| 7 | Olaf   | last quarter    | olaf (last)        |
| 8 | Henn   | waning crescent | hen (old)          |

**Days** (anglicized element + `dyth`, the anglicized *dydd*, "day"):

| # | Name       | Element | Welsh root |
|---|------------|---------|------------|
| 1 | Tanndyth   | fire    | tân        |
| 2 | Gwindyth   | wind    | gwynt      |
| 3 | Durrdyth   | water   | dŵr        |
| 4 | Dairdyth   | earth   | daear      |

**Watches** (four per day, in order):

| # | Name   | Meaning | Welsh root |
|---|--------|---------|------------|
| 1 | Dawn | dawn | gwawr |
| 2 | Noon | high | uchel |
| 3 | Dusk | dusk | cyfnos |
| 4 | Dark | deep | dwfn |

**Dateline rendering:** *"Durrdyth of the Llan week of Sa, the Noon watch."*

**Years:** the schema has an optional `year` integer; it is omitted from
frontmatter and hidden from display until the story needs one. No era name yet.

## 2. Frontmatter schema (dispatches)

The real-world `date:` stays — it is the authoring record and keeps the
freewrite `sources` linkage intact. In-world time is new structured params:

```yaml
title: "A Fish for the Truth"
summary: "…"
date: 2026-07-09          # real-world authoring date (unchanged)
sources: ["2026-07-09-the-par-fish-plan"]
vvell:
  cycle: 7                # Sa
  week: 5                 # Llan
  day: 3                  # Durrdyth
  watch: 2                # Noon
  # year: (optional, omitted for now)
```

Ordering is the tuple (year, cycle, week, day, watch) computed in templates — no
hand-maintained `weight`. Two dispatches may share a day if their watches
differ; two dispatches must not share the same full tuple (a build-time
`errorf`/`warnf` in the template guards against ties).

The two existing dispatches get retrofit in-world dates (author picks exact
values during implementation; sequence must preserve their current story order:
*The Stamp and the Smoke* then *A Fish for the Truth*).

## 3. Reading flow (MSPA-style)

**Dispatch page (`/vvell/dispatches/<slug>/`):**
- In-world dateline under the title (replaces the real date in the visible page).
- Bottom of the sheet: a full-width **next link** — arrow plus the next entry's
  dateline/title, ember ink, the page's single strong call-to-action (MSPA's "==>").
- A smaller **previous** link near it. First entry has no previous; last entry's
  next-slot says the story continues (e.g. "to be continued —").

**Story landing (`/vvell/dispatches/`):**
- "Begin" → first entry.
- "Resume — <title>" → shown only when a bookmark exists (see §4).
- Table of contents: all entries in story order, grouped by cycle, then week,
  each row showing dateline + title. Rows the reader has passed need no special
  marking in v1.

## 4. Reader bookmark

`localStorage`, not a cookie — static site, no server, nothing to read a cookie.
- Key: `vvell:bookmark` (per-project namespace so future projects get their own).
- Value: JSON `{ url, title, dateline }`.
- Every dispatch page runs a few lines of inline JS on load that overwrite the
  bookmark with itself. Reading is position; no explicit "save" action.
- The story landing reads the key and, if present, renders the Resume row.
- Progressive enhancement: without JS the site is fully readable; only Resume
  is absent.
- No consent banner: the bookmark is device-only, never transmitted, and
  strictly necessary for a user-facing feature — the exempt category under
  ePrivacy/GDPR. Optional in-voice disclosure line on the About page instead.

## 5. Multi-project restructure

- All Vvell content moves to `content/vvell/` — sections become nested Hugo
  sections: `content/vvell/dispatches/`, `bestiary/`, `peoples/`, `politics/`,
  `lake/`, `freewrites/`, plus `content/vvell/_index.md` (the FF9 command-menu
  home, currently the site home) and `content/vvell/about.md`.
- URLs: everything gains the `/vvell/` prefix. No redirects needed (site not
  yet published at a stable domain).
- Site root `/` becomes a spare landing page titled **Atelier** listing writing
  projects — just Vvell today. `hugo.toml` title changes to `Atelier`.
- Layouts stay shared. The FF9 look keys off the Vvell section (e.g. section
  match or a `cascade` param in `content/vvell/_index.md`) so a future project
  can carry a different skin. The Atelier landing gets its own minimal layout.
- A second project later = new `content/<project>/` folder + its own home page.

## 6. Error handling & edge cases

- Missing `vvell` date params on a dispatch: template `errorf` fails the build
  with the file path (a serial with an undated entry is a broken serial).
- Duplicate full date tuple: build warning naming both files.
- Corrupt/absent localStorage JSON: Resume row simply not rendered (try/catch).
- Bookmark pointing at a deleted/renamed entry: the link 404s; acceptable for
  v1 (single-author site; slugs rarely change).
- Bookmark lifetime: localStorage persists across sessions and hard refreshes;
  it is lost on clearing site data, in private windows, across devices, and in
  Safari after ~7 days without a visit (ITP). Acceptable — the reader falls
  back to Begin + the table of contents.

## 7. Testing

- `hugo build` clean, plus fixture checks: entries render in tuple order;
  next/prev links pair correctly; first/last entries handle missing neighbors.
- Manual browser check: visit entry → return to landing → Resume appears and
  points at that entry; works after reload; absent in a private window.
- Reference sections and freewrites render unchanged under `/vvell/`.

## Out of scope (YAGNI)

- Cross-device sync of reading position.
- "Read/unread" marking in the table of contents.
- RSS/feeds (already disabled), redirects from old URLs, a second project's
  actual content, era/year display.
