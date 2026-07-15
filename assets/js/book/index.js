// Vvell — progressive book-mode reading (browser entry). Bundled by Hugo
// js.Build. With no JS the sheet scrolls exactly as before; this only adds.
import { paginate, packWords } from './paginate.js';

(function () {
  'use strict';

  const win = document.querySelector('[data-book]');
  if (!win) return;
  const body = win.querySelector('.prose-body');
  if (!body) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Height one leaf gets: viewport minus room for chrome + controls, clamped
  // to a comfortable maximum measure. Tuned in-browser.
  const leafHeight = () => Math.max(320, Math.min(window.innerHeight - 220, 820));

  // Eligible only when the prose overflows a single leaf ("conditionally, when
  // long"); short pages stay a plain panel. 40px hysteresis.
  const isEligible = () => body.scrollHeight > leafHeight() + 40;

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
  function splitBlock(block, fits) {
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
      split: (block, fits) => splitBlock(block, fits)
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

    // Next-dispatch affordance, shown only on the final leaf. Dispatches carry
    // data-next-* on the article when a following dispatch exists in story
    // order; other prose pages don't, so they get the "to be continued" end.
    const nextUrl = win.dataset.nextUrl;
    if (nextUrl) {
      const next = document.createElement('a');
      next.className = 'book__next';
      next.href = nextUrl;
      next.hidden = true;
      next.innerHTML =
        '<span class="book__next-label"></span>' +
        '<svg class="alchemy-glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5 L19 18 H5 Z"/><path d="M5 21 H19"/></svg>';
      next.querySelector('.book__next-label').textContent = 'Next dispatch: ' + (win.dataset.nextTitle || '');
      book.appendChild(next);
      state.next = next;
    } else {
      const end = document.createElement('p');
      end.className = 'book__end';
      end.hidden = true;
      end.textContent = 'to be continued —';
      book.appendChild(end);
      state.end = end;
    }

    body.hidden = true;
    win.classList.add('prose-window--book');
    body.parentNode.insertBefore(book, body.nextSibling);
    state.book = book;
    state.current = 0;
  }

  function teardown() {
    if (state.controls && state.controls.parentNode) state.controls.parentNode.removeChild(state.controls);
    if (state.book && state.book.parentNode) state.book.parentNode.removeChild(state.book);
    win.classList.remove('prose-window--book');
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

  function updateChrome() {
    const n = state.leaves.length;
    const last = state.current === n - 1;
    state.controls.querySelector('.book__counter').textContent = (state.current + 1) + ' / ' + n;
    state.controls.querySelector('.book__turn--prev').disabled = state.current === 0;
    // On the final leaf the next-page quill has nowhere to go — hide it so the
    // next-dispatch affordance is the only forward cue.
    const nextBtn = state.controls.querySelector('.book__turn--next');
    nextBtn.disabled = last;
    nextBtn.hidden = last;
    if (state.next) state.next.hidden = !last;
    if (state.end) state.end.hidden = !last;
  }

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
    var t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (!state.controls) return;
    if (e.key === 'ArrowRight') turn(1);
    else if (e.key === 'ArrowLeft') turn(-1);
    else if (e.key === 'Home') goTo(0);
    else if (e.key === 'End') goTo(state.leaves.length - 1);
    else return;
    e.preventDefault();
  });

  if (!isEligible()) return;
  buildBook();
  wireControls();
  updateChrome();
})();
