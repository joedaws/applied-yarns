# Agent-Draft Review Gate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a human-review gate to the process-freewrites skill so every file the agent writes under `content/` is flagged `draft: true`, `drafted_by: agent`, `reviewed: false` and stays off the published site until the author releases it.

**Architecture:** Pure documentation change to one skill file. Hugo's native `draft: true` front matter is the publish gate (drafts are excluded from builds unless `--buildDrafts` is passed); two custom fields carry provenance and review state. No template, config, or content changes.

**Tech Stack:** Markdown, Hugo front matter conventions.

**Spec:** `docs/superpowers/specs/2026-07-15-review-gate-design.md`

## Global Constraints

- Only `.claude/skills/process-freewrites/SKILL.md` may be modified.
- The agent-facing rules must state, verbatim in intent: never set `reviewed: true`, never remove `draft: true`, never remove `drafted_by: agent`.
- Existing published entries are not retroactively flagged; no CI/deploy changes.
- `WORLD.md` is out of scope of the gate (not published content).

---

### Task 1: Add the review gate to SKILL.md

**Files:**
- Modify: `.claude/skills/process-freewrites/SKILL.md`

**Interfaces:**
- Consumes: current SKILL.md (Resume check; Phase 2 steps 2, 3, 5, 6; Editorial notes section at the bottom).
- Produces: updated SKILL.md with a Review gate section, gated front matter specs, draft verification step, review-aware report, resume-check draft surfacing, and a Final copyedit section.

There is no test suite for skill files; verification is grep-based inspection (step 8) plus confirming the file still reads coherently top to bottom.

- [ ] **Step 1: Insert the Review gate section**

In `.claude/skills/process-freewrites/SKILL.md`, insert a new section between the intro paragraph block (which ends with "…overrides the defaults here wherever they conflict.") and the `## Resume check` heading:

```markdown
## Review gate (applies to every file written under `content/`)

Every file this skill writes under `content/` — polished entries and archived
freewrites alike — must carry these three front matter fields in addition to
its section-specific ones:

​```yaml
draft: true          # Hugo publish gate; the author removes it after review
drafted_by: agent    # permanent provenance; never removed
reviewed: false      # the author flips to true after editing
​```

Hugo excludes `draft: true` pages from every build (unless `--buildDrafts` is
passed), so unreviewed agent text never reaches the published site.

Hard rules — no exceptions, in any phase or any later conversation:

- **Never set `reviewed: true`.** Only the author does, after editing.
- **Never remove `draft: true`.** Releasing an entry is the author's move.
- **Never remove `drafted_by: agent`**, even when editing or copyediting a
  file later.

Lifecycle: the agent drafts (all three fields set) → the author edits and sets
`reviewed: true` → optionally the author requests a final copyedit (see "Final
copyedit" below) → the author removes `draft: true` and the next build
publishes it.
```

