// Shortlist page: the preview frame steps through four screens. The tabs pick one. The line under the chosen
// tab is the only clock: when it reaches the end, the next screen fades in. It pauses while the pointer is on
// the picture, during keyboard use and out of sight, and stays put with reduced motion.
document.addEventListener('DOMContentLoaded', function () {
  var frame = document.getElementById('slides');
  if (!frame) return;
  var slides = frame.querySelectorAll('.slide');
  var tabs = document.querySelectorAll('.tabs button');
  var bar = document.querySelector('.tabs');
  var caption = document.getElementById('slide-caption');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, words = null, live = false, hold = {}; // hold: every reason to wait, by name
  bar.style.setProperty('--slide-ms', '6000ms');

  function wait(why, on) {
    hold[why] = on;
    bar.classList.toggle('paused', still || Object.keys(hold).some(function (k) { return hold[k]; }));
  }
  // The picture in use: light or dark, whichever the theme shows.
  function picture(n) { return Array.prototype.filter.call(slides[n].querySelectorAll('img'), function (m) { return getComputedStyle(m).display !== 'none'; })[0]; }
  function ready(n) {
    var m = picture(n);
    if (!m) return Promise.resolve();
    m.loading = 'eager';
    return Promise.race([m.decode().catch(function () {}), new Promise(function (r) { setTimeout(r, 1500); })]);
  }

  var says = function (n) { return live && slides[n].getAttribute('data-live') || slides[n].getAttribute('data-caption'); };

  function go(n, ran) {
    n = (n + slides.length) % slides.length;
    if (n === i) return;
    Array.prototype.forEach.call(tabs, function (t, k) {
      t.classList.toggle('ran', !!ran && k === i); // a line that reached the end fades out
      t.setAttribute('aria-selected', String(k === n)); t.tabIndex = k === n ? 0 : -1;
    });
    i = n;
    // The new screen fades in over the old one, once its picture can be drawn.
    ready(n).then(function () {
      if (n !== i) return;
      Array.prototype.forEach.call(slides, function (s, k) { s.classList.toggle('on', k === n); s.setAttribute('aria-hidden', String(k !== n)); });
      caption.style.opacity = still ? '' : '0';
      clearTimeout(words);
      words = setTimeout(function () { caption.textContent = says(i); caption.style.opacity = ''; }, still ? 0 : 220);
      ready((n + 1) % slides.length);
    });
  }

  bar.addEventListener('animationend', function (e) {
    if (e.animationName === 'tab-run' && !still && e.target === tabs[i]) go(i + 1, true);
  });
  Array.prototype.forEach.call(tabs, function (t, k) {
    t.addEventListener('click', function () { go(k); document.dispatchEvent(new CustomEvent('screen-pick', { detail: k })); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].click(); tabs[i].focus();
    });
  });
  // The app itself has taken the pictures' place (shortlist-live.js): no clock, and the tabs follow what the visitor opens.
  document.addEventListener('live', function () { live = true; wait('live', true); bar.classList.add('no-clock'); caption.textContent = says(i); });
  document.addEventListener('screen-seen', function (e) { go(e.detail); });
  frame.addEventListener('mouseenter', function () { wait('pointer', true); });
  frame.addEventListener('mouseleave', function () { wait('pointer', false); });
  bar.addEventListener('focusin', function (e) { wait('keyboard', e.target.matches(':focus-visible')); });
  bar.addEventListener('focusout', function () { wait('keyboard', false); });

  // Off screen the carousel rests, so it costs nothing while the visitor reads the other sections.
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
    var seen = e[e.length - 1].isIntersecting;
    wait('window', !seen);
    if (seen) ready((i + 1) % slides.length);
  }, { threshold: 0.2 }).observe(frame);
  document.addEventListener('stage', function (e) { wait('section', e.detail !== null && e.detail !== 'screens'); }); // the section on show (shortlist-stage.js)
  document.addEventListener('visibilitychange', function () { wait('tab', document.hidden); });
  wait('tab', document.hidden);
});
