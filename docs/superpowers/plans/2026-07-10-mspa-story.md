# MSPA-Style Linear Dispatches + Atelier Restructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Vvell's Dispatches into a linear MSPA-style serial with in-world calendar datelines, a big "==>" next link, a story landing with Begin/Resume (localStorage bookmark), and restructure the site so Vvell lives under `/vvell/` beneath a spare "Atelier" root landing.

**Architecture:** Pure Hugo (v0.163.3 extended, new template system — flat `layouts/` dir). In-world dates are structured frontmatter (`vvell: {cycle, week, day, watch}`); calendar names live in `data/vvell/calendar.yaml`; a `vvell/dateline.html` partial renders datelines and a `vvell/story-order.html` partial returns dispatches sorted by the date tuple. Explicit named layouts (`layout:` front matter → root-level template files) select the special pages, avoiding path-based lookup ambiguity. The bookmark is a few lines of inline JS per template; no build pipeline changes.

**Tech Stack:** Hugo templates (Go html/template), YAML data files, vanilla JS (localStorage), CSS appended to `assets/css/menu.css`.

**Spec:** `docs/superpowers/specs/2026-07-10-mspa-story-design.md` — read it before starting.

## Global Constraints

- Hugo v0.163.3+extended; new template system (templates at `layouts/` root, no `_default/`).
- Calendar names (exact, from spec): cycles `Un, Da, Ti, Wa, Pu, Ce, Sa, Wy, Na, De, Ud, Du, Ta, Pe, Py, Ar`; weeks `Neyd, Egin, Hanr, Bron, Llan, Cill, Olaf, Henn`; days `Tanndyth, Gwindyth, Durrdyth, Dairdyth`; watches `Dawn, Noon, Dusk, Dark`.
- Dateline format (exact): `<day> of the <week> week of <cycle>, the <watch> watch` — e.g. "Durrdyth of the Llan week of Sa, the Noon watch."
- Real-world `date:` frontmatter stays on every entry (authoring record); in-world date is additive.
- localStorage key: `vvell:bookmark`, JSON `{url, title, dateline}`. No cookies, no consent banner.
- Missing `vvell` date on a dispatch must **fail the build** (`errorf` with file path); duplicate full date tuple must **warn** (`warnf` with both file paths).
- Progressive enhancement: everything except the Resume row must work with JS disabled.
- CSS: use existing custom properties (`--ember`, `--ember-hot`, `--ink-soft`, `--rule`, `--bone`, `--font-ui`, `--font-display`); match the `/* ---- Name ---- */` section-comment style in `menu.css`.
- `public/` is gitignored — never commit build output.
- Verification for every task: `hugo --logLevel warn` must exit 0 with no warnings (except where a task deliberately tests a warning).

---

### Task 1: Nest all Vvell content under `content/vvell/` and update templates

**Files:**
- Move: everything in `content/` → `content/vvell/` (git mv)
- Create: `content/_index.md` (new Atelier root), `layouts/vvell-home.html`
- Modify: `content/vvell/_index.md`, `hugo.toml`, `layouts/baseof.html:6`, `layouts/partials/command-menu.html`, `layouts/partials/help-bar.html:8`, `layouts/partials/entry-row.html:13`, `layouts/page.html:23`
- Delete: nothing (old `layouts/home.html` stays until Task 2)

**Interfaces:**
- Produces: all Vvell pages at `/vvell/...` URLs; `site.GetPage "/vvell"` is the project root section; command menu and emblems work for nested sections. Later tasks rely on `content/vvell/dispatches/` paths and the `layout:` front-matter → root-level named-template convention (`layouts/vvell-home.html` proves it works).

- [ ] **Step 1: Move the content tree**

```bash
cd /home/jozzef/Atelier/projects/vvell
mkdir content/vvell
git mv content/_index.md content/about.md content/dispatches content/bestiary content/peoples content/politics content/lake content/freewrites content/vvell/
```

- [ ] **Step 2: Create the new root `content/_index.md`**

```markdown
---
title: "Atelier"
summary: "A shelf of writing projects."
---
```

- [ ] **Step 3: Update `content/vvell/_index.md` frontmatter**

Replace the frontmatter block (keep the body text unchanged):

```yaml
---
title: "Vvell"
summary: "A fiction archive for the world of an unfathomable lake."
layout: vvell-home
---
```

- [ ] **Step 4: Create `layouts/vvell-home.html`** (the FF9 roster home, adapted from the current `layouts/home.html`; roster now gathers pages from the vvell child sections so `about.md` is excluded)