(The inner code fence above is shown with zero-width markers only to survive this plan's own fencing — write it as a normal triple-backtick `yaml` fence in SKILL.md.)

- [ ] **Step 2: Surface pending drafts in the Resume check**

Replace the current Resume check body:

```markdown
If `freewrites/inbox/PROPOSAL.md` exists, a previous analysis is pending.
Present it and ask the author: proceed to Phase 2 with it, revise it, or discard
and re-analyze. Do not re-analyze from scratch while it exists unless told to.
```

with:

```markdown
If `freewrites/inbox/PROPOSAL.md` exists, a previous analysis is pending.
Present it and ask the author: proceed to Phase 2 with it, revise it, or discard
and re-analyze. Do not re-analyze from scratch while it exists unless told to.

Whenever this skill is invoked, also run `hugo list drafts` and report any
outstanding unreviewed drafts so they are not forgotten. Do not modify them;
reviewing and releasing drafts is the author's work (see "Review gate").
```

- [ ] **Step 3: Add the gate fields to the Phase 2 entry front matter spec**

In Phase 2 step 2, replace:

```markdown
2. Write each approved entry to `content/vvell/<section>/<slug>.md` with frontmatter:
   `title`, `summary` (≤120 chars, evocative — it becomes the on-screen help-bar
   text), `date` (today), and `sources: ["<freewrite-slug>", ...]`.
```

with:

```markdown
2. Write each approved entry to `content/vvell/<section>/<slug>.md` with frontmatter:
   `title`, `summary` (≤120 chars, evocative — it becomes the on-screen help-bar
   text), `date` (today), `sources: ["<freewrite-slug>", ...]`, and the three
   review-gate fields (`draft: true`, `drafted_by: agent`, `reviewed: false` —
   see "Review gate").
```

- [ ] **Step 4: Add the gate fields to the freewrite archive front matter spec**

In Phase 2 step 3, replace the frontmatter bullet:

```markdown
   - Frontmatter: `title` (derived from content), `summary` (≤120 chars,
     describing the session), `date` (same as filename date), `raw: true`.
```

with:

```markdown
   - Frontmatter: `title` (derived from content), `summary` (≤120 chars,
     describing the session), `date` (same as filename date), `raw: true`, and
     the three review-gate fields (`draft: true`, `drafted_by: agent`,
     `reviewed: false`). The body is the author's verbatim text, but the
     title and summary are agent-written, so the gate applies here too.
```

- [ ] **Step 5: Verify the gate in the build step**

Replace Phase 2 step 5:

```markdown
5. Run `hugo` and confirm it exits 0 with no `sources:` warnings.
```

with:

```markdown
5. Run `hugo` and confirm it exits 0 with no `sources:` warnings. Then run
   `hugo list drafts` and confirm every file written in steps 2–3 appears in
   the output — this proves the review gate is holding. If one is missing,
   its front matter is wrong; fix it before reporting.
```

- [ ] **Step 6: Make the report review-aware**

Replace Phase 2 step 6:

```markdown
6. Report: canon changes made, entries written (with sections), freewrites
   archived. Suggest a commit but let the author review first.
```

with:

```markdown
6. Report: canon changes made, entries written (with sections), freewrites
   archived — and list every new file awaiting review, with the release
   procedure: edit the file, set `reviewed: true`, then delete the
   `draft: true` line to publish on the next build. Suggest a commit but let
   the author review first.
```

- [ ] **Step 7: Insert the Final copyedit section**

Insert a new section between the end of Phase 2 (after step 6) and the `## Editorial notes` heading:

```markdown
## Final copyedit (optional, author-initiated)

After the author has reviewed and edited an entry (`reviewed: true`), they may
ask for a final copyedit pass. Rules:

- Runs only when the author asks, and only on entries the author has already
  edited (`reviewed: true` present). If asked to copyedit a file still marked
  `reviewed: false`, point that out and stop.
- Fix grammar, spelling, and consistency only — consistency means proper
  nouns and facts against `WORLD.md` and the voice of the entry's section.
  No rewording for style, no meaning changes.
- Report each fix made (before → after).
- Never touch the review-gate fields: `reviewed` stays as the author set it,
  `draft: true` and `drafted_by: agent` are never added, removed, or changed
  by this pass.
```

- [ ] **Step 8: Verify the edited file**

Run:

```bash
grep -n 'drafted_by: agent' .claude/skills/process-freewrites/SKILL.md
grep -n 'hugo list drafts' .claude/skills/process-freewrites/SKILL.md
grep -cn 'reviewed' .claude/skills/process-freewrites/SKILL.md
```

Expected: `drafted_by: agent` appears at least 4 times (gate section, entry spec, archive spec, copyedit section); `hugo list drafts` appears at least 2 times (resume check, build step); `reviewed` appears throughout. Then read the full file once and confirm the sections flow: intro → Review gate → Resume check → Phase 1 → Phase 2 → Final copyedit → Editorial notes, with no duplicated or orphaned text.

- [ ] **Step 9: Commit**

```bash
git add .claude/skills/process-freewrites/SKILL.md
git commit -m "feat(skills): human-review gate for agent-drafted content in process-freewrites

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```
