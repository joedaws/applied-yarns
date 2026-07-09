# Freewrite Processing Pipeline — Design

**Date:** 2026-07-08
**Status:** Approved

## Purpose

Vvell's published content originates in the author's raw freewriting sessions. This
feature adds a repeatable, in-Claude workflow that turns new freewrites into canon
updates and polished site entries, plus site-facing transparency: an About page
disclosing the LLM's role and public access to the raw freewrites every entry is
based on.

## Goals

1. A project-scoped Claude Code skill (`/process-freewrites`) that ingests raw
   freewrites, checks them against `WORLD.md`, proposes changes, and — after author
   approval — updates canon and writes polished entries.
2. Raw freewrites published verbatim as a sixth content section (`freewrites/`).
3. Provenance: each polished entry links the freewrites it was drawn from via a
   `sources` frontmatter field, rendered as a "Sources" window at the end of the entry.
4. An About page explaining the process and linking to the freewrites index.

## Non-goals

- No online/automated pipeline, no API scripts, no cron. The skill runs manually
  inside a Claude Code session whenever the author adds freewrites.
- No helper scripts; the skill is pure instructions. File mechanics (slugging,
  frontmatter, moves) are performed by Claude directly.
- The skill never edits freewrite prose. Freewrites are published verbatim.

## File layout

```
freewrites/inbox/           # author drops raw .txt/.md here; any filename, no frontmatter
content/freewrites/         # processed freewrites, published verbatim (6th section)
content/freewrites/_index.md# section index with a short "raw, unedited" intro line
content/about.md            # About page, added to the site menu
.claude/skills/process-freewrites/SKILL.md   # the project-scoped skill
```

`freewrites/inbox/` is the unprocessed queue: a file still in the inbox has not been
processed. After processing, the file moves to `content/freewrites/<date>-<slug>.md`.

## Content contracts

**Processed freewrite frontmatter** — same portable contract as other sections
(`title`, `summary`, `date`) plus one flag:

```yaml
---
title: "Lake Bells"            # skill derives from content
summary: "≤120 chars"          # skill writes; becomes help-bar text
date: 2026-07-08               # date processed (or date in filename if present)
raw: true                      # marks it as unedited source material
---
<author's text, byte-for-byte verbatim>
```

**Polished entry frontmatter** — existing contract plus:

```yaml
sources: ["2026-07-08-lake-bells"]   # filename slugs (no extension) in content/freewrites/
```

Both additions are plain YAML — the SSG-portability constraint holds.

## The skill: `/process-freewrites`

Project-scoped at `.claude/skills/process-freewrites/SKILL.md`. Two phases with one
approval checkpoint between them.

**Phase 1 — Analyze (read-only):**

1. List `freewrites/inbox/`. If empty, say so and stop.
2. Read every inbox file, `WORLD.md` in full, and skim existing entries in affected
   sections for voice and overlap.
3. Present a proposal covering, per freewrite:
   - **Canon additions** — new proper nouns, facts, customs to log in `WORLD.md`,
     with the category each lands under.
   - **Canon conflicts** — anything contradicting `WORLD.md`, flagged explicitly with
     both versions quoted. Conflicts are never silently resolved; the author decides
     (revise canon, treat as apocrypha, or drop).
   - **Planned entries** — for each: target section, title, one-line pitch, and which
     freewrite(s) it draws from. One freewrite may yield multiple entries; multiple
     freewrites may feed one entry.
4. Write the proposal to `freewrites/inbox/PROPOSAL.md` as well as presenting it, so
   the checkpoint can span sessions.
5. Wait for author approval/adjustment. Do not write anything else before this.

**Resume:** if the skill is invoked and `freewrites/inbox/PROPOSAL.md` already
exists, present it and ask whether to proceed with it (Phase 2), revise it, or
discard and re-analyze. The proposal file is deleted at the end of Phase 2.

**Phase 2 — Write (after approval):**

1. Update `WORLD.md` with approved canon additions/revisions, matching its existing
   category structure and style.
2. Write each approved entry under `content/<section>/`, with `sources` listing its
   freewrite slugs. Style: match the established voice of existing entries in that
   section; every proper noun used must exist in `WORLD.md`.
3. Move each inbox file to `content/freewrites/<date>-<slug>.md`, adding frontmatter
   (`raw: true`), body verbatim.
4. Verify with a local `hugo` build, then report: canon changes, entries written,
   freewrites archived.

## Site changes

**Freewrites section** — `content/freewrites/_index.md` creates the section; it
renders through the existing section templates like the other five. Its index intro
states the entries are raw, unedited source text. If templates or the home screen
enumerate sections explicitly, add freewrites there; the `raw: true` flag is available
to templates for labeling.

**Sources window** — the single-page template renders, for any page with a non-empty
`sources` param, a small FF9-styled window at the end of the entry: heading "Sources",
one link per slug to `/freewrites/<slug>/`. Entries without `sources` render exactly
as today.

**About page** — `content/about.md`, reachable from the site menu. Content: the world
originates in the author's freewrites; an LLM (Claude) analyzes them, maintains the
canon bible, and polishes/synthesizes the published entries; the raw freewrites are
public at `/freewrites/` and each entry links its sources. Tone matches the site.

## Error handling

- **Empty inbox:** skill reports and stops.
- **Canon conflicts:** surfaced in the Phase 1 proposal; author decides.
- **Broken `sources` slug:** template links only what it's given; the skill is
  responsible for writing slugs that match the files it just created, and the Phase 2
  hugo build catches template-level breakage.
- **Duplicate inbox filenames vs. existing freewrites:** skill disambiguates the slug
  (append `-2` etc.) rather than overwriting.

## Testing

- Skill dry-run: seed `freewrites/inbox/` with a sample freewrite, run
  `/process-freewrites`, confirm the proposal → write → verify flow and that the
  freewrite body survives byte-for-byte.
- `hugo` builds clean with the new section, About page, and a `sources`-bearing entry.
- Manual check of rendered Sources window, freewrites index labeling, and About page
  in the FF9 menu chrome.