```html
{{ define "main" }}
<h1 class="visually-hidden">Vvell &mdash; a fiction archive of the lake</h1>

<div class="window roster-window">
  <h2 class="roster-window__title">New to the record</h2>
  <ul class="roster-window__list">
    {{- $roster := slice }}
    {{- range .Sections }}
      {{- range .RegularPagesRecursive }}
        {{- if ne .Params.raw true }}{{ $roster = $roster | append . }}{{ end }}
      {{- end }}
    {{- end }}
    {{- $entries := first 6 (sort $roster "Date" "desc") }}
    {{- range $entries }}
      {{ partial "entry-row.html" (dict
          "page" .
          "meta" (printf "%s · %s" .CurrentSection.Title .Params.summary)
      ) }}
    {{- else }}
      <li class="entry-row entry-row--empty">The archivist has not shelved anything yet.</li>
    {{- end }}
  </ul>
</div>
{{ end }}
```

- [ ] **Step 5: Update `hugo.toml`**

```toml
baseURL = 'https://example.org/'
locale = 'en-us'
title = 'Atelier'

# No taxonomies or feeds in this archive.
disableKinds = ['taxonomy', 'term', 'RSS']

[markup]
  [markup.goldmark]
    [markup.goldmark.renderer]
      unsafe = false

[params]
  description = "Atelier — a shelf of writing projects. Home of Vvell, a fiction archive of an unfathomable lake."
```

- [ ] **Step 6: Fix the `<title>` in `layouts/baseof.html`**

Replace line 6:

```html
  <title>{{ if .IsHome }}{{ site.Title }}{{ else if eq . .FirstSection }}{{ .Title }} &middot; {{ site.Title }}{{ else }}{{ .Title }} &middot; {{ .FirstSection.Title }}{{ end }}</title>
```

(Dispatch page → "A Fish for the Truth · Vvell"; `/vvell/` → "Vvell · Atelier"; root → "Atelier".)

- [ ] **Step 7: Rewrite `layouts/partials/command-menu.html`** — sections now come from the vvell page's children, and home/about links point under `/vvell/`. Full replacement:

```html
{{/*
  Command menu — Vvell (project home) link, then the project's sections ordered
  by menu_weight, with the archive's status readout (location, survey date)
  ruled off at the foot of the same sheet. Tolerant of an empty content tree.
*/}}
{{- $page := . -}}
{{- $vvell := site.GetPage "/vvell" -}}
<div class="window command-menu">
  <nav class="command-menu__nav" aria-label="Command menu">
    <ul class="command-menu__home">
      <li>
        <a href="{{ "/vvell/" | relLangURL }}"
           data-help="Return to the main menu. The lake keeps the rest."
           {{ if eq $page $vvell }}aria-current="page"{{ end }}>
          <span class="menu-label">Vvell</span>
        </a>
      </li>
    </ul>
    {{- $sections := slice }}
    {{- with $vvell }}{{ $sections = sort .Sections "Params.menu_weight" }}{{ end }}
    {{- if $sections }}
    <ul class="command-menu__sections">
      {{- range $sections }}
      <li>
        <a href="{{ .RelPermalink }}"
           data-help="{{ with .Params.summary }}{{ . }}{{ else }}{{ .Title }}{{ end }}"
           {{ if eq $page.CurrentSection . }}aria-current="page"{{ end }}>
          <span class="menu-label">{{ .Title }}</span>
        </a>
      </li>
      {{- end }}
    </ul>
    {{- end }}
    <ul class="command-menu__home">
      <li>
        <a href="{{ "/vvell/about/" | relLangURL }}"
           data-help="How this archive is made, and where the raw freewrites live."
           {{ if eq $page.RelPermalink ("/vvell/about/" | relLangURL) }}aria-current="page"{{ end }}>
          <span class="menu-label">About</span>
        </a>
      </li>
    </ul>
  </nav>
  <dl class="command-menu__status">
    <div class="command-menu__status-row">
      <dt>Location</dt>
      <dd>Vvell &mdash; the shore</dd>
    </div>
    <div class="command-menu__status-row">
      <dt>Surveyed</dt>
      <dd>{{ now.Format "1.2.2006" }}</dd>
    </div>
  </dl>
</div>
```

- [ ] **Step 8: Point the wordmark at the project home in `layouts/partials/help-bar.html`**

Replace line 8:

```html
  <p class="wordmark"><a href="{{ "/vvell/" | relLangURL }}">Vvell</a></p>
```

- [ ] **Step 9: Fix emblem section derivation in `layouts/partials/entry-row.html`**

`.Section` now returns `"vvell"` for every nested page, so derive the key from the immediate section's URL. Replace line 13:

```html
    <span class="entry-row__emblem">{{ partial "emblem.html" (path.Base $p.CurrentSection.RelPermalink) }}</span>
```

