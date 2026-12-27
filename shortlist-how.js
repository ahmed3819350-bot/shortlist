// How it works. On a computer the steps are a list and the chosen one opens beside it, with a button on to the next.
// On a phone, and without JavaScript, every step stands open, one below another.
document.addEventListener('DOMContentLoaded', function () {
  var path = document.querySelector('.how-path'), wide = matchMedia('(min-width: 900px)');
  if (!path) return;
  var steps = Array.prototype.slice.call(path.querySelectorAll('.how-step')), now = 0;
  var make = function (tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; };
  steps.forEach(function (s, i) {
    var head = s.querySelector('h4'), btn = make('button'), panel = s.querySelector('.how-panel');
    s.head = head; s.words = Array.prototype.slice.call(head.childNodes); s.btn = btn; s.panel = panel;
    btn.type = 'button'; btn.setAttribute('aria-controls', panel.id);
    btn.addEventListener('click', function () { show(i); });
    if (i < steps.length - 1) {
      var on = make('button', 'how-next'); on.type = 'button';
      on.textContent = 'Next: ' + steps[i + 1].querySelector('h4').lastChild.textContent.toLowerCase().replace(/\bcv\b/g, 'CV');
      on.addEventListener('click', function () { show(i + 1); steps[i + 1].btn.focus({ preventScroll: true }); });
      s.querySelector('.how-words').append(on);
    }
  });
  function show(n) {
    now = n;
    steps.forEach(function (s, i) { s.classList.toggle('on', i === n); s.classList.toggle('done', i < n); s.btn.setAttribute('aria-expanded', String(i === n)); });
    [n, n + 1].forEach(function (i) { if (steps[i]) Array.prototype.forEach.call(steps[i].querySelectorAll('img'), function (m) { m.loading = 'eager'; }); });
  }
  function set() {
    path.classList.toggle('chosen', wide.matches);
    steps.forEach(function (s) { if (wide.matches) { s.btn.append.apply(s.btn, s.words); s.head.replaceChildren(s.btn); } else s.head.replaceChildren.apply(s.head, s.words); });
    if (wide.matches) show(now);
  }
  // Up and down walk the list; elsewhere on the page they move between sections (shortlist-stage.js).
  path.addEventListener('keydown', function (e) {
    var d = { ArrowDown: 1, ArrowUp: -1 }[e.key], i = steps.findIndex(function (s) { return s.btn === e.target; });
    if (!d || i < 0 || !steps[i + d]) return;
    e.preventDefault(); e.stopPropagation(); show(i + d); steps[i + d].btn.focus({ preventScroll: true });
  });
  wide.addEventListener('change', set); set();
});
