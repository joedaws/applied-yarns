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
})();