(`/vvell/lake/` → `lake` ✓; a page directly under `/vvell/` yields `vvell` → emblem partial's fallback circle, which is fine.)

- [ ] **Step 10: Fix the freewrite sources lookup in `layouts/page.html`**

Replace line 23:

```html
      {{- with site.GetPage (printf "/vvell/freewrites/%s" .) }}
```

- [ ] **Step 11: Build and verify**

```bash
hugo --logLevel warn
test -f public/vvell/dispatches/a-fish-for-the-truth/index.html && echo URL-OK
grep -o 'href="/vvell/freewrites/2026-07-09-the-par-fish-plan/"' public/vvell/dispatches/a-fish-for-the-truth/index.html
grep -o 'emblem--dispatches' public/vvell/dispatches/index.html | head -1
grep -c 'entry-row__link' public/vvell/index.html
```

Expected: exit 0, no warnings; `URL-OK`; the sources href found; `emblem--dispatches` found; roster count ≥ 2. (The site root `/` still renders the old roster template this task — Task 2 replaces it; ignore its content for now.)

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "refactor: nest Vvell under content/vvell/ for multi-project site"
```

---

### Task 2: Atelier root landing + FF9 chrome scoped to Vvell

**Files:**
- Modify: `layouts/baseof.html` (body layout block), `layouts/home.html` (full rewrite), `assets/css/menu.css` (append)

**Interfaces:**
- Consumes: `/vvell/` section from Task 1.
- Produces: root `/` renders a minimal Atelier landing (no help bar, no command menu); every page under `/vvell/` keeps the FF9 chrome. Future projects auto-appear on the landing (it ranges over `site.Home.Sections`).

- [ ] **Step 1: Scope the chrome in `layouts/baseof.html`**

Replace the block from `<div class="page-grid">` through its closing `</div>` (currently lines 50–58) with:

```html
  {{- $vvell := site.GetPage "/vvell" -}}
  {{- $inVvell := and $vvell (or (eq . $vvell) (.IsDescendantOf $vvell)) -}}
  {{- if $inVvell }}
  <div class="page-grid">
    {{ partial "help-bar.html" . }}

    {{ partial "command-menu.html" . }}

    <main id="main" class="main-col">
      {{ block "main" . }}{{ end }}
    </main>
  </div>
  {{- else }}
  <main id="main" class="atelier-col">
    {{ block "main" . }}{{ end }}
  </main>
  {{- end }}
```

(Keep the skip link, SVG defs, and `.bg-rings` — the Atelier landing sits on the same dark water and uses a paper `.window`.)

- [ ] **Step 2: Rewrite `layouts/home.html` as the Atelier landing**

```html
{{ define "main" }}
<h1 class="atelier-title">Atelier</h1>

<div class="window atelier-window">
  <p class="atelier-note">{{ .Params.summary }}</p>
  <ul class="roster-window__list">
    {{- range site.Home.Sections }}
      {{ partial "entry-row.html" (dict
          "page" .
          "meta" (.Params.summary | default .Title)
      ) }}
    {{- else }}
      <li class="entry-row entry-row--empty">Nothing on the shelf yet.</li>
    {{- end }}
  </ul>
</div>
{{ end }}
```

- [ ] **Step 3: Append landing styles to `assets/css/menu.css`**

```css
/* ---- Atelier landing (site root, outside the Vvell chrome) ----------------- */
.atelier-col {
  width: min(34rem, calc(100% - 2.5rem));
  margin: 16vh auto 4rem;
}
.atelier-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 2rem;
  letter-spacing: .35em;
  text-transform: uppercase;
  text-align: center;
  color: var(--bone);
  text-shadow: 1px 1px 0 rgba(7, 8, 15, .55);
  margin: 0 0 1.5rem;
}
.atelier-window { rotate: -.3deg; }
.atelier-note {
  color: var(--ink-soft);
  font-family: var(--font-ui);
  margin: 0 0 .75rem;
  padding-bottom: .6rem;
  border-bottom: 1px solid var(--rule);
}
```

- [ ] **Step 4: Build and verify**

```bash
hugo --logLevel warn
grep -o 'atelier-title' public/index.html
grep -o 'href="/vvell/"' public/index.html | head -1
grep -c 'command-menu' public/index.html || echo CHROME-ABSENT-OK
grep -o 'command-menu' public/vvell/index.html | head -1
```

Expected: exit 0; `atelier-title` found; `/vvell/` link found; `CHROME-ABSENT-OK` (root has no command menu); `command-menu` found on `/vvell/`.

- [ ] **Step 5: Commit**

```bash
git add layouts/baseof.html layouts/home.html assets/css/menu.css
git commit -m "feat: Atelier root landing; FF9 chrome scoped to Vvell pages"
```

---

### Task 3: Calendar data, dateline partial, and dated dispatch pages

**Files:**
- Create: `data/vvell/calendar.yaml`, `layouts/partials/vvell/dateline.html`, `layouts/dispatch.html`
- Modify: `content/vvell/dispatches/_index.md`, `content/vvell/dispatches/the-stamp-and-the-smoke.md`, `content/vvell/dispatches/a-fish-for-the-truth.md`

**Interfaces:**
- Consumes: content paths from Task 1.
- Produces: `hugo.Data.vvell.calendar` with keys `cycles` (16), `weeks` (8), `days` (4), `watches` (4), all 1-indexed by convention (`index list (sub n 1)`); partial `vvell/dateline.html` — context: a dispatch Page, returns the dateline string, `errorf`s if `vvell` params are missing; named layout `dispatch` applied to all dispatch pages via cascade. Task 4 rewrites `layouts/dispatch.html`; Task 5 relies on the dateline partial and the frontmatter schema.

- [ ] **Step 1: Create `data/vvell/calendar.yaml`**

```yaml
# The Vvell calendar (see WORLD.md): 16 lunar cycles per year, 8 moon-phase
# weeks per cycle, 4 element days per week, 4 watches per day. 1-indexed.
cycles: ["Un", "Da", "Ti", "Wa", "Pu", "Ce", "Sa", "Wy", "Na", "De", "Ud", "Du", "Ta", "Pe", "Py", "Ar"]
weeks: ["Neyd", "Egin", "Hanr", "Bron", "Llan", "Cill", "Olaf", "Henn"]
days: ["Tanndyth", "Gwindyth", "Durrdyth", "Dairdyth"]
watches: ["Dawn", "Noon", "Dusk", "Dark"]
```

- [ ] **Step 2: Create `layouts/partials/vvell/dateline.html`**

```html
{{- /*
  Renders a dispatch's in-world dateline, e.g.
  "Durrdyth of the Llan week of Sa, the Noon watch."
  Context: the dispatch Page. Fails the build if the vvell date is missing.
*/ -}}
{{- $cal := hugo.Data.vvell.calendar -}}
{{- $d := .Params.vvell -}}
{{- if not $d -}}
  {{- errorf "vvell/dateline: %s has no vvell date frontmatter" .File.Path -}}
{{- else -}}
  {{- range $k := slice "cycle" "week" "day" "watch" -}}
    {{- if not (isset $d $k) -}}
      {{- errorf "vvell/dateline: %s is missing vvell.%s" $.File.Path $k -}}
    {{- end -}}
  {{- end -}}
  {{- $day := index $cal.days (sub (int $d.day) 1) -}}
  {{- $week := index $cal.weeks (sub (int $d.week) 1) -}}
  {{- $cycle := index $cal.cycles (sub (int $d.cycle) 1) -}}
  {{- $watch := index $cal.watches (sub (int $d.watch) 1) -}}
  {{- printf "%s of the %s week of %s, the %s watch" $day $week $cycle $watch -}}
{{- end -}}
```

- [ ] **Step 3: Add the cascade to `content/vvell/dispatches/_index.md`**

Replace the frontmatter (keep the body):

```yaml
---
title: "Dispatches"
summary: "Bit Neil's stories from the field — where the archive's record is actually made."
menu_weight: 1
cascade:
  layout: dispatch
