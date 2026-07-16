# Review gate for agent-drafted content

**Date:** 2026-07-15
**Scope:** `.claude/skills/process-freewrites/SKILL.md` only. No template, config,
or content changes.

## Problem

The process-freewrites skill writes polished entries and archived freewrites
directly into `content/`, where the next `hugo` build publishes them. The author
wants agent-drafted text to stay off the published site until they have
personally reviewed and edited it, and wants a durable record of what the agent
originally drafted.

## Mechanism

Hugo's native `draft: true` front matter is the publish gate: draft pages are
excluded from every build unless `--buildDrafts`/`-D` is passed. No layout,
RSS, or config changes are needed. Provenance and review state live in two
custom fields alongside it.

Rejected alternative: a custom field filtered in templates. It would require
edits to every list/single template plus the RSS feed and could silently leak a
page through a missed template; Hugo's built-in gate cannot.

## Front matter contract

Every file the skill writes under `content/` — polished entries **and**
archived freewrites — carries three fields in addition to its existing ones:

```yaml
draft: true          # Hugo publish gate; the author removes it after review
drafted_by: agent    # permanent provenance; never removed
reviewed: false      # the author flips to true after editing
```

Hard rules for the agent:

- Never set `reviewed: true`.
- Never remove `draft: true`.
- Never remove `drafted_by: agent`, even during later edits or copyedit passes.

`WORLD.md` is out of scope — it is not published content.

## Lifecycle

1. **Draft** — Phase 2 writes the file with all three fields.
2. **Author review** — the author edits the entry, sets `reviewed: true`.
3. **Final copyedit (optional)** — the author asks the agent for a final
   grammar, spelling, and consistency pass (consistency checked against
   `WORLD.md` and the entry's section voice). The agent makes minimal
   mechanical fixes only — no rewording for style, no meaning changes — and
   reports each fix. Flags are untouched: `reviewed` stays as the author set
   it, `draft` is never removed by the agent.
4. **Release** — the author removes `draft: true`; the next build publishes it.

## SKILL.md changes

1. New **Review gate** section stating the front matter contract, the hard
   rules, and the lifecycle above.
2. **Phase 2 step 2** (polished entries): add the three fields to the
   front matter spec.
3. **Phase 2 step 3** (freewrite archives): add the three fields alongside the
   existing `raw: true`.
4. **Phase 2 step 5**: after `hugo` exits 0, run `hugo list drafts` and confirm
   every file just written appears in the output (proves the gate holds).
5. **Phase 2 step 6** (report): list the files awaiting review and restate the
   release procedure (edit → `reviewed: true` → delete `draft: true`).
6. **Resume check**: also run `hugo list drafts` and surface any outstanding
   unreviewed drafts whenever the skill is invoked, so stale drafts are not
   forgotten.
7. New **Final copyedit** section describing the optional post-review pass in
   the lifecycle above, including that it runs only when the author asks, works
   only on entries the author has already edited, and never touches the flags.

## Out of scope

- Existing published entries are not retroactively flagged.
- No CI or deploy tooling changes (the site builds locally; the author must
  simply never publish with `--buildDrafts`).

## Success criteria

- After a Phase 2 run, every new `content/` file has the three fields, `hugo`
  builds clean, and `hugo list drafts` lists exactly those files.
- A plain `hugo` build's `public/` output contains none of the new files.
- The skill's report tells the author what awaits review and how to release it.
