// Smooth scrolling for in-page links (e.g. the Papers, Mentorship and
// Fellowships tabs). Every jump takes the same time no matter how far it goes,
// easing in and out. Visitors who ask for reduced motion get an instant jump.
(function () {
  var DURATION = 800; // ms; raise for a slower scroll, lower for a faster one

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  var frame = null;
  function cancel() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  }

  function scrollToY(target) {
    cancel();
    var start = window.pageYOffset;
    var distance = target - start;
    if (reduceMotion || distance === 0) { window.scrollTo(0, target); return; }
    var t0 = null;
    function step(now) {
      if (t0 === null) t0 = now;
      var t = Math.min((now - t0) / DURATION, 1);
      window.scrollTo(0, start + distance * easeInOutCubic(t));
      frame = t < 1 ? requestAnimationFrame(step) : null;
    }
    frame = requestAnimationFrame(step);
  }

  // Stop the animation if the visitor starts scrolling themselves.
  ['wheel', 'touchstart', 'keydown'].forEach(function (type) {
    window.addEventListener(type, cancel, { passive: true });
  });

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href*="#"]') : null;
    if (!a || a.pathname !== location.pathname || a.host !== location.host) return;
    var id = decodeURIComponent(a.hash.slice(1));
    if (!id) return;
    // Sections are marked with either id="..." or the older <a name="...">.
    var el = document.getElementById(id) || document.getElementsByName(id)[0];
    if (!el) return;

    e.preventDefault();
    var maxY = document.documentElement.scrollHeight - window.innerHeight;
    var y = el.getBoundingClientRect().top + window.pageYOffset;
    scrollToY(Math.max(0, Math.min(y, maxY)));
    if (history.pushState) history.pushState(null, '', '#' + id);
  });
})();
