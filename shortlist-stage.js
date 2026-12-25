// Shortlist page, on a computer: the sections share one spot under the header instead of standing one below another,
// so there is never an empty stretch to scroll through. The section gives a little under the
// scroll, then hands over to the next one. Phones, short windows and visitors who ask for reduced motion
// get an ordinary page. Scrolling is never blocked: the page keeps its scrollbar, keys and links.
(function () {
  var root = document.documentElement;
  var fits = matchMedia('(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)');
  root.classList.toggle('stage', fits.matches); // before the first paint

  var PUSH = 45;    // px of scroll that move on to the next section: less than one click of a mouse wheel
  var MORE = 260;   // px to move on again within the same scroll, so one long flick does not race to the end
  var DWELL = 640;  // ms each section keeps its place, so a fast flick passes them one at a time
  var IDLE = 170;

  document.addEventListener('DOMContentLoaded', function () {
    var screens = Array.prototype.slice.call(document.querySelectorAll('.screen'));
    var last = screens.length - 1, now = 0, anchor = 0, since = 0, line = false, same = false, idle = 0, again = 0, gone = 0, frame = 0;
    root.style.setProperty('--steps', last);

    var on = function () { return root.classList.contains('stage'); };
    var step = function () { return (root.scrollHeight - innerHeight) / last; };
    var bar = document.querySelector('header.top');
    // The line under the header: section by section here, with the scroll position on an ordinary page.
    var mark = function () {
      var max = root.scrollHeight - innerHeight;
      bar.style.setProperty('--progress', on() ? now / last : max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : 0);
    };
    var tell = function () { mark(); document.dispatchEvent(new CustomEvent('stage', { detail: screens[now].id })); };
    var settle = function () { line = false; anchor = Math.round(now * step()); if (Math.abs(scrollY - anchor) > 1) scrollTo({ top: anchor, behavior: 'instant' }); };

    function pull(px) {
      var wrap = screens[now].querySelector('.wrap');
      wrap.classList.toggle('tug', !!px);
      wrap.style.translate = px ? '0 ' + px.toFixed(2) + 'px' : '0 0';
    }
    function show(n) {
      n = Math.max(0, Math.min(last, n));
      if (n === now) return;
      var from = screens[now], to = screens[n];
      var dir = n > now ? 1 : -1, coming = to.querySelector('.wrap'), going = from.querySelector('.wrap');
      root.classList.add('moved');
      from.classList.add('out'); from.classList.remove('on'); // together, or the pieces inside would start over
      screens.forEach(function (s) { if (s !== to && s !== from) s.classList.remove('on', 'out'); });
      // Out of sight: start on the side it comes from. Still fading out: turn round from where it is.
      if (+getComputedStyle(to).opacity < .02) {
        coming.style.transition = 'none'; coming.style.translate = '0 0'; coming.style.transform = 'translateY(' + dir * 96 + 'px)';
        to.style.setProperty('--dir', dir); // the pieces inside follow the same way
        void coming.offsetWidth;
        coming.style.transition = '';
      }
      coming.style.transform = 'translateY(0)'; coming.style.translate = '0 0'; coming.classList.remove('tug');
      going.style.transform = 'translateY(' + dir * -96 + 'px)'; going.classList.remove('tug');
      to.classList.add('on'); to.classList.remove('out');
      clearTimeout(gone); gone = setTimeout(function () { from.classList.remove('out'); }, 620); // its own animations may finish first
      root.classList.toggle('at-end', n === last);
      now = n; since = performance.now(); line = true; same = true; tell();
    }
    function go(n) { show(n); settle(); }

    function read() {
      frame = 0;
      if (!on()) { mark(); return; }
      var y = scrollY, d = y - anchor, left = since + DWELL - performance.now(), max = root.scrollHeight - innerHeight;
      clearTimeout(idle); idle = setTimeout(rest, IDLE);
      if (left > 0) { clearTimeout(again); again = setTimeout(read, left + 5); if (same) anchor = y; return; } // a fresh scroll waits its turn
      if (Math.abs(y / step() - now) > 1.5 || y < 1 || y > max - 1) {
        // The scrollbar was dragged, or the page reached an end.
        var t = Math.round(y / step());
        if (t !== now) {
          show(Math.abs(t - now) > 2 ? t : now + (t > now ? 1 : -1)); anchor = y;
          clearTimeout(again); again = setTimeout(read, DWELL + 5); return;
        }
      }
      if (Math.abs(d) >= (same ? MORE : PUSH)) { show(now + (d > 0 ? 1 : -1)); anchor = y; return; }
      if (Math.abs(d) > 1) pull(-Math.sign(d) * 14 * (1 - Math.exp(-Math.abs(d) / 40)));
    }
    // Scrolling stopped: the section springs back. After a change, the scrollbar lines up with the section shown.
    function rest() {
      if (!on()) return;
      pull(0); same = false;
      if (line) settle();
    }
    addEventListener('scroll', function () { if (!frame) frame = requestAnimationFrame(read); }, { passive: true });

    // Links, keys and focus reach every section directly.
    document.addEventListener('click', function (e) {
      var a = on() && e.target.closest && e.target.closest('a[href^="#"]');
      var n = a ? screens.indexOf(document.getElementById(a.getAttribute('href').slice(1))) : -1;
      if (n < 0) return;
      e.preventDefault(); go(n);
      history.replaceState(null, '', n ? a.getAttribute('href') : location.pathname + location.search);
    });
    document.addEventListener('keydown', function (e) {
      if (!on() || e.ctrlKey || e.metaKey || e.altKey) return;
      var free = !e.target.closest('a, button, summary, input');
      var n = { PageDown: now + 1, PageUp: now - 1, Home: 0, End: last }[e.key];
      if (e.key === ' ' && free) n = now + (e.shiftKey ? -1 : 1);
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.repeat) n = now + (e.key === 'ArrowDown' ? 1 : -1);
      if (n === undefined) return;
      e.preventDefault(); go(n);
    });
    document.addEventListener('focusin', function (e) {
      var s = on() && e.target.closest('.screen'), n = s ? screens.indexOf(s) : -1;
      if (n >= 0 && n !== now) go(n);
    });
    document.addEventListener('stage-top', function () { go(0); });

    var size = function () {
      var was = on();
      root.classList.toggle('stage', fits.matches);
      if (on()) { settle(); if (!was) tell(); } else if (was) { document.dispatchEvent(new CustomEvent('stage', { detail: null })); screens.forEach(function (s) { s.querySelector('.wrap').removeAttribute('style'); }); screens[now].scrollIntoView({ behavior: 'instant' }); }
      mark();
    };
    addEventListener('resize', size); fits.addEventListener('change', size);

    // A reload or a link to a section opens on it.
    addEventListener('load', function () {
      if (!on()) { mark(); return; }
      var n = screens.indexOf(document.getElementById(location.hash.slice(1)));
      go(n >= 0 ? n : Math.round(scrollY / step()));
      tell();
    });
    if (on()) tell();
  });
})();
