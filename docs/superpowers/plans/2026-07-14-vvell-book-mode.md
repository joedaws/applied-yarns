# Vvell Book-Mode Reading Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade long Vvell prose pages into fixed-length "leaves" the reader turns like a book (page-curl flip), so only the current leaf renders and the fast-scroll blanking disappears.

**Architecture:** Pure progressive enhancement. Hugo output is unchanged — a `.prose-window` article holding the whole `{{ .Content }}`. The book JS is authored as ES modules under `assets/js/book/`, bundled by Hugo's built-in `js.Build` (esbuild). The pure pagination logic (`paginate.js`) takes an **injected measurer**, so the browser entry (`index.js`) supplies real DOM height measurement while Vitest unit-tests the algorithm in plain Node. With no JS (or pre-JS) the page stays a scrolling panel.

**Tech Stack:** Hugo (`js.Build`/esbuild for JS bundling, `minify | fingerprint` for CSS), ES modules for the book code (transpiled by esbuild), Vitest (dev-only, Node env) for unit tests, CSS (custom properties, 3D transforms, reduced-motion + print media).

## Global Constraints

- **Production build needs no npm.** The site ships from Hugo alone. Book JS is bundled by Hugo's embedded esbuild via `js.Build` — no Node/npm step in the deploy. `npm` is used **only** for running Vitest during development.
- **Vitest is a dev-only dependency.** It unit-tests the pure `assets/js/book/paginate.js` module in the Node environment (no jsdom — the module has no DOM; measurement is injected). Nothing from `node_modules` ships to `public/`.
- **Book code is ES modules** under `assets/js/book/`, bundled to a single classic (IIFE) script by `js.Build` targeting `es2017`. Modern syntax (`const`/`let`/arrow/`for…of`/template literals) is fine there — esbuild transpiles.
- **`assets/js/menu.js` stays hand-written ES5 and untouched** (plain `resources.Get | minify | fingerprint`). Do not convert it to a module.
- **Progressive enhancement is mandatory.** Without JS the page MUST render and read exactly as today. JS only ever *adds* behavior.
- **Iconography is alchemical.** New glyphs match `static/favicon.svg`: `fill="none"`, `stroke-width="2"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, light/dark stroke via `prefers-color-scheme`. Favicon motif = Water 🜄 (point-down triangle) + Fire 🜂 (point-up triangle) under a bar.
- **Turn affordance matches the quill motif** — the `quill-bob` animation in `assets/css/menu.css` (a `.6s` bob). Reuse that language.
- **Reading pages** use two layouts sharing identical structure: `layouts/dispatch.html` and `layouts/page.html`, both `<article class="window window--deep prose-window"> … <div class="prose-body">{{ .Content }}</div></article>`. List/landing layouts have no `.prose-body`.

---

## File Structure

- `package.json` — **create**: dev-only, declares Vitest + test scripts. `"private": true`, `"type": "module"`.
- `assets/js/book/paginate.js` — **create**: pure ES module. `paginate()` + `packWords()`. No DOM, no globals. Imported by both the browser entry and the tests.
- `assets/js/book/paginate.test.js` — **create**: Vitest unit tests for the pure module.
- `assets/js/book/index.js` — **create**: browser entry. Detects `[data-book]`, supplies the real DOM measurer + block splitter, builds leaves via `paginate`, wires controls/curl/reflow/unfold. Bundled by `js.Build`.
- `assets/css/book.css` — **create**: `.prose-window--book`, `.book`, `.leaf` (two-face), curl keyframes, controls, quill icons, reduced-motion + print rules.
- `layouts/dispatch.html` — **modify**: add `data-book`; replace the `==>` next-dispatch arrow with an alchemical SVG glyph.
- `layouts/page.html` — **modify**: add `data-book`.
- `layouts/baseof.html` — **modify**: link `book.css`; bundle+load `js/book/index.js` via `js.Build`.
- `.gitignore` — **modify**: ignore `node_modules/`.

Each task ends with an independently testable, committable deliverable.

---

## Verification harness

- **Unit tests (Node):** `npm test` (Vitest, `vitest run`).
- **Browser:** `hugo server -D`, then:
  - **Long dispatch:** `http://localhost:1313/vvell/dispatches/a-rumor-of-relics/`
  - **Short page (control):** `http://localhost:1313/vvell/lake/a-stillness/` (if not actually short, use any short prose page).

