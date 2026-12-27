// The try-out: on a computer the app's own screens run inside the frame, with a sample CV, in place of the pictures.
// It loads when the visitor is one section away. Phones keep the pictures.
document.addEventListener('DOMContentLoaded', function () {
  var frame = document.getElementById('slides'), live = document.getElementById('live'), cover = document.getElementById('cover'), root = document.documentElement;
  var wide = matchMedia('(min-width: 900px)'), saver = navigator.connection && navigator.connection.saveData;
  if (!frame || !live || saver) return;
  var started = false, ready = false, moved = 0, since = 0, GO = ['review', 'fit', 'apps', 'profile'];
  var say = function (m) { if (ready) live.contentWindow.postMessage(m, location.origin); };
  // The app is drawn at least 1120 by 630 and shrinks to fit, so its layout never gets cramped.
  var fit = function () {
    if (!frame.clientWidth) return;
    var k = Math.min(1, frame.clientWidth / 1120, frame.clientHeight / 630);
    live.style.width = Math.ceil(frame.clientWidth / k) + 'px'; live.style.height = Math.ceil(frame.clientHeight / k) + 'px'; live.style.transform = 'scale(' + k + ')';
    frame.style.setProperty('--k', k);
  };
  function start() {
    if (started || !wide.matches) return;
    started = true; live.hidden = false; fit(); live.src = 'demo/index.html?nosplash=1&theme=' + root.dataset.theme;
    new ResizeObserver(fit).observe(frame);
  }
  addEventListener('message', function (e) {
    if (e.source !== live.contentWindow || e.origin !== location.origin || !e.data) return;
    var m = e.data.shortlist;
    if (m === 'ready') { ready = true; say({ theme: root.dataset.theme }); frame.classList.add('is-live'); guard(); document.dispatchEvent(new CustomEvent('live')); }
    else if (m && typeof m.view === 'number') document.dispatchEvent(new CustomEvent('screen-seen', { detail: m.view }));
  });
  document.addEventListener('screen-pick', function (e) { say({ go: GO[e.detail] }); });
  new MutationObserver(function () { say({ theme: root.dataset.theme }); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // Someone scrolling past with a still mouse keeps scrolling the page. Once the mouse moves over the app, it is the app's.
  function guard() { if (!ready) return; cover.hidden = false; moved = 0; since = performance.now(); }
  cover.addEventListener('mousemove', function (e) { if (performance.now() - since < 350) return; moved += Math.abs(e.movementX) + Math.abs(e.movementY); if (moved > 12) cover.hidden = true; });
  cover.addEventListener('pointerdown', function () { cover.hidden = true; });
  frame.addEventListener('mouseleave', guard);
  document.addEventListener('stage', function (e) { if (e.detail === 'tour' || e.detail === 'screens') start(); guard(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (!root.classList.contains('stage') && e[e.length - 1].isIntersecting) start(); }, { rootMargin: '900px 0px' }).observe(frame);
});