---
```

(The cascade gives every dispatch page `layout: dispatch` → `layouts/dispatch.html`. The section page itself gets its own `layout:` in Task 5, which overrides the cascade.)

- [ ] **Step 4: Retrofit in-world dates on the two existing dispatches**

These values are provisional story dates — the author may adjust numbers later; only the relative order (Stamp before Fish) is fixed.

`content/vvell/dispatches/the-stamp-and-the-smoke.md` frontmatter becomes:

```yaml
---
title: "The Stamp and the Smoke"
summary: "Bit takes his papers south, and stops to ask an old man how much of a rumor to believe."
date: 2026-07-08
sources: ["2026-07-08-the-guild-and-the-wanders"]
vvell:
  cycle: 7   # Sa
  week: 5    # Llan
  day: 1     # Tanndyth
  watch: 2   # Noon
---
```

`content/vvell/dispatches/a-fish-for-the-truth.md` frontmatter becomes:

```yaml
---
title: "A Fish for the Truth"
summary: "Gom warns that Guild paper buys only lies in Ceol — but a school of Par fish might buy the truth."
date: 2026-07-09
sources: ["2026-07-09-the-par-fish-plan"]
vvell:
  cycle: 7   # Sa
  week: 5    # Llan
  day: 3     # Durrdyth
  watch: 1   # Dawn
---
```

- [ ] **Step 5: Create `layouts/dispatch.html`** (copy of `layouts/page.html` with the dateline replacing the real-world date; footer nav unchanged for now — Task 4 replaces it)

```html
{{ define "main" }}
<article class="window window--deep prose-window">
  <h1 class="page-title">{{ .Title }}</h1>
  <p class="prose-meta">
    {{- with .CurrentSection -}}
      <a href="{{ .RelPermalink }}">{{ .Title }}</a>
    {{- end }}
    &middot; {{ partial "vvell/dateline.html" . }}
  </p>
  <div class="prose-body">
    {{ .Content }}
  </div>
</article>

{{ with .Params.sources }}
<aside class="window sources-window" aria-label="Sources">
  <h2 class="sources-window__title">Sources</h2>
  <p class="sources-window__note">Worked up from the raw freewriting sessions:</p>
  <ul class="sources-window__list">
    {{- range . }}
      {{- with site.GetPage (printf "/vvell/freewrites/%s" .) }}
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

