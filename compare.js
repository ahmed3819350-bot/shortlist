// Offline CV makers: each row arrives once as it is reached, its ticks draw themselves and its numbers count up.
// Without JavaScript, or with reduced motion, everything is simply there.
(function () {
  var root = document.documentElement;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('motion'); // before the first paint, so nothing shows and then hides

  function count(el, wait) {
    var end = +el.textContent, t0 = 0;
    if (!(end > 1)) return;
    el.textContent = '1';
    setTimeout(function () {
      requestAnimationFrame(function tick(t) {
        t0 = t0 || t;
        var k = Math.min(1, (t - t0) / 600);
        el.textContent = Math.max(1, Math.round(end * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      });
    }, wait);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var io = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
        var el = e.target, wait = Math.min(i, 12) * 55;
        el.style.setProperty('--d', wait + 'ms');
        el.classList.add('in');
        io.unobserve(el);
        Array.prototype.forEach.call(el.querySelectorAll('td .num'), function (n) { count(n, wait + 150); });
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    Array.prototype.forEach.call(document.querySelectorAll('.compare > h1, .compare > h2, .compare > p, .compare tbody tr, .suits > div, .pen-app > *'), function (el) { io.observe(el); });

    // The line under the header fills as the page is read, as on the main page.
    var bar = document.querySelector('header.top'), due = false;
    var mark = function () {
      due = false;
      var max = root.scrollHeight - innerHeight;
      bar.style.setProperty('--progress', max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : 0);
    };
    var ask = function () { if (!due) { due = true; requestAnimationFrame(mark); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); mark();
  });
})();
