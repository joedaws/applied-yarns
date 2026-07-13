# Vvell

A static site for works of fiction set in **Vvell** — a world dominated by an immense,
perfectly circular lake with no measured bottom. The site is presented as a Final
Fantasy IX–style menu system: every page is a game-menu screen of beveled gradient
windows, a help bar, a command menu, and a pointing glove cursor.

## Running it

Requires [Hugo](https://gohugo.io/) (extended). Built against v0.163.

```sh
hugo server        # live-reloading dev server at http://localhost:1313
hugo               # production build into public/
```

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

## Writing for Vvell

All content is plain Markdown with minimal frontmatter under `content/`, in five
sections: `dispatches/` (Norm Bool's stories from the field), `bestiary/` (creatures), `peoples/` (cultures),
`politics/` (factions and treaties), `lake/` (mysteries and apocrypha about the Vvell
itself).

To add a piece, create `content/<section>/my-title.md`:

```yaml
---
title: "The Ninth Crossing"
summary: "One evocative line, ≤120 chars — it becomes the on-screen help-bar text."
date: 2026-07-07
---

Body in ordinary Markdown.
```

That's the whole contract. The entry appears in its section's menu, on the home-screen
roster if it's recent, and in the site word-count tally automatically.

**Canon**: `WORLD.md` is the world bible. When you invent a proper noun, place, faction,
or fact, log it there and keep spellings consistent with what's already recorded.

**Freewrite workflow**: raw freewriting sessions go in `freewrites/inbox/` (any
filename, no frontmatter). Running `/process-freewrites` in Claude Code analyzes
them against `WORLD.md`, proposes canon updates and new entries, and — once
approved — writes the entries, archives each session verbatim under
`content/freewrites/`, and links provenance via `sources` frontmatter. The
About page (`content/about.md`) discloses this process to readers. Standing
editorial guidance lives in the "Editorial notes" section of
`.claude/skills/process-freewrites/SKILL.md`.

## Architecture & portability

The generator is deliberately swappable:

- `content/` — portable Markdown + YAML frontmatter (`title`, `summary`, `date`). Any
  SSG (Eleventy, Astro, Zola, Jekyll) reads this as-is.
- `layouts/` + `hugo.toml` — the only Hugo-specific parts (templates in Go template
  syntax). Swapping SSGs means rewriting this layer only.
- `assets/css/menu.css`, `assets/js/menu.js` — plain CSS and vanilla JS, generator-agnostic.
- `DESIGN.md` — the full design spec (tokens, the FF9 window recipe, layout wireframes),
  so the look can be rebuilt on any stack without reverse-engineering the CSS.
