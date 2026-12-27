// Promo video: loops muted under the headline. The corner button pauses and plays it. Visitors who ask their
// system for reduced motion get it paused, with the button showing Play. Off screen it pauses, so it costs
// nothing while the visitor scrolls the rest of the page, and it resumes on return unless they paused it.
(function () {
  var video = document.getElementById('promo-video');
  var btn = document.getElementById('promo-toggle');
  if (!video || !btn) return;
  var PAUSE = 'M7 4.5v11 M13 4.5v11', PLAY = 'M6.5 4.5v11l9-5.5z', NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg'), sign = svg.appendChild(document.createElementNS(NS, 'path'));
  svg.setAttribute('viewBox', '0 0 20 20'); svg.setAttribute('aria-hidden', 'true'); btn.replaceChildren(svg);
  var userPaused = false, visible = true;
  // The film opens on an empty page, so when it cannot play by itself it rests on its headline instead.
  var still = function () { if (video.currentTime < 1) video.currentTime = 3.7; };
  var play = function () { var p = video.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') still(); }); };
  function paint() {
    var paused = video.paused;
    sign.setAttribute('d', paused ? PLAY : PAUSE);
    btn.setAttribute('aria-label', paused ? 'Play the video' : 'Pause the video');
    btn.title = paused ? 'Play' : 'Pause';
  }
  btn.addEventListener('click', function () {
    if (video.paused) { userPaused = false; play(); } else { userPaused = true; video.pause(); }
  });
  video.addEventListener('play', paint);
  video.addEventListener('pause', paint);
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    userPaused = true;
    video.removeAttribute('autoplay');
    video.pause();
    still();
  }
  if ('IntersectionObserver' in window) {
    // Below the first screen at load: play one frame now, so the decoder is ready before anyone scrolls.
    var warm = userPaused || !video.requestVideoFrameCallback;
    if (!warm) {
      video.requestVideoFrameCallback(function () { warm = true; if (!visible) video.pause(); });
      play();
    }
    var soon = 0, inWindow = true, section = null; // section: the one on show, where they share one spot (shortlist-stage.js)
    var update = function () {
      visible = inWindow && (section === null || section === 'tour');
      if (!visible && !video.paused) { if (warm) video.pause(); }
      else if (visible && video.paused && !userPaused) play();
    };
    new IntersectionObserver(function (entries) { inWindow = entries[0].isIntersecting; update(); }, { threshold: 0.15 }).observe(video);
    document.addEventListener('stage', function (e) {
      section = e.detail; clearTimeout(soon);
      if (section === 'tour') soon = setTimeout(update, 850); else update(); // starts once the section has settled
    });
  }
  paint();
})();
