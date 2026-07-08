// Vvell — small vanilla enhancement. The site is fully functional without this.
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

  // Arrow Up/Down move focus within the command menu.
  var commandMenu = document.querySelector('.command-menu');
  if (!commandMenu) return;

  var links = Array.prototype.slice.call(commandMenu.querySelectorAll('a'));

  commandMenu.addEventListener('keydown', function (event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    var index = links.indexOf(document.activeElement);
    if (index === -1) return;

    event.preventDefault();
    var next = event.key === 'ArrowDown'
      ? (index + 1) % links.length
      : (index - 1 + links.length) % links.length;

    links[next].focus();
  });
})();
