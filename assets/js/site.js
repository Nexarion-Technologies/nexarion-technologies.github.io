/* Site chrome: mobile nav, reserved image slots, footer year. No dependencies. */
(function () {
  'use strict';

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Reserved visual slots: show the placeholder until the real image exists.
  document.querySelectorAll('.shot img').forEach(function (img) {
    var fig = img.closest('.shot');
    function ok() { if (img.naturalWidth > 0) { fig.classList.add('is-loaded'); } }
    img.addEventListener('load', ok);
    img.addEventListener('error', function () { fig.classList.remove('is-loaded'); });
    if (img.complete) { ok(); }
  });

  var y = document.querySelector('[data-year]');
  if (y) { y.textContent = String(new Date().getFullYear()); }
})();
