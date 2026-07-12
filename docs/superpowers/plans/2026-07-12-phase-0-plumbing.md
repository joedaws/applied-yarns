# Phase 0 Plumbing (RSS, Meta, Email, Start-Here, Analytics) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement STRATEGY.md Phase 0 site plumbing: a dispatch-scoped RSS feed, canonical/OG/Twitter meta with an FF9-style OG card, Buttondown signup forms (end-of-dispatch + story landing + start-here), a start-here page, robots.txt, and GoatCounter analytics.

**Architecture:** Everything is Hugo config + templates in the existing flat `layouts/` system (Hugo v0.163.3 extended, new template lookup — templates live at `layouts/<name>.html`, NOT `layouts/_default/`). Third-party services (Buttondown, GoatCounter) are wired through `hugo.toml` params so accounts can be renamed with a one-line change. The OG card is a committed PNG generated from an SVG source by a script (rsvg-convert), not a build-time asset.

**Tech Stack:** Hugo v0.163.3+extended, Go templates, plain CSS in `assets/css/menu.css`, `rsvg-convert` + fontconfig for the OG card.

## Global Constraints

- `baseURL` is already correct: `https://appliedyarns.com/` (STRATEGY.md's "currently example.org" note is stale — do not change it).
- Buttondown username: **`appliedyarns`** (embed endpoint `https://buttondown.com/api/emails/embed-subscribe/appliedyarns`). Keep the form to a **single email field**; plain HTML `<form method="post">`, **no JavaScript**.
- GoatCounter site code: **`appliedyarns`** (`https://appliedyarns.goatcounter.com/count`). Emit the script **only in production builds**.
- The feed must be **scoped to dispatches only** — subscribers get story updates, not lore edits. Feed URL: `/vvell/dispatches/index.xml`.
- Visual language: FF9 paper windows per `DESIGN.md`. New UI must use existing tokens (`--paper-*`, `--ink-strong`, `--ink-soft`, `--ember`, `--ember-hot`) and the `.window` class; interactive elements should carry `data-help` attributes so the help bar narrates them.
- Every dispatch/lore page has a `summary` frontmatter line (≤120 chars) — reuse it for descriptions; never invent a second description field.
- No test framework exists. The test cycle for every task is: run the verification `grep` first (expect fail), implement, `hugo --quiet` (build into gitignored `public/`), re-run the grep (expect pass).
- Build command: `hugo --quiet` from the repo root. It must exit 0 with no warnings after every task.
- World canon: any reader-facing copy naming people/places must be checked against `WORLD.md` spellings before commit.
- Commit after every task; message style follows repo history (`feat:`, `fix:`, `docs:` prefixes).

---

### Task 1: Dispatch-scoped RSS feed

**Files:**
- Modify: `hugo.toml` (remove `'RSS'` from `disableKinds`; add `[outputs]` and `[params]` keys)
- Modify: `content/vvell/dispatches/_index.md` (add `outputs` to frontmatter)

**Interfaces:**
- Consumes: nothing.
- Produces: the feed at `public/vvell/dispatches/index.xml` (Hugo's embedded RSS template). Task 3 links to it via `site.GetPage "/vvell/dispatches"` → `.OutputFormats.Get "rss"`. Task 4/5 link to `/vvell/dispatches/index.xml` in visible copy.

- [ ] **Step 1: Run the failing check**

```bash
cd /home/jozzef/Atelier/projects/applied-yarns
hugo --quiet && test -f public/vvell/dispatches/index.xml && echo FEED-EXISTS || echo NO-FEED
```

Expected: `NO-FEED` (RSS is globally disabled today).

- [ ] **Step 2: Enable RSS in config, scoped off by default**

In `hugo.toml`, replace:

```toml
# No taxonomies or feeds in this archive.
disableKinds = ['taxonomy', 'term', 'RSS']
```

with:

```toml
# No taxonomies. RSS is enabled but scoped: only the dispatches section
# opts into a feed (via `outputs` in its _index.md) so subscribers get
# story updates, not every lore edit.
disableKinds = ['taxonomy', 'term']

[outputs]
  home = ['html']
  page = ['html']
  section = ['html']
```

- [ ] **Step 3: Opt the dispatches section into RSS**

In `content/vvell/dispatches/_index.md` frontmatter, add one line after `menu_weight: 1`:

```yaml
outputs: ["html", "rss"]
```

- [ ] **Step 4: Build and verify the feed exists and is scoped**

```bash
hugo --quiet && test -f public/vvell/dispatches/index.xml && echo FEED-EXISTS
ls public/index.xml public/vvell/index.xml public/vvell/bestiary/index.xml 2>&1 | grep -c "No such file"
grep -c "<item>" public/vvell/dispatches/index.xml
grep -o "<link>https://appliedyarns.com/vvell/dispatches/[a-z-]*/</link>" public/vvell/dispatches/index.xml | head -3
```

Expected: `FEED-EXISTS`; the second command prints `3` (no feed anywhere else); item count equals the number of dispatch files (currently 3); item links are absolute dispatch URLs.

- [ ] **Step 5: Verify dispatch summaries appear as item descriptions**

```bash
grep -o "<description>[^<]*</description>" public/vvell/dispatches/index.xml | head -3
```

Expected: each description is the dispatch's frontmatter `summary` line (Hugo's embedded RSS template uses `.Summary`, which frontmatter `summary` overrides). If instead you see truncated body text, the frontmatter key isn't being picked up — stop and investigate before committing.

- [ ] **Step 6: Commit**

```bash
git add hugo.toml content/vvell/dispatches/_index.md
git commit -m "feat(feed): dispatch-scoped RSS feed"
```

---

### Task 2: FF9-style OG card image

**Files:**
- Create: `assets/og/og-vvell.svg` (source)
- Create: `assets/og/generate.sh` (regeneration script)
- Create: `static/og-vvell.png` (committed 1200×630 output)

**Interfaces:**
- Consumes: design tokens from `DESIGN.md` (colors are inlined in the SVG below).
- Produces: `static/og-vvell.png`, published at `https://appliedyarns.com/og-vvell.png`. Task 3 references it via `site.Params.ogImage = "og-vvell.png"`.

- [ ] **Step 1: Run the failing check**

```bash
test -f static/og-vvell.png && echo EXISTS || echo MISSING
```

Expected: `MISSING`.

- [ ] **Step 2: Write the SVG source**

Create `assets/og/og-vvell.svg` (deep-water background + sonar rings + one deckle-edged paper sheet, per the site's own recipe):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="deep" cx="50%" cy="30%" r="80%">
      <stop offset="0%" stop-color="#101d33"/>
      <stop offset="72%" stop-color="#070a14"/>
    </radialGradient>
    <radialGradient id="lamp" cx="12%" cy="0%" r="65%">
      <stop offset="0%" stop-color="#f5a833" stop-opacity="0.10"/>
      <stop offset="68%" stop-color="#f5a833" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sheet" x1="0" y1="0" x2="0.12" y2="1">
      <stop offset="0" stop-color="#efe6cf"/>
      <stop offset="0.55" stop-color="#e7dabb"/>
      <stop offset="1" stop-color="#dbcba4"/>
    </linearGradient>
    <filter id="rough" x="-3%" y="-8%" width="106%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018 0.028" numOctaves="4" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>

  <rect width="1200" height="630" fill="url(#deep)"/>
  <rect width="1200" height="630" fill="url(#lamp)"/>

  <g fill="none" stroke="#8caac8" stroke-opacity="0.06" stroke-width="2">
    <circle cx="600" cy="240" r="88"/>
    <circle cx="600" cy="240" r="178"/>
    <circle cx="600" cy="240" r="268"/>
    <circle cx="600" cy="240" r="358"/>
    <circle cx="600" cy="240" r="448"/>
    <circle cx="600" cy="240" r="538"/>
  </g>

  <text x="600" y="112" text-anchor="middle" font-family="Alegreya" font-size="26"
        letter-spacing="9" fill="#f1e9d6" fill-opacity="0.85">APPLIED YARNS</text>

  <g transform="rotate(-0.6 600 325)">
    <rect x="150" y="165" width="900" height="320" rx="6" fill="url(#sheet)" filter="url(#rough)"/>
    <text x="600" y="318" text-anchor="middle" font-family="Cinzel" font-weight="600"
          font-size="118" letter-spacing="10" fill="#9c5407">VVELL</text>
    <text x="600" y="382" text-anchor="middle" font-family="Alegreya" font-style="italic"
          font-size="34" fill="#2e2517">Field dispatches from the shore of an unfathomable lake.</text>
    <text x="600" y="438" text-anchor="middle" font-family="Alegreya"
          font-size="27" fill="#5f5138">A weekly fiction serial &#183; appliedyarns.com</text>
  </g>
</svg>
```

- [ ] **Step 3: Write the regeneration script**

Create `assets/og/generate.sh` (fonts are fetched on demand, not committed — Cinzel/Alegreya are not installed on this machine, so the script builds a throwaway fontconfig):

```bash
#!/usr/bin/env bash
# Regenerates static/og-vvell.png from og-vvell.svg.
# Needs: curl, unzip, rsvg-convert (librsvg).
set -euo pipefail
cd "$(dirname "$0")"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/fonts"

curl -fsSL -o "$work/cinzel.zip" \
  "https://gwfh.mranftl.com/api/fonts/cinzel?download=zip&subsets=latin&variants=600&formats=ttf"
curl -fsSL -o "$work/alegreya.zip" \
  "https://gwfh.mranftl.com/api/fonts/alegreya?download=zip&subsets=latin&variants=regular,italic&formats=ttf"
unzip -qo "$work/cinzel.zip" -d "$work/fonts"
unzip -qo "$work/alegreya.zip" -d "$work/fonts"

cat > "$work/fonts.conf" <<EOF
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>$work/fonts</dir>
  <cachedir>$work/fc-cache</cachedir>
</fontconfig>
EOF

FONTCONFIG_FILE="$work/fonts.conf" rsvg-convert \
  -w 1200 -h 630 og-vvell.svg -o ../../static/og-vvell.png
echo "wrote static/og-vvell.png"
```

Then: `chmod +x assets/og/generate.sh`

- [ ] **Step 4: Generate and verify the PNG**

```bash
./assets/og/generate.sh
magick identify static/og-vvell.png
```

Expected: `static/og-vvell.png PNG 1200x630 ...`.

- [ ] **Step 5: Eyeball it**

Open/Read `static/og-vvell.png` as an image. Check: text is in the correct fonts (Cinzel display capitals for VVELL, a serif for the rest — if everything renders in a generic sans, fontconfig didn't pick up the downloaded TTFs), nothing overflows the paper sheet, the sheet edge looks torn rather than crisp. Adjust `font-size`/`y` values in the SVG and regenerate if the italic line overflows the sheet width.

- [ ] **Step 6: Verify it's published by the build**

```bash
hugo --quiet && magick identify public/og-vvell.png | grep -o "1200x630" && echo PUBLISHED
```

Expected: `1200x630` then `PUBLISHED`.

- [ ] **Step 7: Commit**

```bash
git add assets/og/og-vvell.svg assets/og/generate.sh static/og-vvell.png
git commit -m "feat(meta): FF9-window OG card image"
```

---

### Task 3: Canonical, Open Graph / Twitter meta, feed discovery, robots.txt

**Files:**
- Create: `layouts/partials/seo.html`
- Modify: `layouts/baseof.html` (include partial in `<head>`, after the existing description meta on line 7)
- Modify: `hugo.toml` (add `enableRobotsTXT`, `ogImage` param)
- Create: `layouts/robots.txt`

**Interfaces:**
- Consumes: the dispatches RSS output (Task 1), `static/og-vvell.png` (Task 2).
- Produces: `partial "seo.html" .` emitting canonical + OG + Twitter + feed-discovery tags on every page; `site.Params.ogImage` (string, path relative to site root, value `"og-vvell.png"`).

- [ ] **Step 1: Run the failing check**

```bash
hugo --quiet && grep -c 'property="og:title"' public/vvell/dispatches/a-fish-for-the-truth/index.html
```

Expected: `0` (grep exits 1).

- [ ] **Step 2: Add config**

In `hugo.toml`: add `enableRobotsTXT = true` with the other top-level keys (after `title`), and add to `[params]`:

```toml
ogImage = "og-vvell.png"
```

- [ ] **Step 3: Write the SEO partial**

Create `layouts/partials/seo.html`:

```html
{{- /*
  Canonical + Open Graph + Twitter-card meta, driven by each entry's
  `summary` frontmatter, plus RSS discovery for the dispatches feed.
  Title logic mirrors the <title> element in baseof.html.
*/ -}}
{{- $title := site.Title -}}
{{- if not .IsHome -}}
  {{- $title = printf "%s · %s" .Title (cond (eq . .FirstSection) site.Title .FirstSection.Title) -}}
{{- end -}}
{{- $desc := .Params.summary | default site.Params.description -}}
<link rel="canonical" href="{{ .Permalink }}">
<meta property="og:site_name" content="{{ site.Title }}">
<meta property="og:type" content="{{ if .IsPage }}article{{ else }}website{{ end }}">
<meta property="og:title" content="{{ $title }}">
<meta property="og:description" content="{{ $desc }}">
<meta property="og:url" content="{{ .Permalink }}">
{{- with site.Params.ogImage }}
<meta property="og:image" content="{{ . | absURL }}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{{ . | absURL }}">
{{- end }}
<meta name="twitter:title" content="{{ $title }}">
<meta name="twitter:description" content="{{ $desc }}">
{{- if and .IsPage (not .Date.IsZero) }}
<meta property="article:published_time" content="{{ .Date.Format "2006-01-02" }}">
{{- end }}
{{- with site.GetPage "/vvell/dispatches" }}{{ with .OutputFormats.Get "rss" }}
<link rel="alternate" type="application/rss+xml" title="Vvell — Dispatches" href="{{ .Permalink }}">
{{- end }}{{ end }}
```

- [ ] **Step 4: Include it in baseof.html**

In `layouts/baseof.html`, directly after the `<meta name="description" ...>` line, add:

```html
  {{ partial "seo.html" . }}
```

- [ ] **Step 5: Write robots.txt template**

Create `layouts/robots.txt`:

```
User-agent: *
Allow: /

Sitemap: {{ "sitemap.xml" | absURL }}
```

- [ ] **Step 6: Build and verify**

```bash
hugo --quiet
grep -o 'rel="canonical" href="[^"]*"' public/vvell/dispatches/a-fish-for-the-truth/index.html
grep -o 'property="og:type" content="[^"]*"' public/vvell/dispatches/a-fish-for-the-truth/index.html public/vvell/index.html
grep -o 'property="og:description" content="[^"]*"' public/vvell/dispatches/a-fish-for-the-truth/index.html
grep -o 'property="og:image" content="[^"]*"' public/index.html
grep -o 'application/rss+xml[^>]*' public/vvell/index.html
grep -o 'name="twitter:card" content="[^"]*"' public/index.html
cat public/robots.txt
test -f public/sitemap.xml && grep -c "<loc>" public/sitemap.xml
```

Expected: canonical `https://appliedyarns.com/vvell/dispatches/a-fish-for-the-truth/`; og:type `article` on the dispatch and `website` on `/vvell/`; og:description equal to the dispatch's frontmatter summary; og:image `https://appliedyarns.com/og-vvell.png`; the RSS discovery link with href `https://appliedyarns.com/vvell/dispatches/index.xml`; twitter:card `summary_large_image`; robots.txt containing the absolute sitemap URL; sitemap.xml present with one `<loc>` per page.

- [ ] **Step 7: Commit**

```bash
git add layouts/partials/seo.html layouts/baseof.html layouts/robots.txt hugo.toml
git commit -m "feat(meta): canonical, OG/Twitter tags, feed discovery, robots.txt"
```

---

### Task 4: Buttondown subscribe window (end-of-dispatch + story landing)

**Files:**
- Create: `layouts/partials/subscribe-form.html`
- Modify: `layouts/dispatch.html` (insert partial between the `story-next` block and the `footer-nav`)
- Modify: `layouts/story-landing.html` (insert partial after the closing `</div>` of `.list-window`, before the `<script>`)
- Modify: `assets/css/menu.css` (styles for `.subscribe-window`)
- Modify: `hugo.toml` (add `buttondown = "appliedyarns"` to `[params]`)

**Interfaces:**
- Consumes: `site.Params.buttondown` (string username, added here).
- Produces: `partial "subscribe-form.html" .` — a self-contained `.window.subscribe-window` aside. Task 5's start-here layout calls the same partial.

- [ ] **Step 1: Run the failing check**

```bash
hugo --quiet && grep -c "embed-subscribe" public/vvell/dispatches/a-fish-for-the-truth/index.html
```

Expected: `0` (grep exits 1).

- [ ] **Step 2: Add the param**

In `hugo.toml` `[params]`:

```toml
buttondown = "appliedyarns"   # Buttondown username for the embed-subscribe endpoint
```

- [ ] **Step 3: Write the partial**

Create `layouts/partials/subscribe-form.html`:

```html
{{- /*
  Buttondown signup — a plain HTML post, no JS (STRATEGY.md: single email
  field, double opt-in handled on Buttondown's side). Rendered at the end
  of every dispatch, on the story landing page, and on start-here.
*/ -}}
{{- with site.Params.buttondown }}
<aside class="window subscribe-window" aria-label="Subscribe by email">
  <h2 class="subscribe-window__title">Dispatches by post</h2>
  <p class="subscribe-window__note">One letter a week, when the new dispatch is filed. Nothing else.</p>
  <form class="subscribe-window__form" method="post"
        action="https://buttondown.com/api/emails/embed-subscribe/{{ . }}">
    <label class="visually-hidden" for="bd-email">Your email address</label>
    <input type="email" name="email" id="bd-email" required
           placeholder="you@example.com" autocomplete="email">
    <input type="hidden" name="embed" value="1">
    <button type="submit" data-help="Get each new dispatch by email. Free; leave whenever.">Subscribe</button>
  </form>
  <p class="subscribe-window__alt">Prefer a feed?
    <a href="{{ "/vvell/dispatches/index.xml" | relURL }}" data-help="The dispatches as an RSS feed, for your own reader.">RSS</a>
  </p>
</aside>
{{- end }}
```

- [ ] **Step 4: Place it in dispatch.html**

In `layouts/dispatch.html`, between the end of the `story-next` block (the `{{ end }}` after `story-next--end`, line ~54) and `<nav class="window footer-nav"`, insert:

```html
{{ partial "subscribe-form.html" . }}
```

- [ ] **Step 5: Place it in story-landing.html**

In `layouts/story-landing.html`, after the closing `</div>` of `.list-window` (line ~39), before the `<script>`, insert the same line.

- [ ] **Step 6: Style it**

In `assets/css/menu.css`, first read the existing `.sources-window` rules and mirror their conventions (title size, note color, spacing). Add a block adjacent to them:

```css
/* Subscribe window — email capture at the end of a dispatch and on landings. */
.subscribe-window__title { /* mirror .sources-window__title exactly */ }
.subscribe-window__note  { /* mirror .sources-window__note exactly */ }
.subscribe-window__form {
  display: flex;
  flex-wrap: wrap;
  gap: .6rem;
  margin-top: .75rem;
}
.subscribe-window__form input[type="email"] {
  font: inherit;
  flex: 1 1 14rem;
  min-width: 0;
  padding: .45rem .7rem;
  color: var(--ink-strong);
  background: rgba(255, 255, 255, .35);
  border: 1px solid rgba(46, 37, 23, .4);
  border-radius: 3px;
}
.subscribe-window__form button {
  font: inherit;
  cursor: pointer;
  padding: .45rem 1.1rem;
  color: var(--ember-hot);
  background: linear-gradient(90deg, rgba(156, 84, 7, .14), rgba(156, 84, 7, .04));
  border: 1px solid rgba(124, 63, 3, .5);
  border-radius: 3px;
}
.subscribe-window__form button:hover,
.subscribe-window__form button:focus-visible {
  color: var(--paper-hi);
  background: var(--ember);
}
.subscribe-window__alt {
  margin-top: .6rem;
  color: var(--ink-soft);
}
```

If `menu.css` has no `.visually-hidden` utility, add one:

```css
.visually-hidden {
  position: absolute;
  width: 1px; height: 1px;
  margin: -1px; padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
```

- [ ] **Step 7: Build and verify**

```bash
hugo --quiet
grep -o 'action="https://buttondown.com/api/emails/embed-subscribe/appliedyarns"' public/vvell/dispatches/a-fish-for-the-truth/index.html
grep -c 'embed-subscribe' public/vvell/dispatches/index.html
grep -c 'type="email"' public/vvell/dispatches/a-rumor-of-relics/index.html
grep -o '/vvell/dispatches/index.xml' public/vvell/dispatches/a-fish-for-the-truth/index.html | head -1
```

Expected: the exact action URL; `1` on the landing page; `1` on the latest dispatch; the RSS href present.

- [ ] **Step 8: Look at it**

Run `hugo server` briefly (or build and open the file) and check a dispatch page: the subscribe window must sit between the `==>` next-link and the footer nav, read as one of the paper sheets, and its button must show help-bar text on hover. Kill the server after.

- [ ] **Step 9: Commit**

```bash
git add layouts/partials/subscribe-form.html layouts/dispatch.html layouts/story-landing.html assets/css/menu.css hugo.toml
git commit -m "feat(email): Buttondown subscribe window on dispatches and story landing"
```

---

### Task 5: Start-here page + command-menu entry

**Files:**
- Create: `content/vvell/start-here.md`
- Create: `layouts/start-here.html`
- Modify: `layouts/partials/command-menu.html` (add a "Start Here" link to the top `command-menu__home` group, under the Vvell link)

**Interfaces:**
- Consumes: `partial "subscribe-form.html" .` (Task 4), `partial "vvell/story-order.html"` (existing — takes the dispatches section page, returns dispatches in story order).
- Produces: the page at `/vvell/start-here/` — the single funnel URL every future promo points at.

- [ ] **Step 1: Run the failing check**

```bash
hugo --quiet && test -f public/vvell/start-here/index.html && echo EXISTS || echo MISSING
```

Expected: `MISSING`.

- [ ] **Step 2: Write the content file**

Create `content/vvell/start-here.md`. Before committing, verify every proper noun against `WORLD.md` (Norm Bool, the Guild, 'fisch — fix spellings if canon differs):

```markdown
---
title: "Start Here"
summary: "New to Vvell? The pitch, the format, and the first dispatch — one page."
date: 2026-07-12
layout: start-here
---

Vvell is a world arranged around a single fact: an immense, perfectly circular
lake with no measured bottom, which has never once explained itself. This serial
follows Norm Bool — a Guild 'fisch, whose whole craft is telling truth from
fiction — as strange news starts coming off the water faster than his judgement
can price it.

**The format:** one dispatch a week — a short, self-contained field report,
readable in a few minutes. Around the story sits an archive (bestiary, peoples,
politics, the lake itself) for whenever you want to go deeper; it is never
required reading.

Everything here is free to read, in order, from the first dispatch.
```

- [ ] **Step 3: Write the layout**

Create `layouts/start-here.html` (Begin button resolves the first dispatch in story order; subscribe window reuses the Task 4 partial):

```html
{{ define "main" }}
<article class="window window--deep prose-window">
  <h1 class="page-title">{{ .Title }}</h1>
  <div class="prose-body">
    {{ .Content }}
  </div>
</article>

{{- with site.GetPage "/vvell/dispatches" }}
{{- $ordered := partialCached "vvell/story-order.html" . .RelPermalink }}
{{- with index $ordered 0 }}
<a class="window story-next" href="{{ .RelPermalink }}"
   data-help="Start the story from the first dispatch.">
  <span class="story-next__arrow">==&gt;</span>
  <span class="story-next__date">Begin &mdash; {{ .Title }}</span>
</a>
{{- end }}
{{- end }}

{{ partial "subscribe-form.html" . }}
{{ end }}
```

- [ ] **Step 4: Add the command-menu entry**

In `layouts/partials/command-menu.html`, in the first `<ul class="command-menu__home">` (the one holding the Vvell link, lines ~13–21), add a second `<li>` after Vvell's:

```html
      <li>
        <a href="{{ "/vvell/start-here/" | relLangURL }}"
           data-help="New to the archive? The pitch, the format, and the first dispatch."
           {{ if eq $page.RelPermalink ("/vvell/start-here/" | relLangURL) }}aria-current="page"{{ end }}>
          <span class="menu-label">Start Here</span>
        </a>
      </li>
```

- [ ] **Step 5: Build and verify**

```bash
hugo --quiet
test -f public/vvell/start-here/index.html && echo EXISTS
grep -o 'Begin &mdash;[^<]*' public/vvell/start-here/index.html
grep -c 'embed-subscribe' public/vvell/start-here/index.html
grep -c 'start-here' public/vvell/dispatches/a-fish-for-the-truth/index.html
```

Expected: `EXISTS`; the Begin line naming the first dispatch in story order ("A Fish for the Truth", watch 1, sits before "A Rumor of Relics", watch 2 — confirm against the actual story order, not the file dates); `1` subscribe form; ≥1 start-here occurrences in the command menu of other pages.

- [ ] **Step 6: Look at it**

Serve or open `/vvell/start-here/`: prose window, then the `==>` Begin sheet, then the subscribe window; "Start Here" appears in the command menu with working help-bar text and gets the `aria-current` selected style on its own page.

- [ ] **Step 7: Commit**

```bash
git add content/vvell/start-here.md layouts/start-here.html layouts/partials/command-menu.html
git commit -m "feat(funnel): start-here page and command-menu entry"
```

---

### Task 6: GoatCounter analytics + docs

**Files:**
- Modify: `layouts/baseof.html` (script before `</body>`)
- Modify: `hugo.toml` (add `goatcounter = "appliedyarns"` to `[params]`)
- Modify: `STRATEGY.md` (update the stale plumbing notes)
- Modify: `README.md` (one-time account setup + weekly send ops note)

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: `site.Params.goatcounter` (string site code). Analytics emitted only when `hugo.IsProduction`.

- [ ] **Step 1: Run the failing check**

```bash
hugo --quiet && grep -c "goatcounter" public/vvell/index.html
```

Expected: `0` (grep exits 1).

- [ ] **Step 2: Add the param and script**

`hugo.toml` `[params]`:

```toml
goatcounter = "appliedyarns"   # GoatCounter site code; empty string disables analytics
```

In `layouts/baseof.html`, before `</body>` (after the menu.js block):

```html
  {{ if and hugo.IsProduction site.Params.goatcounter }}
  <script data-goatcounter="https://{{ site.Params.goatcounter }}.goatcounter.com/count"
          async src="https://gc.zgo.at/count.js"></script>
  {{ end }}
```

- [ ] **Step 3: Build and verify both environments**

```bash
hugo --quiet && grep -o 'data-goatcounter="[^"]*"' public/vvell/index.html
devbuild="/tmp/claude-1000/-home-jozzef-Atelier-projects-applied-yarns/17be4999-8774-4487-9dd9-6264566ef6f5/scratchpad/dev-build"
hugo --quiet --environment development -d "$devbuild" && grep -c goatcounter "$devbuild/vvell/index.html"; rm -rf "$devbuild"
```

Expected: production build contains `data-goatcounter="https://appliedyarns.goatcounter.com/count"`; development build contains `0` occurrences (grep exits 1).

- [ ] **Step 4: Update STRATEGY.md**

In the "Plumbing (one-time setup)" list (~line 59), rewrite items 1–2 to reflect reality (keep items 3–5, marking what's done):

```markdown
1. ~~Re-enable RSS / set the real baseURL~~ — **done** (July 2026): baseURL is
   `https://appliedyarns.com/`, and the feed is live and scoped to dispatches at
   `/vvell/dispatches/index.xml`.
2. ~~Scope a feed to dispatches~~ — **done**, same change.
3. Connect RSS-to-email so each new dispatch triggers (or drafts) a weekly send.
   *(Site side done — pending the Buttondown account, below.)*
4. ~~Embed the signup form~~ — **done**: end of every dispatch, the story
   landing page, and `/vvell/start-here/`.
5. Double opt-in on; keep the form to a single email field. *(Form is a single
   email field; double opt-in is a Buttondown account setting.)*
```

- [ ] **Step 5: Add the ops note to README.md**

After the "Running it" section, add:

```markdown
## One-time account setup (Phase 0)

The site is wired to two external services by name; create the accounts to match
(or change the param in `hugo.toml`):

- **Buttondown**: register username `appliedyarns` (form posts to
  `buttondown.com/api/emails/embed-subscribe/appliedyarns`). Turn **double
  opt-in on**. At $0, send the weekly email manually from the new dispatch's
  summary + link (~2 min); the RSS add-on can automate it later.
- **GoatCounter**: create site code `appliedyarns`
  (`appliedyarns.goatcounter.com`). The script is only emitted in production
  builds.

The dispatches feed lives at `/vvell/dispatches/index.xml`.
```

- [ ] **Step 6: Final full check**

```bash
hugo --quiet && echo BUILD-OK
grep -c 'embed-subscribe' public/vvell/start-here/index.html public/vvell/dispatches/index.html public/vvell/dispatches/a-rumor-of-relics/index.html
test -f public/vvell/dispatches/index.xml && test -f public/sitemap.xml && test -f public/robots.txt && test -f public/og-vvell.png && echo PHASE0-ARTIFACTS-OK
```

Expected: `BUILD-OK`, `1` for each of the three pages, `PHASE0-ARTIFACTS-OK`.

- [ ] **Step 7: Commit**

```bash
git add layouts/baseof.html hugo.toml STRATEGY.md README.md
git commit -m "feat(analytics): GoatCounter in production builds; phase-0 ops docs"
```
