# Freewrite Processing Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A project-scoped `/process-freewrites` skill that turns raw freewrites into WORLD.md canon updates and polished site entries, plus the site surface for transparency: a verbatim `freewrites/` section, per-entry "Sources" provenance windows, and an About page disclosing the LLM's role.

**Architecture:** Pure content + template changes on the existing Hugo site (no scripts, no new build steps). The command menu auto-enumerates sections by `Params.menu_weight`, so the freewrites section appears via frontmatter alone; the About page needs one manual menu link. The skill is instructions-only markdown at `.claude/skills/process-freewrites/SKILL.md` with a two-phase (propose → approve → write) workflow and an author-editable "Editorial notes" section.

**Tech Stack:** Hugo (extended, v0.163) Go templates, plain CSS, Markdown + YAML frontmatter, Claude Code project skills.

**Spec:** `docs/superpowers/specs/2026-07-08-freewrite-pipeline-design.md`

## Global Constraints

- Content stays SSG-portable: plain Markdown, frontmatter limited to simple YAML scalars/lists (`title`, `summary`, `date`, plus new `raw: true` and `sources: [...]`).
- `summary` frontmatter is ≤120 chars (it becomes help-bar text).
- Freewrite bodies are published **verbatim** — the skill never edits freewrite prose.
- The skill never writes site content before author approval of its proposal (Phase 1 → checkpoint → Phase 2).
- Every proper noun used in a published entry must exist in `WORLD.md`.
- Build command for verification: `hugo` (must exit 0, no warnings from our templates).
- All new UI copy matches the site's in-world archive voice (see existing `_index.md` files for register).

---

### Task 1: Freewrites section and inbox scaffolding

**Files:**
- Create: `freewrites/inbox/README.md`
- Create: `content/freewrites/_index.md`

**Interfaces:**
- Produces: the `freewrites` Hugo section (URL `/freewrites/`, listed in the command menu after the five existing sections) and the `freewrites/inbox/` drop folder. Later tasks rely on freewrite pages living at `content/freewrites/<slug>.md` → URL `/freewrites/<slug>/`.

- [ ] **Step 1: Create the inbox drop folder with its README**

Create `freewrites/inbox/README.md`:

```markdown
# Freewrite inbox

Drop raw freewriting sessions here as `.txt` or `.md` files — any filename, no
frontmatter needed. Run `/process-freewrites` in Claude Code to process them.

A file in this folder means it has not been processed yet. Processing moves it
(verbatim, with frontmatter added) to `content/freewrites/` and may generate
canon updates in `WORLD.md` and polished entries in the content sections.

If a `PROPOSAL.md` appears here, it is a pending analysis awaiting approval —
rerun `/process-freewrites` to resume from it.
```

- [ ] **Step 2: Create the freewrites section index**

Create `content/freewrites/_index.md`:

```markdown
---
title: "Freewrites"
summary: "The raw sessions, unedited, from which every entry in this archive was worked up."
menu_weight: 6
---

Everything in this archive begins as a freewriting session — unplanned, unpolished,
set down in one sitting. These are those sessions, kept exactly as written. The
polished entries cite the sessions they were drawn from; here you can read the
originals and judge the distance between.
```

- [ ] **Step 3: Build and verify the section appears**

Run: `hugo && grep -o 'href="/freewrites/"' public/index.html | head -1`
Expected: `hugo` exits 0; grep prints `href="/freewrites/"` (the command menu now lists Freewrites, because `layouts/partials/command-menu.html` enumerates `site.Sections` by `menu_weight`).

Run: `grep -c "No records survive" public/freewrites/index.html`
Expected: `1` (empty section renders the standard empty-list row).

- [ ] **Step 4: Commit**

```bash
git add freewrites/inbox/README.md content/freewrites/_index.md
git commit -m "feat: add freewrites section and inbox drop folder"
```

---

### Task 2: Sources window and raw-freewrite label in the single-page template

**Files:**
- Modify: `layouts/page.html` (meta line ~line 8; insert sources window between `</article>` at line 14 and the footer nav at line 16)
- Modify: `assets/css/menu.css` (append after the footer-nav block, end of file)