---

### Task 1: Vitest + the pure pagination module (TDD)

Stand up dev tooling and build the pure packing algorithm **test-first**. This is the one piece with real algorithmic risk (lost/duplicated/overflowing text); it's pure, so it gets true unit tests with no browser.

**Files:**
- Create: `package.json`, `.gitignore` (or modify), `assets/js/book/paginate.js`, `assets/js/book/paginate.test.js`

**Interfaces:**
- Produces:
  - `paginate(blocks, { measure, limit, split }) -> Array<Array<block>>` — groups ordered `blocks` into leaves; `measure(items) -> number` is leaf height for a list of items; `limit` is max leaf height; `split(block, fits) -> block[]` breaks an over-tall block, where `fits(items) -> boolean`.
  - `packWords(tokens, fits) -> Array<Array<token>>` — greedily groups tokens into the largest prefix for which `fits(chunk)` holds; always ≥1 token per chunk.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "applied-yarns",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "devDependencies": {
    "vitest": "^2.1.0"
  }
}
```

- [ ] **Step 2: Ignore node_modules**

Append to `.gitignore` (create if absent):

```
node_modules/
```

- [ ] **Step 3: Install Vitest**

Run: `npm install`
Expected: `node_modules/` created, `package-lock.json` written, no errors.

- [ ] **Step 4: Write the failing tests**

Create `assets/js/book/paginate.test.js`:

```js
import { describe, it, expect } from 'vitest';
import { paginate, packWords } from './paginate.js';

// Test model: each block is {h} tall; a leaf holds up to `limit`.
const measure = (items) => items.reduce((sum, b) => sum + b.h, 0);
const noSplit = () => [];

describe('paginate', () => {
  it('keeps blocks that fit on one leaf together', () => {
    const leaves = paginate([{ h: 100 }, { h: 100 }], { measure, limit: 250, split: noSplit });
    expect(leaves.length).toBe(1);
    expect(leaves[0].length).toBe(2);
  });

  it('starts a new leaf when the next block would overflow', () => {
    const leaves = paginate([{ h: 100 }, { h: 100 }, { h: 100 }], { measure, limit: 250, split: noSplit });
    expect(leaves.map((l) => l.length)).toEqual([2, 1]);
  });

  it('loses no blocks', () => {
    const blocks = [{ h: 80 }, { h: 80 }, { h: 80 }, { h: 80 }, { h: 80 }];
    const leaves = paginate(blocks, { measure, limit: 200, split: noSplit });
    expect(leaves.flat().length).toBe(blocks.length);
  });

  it('splits a block taller than a whole leaf', () => {
    const split = () => [{ h: 200 }, { h: 200 }, { h: 100 }];
    const leaves = paginate([{ h: 500 }], { measure, limit: 200, split });
    expect(leaves.length).toBe(3);
  });

  it('routes an over-tall solo block through split()', () => {
    const seen = [];
    const tall = { h: 500 };
    const split = (b) => { seen.push(b); return [{ h: 150 }, { h: 150 }, { h: 150 }, { h: 50 }]; };
    paginate([tall], { measure, limit: 200, split });
    expect(seen).toContain(tall);
  });
});

describe('packWords', () => {
  const fitsMax = (max) => (toks) => toks.join(' ').length <= max;

  it('packs the largest prefix that fits', () => {
    expect(packWords(['aa', 'bb', 'cc', 'dd'], fitsMax(5))[0]).toEqual(['aa', 'bb']); // "aa bb" == 5
  });

  it('always makes progress when a single token overflows', () => {
    const chunks = packWords(['toolongword', 'x'], fitsMax(3));
    expect(chunks[0]).toEqual(['toolongword']);
    expect(chunks.length).toBe(2);
  });

  it('loses no tokens', () => {
    const toks = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(packWords(toks, fitsMax(3)).flat()).toEqual(toks);
  });
});
```

- [ ] **Step 5: Run tests, verify they fail**

Run: `npm test`
Expected: FAIL — `paginate.js` has no such exports (module not found / not a function).

- [ ] **Step 6: Implement `assets/js/book/paginate.js`**

```js
// Pure pagination for Vvell book-mode. No DOM, no globals — height
// measurement and block-splitting are injected, so this is unit-testable in
// plain Node while the browser supplies real layout measurement.