<nav class="window footer-nav" aria-label="Entry navigation">
  <ul>
    <li class="footer-nav__prev">
      {{ with .PrevInSection }}
        <a href="{{ .RelPermalink }}" data-help="{{ with .Params.summary }}{{ . }}{{ else }}{{ .Title }}{{ end }}">
          <span class="menu-label">&#9664; {{ .Title }}</span>
        </a>
      {{ else }}
        <span class="footer-nav__disabled">&#9664; previous</span>
      {{ end }}
    </li>
    <li class="footer-nav__up">
      {{ with .CurrentSection }}
        <a href="{{ .RelPermalink }}" data-help="Back to {{ .Title }}">
          <span class="menu-label">Back to {{ .Title }}</span>
        </a>
      {{ end }}
    </li>
    <li class="footer-nav__next">
      {{ with .NextInSection }}
        <a href="{{ .RelPermalink }}" data-help="{{ with .Params.summary }}{{ . }}{{ else }}{{ .Title }}{{ end }}">
          <span class="menu-label">{{ .Title }} &#9654;</span>
        </a>
      {{ else }}
        <span class="footer-nav__disabled">next &#9654;</span>
      {{ end }}
    </li>
  </ul>
</nav>
{{ end }}
```

- [ ] **Step 6: Build and verify the dateline renders**

```bash
hugo --logLevel warn
grep -o 'Tanndyth of the Llan week of Sa, the Noon watch' public/vvell/dispatches/the-stamp-and-the-smoke/index.html
grep -o 'Durrdyth of the Llan week of Sa, the Dawn watch' public/vvell/dispatches/a-fish-for-the-truth/index.html
grep -c 'Jul 8, 2026' public/vvell/dispatches/the-stamp-and-the-smoke/index.html || echo REAL-DATE-GONE-OK
```

Expected: exit 0; both datelines found; `REAL-DATE-GONE-OK`.

- [ ] **Step 7: Verify the missing-date guard fails the build**

```bash
sed -i 's/^vvell:$/vvell_disabled:/' content/vvell/dispatches/a-fish-for-the-truth.md
hugo --logLevel warn; echo "exit: $?"
git checkout content/vvell/dispatches/a-fish-for-the-truth.md
```

Expected: build FAILS with `vvell/dateline: ... has no vvell date frontmatter`, exit non-zero; then the checkout restores the file.

- [ ] **Step 8: Commit**

```bash
git add data/vvell/calendar.yaml layouts/partials/vvell/dateline.html layouts/dispatch.html content/vvell/dispatches/
git commit -m "feat: Vvell calendar data, dateline partial, dated dispatch pages"
```

---

### Task 4: Story ordering and the MSPA "==>" next link

**Files:**
- Create: `layouts/partials/vvell/story-order.html`
- Modify: `layouts/dispatch.html` (replace nav), `assets/css/menu.css` (append)

**Interfaces:**
- Consumes: `vvell/dateline.html` partial and the `vvell` frontmatter schema from Task 3.
- Produces: partial `vvell/story-order.html` — context: the dispatches section Page; returns a slice of dispatch Pages sorted ascending by (year, cycle, week, day, watch); `errorf`s on a missing date, `warnf`s on a duplicate tuple. Call it as `partialCached "vvell/story-order.html" $section $section.RelPermalink`. Task 5 consumes it for the landing TOC.

- [ ] **Step 1: Create `layouts/partials/vvell/story-order.html`**

```html
{{- /*
  Returns the section's dispatches as a slice of Pages in story order,
  sorted by the in-world date tuple (year, cycle, week, day, watch).
  Context: the dispatches section Page. Use via partialCached keyed on the
  section's RelPermalink.
*/ -}}
{{- $entries := slice -}}
{{- range .RegularPages -}}
  {{- $d := .Params.vvell -}}
  {{- if not $d -}}
    {{- errorf "vvell/story-order: %s has no vvell date frontmatter" .File.Path -}}
  {{- else -}}
    {{- $key := sub (int $d.watch) 1 -}}
    {{- $key = add $key (mul (sub (int $d.day) 1) 4) -}}
    {{- $key = add $key (mul (sub (int $d.week) 1) 16) -}}
    {{- $key = add $key (mul (sub (int $d.cycle) 1) 128) -}}
    {{- $key = add $key (mul (int ($d.year | default 0)) 2048) -}}
    {{- $entries = $entries | append (dict "key" $key "page" .) -}}
  {{- end -}}
{{- end -}}
{{- $entries = sort $entries "key" -}}
{{- $pages := slice -}}
{{- $last := dict "key" -1 -}}
{{- range $entries -}}
  {{- if eq .key $last.key -}}
    {{- warnf "vvell/story-order: %s and %s share the same in-world date" $last.page.File.Path .page.File.Path -}}
  {{- end -}}
  {{- $last = . -}}
  {{- $pages = $pages | append .page -}}
{{- end -}}
{{- return $pages -}}
```

- [ ] **Step 2: Replace the nav in `layouts/dispatch.html`**

At the top of the `main` block (before `<article ...>`), insert:

```html
{{- $self := . -}}
{{- $ordered := partialCached "vvell/story-order.html" .CurrentSection .CurrentSection.RelPermalink -}}
{{- $idx := -1 -}}
{{- range $i, $p := $ordered }}{{ if eq $p.RelPermalink $self.RelPermalink }}{{ $idx = $i }}{{ end }}{{ end -}}
{{- $prevPage := false -}}
{{- if gt $idx 0 }}{{ $prevPage = index $ordered (sub $idx 1) }}{{ end -}}
{{- $nextPage := false -}}
{{- if and (ge $idx 0) (lt (add $idx 1) (len $ordered)) }}{{ $nextPage = index $ordered (add $idx 1) }}{{ end -}}
```

Then replace the whole `<nav class="window footer-nav" ...>...</nav>` block (everything after the sources window) with:

```html
{{ with $nextPage }}
<a class="window story-next" href="{{ .RelPermalink }}"
   data-help="{{ with .Params.summary }}{{ . }}{{ else }}{{ .Title }}{{ end }}">
  <span class="story-next__arrow">==&gt;</span>
  <span class="story-next__date">{{ partial "vvell/dateline.html" . }}</span>
