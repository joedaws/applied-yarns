// Vvell — small vanilla enhancements. The site is fully functional without this.

// Story window: the command menu lists every dispatch; show the reader's
// current one (this page, else the vvell:bookmark that dispatch pages write)
// plus the next 9, and hide the rest. Without JS the first 10 stay visible.
(function () {
  'use strict';

  // Must stay in sync with the no-JS default (`ge $i 10` → --beyond) in
  // layouts/partials/command-menu.html.
  var WINDOW = 10;

  var story = document.querySelector('[data-story-nav]');
  if (!story) return;
  var items = Array.prototype.slice.call(story.querySelectorAll('[data-story-index]'));
  if (!items.length) return;

  function linkOf(li) { return li.querySelector('a'); }

  function indexOfUrl(url) {
    if (!url) return -1;
    for (var i = 0; i < items.length; i++) {
      if (linkOf(items[i]).getAttribute('href') === url) return i;
    }
    return -1;
  }

  var pos = indexOfUrl(location.pathname);
  if (pos === -1) {
    try {
      var b = JSON.parse(localStorage.getItem('vvell:bookmark') || 'null');
      if (b && b.url) pos = indexOfUrl(b.url);
    } catch (e) { /* no storage: keep the default window */ }
  }

  var start = pos === -1 ? 0 : pos;
  for (var i = 0; i < items.length; i++) {
    items[i].classList.toggle('command-menu__story-item--beyond',
      i < start || i >= start + WINDOW);
  }

  if (pos > -1) {
    var here = linkOf(items[pos]);
    if (!here.hasAttribute('aria-current')) here.setAttribute('aria-current', 'true');

    var resume = story.querySelector('[data-story-resume]');
    if (resume) {
      var pill = linkOf(resume);
      pill.setAttribute('href', here.getAttribute('href'));
      pill.setAttribute('data-help', here.getAttribute('data-help'));
      pill.querySelector('.menu-label').textContent = 'Resume ▸';
      if (pill.getAttribute('href') === location.pathname) {
        pill.setAttribute('aria-current', 'true');
      }
    }
  }

  var earlier = story.querySelector('[data-story-earlier]');
  if (earlier && start > 0) earlier.hidden = false;
})();

// Help bar + keyboard navigation.
(function () {
  'use strict';

  var helpBar = document.getElementById('help-bar');
  if (!helpBar) return;

  var defaultText = helpBar.textContent;
  var helpTargets = document.querySelectorAll('[data-help]');

  function show(el) {
    var text = el.getAttribute('data-help');
    if (text) helpBar.textContent = text;
  }

  function restore() {
    helpBar.textContent = defaultText;
  }

  for (var i = 0; i < helpTargets.length; i++) {
    var el = helpTargets[i];
    el.addEventListener('mouseenter', function () { show(this); });
    el.addEventListener('mouseleave', restore);
    el.addEventListener('focus', function () { show(this); });
    el.addEventListener('blur', restore);
  }

  // Arrow Up/Down move focus within the command menu. The link list is
  // rebuilt per keypress and skips rows the story window has hidden.
  var commandMenu = document.querySelector('.command-menu');
  if (!commandMenu) return;

  commandMenu.addEventListener('keydown', function (event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    var links = Array.prototype.slice.call(commandMenu.querySelectorAll('a'))
      .filter(function (a) { return a.offsetParent !== null; });

    var index = links.indexOf(document.activeElement);
    if (index === -1) return;

    event.preventDefault();
    var next = event.key === 'ArrowDown'
      ? (index + 1) % links.length
      : (index - 1 + links.length) % links.length;

    links[next].focus();
  });
})();