// Group ordered `blocks` into leaves. A block that fits joins the current
// leaf (starting a new one first if it would overflow). A block taller than a
// whole leaf is handed to `split` and its parts are packed like normal blocks.
export function paginate(blocks, opts) {
  const { measure, limit, split } = opts;
  const fits = (items) => measure(items) <= limit;
  const leaves = [];
  let current = [];

  const flush = () => { if (current.length) { leaves.push(current); current = []; } };
  const place = (item) => {
    if (current.length && !fits(current.concat([item]))) flush();
    current.push(item);
  };

  for (const block of blocks) {
    if (fits([block])) {
      place(block);
    } else {
      const parts = split(block, fits);
      for (const part of parts) place(part);
    }
  }
  flush();
  return leaves;
}

// Greedily group tokens into chunks, each the largest leading run for which
// `fits(chunk)` holds. Guarantees forward progress: a lone token that never
// fits still gets its own chunk.
export function packWords(tokens, fits) {
  const chunks = [];
  let chunk = [];
  for (const tok of tokens) {
    const next = chunk.concat([tok]);
    if (chunk.length && !fits(next)) {
      chunks.push(chunk);
      chunk = [tok];
    } else {
      chunk = next;
    }
  }
  if (chunk.length) chunks.push(chunk);
  return chunks;
}
```

- [ ] **Step 7: Run tests, verify they pass**

Run: `npm test`
Expected: PASS — all `paginate` and `packWords` tests green.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json .gitignore assets/js/book/paginate.js assets/js/book/paginate.test.js
git commit -m "test(vvell): pure pagination module + vitest (book-mode core)"
```

---

### Task 2: Scaffolding + eligibility gate (browser entry, no visual change)

Wire the CSS and the esbuild-bundled entry, add the `data-book` hook, and land a browser module that only *detects* eligibility (tags an overflowing prose window; no-ops on short pages).

**Files:**
- Create: `assets/js/book/index.js`, `assets/css/book.css`
- Modify: `layouts/dispatch.html` (line 10), `layouts/page.html` (line 2), `layouts/baseof.html`

**Interfaces:**
- Consumes: `paginate`, `packWords` (available for later tasks).
- Produces: a `[data-book]` article on both prose layouts; `index.js` adds `prose-window--eligible` when `.prose-body` overflows one leaf; `book.css` linked; `index.js` bundled+loaded.

- [ ] **Step 1: Add the `data-book` hook to both prose layouts**

`layouts/dispatch.html` line 10 and `layouts/page.html` line 2 — change:

```html
<article class="window window--deep prose-window">
```

to:

```html
<article class="window window--deep prose-window" data-book>
```

- [ ] **Step 2: Create `assets/css/book.css` with a temporary marker**

```css
/* Vvell book-mode reading. Progressive enhancement over .prose-window; with
   no JS none of this applies and the sheet scrolls as normal. */

/* TEMPORARY (Task 2 only): prove eligibility detection. Removed in Task 3. */
.prose-window--eligible { outline: 3px dashed #9c5407; }
```

- [ ] **Step 3: Create `assets/js/book/index.js` — detection only**

```js
// Vvell — progressive book-mode reading (browser entry). Bundled by Hugo
// js.Build. With no JS the sheet scrolls exactly as before; this only adds.
import { paginate, packWords } from './paginate.js';

(function () {
  'use strict';

  const win = document.querySelector('[data-book]');
  if (!win) return;
  const body = win.querySelector('.prose-body');
  if (!body) return;

  // Height one leaf gets: viewport minus room for chrome + controls, clamped
  // to a comfortable maximum measure. Tuned in-browser.
  const leafHeight = () => Math.max(320, Math.min(window.innerHeight - 220, 820));

  // Eligible only when the prose overflows a single leaf ("conditionally, when
  // long"); short pages stay a plain panel. 40px hysteresis.
  const isEligible = () => body.scrollHeight > leafHeight() + 40;

  // Referenced so the bundler keeps them; real use lands in Task 3.
  void paginate; void packWords;

  if (!isEligible()) return;
  win.classList.add('prose-window--eligible');
})();
```

- [ ] **Step 4: Wire assets in `layouts/baseof.html`**

In `<head>`, after the existing `menu.css` block (after line 18):

```html
  {{ with resources.Get "css/book.css" }}
    {{ $css := . | minify | fingerprint }}
    <link rel="stylesheet" href="{{ $css.RelPermalink }}" integrity="{{ $css.Data.Integrity }}">
  {{ end }}
```