</a>
{{ else }}
<p class="window story-next story-next--end">
  <span class="story-next__date">to be continued &mdash;</span>
</p>
{{ end }}

<nav class="window footer-nav" aria-label="Story navigation">
  <ul>
    <li class="footer-nav__prev">
      {{ with $prevPage }}
        <a href="{{ .RelPermalink }}" data-help="{{ with .Params.summary }}{{ . }}{{ else }}{{ .Title }}{{ end }}">
          <span class="menu-label">&#9664; {{ .Title }}</span>
        </a>
      {{ else }}
        <span class="footer-nav__disabled">&#9664; the beginning</span>
      {{ end }}
    </li>
    <li class="footer-nav__up">
      {{ with .CurrentSection }}
        <a href="{{ .RelPermalink }}" data-help="All dispatches, in story order.">
          <span class="menu-label">Contents</span>
        </a>
      {{ end }}
    </li>
    <li class="footer-nav__next">
      {{ with $nextPage }}
        <a href="{{ .RelPermalink }}" data-help="{{ with .Params.summary }}{{ . }}{{ else }}{{ .Title }}{{ end }}">
          <span class="menu-label">{{ .Title }} &#9654;</span>
        </a>
      {{ else }}
        <span class="footer-nav__disabled">next &#9654;</span>
      {{ end }}
    </li>
  </ul>
</nav>
```

- [ ] **Step 3: Append the next-link styles to `assets/css/menu.css`**

```css
/* ---- Story next link (the MSPA "==>") -------------------------------------- */
.story-next {
  display: block;
  padding: 1rem 1.25rem 1.1rem;
  text-align: center;
  text-decoration: none;
  font-family: var(--font-ui);
  rotate: .2deg;
}
.story-next__arrow {
  display: block;
  font-weight: 700;
  font-size: 1.6rem;
  letter-spacing: .2em;
  color: var(--ember);
}
.story-next:hover .story-next__arrow,
.story-next:focus-visible .story-next__arrow {
  color: var(--ember-hot);
}
.story-next__date {
  display: block;
  margin-top: .25rem;
  color: var(--ink-soft);
  font-size: .95rem;
}
.story-next--end .story-next__date {
  font-size: 1.05rem;
  font-style: italic;
}
```

- [ ] **Step 4: Build and verify**

```bash
hugo --logLevel warn
grep -o '==&gt;' public/vvell/dispatches/the-stamp-and-the-smoke/index.html
grep -o 'href="/vvell/dispatches/a-fish-for-the-truth/"' public/vvell/dispatches/the-stamp-and-the-smoke/index.html | head -1
grep -o 'to be continued' public/vvell/dispatches/a-fish-for-the-truth/index.html
grep -o 'the beginning' public/vvell/dispatches/the-stamp-and-the-smoke/index.html
```

Expected: exit 0, no warnings; first dispatch has the `==>` link to the second; second (last) shows "to be continued"; first shows the disabled "the beginning" prev slot.

- [ ] **Step 5: Verify the duplicate-tuple warning**

```bash
sed -i 's/^  day: 3     # Durrdyth$/  day: 1     # Tanndyth/; s/^  watch: 1   # Dawn$/  watch: 2   # Noon/' content/vvell/dispatches/a-fish-for-the-truth.md
hugo --logLevel warn 2>&1 | grep 'share the same in-world date'
git checkout content/vvell/dispatches/a-fish-for-the-truth.md
```

Expected: the warning line prints, naming both files; then the checkout restores.

- [ ] **Step 6: Commit**

```bash
git add layouts/partials/vvell/story-order.html layouts/dispatch.html assets/css/menu.css
git commit -m "feat: story-order partial and MSPA-style next/prev on dispatches"
```

---

### Task 5: Story landing (Begin / Resume / TOC) and the localStorage bookmark

**Files:**
- Create: `layouts/story-landing.html`
- Modify: `content/vvell/dispatches/_index.md` (add `layout`), `layouts/dispatch.html` (bookmark script), `assets/css/menu.css` (append)

**Interfaces:**
- Consumes: `vvell/story-order.html` and `vvell/dateline.html` partials; calendar data keys `cycles`/`weeks`.
- Produces: `/vvell/dispatches/` becomes the story landing; localStorage key `vvell:bookmark` = JSON `{url, title, dateline}` written by every dispatch page, read by the landing.

- [ ] **Step 1: Add the landing layout to `content/vvell/dispatches/_index.md`**

Frontmatter becomes (body unchanged):

```yaml
---
title: "Dispatches"
summary: "Bit Neil's stories from the field — where the archive's record is actually made."
menu_weight: 1
layout: story-landing
cascade:
  layout: dispatch
