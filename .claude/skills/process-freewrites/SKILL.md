---
name: process-freewrites
description: Process raw freewriting sessions from freewrites/inbox/ into WORLD.md canon updates and polished site entries. Use when the author says to process freewrites, has added freewrites, or asks what's in the inbox.
---

# Process Freewrites

Turn raw freewriting sessions into canon updates and polished entries for the
Vvell archive. Two phases with a hard approval gate between them: **never write
or modify any file other than `freewrites/inbox/PROPOSAL.md` until the author
approves the proposal.**

Read the **Editorial notes** section at the bottom of this file before starting —
it is the author's standing guidance and overrides the defaults here wherever
they conflict.

## Resume check

If `freewrites/inbox/PROPOSAL.md` exists, a previous analysis is pending.
Present it and ask the author: proceed to Phase 2 with it, revise it, or discard
and re-analyze. Do not re-analyze from scratch while it exists unless told to.

## Phase 1 — Analyze (read-only)

1. List `freewrites/inbox/` (ignore `README.md` and `PROPOSAL.md`). If there are
   no freewrite files, report that and stop.
2. Read, in full: every inbox file, `WORLD.md`, and the `_index.md` plus two or
   three recent entries of each section a planned entry would land in (for voice
   and overlap).
3. **B-side material is off the record.** Within a freewrite, everything from an
   H2 heading titled "B side" or "Side B" (any casing) to the next H2 heading or
   end of file is excluded from processing: propose no canon additions, canon
   conflicts, or entries from it, in this phase or any later one. It is still
   archived byte-for-byte with the rest of the freewrite in Phase 2 step 3.
4. Build a proposal with, per freewrite:
   - **Canon additions** — each new proper noun, fact, custom, or place, with the
     `WORLD.md` category it lands under and the sentence you'd log.
   - **Canon conflicts** — anything contradicting `WORLD.md`. Quote both the
     freewrite and the existing canon line. NEVER silently resolve a conflict;
     the author chooses: revise canon, treat as apocrypha, or drop.
   - **Planned entries** — for each: target section, working title, one-line
     pitch, and which freewrite(s) it draws from. One freewrite may yield several
     entries; several freewrites may feed one entry. It is fine to propose that
     part of a freewrite yields nothing yet.
5. Write the proposal to `freewrites/inbox/PROPOSAL.md` and present it in the
   conversation.
6. **Stop and wait for the author's approval or adjustments.**

## Phase 2 — Write (only after approval)

1. Update `WORLD.md` with the approved canon items, matching its existing
   category structure and entry style.
2. Write each approved entry to `content/vvell/<section>/<slug>.md` with frontmatter:
   `title`, `summary` (≤120 chars, evocative — it becomes the on-screen help-bar
   text), `date` (today), and `sources: ["<freewrite-slug>", ...]`.
   Dispatches additionally require the in-world date (see WORLD.md, "The
   calendar"): `vvell: {cycle, week, day, watch}` (all 1-indexed integers).
   Propose a date that continues the story timeline in PROPOSAL.md and let
   the author confirm or adjust it.
   - Match the established voice of the target section's existing entries.
   - Every proper noun must exist in `WORLD.md` after step 1.
3. Move each inbox freewrite to `content/vvell/freewrites/<YYYY-MM-DD>-<slug>.md`:
   - `<YYYY-MM-DD>` is a date found in the filename or file, else today.
   - `<slug>` is derived from the filename or content; if the target filename
     already exists, append `-2`, `-3`, …— never overwrite.
   - Frontmatter: `title` (derived from content), `summary` (≤120 chars,
     describing the session), `date` (same as filename date), `raw: true`.
   - Body: the author's text **byte-for-byte verbatim**. No edits, no typo
     fixes, no reformatting.
   - The `sources` slugs written in step 2 must exactly match these filenames
     (without `.md`).
4. Delete `freewrites/inbox/PROPOSAL.md`.
5. Run `hugo` and confirm it exits 0 with no `sources:` warnings.
6. Report: canon changes made, entries written (with sections), freewrites
   archived. Suggest a commit but let the author review first.

## Editorial notes (author's standing guidance — edit freely)

The author maintains this section by hand. Treat every note here as a standing
instruction during both phases; where a note conflicts with the defaults above,
the note wins.

- **Dispatches are the primary story mechanism.** Narrative from freewrites lands in
  `content/vvell/dispatches/` (formerly `tales/`). For now every dispatch is written in
  third person, close on Norm Bool — never another POV character without asking.
- **Short character names.** The author prefers short, punchy names (Norm Bool,
  Gary Grun, John Karl). Flag any long name in a freewrite as a candidate to shorten in the
  proposal; renames apply to WORLD.md and polished entries only, with a
  parenthetical in WORLD.md noting the raw session's original name.