In `<body>`, after the existing `menu.js` block (after line 73):

```html
  {{ with resources.Get "js/book/index.js" }}
    {{ $opts := dict "minify" true "target" "es2017" }}
    {{ $js := . | js.Build $opts | fingerprint }}
    <script src="{{ $js.RelPermalink }}" integrity="{{ $js.Data.Integrity }}" defer></script>
  {{ end }}
```

- [ ] **Step 5: Verify in browser**

Run: `hugo server -D`, open the **long dispatch**.
Expected: the prose article has a dashed orange outline (eligible); DevTools console shows no bundling error and a single `index.*.js` request (esbuild inlined `paginate.js`).

Open the **short page**: no outline.
Disable JS + reload the long dispatch: no outline, normal scroll — identical to before.

- [ ] **Step 6: Commit**

```bash
git add layouts/dispatch.html layouts/page.html layouts/baseof.html assets/js/book/index.js assets/css/book.css
git commit -m "feat(vvell): book-mode scaffolding + eligibility gate (esbuild bundle)"
```

---

### Task 3: Build leaves via the pure paginator

Consume `paginate`/`packWords` with a real DOM measurer to split the prose into fixed-height `.leaf` nodes and show the first. Includes the dev-only integrity assert (belt-and-suspenders over the unit tests, catching real-layout surprises).

**Files:**
- Modify: `assets/js/book/index.js`, `assets/css/book.css`

**Interfaces:**
- Consumes: `paginate`, `packWords`, `leafHeight`, `isEligible`, `win`, `body`.
- Produces: `state = { leaves, current, book }`; `buildBook()` that inserts `.book > .book__stack > .leaf[data-leaf] ( .leaf__face + .leaf__back )`, hides the original `.prose-body`, shows leaf 0.

- [ ] **Step 1: Replace the temporary marker with leaf layout CSS**

In `assets/css/book.css`, delete the `.prose-window--eligible { outline … }` rule and add:

```css
.prose-window--book .prose-body[hidden] { display: none; }

.book { position: relative; }
.book__stack { position: relative; } /* height set inline by JS */

.leaf {
  position: absolute;
  inset: 0;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}
.leaf--current { opacity: 1; pointer-events: auto; }
.leaf__face > :first-child { margin-top: 0; }

/* paper back of a leaf, only seen mid-flip (Task 5) */
.leaf__back {
  position: absolute;
  inset: 0;
  transform: rotateY(180deg);
  backface-visibility: hidden;
  background: var(--paper-lo, #e9debf);
  border-radius: 3px;
}
```

- [ ] **Step 2: Add the measurer, splitter, and `buildBook()` to `index.js`**

Replace the block from `void paginate; void packWords;` through the end of the IIFE with:

```js
  let state = { leaves: [], current: 0 };

  function leafWidth() {
    const cs = getComputedStyle(body);
    return body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  }

  // Off-screen element that reports the height a list of block clones occupies
  // at the true leaf width.
  function makeMeasure(width) {
    const m = document.createElement('div');
    m.className = 'leaf__face';
    m.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;width:' + width + 'px';
    document.body.appendChild(m);
    return {
      height(items) {
        m.innerHTML = '';
        for (const it of items) m.appendChild(it.cloneNode(true));
        return m.scrollHeight;
      },
      destroy() { m.remove(); }
    };
  }

  // Break an over-tall block into same-tag nodes whose words each fit.
  function splitBlock(measurer, block, fits) {
    const tokens = block.textContent.split(/(\s+)/).filter((t) => t.length);
    const chunks = packWords(tokens, (toks) => {
      const probe = block.cloneNode(false);
      probe.textContent = toks.join('');
      return fits([probe]);
    });
    return chunks.map((toks) => {
      const el = block.cloneNode(false);
      el.textContent = toks.join('');
      return el;
    });
  }

  function buildBook() {
    const hLeaf = leafHeight();
    const measurer = makeMeasure(leafWidth());

    const blocks = Array.prototype.map.call(body.children, (c) => c.cloneNode(true));
    const groups = paginate(blocks, {
      measure: (items) => measurer.height(items),
      limit: hLeaf,
      split: (block, fits) => splitBlock(measurer, block, fits)
    });
    measurer.destroy();

    // Dev-only: prove real-layout pagination lost/duplicated nothing.
    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      const norm = (s) => s.replace(/\s+/g, ' ').trim();
      const joined = groups.map((g) => g.map((n) => n.textContent).join(' ')).join(' ');
      console.assert(norm(joined) === norm(body.textContent), 'book.js: pagination changed the text');
    }

    const book = document.createElement('div');
    book.className = 'book';
    const stack = document.createElement('div');
    stack.className = 'book__stack';
    stack.style.height = hLeaf + 'px';

    state.leaves = [];
    groups.forEach((group, j) => {
      const leaf = document.createElement('div');
      leaf.className = 'leaf';
      leaf.setAttribute('data-leaf', String(j));

      const face = document.createElement('div');
      face.className = 'leaf__face';
      group.forEach((n) => face.appendChild(n));
      leaf.appendChild(face);

      const back = document.createElement('div');
      back.className = 'leaf__back';
      leaf.appendChild(back);

      if (j === 0) leaf.classList.add('leaf--current');
      stack.appendChild(leaf);
      state.leaves.push(leaf);
    });
    book.appendChild(stack);

    body.hidden = true;
    win.classList.add('prose-window--book');
    body.parentNode.insertBefore(book, body.nextSibling);
    state.book = book;
    state.current = 0;
  }

  if (!isEligible()) return;
  buildBook();
```