---
```

(A page's own `layout` beats the cascaded one, so the section page uses `story-landing` while its children keep `dispatch`.)

- [ ] **Step 2: Create `layouts/story-landing.html`**

```html
{{ define "main" }}
{{- $ordered := partialCached "vvell/story-order.html" . .RelPermalink -}}
<div class="window list-window">
  <header class="list-window__head">
    <h1 class="page-title">{{ .Title }}</h1>
    {{ with .Params.summary }}<p class="section-summary">{{ . }}</p>{{ end }}
  </header>

  {{ if $ordered }}
  <p class="story-start">
    <a href="{{ (index $ordered 0).RelPermalink }}" data-help="Start the story from the first dispatch.">
      Begin at the beginning
    </a>
    <a id="story-resume" href="#" hidden data-help="Pick up where you left off.">
      Resume &mdash; <span id="story-resume-label"></span>
    </a>
  </p>
  {{ end }}

  <ul class="list-window__list">
    {{- $cal := hugo.Data.vvell.calendar -}}
    {{- $lastCycle := 0 -}}
    {{- $lastWeek := 0 -}}
    {{- range $ordered }}
      {{- $d := .Params.vvell -}}
      {{- if or (ne (int $d.cycle) $lastCycle) (ne (int $d.week) $lastWeek) -}}
        {{- $lastCycle = int $d.cycle -}}
        {{- $lastWeek = int $d.week -}}
        <li class="story-toc__head">The {{ index $cal.weeks (sub $lastWeek 1) }} week of {{ index $cal.cycles (sub $lastCycle 1) }}</li>
      {{- end }}
      {{ partial "entry-row.html" (dict
          "page" .
          "meta" (partial "vvell/dateline.html" .)
      ) }}
    {{- else }}
      <li class="entry-row entry-row--empty">No dispatches survive yet.</li>
    {{- end }}
  </ul>
</div>

<script>
  try {
    var b = JSON.parse(localStorage.getItem('vvell:bookmark') || 'null');
    if (b && b.url && b.title) {
      var a = document.getElementById('story-resume');
      a.href = b.url;
      document.getElementById('story-resume-label').textContent = b.title;
      a.hidden = false;
    }
  } catch (e) { /* no bookmark, no Resume row */ }
</script>
{{ end }}
```

- [ ] **Step 3: Write the bookmark from dispatch pages**

In `layouts/dispatch.html`, immediately before the closing `{{ end }}` of the `main` block, add:

```html
{{- $bm := dict "url" .RelPermalink "title" .Title "dateline" (partial "vvell/dateline.html" .) -}}
<script>
  try { localStorage.setItem('vvell:bookmark', {{ $bm | jsonify }}); } catch (e) {}
</script>
```

(Go's html/template emits `{{ $bm | jsonify }}` in a script context as a safely escaped JS string literal, so the stored value is the JSON text itself — no `JSON.stringify` needed.)

- [ ] **Step 4: Append landing styles to `assets/css/menu.css`**

```css
/* ---- Story landing (Begin / Resume / grouped contents) --------------------- */
.story-start {
  display: flex;
  flex-wrap: wrap;
  gap: .5rem 1.75rem;
  padding: .35rem 0 .8rem;
  border-bottom: 1px solid var(--rule);
  font-family: var(--font-ui);
}
.story-start a {
  color: var(--ember);
  font-weight: 700;
  text-decoration: none;
}
.story-start a:hover,
.story-start a:focus-visible {
  color: var(--ember-hot);
}
.story-toc__head {
  padding: .9rem .25rem .2rem;
  color: var(--ink-soft);
  font-family: var(--font-ui);
  font-size: .8rem;
  letter-spacing: .12em;
  text-transform: uppercase;
  list-style: none;
}
```

- [ ] **Step 5: Build and verify markup**

```bash
hugo --logLevel warn
grep -o 'Begin at the beginning' public/vvell/dispatches/index.html
grep -o 'id="story-resume"' public/vvell/dispatches/index.html
grep -o 'The Llan week of Sa' public/vvell/dispatches/index.html
grep -o "vvell:bookmark" public/vvell/dispatches/a-fish-for-the-truth/index.html | head -1
```

Expected: exit 0; all four greps hit.

- [ ] **Step 6: Manual browser check of the bookmark**

```bash
hugo server --port 1313
```

In a browser: open `http://localhost:1313/vvell/dispatches/`, confirm no Resume link; open a dispatch; return to the landing — "Resume — <title>" appears and links to that dispatch; reload — still there; repeat in a private window — absent. Stop the server.

