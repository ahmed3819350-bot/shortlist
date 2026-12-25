// Shortlist page: the hero arrives in sequence on load. On a computer shortlist-stage.js
// moves between the sections; on small screens they appear once each as you reach them.
(function () {
  var root = document.documentElement;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('motion'); // only now is anything hidden, so the page still reads without JavaScript

  document.addEventListener('DOMContentLoaded', function () {
    var mark = function (els, step) {
      Array.prototype.forEach.call(els, function (el, i) { el.classList.add('reveal'); el.style.setProperty('--d', (i * (step || 0)) + 'ms'); });
    };
    var all = function (sel) { return document.querySelectorAll(sel); };

    // Hero: in sequence on load.
    var hero = all('.hero > *');
    mark(hero, 90);
    requestAnimationFrame(function () { requestAnimationFrame(function () { Array.prototype.forEach.call(hero, function (el) { el.classList.add('in'); }); }); });

    if (root.classList.contains('stage')) return;
    mark(all('.promo-frame, .preview .fit, .how h2, .privacy h2, .privacy .paras, .faq h2, .faq-list, .download > *'), 0);
    mark(all('.step'), 120);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    Array.prototype.forEach.call(all('.reveal:not(.in)'), function (el) { if (!el.closest('.hero')) io.observe(el); });
  });
})();

// Back to top: appears after scrolling about one screen, glides up (or jumps, with reduced motion).
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.getElementById('to-top');
  if (!btn) return;
  // Shown once the first section is out of view; no work is done on each scroll step.
  var first = document.getElementById('top');
  if ('IntersectionObserver' in window && first) new IntersectionObserver(function (e) { if (!document.documentElement.classList.contains('stage')) btn.classList.toggle('show', !e[0].isIntersecting); }, { rootMargin: '-120px 0px 0px 0px' }).observe(first);
  else btn.classList.add('show');
  document.addEventListener('stage', function (e) { if (e.detail) btn.classList.toggle('show', e.detail !== 'top'); });
  btn.addEventListener('click', function () {
    if (document.documentElement.classList.contains('stage')) { document.dispatchEvent(new Event('stage-top')); return; }
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var brand = document.querySelector('.brand');
    if (brand) brand.focus({ preventScroll: true });
  });
});