- [ ] **Step 3: Verify in browser**

Run: `hugo server -D`, open the **long dispatch**, open the console.
Expected: the panel shows only the first screenful at a fixed height; `document.querySelectorAll('.leaf').length` > 1; **no `console.assert` failure**.

Console spot-check (final line survived pagination):

```js
Array.from(document.querySelectorAll('.leaf__face')).map(f => f.textContent).join(' ').includes('opening the door to the great store room')
```

Expected: `true`.

Open the **short page**: normal single panel, `.leaf` count 0.

- [ ] **Step 4: Commit**

```bash
git add assets/js/book/index.js assets/css/book.css
git commit -m "feat(vvell): paginate prose into fixed-height leaves via pure paginator"
```

---

### Task 4: Turn controls — quill affordance, counter, keyboard, swipe

Add navigation with an **instant** swap (curl comes in Task 5). Corner quill buttons, page counter, keyboard, touch swipe. Keyboard binds to `document` once (not per-build, so Task 6 rebuilds don't stack handlers).

**Files:**
- Modify: `assets/js/book/index.js`, `assets/css/book.css`

**Interfaces:**
- Consumes: `state`, `buildBook`.
- Produces: `updateChrome()`, `goTo(i)`, `turn(dir)`, `wireControls()`; a `.book__controls` bar (`.book__turn--prev`, `.book__counter`, `.book__turn--next`); one global keydown handler.

- [ ] **Step 1: Build the controls in `buildBook()`**

In `index.js`, inside `buildBook()` immediately before `body.hidden = true;`, insert:

```js
    const controls = document.createElement('div');
    controls.className = 'book__controls';
    controls.innerHTML =
      '<button type="button" class="book__turn book__turn--prev" aria-label="Previous page">' +
        '<svg class="book__quill" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4 L7 12 L15 20"/><path d="M7 12 H19"/></svg>' +
      '</button>' +
      '<span class="book__counter" aria-live="polite"></span>' +
      '<button type="button" class="book__turn book__turn--next" aria-label="Next page">' +
        '<svg class="book__quill" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 L17 12 L9 20"/><path d="M5 12 H17"/></svg>' +
      '</button>';
    book.appendChild(controls);
    state.controls = controls;
```

- [ ] **Step 2: Add navigation logic to `index.js`**

After `buildBook()`'s definition, before `if (!isEligible())`, add:

```js
  function updateChrome() {
    const n = state.leaves.length;
    state.controls.querySelector('.book__counter').textContent = (state.current + 1) + ' / ' + n;
    state.controls.querySelector('.book__turn--prev').disabled = state.current === 0;
    state.controls.querySelector('.book__turn--next').disabled = state.current === n - 1;
  }

  function goTo(i) {
    i = Math.max(0, Math.min(state.leaves.length - 1, i));
    if (i === state.current) return;
    state.leaves[state.current].classList.remove('leaf--current');
    state.current = i;
    state.leaves[i].classList.add('leaf--current');
    updateChrome();
  }

  const turn = (dir) => goTo(state.current + dir);

  function wireControls() {
    state.controls.querySelector('.book__turn--prev').addEventListener('click', () => turn(-1));
    state.controls.querySelector('.book__turn--next').addEventListener('click', () => turn(1));

    let x0 = null;
    state.book.addEventListener('touchstart', (e) => { x0 = e.changedTouches[0].clientX; }, { passive: true });
    state.book.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) turn(dx < 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
  }

  // Global keyboard: bound once, guarded by whether we're in book mode.
  document.addEventListener('keydown', (e) => {
    if (!state.controls || win.classList.contains('prose-window--unfolded')) return;
    if (e.key === 'ArrowRight') turn(1);
    else if (e.key === 'ArrowLeft') turn(-1);
    else if (e.key === 'Home') goTo(0);
    else if (e.key === 'End') goTo(state.leaves.length - 1);
    else return;
    e.preventDefault();
  });
```

- [ ] **Step 3: Call the wiring at the end of the module**

Change the tail:

```js
  if (!isEligible()) return;
  buildBook();
```

to:

```js
  if (!isEligible()) return;
  buildBook();
  wireControls();
  updateChrome();
```

- [ ] **Step 4: Style controls + quills in `book.css`**

Append:

```css
.book__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
  margin-top: .75rem;
}
.book__turn {
  background: none; border: none; cursor: pointer;
  padding: .35rem; color: var(--lamp, #9c5407); line-height: 0;
}
.book__turn[disabled] { opacity: .3; cursor: default; }
.book__quill { width: 1.6rem; height: 1.6rem; stroke: currentColor; }
.book__turn:not([disabled]):hover .book__quill {
  animation: quill-bob .6s ease-in-out infinite alternate; /* see menu.css */
}
.book__counter {
  font-family: var(--font-display, serif);
  letter-spacing: .15em; color: var(--ink-soft, #6b5a3f);
  min-width: 4ch; text-align: center;
}
@media (prefers-reduced-motion: reduce) {
  .book__turn:hover .book__quill { animation: none; }
}
```

- [ ] **Step 5: Verify navigation**

Run: `hugo server -D`, open the **long dispatch**. Expected:
- Control bar: ‹ quill · `1 / N` · quill ›.
- Next/prev advance text + counter; prev disabled on page 1, next on last.
- →/← and Home/End move pages; page does not scroll instead.
- Device-emulation swipe left/right turns pages.

- [ ] **Step 6: Commit**

```bash
git add assets/js/book/index.js assets/css/book.css
git commit -m "feat(vvell): book turn controls (quill, counter, keyboard, swipe)"
```

---

### Task 5: Page-curl flip animation

Replace the instant swap with a single-leaf curl around the left spine: real text on the front, paper back, only the moving leaf animates, live SVG deckle filter dropped during the turn. `prefers-reduced-motion` keeps the instant swap.

**Files:**
- Modify: `assets/js/book/index.js`, `assets/css/book.css`

**Interfaces:**
- Consumes: `goTo`, `state`.
- Produces: animation-aware `goTo` (adds `.leaf--turning` + `.leaf--turn-next`/`--turn-prev`, swaps current on `animationend`, guarded by `state.animating`); `reduceMotion` flag; keyframes `leaf-curl-next`/`leaf-curl-prev`.

- [ ] **Step 1: Add curl CSS to `book.css`**

Append:

```css
.book__stack { perspective: 1800px; }

.leaf {
  transform-style: preserve-3d;
  transform-origin: left center;
  will-change: transform;      /* cache the (static) deckle raster; only transform it */
  backface-visibility: hidden;
}

.leaf--turning {
  z-index: 5;
  filter: none !important;     /* drop the live SVG deckle mid-turn */
  box-shadow: 0 10px 24px rgba(0,0,0,.4);
}
.leaf--turn-next { animation: leaf-curl-next .52s ease-in forwards; }
.leaf--turn-prev { animation: leaf-curl-prev .52s ease-out forwards; }

@keyframes leaf-curl-next { from { transform: rotateY(0); }        to { transform: rotateY(-172deg); } }
@keyframes leaf-curl-prev { from { transform: rotateY(-172deg); } to { transform: rotateY(0); } }

@media (prefers-reduced-motion: reduce) {
  .leaf--turn-next, .leaf--turn-prev { animation: none; }
}
```

- [ ] **Step 2: Add the `reduceMotion` flag**

In `index.js`, just after the `body` guard, add:

```js
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
```

- [ ] **Step 3: Make `goTo` animation-aware**

Replace the `goTo` from Task 4 with:

```js
  function goTo(i) {
    i = Math.max(0, Math.min(state.leaves.length - 1, i));
    if (i === state.current || state.animating) return;

    const from = state.leaves[state.current];
    const to = state.leaves[i];
    const forward = i > state.current;

    if (reduceMotion) {
      from.classList.remove('leaf--current');
      to.classList.add('leaf--current');
      state.current = i;
      updateChrome();
      return;
    }

    state.animating = true;
    to.classList.add('leaf--current');   // reveal destination beneath
    to.style.zIndex = '1';

    const mover = forward ? from : to;   // next: current curls away; prev: dest curls in
    mover.classList.add('leaf--turning', forward ? 'leaf--turn-next' : 'leaf--turn-prev');

    mover.addEventListener('animationend', function done() {
      mover.removeEventListener('animationend', done);
      mover.classList.remove('leaf--turning', 'leaf--turn-next', 'leaf--turn-prev');
      from.classList.remove('leaf--current');
      to.classList.add('leaf--current');
      to.style.zIndex = '';
      state.current = i;
      state.animating = false;
      updateChrome();
    });
  }
```

- [ ] **Step 4: Verify the flip**

Run: `hugo server -D`, open the **long dispatch**. Expected:
- Next curls the current leaf around its left edge (~0.5s), revealing the next page; the turning leaf's back reads as blank paper, not text.
- Prev reverses.
- Rapid double-clicks don't desync the counter (guarded by `state.animating`).
- DevTools Performance over a few turns: no long paint/blank stalls (original symptom gone).

Emulate `prefers-reduced-motion: reduce` (DevTools → Rendering): instant swaps, counter still correct.

- [ ] **Step 5: Commit**

```bash
git add assets/js/book/index.js assets/css/book.css
git commit -m "feat(vvell): page-curl flip with reduced-motion fallback"
```

---

### Task 6: Reflow on resize, unfold escape hatch, print

Re-paginate on resize (keeping place), add "unfold" back to continuous scroll (also serving find-in-page + print), and force continuous view when printing.

**Files:**
- Modify: `assets/js/book/index.js`, `assets/css/book.css`

**Interfaces:**
- Consumes: everything above.
- Produces: `teardown()`, `rebuild()`, debounced resize; `unfold()`/`refold()` + a `.book__unfold` button; `@media print` rule.

- [ ] **Step 1: Add teardown + reflow to `index.js`**

After `buildBook()`, add:

```js
  function teardown() {
    if (state.book && state.book.parentNode) state.book.parentNode.removeChild(state.book);
    win.classList.remove('prose-window--book', 'prose-window--unfolded');
    body.hidden = false;
    state = { leaves: [], current: 0 };
  }

  function rebuild() {
    const ratio = state.leaves.length ? state.current / state.leaves.length : 0;
    teardown();
    if (!isEligible()) return;          // widened viewport may now fit one leaf
    buildBook();
    wireControls();
    updateChrome();
    goTo(Math.round(ratio * state.leaves.length));
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(rebuild, 200);
  });
```

- [ ] **Step 2: Add the unfold button to the controls**

In `buildBook()`, extend the `controls.innerHTML` assignment by concatenating one more button after the `book__turn--next` button (before the string ends):

```js
      '<button type="button" class="book__unfold" aria-label="Read as one continuous page">unfold</button>';
```

- [ ] **Step 3: Add unfold/refold + wiring**

After `rebuild()`, add:

```js
  function unfold() {
    body.hidden = false;
    win.insertBefore(state.controls, state.book);  // keep controls visible outside the hidden book
    state.book.hidden = true;
    win.classList.add('prose-window--unfolded');
    state.controls.querySelector('.book__unfold').textContent = 'fold';
  }
  function refold() {
    body.hidden = true;
    state.book.hidden = false;
    state.book.appendChild(state.controls);
    win.classList.remove('prose-window--unfolded');
    state.controls.querySelector('.book__unfold').textContent = 'unfold';
  }
```

In `wireControls()`, add:

```js
    state.controls.querySelector('.book__unfold').addEventListener('click', () => {
      if (win.classList.contains('prose-window--unfolded')) refold(); else unfold();
    });
```

- [ ] **Step 4: Style unfold + print in `book.css`**

Append:

```css
.book__unfold {
  background: none; border: 1px solid var(--edge, #c9b487); border-radius: 3px;
  padding: .2rem .6rem; cursor: pointer;
  font-family: var(--font-display, serif); letter-spacing: .1em; color: var(--ink-soft, #6b5a3f);
}

@media print {
  .book { display: none !important; }
  .prose-window--book .prose-body[hidden] { display: block !important; }
}
```

- [ ] **Step 5: Verify reflow, unfold, print**

Run: `hugo server -D`, open the **long dispatch**.
- Resize narrower/taller and pause: re-paginates (total changes), keeps you near the same spot; no assert failure.
- Widen very large: if all prose fits one leaf, book tears down to a plain panel.
- **unfold**: full prose as continuous scroll, controls stay visible showing "fold"; Ctrl+F finds anywhere. **fold**: book returns.
- Print Preview (Ctrl+P): whole prose, no controls.
- Keyboard still turns once per press after a resize (no stacked handlers).

- [ ] **Step 6: Commit**

```bash
git add assets/js/book/index.js assets/css/book.css
git commit -m "feat(vvell): book reflow, unfold escape hatch, print view"
```

---

### Task 7: Alchemical next-dispatch glyph

Independent of the book JS: replace `==>` in the `.story-next` panel with an alchemical Fire glyph (ascending triangle under a bar) in the favicon's hand.

**Files:**
- Modify: `layouts/dispatch.html` (line 47), `assets/css/book.css`

- [ ] **Step 1: Replace the arrow in `layouts/dispatch.html`**

Change line 47 from:

```html
  <span class="story-next__arrow">==&gt;</span>
```

to:

```html
  <span class="story-next__arrow" aria-hidden="true">
    <svg viewBox="0 0 24 24" class="story-next__glyph" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 5 L19 18 H5 Z"/>
      <path d="M5 21 H19"/>
    </svg>
  </span>
```

- [ ] **Step 2: Style the glyph (light/dark) in `book.css`**

Append:

```css
.story-next__glyph {
  width: 1.4rem; height: 1.4rem; stroke: #2e2517; vertical-align: -.2em;
}
.story-next__glyph path:last-child { stroke: #9c5407; }
@media (prefers-color-scheme: dark) {
  .story-next__glyph { stroke: #f1e9d6; }
  .story-next__glyph path:last-child { stroke: #f5a833; }
}
```

- [ ] **Step 3: Verify**

Run: `hugo server -D`, open a dispatch with a following one (e.g. `the-stamp-and-the-smoke` if not last in story order).
Expected: the "next" panel shows the alchemical Fire triangle under a bar, not `==>`; colors match light/dark (emulate via DevTools → Rendering). The **last** dispatch still shows "to be continued —".

- [ ] **Step 4: Commit**

```bash
git add layouts/dispatch.html assets/css/book.css
git commit -m "feat(vvell): alchemical next-dispatch glyph replaces ascii arrow"
```

---

## Final verification (whole feature)

- [ ] `npm test` — all Vitest unit tests pass.
- [ ] Long dispatch: paginates, curl-turns, counter correct, no lost text (assert quiet), no scroll-blank.
- [ ] Short page: plain single panel, no controls.
- [ ] No-JS (DevTools disable JS): continuous scroll, unchanged.
- [ ] Reduced-motion: instant turns.
- [ ] Resize: re-paginates + keeps place; oversize tears down to a panel.
- [ ] Unfold: continuous scroll + find-in-page; fold returns.
- [ ] Print preview: whole prose, no controls.
- [ ] Alchemical next glyph renders light + dark; last dispatch unchanged.
- [ ] Production build clean (esbuild bundle + assets):

```bash
hugo --gc --minify
```

## Notes for the executor

- **Tuning is expected.** Leaf-height constants (`innerHeight - 220`, max `820`), curl angle (`-172deg`), duration (`.52s`), swipe threshold (`45px`) are starting points — adjust in-browser.
- **Two safety nets for pagination correctness:** the Vitest unit tests (pure algorithm) and the in-browser integrity `console.assert` (real layout). If either fires, fix before proceeding.
- **Keep `menu.js` untouched** and ES5. Only `assets/js/book/*` is ES-module/esbuild territory.
- **esbuild is inside Hugo** — `js.Build` needs no npm. `npm` is only for `npm test`.
```
