/* Products pages: scroll reveals, hero entrance, parallax, carousels, tabs, sticky product bar, back to top. */
(function () {
  'use strict';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hero entrance */
  document.querySelectorAll('[data-hero]').forEach(function (h) {
    requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('on'); }); });
  });

  /* reveal on scroll */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* parallax on full-bleed renders, back-to-top, sticky bar shadow */
  var par = document.querySelectorAll('[data-par]');
  var top = document.querySelector('.totop');
  var sub = document.querySelector('[data-subbar]');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight;
    if (!still) par.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = 'translate3d(0,' + (p * -60).toFixed(1) + 'px,0)';
    });
    if (top) top.classList.toggle('show', window.scrollY > vh * 1.2);
    if (sub) sub.classList.toggle('stuck', sub.getBoundingClientRect().top <= 74);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if (top) top.addEventListener('click', function (e) {
    e.preventDefault(); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  });

  /* scroll-spy for the product bar */
  if (sub && 'IntersectionObserver' in window) {
    var links = {};
    sub.querySelectorAll('nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle('on', k === e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (k) { var s = document.getElementById(k); if (s) spy.observe(s); });
  }

  /* carousels: native scroll-snap, buttons, dots or thumbs, swipe for free; optional autoplay */
  document.querySelectorAll('.car').forEach(function (car) {
    var track = car.querySelector('.slides');
    var slides = car.querySelectorAll('.slide');
    var marks = car.querySelectorAll('.dot, .thumb');
    var cur = 0, timer = null;
    function go(i) {
      cur = (i + slides.length) % slides.length;
      track.scrollTo({ left: cur * track.clientWidth, behavior: still ? 'auto' : 'smooth' });
      mark();
    }
    function mark() { marks.forEach(function (m, k) { m.classList.toggle('on', k === cur); m.setAttribute('aria-current', k === cur ? 'true' : 'false'); }); }
    car.querySelector('.prev').addEventListener('click', function () { go(cur - 1); restart(); });
    car.querySelector('.next').addEventListener('click', function () { go(cur + 1); restart(); });
    marks.forEach(function (m, k) { m.addEventListener('click', function () { go(k); restart(); }); });
    var st;
    track.addEventListener('scroll', function () {
      clearTimeout(st);
      st = setTimeout(function () {
        var i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== cur && i >= 0 && i < slides.length) { cur = i; mark(); }
      }, 80);
    }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    });
    track.tabIndex = 0;
    var auto = +car.getAttribute('data-auto') || 0;
    function restart() {
      if (!auto || still) return;
      clearInterval(timer); timer = setInterval(function () { go(cur + 1); }, auto);
    }
    car.addEventListener('mouseenter', function () { clearInterval(timer); });
    car.addEventListener('mouseleave', restart);
    car.addEventListener('focusin', function () { clearInterval(timer); });
    restart();
  });

  /* tabs with a sliding underline */
  document.querySelectorAll('.tabs').forEach(function (t) {
    var tabs = [].slice.call(t.querySelectorAll('[role="tab"]'));
    var ink = t.querySelector('.ink');
    function sel(tab, focus) {
      tabs.forEach(function (x) {
        var on = x === tab;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      place(tab);
    }
    function place(tab) {
      if (!ink) return;
      ink.style.width = tab.offsetWidth + 'px';
      ink.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { sel(tab); });
      tab.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { e.preventDefault(); sel(tabs[(i + k + tabs.length) % tabs.length], true); }
      });
    });
    var first = tabs.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    place(first);
    window.addEventListener('resize', function () { place(t.querySelector('[aria-selected="true"]')); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(t.querySelector('[aria-selected="true"]')); });
  });
})();
