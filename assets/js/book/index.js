// Vvell — progressive book-mode reading (browser entry). Bundled by Hugo
// js.Build. With no JS the sheet scrolls exactly as before; this only adds.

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

  if (!isEligible()) return;
  win.classList.add('prose-window--eligible');
})();