**Interfaces:**
- Consumes: freewrite pages at `/freewrites/<slug>/` (Task 1's section).
- Produces: any content page with `sources: ["<slug>", ...]` in frontmatter renders a "Sources" window after the prose, linking each slug to `/freewrites/<slug>/`; any page with `raw: true` shows "raw freewrite" in its meta line. Pages without these params render exactly as before.

- [ ] **Step 1: Add the raw label to the meta line**

In `layouts/page.html`, change line 9 from:

```html
    &middot; a {{ .ReadingTime }} minute read
```

to:

```html
    &middot; a {{ .ReadingTime }} minute read
    {{- if .Params.raw }} &middot; raw freewrite, unedited{{ end }}
```

- [ ] **Step 2: Add the sources window**

In `layouts/page.html`, insert between `</article>` and `<nav class="window footer-nav" ...>`:

```html
{{ with .Params.sources }}
<aside class="window sources-window" aria-label="Sources">
  <h2 class="sources-window__title">Sources</h2>
  <p class="sources-window__note">Worked up from the raw freewriting sessions:</p>
  <ul class="sources-window__list">
    {{- range . }}
      {{- with site.GetPage (printf "/freewrites/%s" .) }}
      <li>
        <a href="{{ .RelPermalink }}"
           data-help="{{ with .Params.summary }}{{ . }}{{ else }}{{ .Title }}{{ end }}">
          <span class="menu-label">{{ .Title }}</span>
        </a>
      </li>
      {{- else }}
        {{- warnf "sources: no freewrite found for slug %q" . }}
      {{- end }}
    {{- end }}
  </ul>
</aside>
{{ end }}
```

- [ ] **Step 3: Style the sources window**

Append to `assets/css/menu.css` (after the footer-nav section), and add the deckle
variant line next to the existing per-sheet lines at ~line 215:

At ~line 215, alongside `.footer-nav      { rotate: -.4deg; --rough: url('#rough-b'); }`, add:

```css
.sources-window  { rotate: .3deg;  --rough: url('#rough-c'); }
```

At end of file:

```css
/* ---- Sources window (freewrite provenance) --------------------------------- */

.sources-window {
  margin-top: 1.1rem;
}

.sources-window__title {
  font-size: 1rem;
  margin-bottom: .2rem;
}

.sources-window__note {
  color: var(--ink-soft);
  font-size: .9rem;
  margin-bottom: .6rem;
}

.sources-window__list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sources-window__list a {
  color: var(--ink-strong);
  text-decoration: underline;
}

.sources-window__list a:hover,
.sources-window__list a:focus-visible {
  color: var(--ember-hot);
}
```

- [ ] **Step 4: Verify with temporary fixtures**

Create `content/freewrites/fixture-session.md`:

```markdown
---
title: "Fixture Session"
summary: "Template test fixture."
date: 2026-07-08
raw: true
---

Fixture body.
```

Create `content/tales/fixture-entry.md`:

```markdown
---
title: "Fixture Entry"
summary: "Template test fixture."
date: 2026-07-08
sources: ["fixture-session"]
---

Fixture body.
```

Run: `hugo && grep -o 'href="/freewrites/fixture-session/"' public/tales/fixture-entry/index.html | head -1`
Expected: `hugo` exits 0 with **no** `sources:` warning; grep prints the freewrite link (sources window rendered).

Run: `grep -c "raw freewrite, unedited" public/freewrites/fixture-session/index.html`
Expected: `1`

Run: `grep -c "sources-window" public/tales/the-salt-clerks-ledger/index.html`
Expected: `0` (entries without `sources` are unchanged).

- [ ] **Step 5: Remove fixtures and verify clean build**

```bash
rm content/freewrites/fixture-session.md content/tales/fixture-entry.md
hugo
```

Expected: exits 0.

- [ ] **Step 6: Commit**

```bash
git add layouts/page.html assets/css/menu.css
git commit -m "feat: sources provenance window and raw-freewrite label"
```

---

### Task 3: Keep raw freewrites and root pages off the home roster

**Files:**
- Modify: `layouts/home.html:7`

**Interfaces:**
- Produces: the home "New to the record" roster lists only polished section entries — pages with `raw: true` and root-level pages (e.g. the About page from Task 4) are excluded.

- [ ] **Step 1: Filter the roster**

In `layouts/home.html`, change line 7 from:

```html
    {{- $entries := first 6 site.RegularPages.ByDate.Reverse }}
```

to:

```html
    {{- $roster := where site.RegularPages "Section" "ne" "" }}
    {{- $roster = where $roster "Params.raw" "ne" true }}
    {{- $entries := first 6 $roster.ByDate.Reverse }}
```

- [ ] **Step 2: Verify with a temporary fixture**

Create `content/freewrites/fixture-session.md` with a date newer than every real entry:

```markdown
---
title: "Fixture Session"
summary: "Template test fixture."
date: 2026-07-08
raw: true
---

Fixture body.
```

Run: `hugo && grep -c "Fixture Session" public/index.html`
Expected: `0` (raw page excluded from roster). Also run `grep -c "entry-row" public/index.html` and confirm the count is unchanged from before the edit (roster still fills with polished entries).

- [ ] **Step 3: Remove fixture and verify clean build**

```bash
rm content/freewrites/fixture-session.md
hugo
```

Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add layouts/home.html
git commit -m "feat: exclude raw freewrites and root pages from home roster"
```

---

### Task 4: About page and its command-menu link

**Files:**
- Create: `content/about.md`
- Modify: `layouts/partials/command-menu.html` (insert after the sections `</ul>` at line 30, before `</nav>`)

**Interfaces:**
- Consumes: the `/freewrites/` section index (Task 1).
- Produces: `/about/` page reachable from the command menu on every screen.

- [ ] **Step 1: Write the About page**

Create `content/about.md`:

```markdown
---
title: "About This Archive"
summary: "How this archive is made: one writer's freewrites, worked up by a machine that shows its sources."
---

Everything in this archive begins with a human being freewriting — unplanned,
unpolished sessions of invention about the Vvell, set down in one sitting and
never revised.

Most of the finished text you will read here, however, was **written by a large
language model** (Claude). The model's work is editorial: it reads each new
freewriting session against the archive's canon record, logs new facts and flags
contradictions, and then drafts, polishes, or synthesizes the entries you find
in the Tales, Bestiary, Peoples, Politics, and Lake sections. The author reviews
and approves what it proposes before anything is shelved.

Nothing is hidden about this arrangement. Every raw session is published,
unedited, in [Freewrites](/freewrites/) — and each polished entry cites the
sessions it was worked up from in a Sources note at its foot, so you can always
read the original and judge the distance between.
```

- [ ] **Step 2: Add the About link to the command menu**

In `layouts/partials/command-menu.html`, after the sections `</ul>` block (the `{{- end }}` on line 31) and before `</nav>`, insert:

```html
    <ul class="command-menu__home">
      <li>
        <a href="{{ "/about/" | relLangURL }}"
           data-help="How this archive is made, and where the raw freewrites live."
           {{ if eq $page.RelPermalink ("/about/" | relLangURL) }}aria-current="page"{{ end }}>
          <span class="menu-label">About</span>
        </a>
      </li>
    </ul>
```

(Reuses the existing `command-menu__home` list styling; no new CSS.)

- [ ] **Step 3: Verify**

Run: `hugo && grep -o 'href="/about/"' public/index.html | head -1`
Expected: `href="/about/"` present in the command menu.

Run: `grep -c "written by a large" public/about/index.html`
Expected: `1`

Run: `grep -c "About This Archive" public/index.html`
Expected: `0` (About excluded from the home roster by Task 3's `Section ne ""` filter).

- [ ] **Step 4: Commit**

```bash
git add content/about.md layouts/partials/command-menu.html
git commit -m "feat: about page disclosing LLM authorship, linked from command menu"
```

---

### Task 5: The /process-freewrites project skill and workflow docs

**Files:**
- Create: `.claude/skills/process-freewrites/SKILL.md`
- Modify: `README.md` (add a "Freewrite workflow" subsection under "Writing for Vvell")

**Interfaces:**
- Consumes: `freewrites/inbox/` (Task 1), `sources` frontmatter rendering (Task 2), the freewrites section (Task 1).
- Produces: the `/process-freewrites` command available in Claude Code sessions in this repo.

- [ ] **Step 1: Write the skill**

Create `.claude/skills/process-freewrites/SKILL.md`:

````markdown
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
3. Build a proposal with, per freewrite:
   - **Canon additions** — each new proper noun, fact, custom, or place, with the
     `WORLD.md` category it lands under and the sentence you'd log.
   - **Canon conflicts** — anything contradicting `WORLD.md`. Quote both the
     freewrite and the existing canon line. NEVER silently resolve a conflict;
     the author chooses: revise canon, treat as apocrypha, or drop.
   - **Planned entries** — for each: target section, working title, one-line
     pitch, and which freewrite(s) it draws from. One freewrite may yield several
     entries; several freewrites may feed one entry. It is fine to propose that
     part of a freewrite yields nothing yet.
4. Write the proposal to `freewrites/inbox/PROPOSAL.md` and present it in the
   conversation.
5. **Stop and wait for the author's approval or adjustments.**

## Phase 2 — Write (only after approval)

1. Update `WORLD.md` with the approved canon items, matching its existing
   category structure and entry style.
2. Write each approved entry to `content/<section>/<slug>.md` with frontmatter:
   `title`, `summary` (≤120 chars, evocative — it becomes the on-screen help-bar
   text), `date` (today), and `sources: ["<freewrite-slug>", ...]`.
   - Match the established voice of the target section's existing entries.
   - Every proper noun must exist in `WORLD.md` after step 1.
3. Move each inbox freewrite to `content/freewrites/<YYYY-MM-DD>-<slug>.md`:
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

- (none yet)
````

- [ ] **Step 2: Document the workflow in the README**

In `README.md`, after the "Canon" paragraph (line 39-40) in "Writing for Vvell", insert:

```markdown
**Freewrite workflow**: raw freewriting sessions go in `freewrites/inbox/` (any
filename, no frontmatter). Running `/process-freewrites` in Claude Code analyzes
them against `WORLD.md`, proposes canon updates and new entries, and — once
approved — writes the entries, archives each session verbatim under
`content/freewrites/`, and links provenance via `sources` frontmatter. The
About page (`content/about.md`) discloses this process to readers. Standing
editorial guidance lives in the "Editorial notes" section of
`.claude/skills/process-freewrites/SKILL.md`.
```

- [ ] **Step 3: Verify the skill loads**

Run: `head -5 .claude/skills/process-freewrites/SKILL.md`
Expected: YAML frontmatter with `name: process-freewrites` and a `description:` line (this is what makes the skill discoverable; full loading is confirmed in the next session's dry run).

Run: `hugo`
Expected: exits 0 (README/skill changes touch nothing Hugo builds, sanity check only).

- [ ] **Step 4: Commit**

```bash
git add .claude/skills/process-freewrites/SKILL.md README.md
git commit -m "feat: project-scoped /process-freewrites skill and workflow docs"
```

---

### Task 6: Manual end-to-end dry run (author-in-the-loop)

**Files:**
- No permanent changes owned by this task; exercises the whole pipeline.

**Interfaces:**
- Consumes: everything above.

This task cannot be fully delegated: Phase 2 requires the author's approval, and
real canon changes should come from real freewrites. Execute as follows:

- [ ] **Step 1: Author drops one real freewrite into `freewrites/inbox/`** (or, if none is available, defer this task until one exists — do not invent a synthetic freewrite, since that would write fake canon into WORLD.md).

- [ ] **Step 2: In a fresh Claude Code session, run `/process-freewrites`** and confirm: the skill is discovered by name, Phase 1 produces `PROPOSAL.md` and stops, and nothing else has been written (check `git status`).

- [ ] **Step 3: Author approves; confirm Phase 2 output**: WORLD.md updated, entries written with valid `sources`, freewrite archived byte-for-byte (`diff` the body against the original), `PROPOSAL.md` deleted, `hugo` exits 0.

- [ ] **Step 4: Visual check** at `hugo server`: freewrites index labeling, the Sources window on a new entry, the About page in the menu chrome.

- [ ] **Step 5: Commit the processed batch** with a message like `content: process freewrites <date>`.