- [ ] **Step 7: Commit**

```bash
git add layouts/story-landing.html layouts/dispatch.html content/vvell/dispatches/_index.md assets/css/menu.css
git commit -m "feat: story landing with Begin/Resume and localStorage bookmark"
```

---

### Task 6: Canon, docs, and pipeline updates

**Files:**
- Modify: `WORLD.md`, `DESIGN.md`, `.claude/skills/process-freewrites/SKILL.md`, `content/vvell/about.md`

**Interfaces:**
- Consumes: final calendar names and dateline format from Task 3.
- Produces: WORLD.md is the canon source for the calendar; the freewrite pipeline writes future entries to the new paths and asks for in-world dates on dispatches.

- [ ] **Step 1: Add the calendar to `WORLD.md`**

Insert this new section between `## Geography` (ends before line 41) and `## Peoples`:

```markdown
## The calendar

The known world keeps lunar time. A year is **16 cycles**; each cycle is one
full lunation of **8 weeks**; each week is **4 days**; each day is **4
watches** — a 32-day cycle and a 512-day year.

- **Cycles**, in order: Un, Da, Ti, Wa, Pu, Ce, Sa, Wy, Na, De, Ud, Du, Ta,
  Pe, Py, Ar.
- **Weeks**, the eight phases of the moon: Neyd (new), Egin (first sliver),
  Hanr (first quarter), Bron (waxing gibbous), Llan (full), Cill (waning
  gibbous), Olaf (last quarter), Henn (old moon).
- **Days**: Tanndyth (fire), Gwindyth (wind), Durrdyth (water), Dairdyth (earth).
- **Watches**: Dawn, Noon, Dusk, Dark.

A dateline is written: "Durrdyth of the Llan week of Sa, the Noon watch."
Years are counted but not yet named in the record. (Real-world dates in
frontmatter and freewrites are authoring records, not canon time.)
```

- [ ] **Step 2: Update `.claude/skills/process-freewrites/SKILL.md` paths and dispatch schema**

```bash
sed -i 's|content/<section>/<slug>.md|content/vvell/<section>/<slug>.md|; s|content/freewrites/|content/vvell/freewrites/|g; s|content/dispatches/|content/vvell/dispatches/|g' .claude/skills/process-freewrites/SKILL.md
```

Then, in the Phase 2 list, extend step 2's frontmatter sentence: after
"`date` (today), and `sources: [\"<freewrite-slug>\", ...]`." add:

```markdown
   Dispatches additionally require the in-world date (see WORLD.md, "The
   calendar"): `vvell: {cycle, week, day, watch}` (all 1-indexed integers).
   Propose a date that continues the story timeline in PROPOSAL.md and let
   the author confirm or adjust it.
```

- [ ] **Step 3: Update `DESIGN.md`**

In the intro paragraph block, replace the "Site sections:" bullet:

```markdown
- Site structure: the site root is **Atelier**, a spare landing listing writing
  projects; Vvell lives under `/vvell/`. Vvell's sections: **Dispatches** (a
  linear serial — Norm Bolo's story, read front-to-back MSPA-style with in-world
  datelines, a big "==>" next link, and a localStorage Resume bookmark),
  **Bestiary** (creatures), **Peoples** (cultures), **Politics** (factions,
  treaties), **The Lake** (mysteries, apocrypha, depth-lore). The in-world
  calendar is canon in `WORLD.md`; its name tables live in
  `data/vvell/calendar.yaml`; full mechanics in
  `docs/superpowers/specs/2026-07-10-mspa-story-design.md`.
```

- [ ] **Step 4: Add the in-voice storage disclosure to `content/vvell/about.md`**

Append as a final paragraph of the body:

```markdown
The archive remembers your place in the dispatches; that memory lives in your
own browser and never leaves it.
```

- [ ] **Step 5: Build and commit**

```bash
hugo --logLevel warn
git add WORLD.md DESIGN.md .claude/skills/process-freewrites/SKILL.md content/vvell/about.md
git commit -m "docs: calendar canon in WORLD.md; pipeline and design docs for the serial"
```

Expected: build exit 0, then commit succeeds.
