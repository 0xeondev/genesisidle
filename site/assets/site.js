(function () {
  'use strict';

  var doc = document;

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------------- Header: stuck state, menu, active section ---------------- */
  function initHeader() {
    var header = $('.gi-header');
    if (!header) { return; }
    var btn = $('.gi-menu-btn', header);
    var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function setOpen(open) {
      header.classList.toggle('is-open', open);
      if (btn) {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', btn.getAttribute(open ? 'data-shut' : 'data-open'));
      }
    }
    if (btn) {
      btn.addEventListener('click', function () { setOpen(!header.classList.contains('is-open')); });
      header.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); btn.focus(); }
      });
      $$('.gi-nav a', header).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    }

    var links = $$('.gi-nav-links a[href^="#"]', header);
    if (links.length && 'IntersectionObserver' in window) {
      var byId = {};
      links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) { return; }
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          var link = byId[en.target.id];
          if (link) { link.setAttribute('aria-current', 'true'); }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(byId).forEach(function (id) { var s = doc.getElementById(id); if (s) { io.observe(s); } });
    }
  }

  /* ---------------- City lights on the night side of the hero scene ----------------
     Positions are percentages of the rendered scene (wide and tall crops), taken from
     where the render itself puts its cities. */
  var LIGHTS_WIDE = [[59.2,67.8],[59.9,68.8],[54.8,95.1],[74.4,95.6],[78.7,48.2],[83,54.8],[99.8,65.1],[60,90.1],[61.2,92.4],[57.6,93.8],[88.5,44.2],[93.7,55.1],[58.6,89.4],[73.4,92.1],[95.1,55.6],[69.1,97.1],[51.3,99.6],[68.1,99.8],[59.2,92.4],[56.6,69.9],[98.6,68.8],[72.7,64.2],[98.7,55.4],[59.5,94.3],[58,99.2],[96.8,56.4],[67.2,98.2],[61.2,94.4],[83,49.2],[48.3,98.7],[80.4,55.8],[57.7,69.2],[59.3,96.8],[80.8,46],[85,54.4],[58.9,66.6],[95.6,60.6],[47.5,86.8],[72,94.9],[66.4,91.1],[57.5,95.1],[60.9,67.2],[75.3,98.9],[60.9,65.6],[70.4,99.2],[73.5,51.9],[68.4,98.6],[57,96.4],[48,85.4],[62.7,91],[56,93.7],[77.3,49.8],[55.4,71.4],[73,90.8],[99.8,63.8],[69.5,93.9],[99.9,90.1],[95,54.2],[55.4,96.7],[70.9,62.2],[68,95.7],[82,57.1],[57.5,92.2],[98.7,62.5]];
  var LIGHTS_TALL = [[92.6,93.9],[96,92.9],[59.6,99.9],[48.2,94.9],[53.2,93.6],[95.6,94.8],[59.5,98.6],[57,99.9],[94.8,93.2],[79.9,99.5],[61.2,89.8],[55.7,94.6],[53.4,92.4],[54.7,94.9],[54.4,93.1],[93.2,96.6],[57,91.3],[52.3,94.3],[86.2,98.3],[90.2,99.8],[55.8,92.6],[93.9,93.9],[89.8,98.7],[84.7,98.7],[77.7,98.3],[94,97.8],[90.3,97.8],[94.8,96.8],[48.5,96.1],[50,95.3],[78.9,97.9],[96.8,95.2],[76.7,99.8],[59.3,90.1],[91.2,98.6],[57.5,92.3],[85.7,99.3],[83.5,99.9],[42.6,97.7],[87.1,99.8],[88.4,99.9],[91.3,99.8],[96.3,93.9],[92.2,99],[80.4,98.5],[58.4,98.3],[60.3,90.4]];
  function fillLights(host, points, seed) {
    if (!host) { return; }
    var q = rng(seed);
    var pal = ['#ffcc7a', '#ffe2a8', '#ffd28a', '#fff1cf'];
    var groups = [], g, i;
    for (g = 0; g < 4; g++) {
      var el = doc.createElement('div');
      el.className = 'gi-light-group';
      el.style.animationDelay = (g * -1) + 's';
      host.appendChild(el);
      groups.push(el);
    }
    for (i = 0; i < points.length; i++) {
      var big = q() > 0.72;
      var color = pal[Math.floor(q() * pal.length)];
      var s = doc.createElement('span');
      s.className = 'gi-light';
      s.style.left = points[i][0] + '%';
      s.style.top = points[i][1] + '%';
      s.style.width = s.style.height = (big ? 3 : 2) + 'px';
      s.style.background = color;
      s.style.boxShadow = '0 0 ' + (big ? 9 : 5) + 'px ' + color;
      s.style.animationDelay = (0.8 + i * 0.24 + q() * 0.5).toFixed(2) + 's';
      groups[i % groups.length].appendChild(s);
    }
  }
  function initLights() {
    fillLights($('#gi-lights'), LIGHTS_WIDE, 42);
    fillLights($('#gi-lights-m'), LIGHTS_TALL, 43);
  }


  /* ---------------- Pause off-screen loops ---------------- */
  function initPausing() {
    var targets = $$('[data-pause]');
    if (!targets.length || !('IntersectionObserver' in window)) { return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-paused', !en.isIntersecting); });
    }, { rootMargin: '120px 0px' });
    targets.forEach(function (t) { io.observe(t); });
  }


  /* ---------------- Whitepaper: contents highlight, reading progress, print ---------------- */
  function initPaper() {
    var toc = $('.wp-toc');
    if (!toc) { return; }
    var links = $$('a[href^="#"]', toc);
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) { return; }
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          var link = byId[en.target.id];
          if (link) { link.setAttribute('aria-current', 'true'); }
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      Object.keys(byId).forEach(function (id) { var s = doc.getElementById(id); if (s) { io.observe(s); } });
    }
    var bar = $('#wp-progress-bar');
    var body = $('.wp-body');
    if (bar && body) {
      var onScroll = function () {
        var r = body.getBoundingClientRect();
        var total = r.height - window.innerHeight * 0.5;
        var done = Math.min(Math.max(-r.top + window.innerHeight * 0.5, 0), total);
        bar.style.width = (total > 0 ? (done / total) * 100 : 0).toFixed(1) + '%';
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      onScroll();
    }
    $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
  }

  /* ---------------- A language that was chosen stays chosen (first.js) ---------------- */
  function initLanguage() {
    $$('[data-lang]').forEach(function (a) { a.addEventListener('click', function () { try { localStorage.setItem('sky:lang', a.getAttribute('data-lang')); } catch (e) { /* for this visit */ } a.href = a.getAttribute('href').split('#')[0] + location.hash; }); });
  }

  /* ---------------- Which of our links brought somebody (genesisidle.com/?from=youtube) goes along from page to page and into the game, which counts it by day (server/src/field.js). Nothing is kept here ---------------- */
  function initFrom() {
    var said = (/[?&](?:from|utm_source)=([\w-]{1,16})(?=[&#]|$)/.exec(location.search) || [])[1] || '', q = said || 'site';
    $$('a[href]').forEach(function (a) {
      var u = a.getAttribute('href'), p = u.split('#');
      if (u === 'https://t.me/GenesisIdleBot/play') { a.setAttribute('href', u + '?startapp=' + q); }
      else if (u === 'https://play.genesisidle.com/') { a.setAttribute('href', u + '?from=' + q); }
      else if (said && /^\/(?!assets\/|\/)[^.]*$/.test(p[0])) { a.setAttribute('href', p[0] + (p[0].indexOf('?') < 0 ? '?' : '&') + 'from=' + said + (p.length > 1 ? '#' + p[1] : '')); }
    });
  }

  /* ---------------- The launcher is fetched before anybody presses Play ---------------- */
  function initLaunch() {
    var done = false, ahead = function () { if (done) return; done = true; var l = doc.createElement('link'); l.rel = 'prefetch'; l.href = ($('[data-launch]') && $('[data-launch]').getAttribute('href')) || '/play'; doc.head.appendChild(l); };
    $$('[data-launch]').forEach(function (a) { ['pointerenter', 'touchstart', 'focus'].forEach(function (k) { a.addEventListener(k, ahead, { passive: true, once: true }); }); });
    window.addEventListener('load', function () { setTimeout(ahead, 2500); });
  }

  /* ---------------- The island through its twelve eras: one picture fades into the next while somebody watches; the rail, the arrow keys and a swipe go to any era ---------------- */
  function initEras() {
    $$('[data-eras]').forEach(function (box) {
      var view = $('.sk-eras-view', box), now = $('.sk-eras-now', box), rail = $$('.sk-eras-rail button', box), full = box.classList.contains('sk-eras--full'), words = JSON.parse(box.getAttribute('data-words')), first = $('img', view), sizes = first.sizes, at = 0, timer = 0, near = false, rest = 0, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, turn = 0;
      function load(i, ok) { var m = new Image(); m.decoding = 'async'; m.alt = $('span', rail[i]).textContent; m.sizes = sizes; m.onload = function () { ok && ok(m); }; m.srcset = rail[i].getAttribute('data-set'); return m; }
      function mark() {
        rail.forEach(function (b, i) { b.classList.toggle('was', i <= at); b.classList.toggle('at', i === at); if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        var b = rail[at]; $('b', now).textContent = $('span', b).textContent; $('span', now).textContent = full ? words.core + ': ' + b.getAttribute('data-core') + ' \u00b7 ' + words.levels.replace('{a}', b.getAttribute('data-a')).replace('{b}', b.getAttribute('data-b')) : words.era.replace('{n}', at + 1);
      }
      function to(i) {
        i = (i + 12) % 12; if (i === at) return; at = i; mark(); var mine = ++turn;
        load(i, function (m) {
          if (mine !== turn) return; m.className = 'is-new'; view.appendChild(m); void m.offsetWidth; m.className = '';
          setTimeout(function () { $$('img', view).forEach(function (o) { if (o !== m && !o.classList.contains('is-new') && view.lastChild === m) o.remove(); }); }, 900); if (near) load((at + 1) % 12);
        });
      }
      function tick() { clearTimeout(timer); if (calm) return; timer = setTimeout(function () { if (near && !doc.hidden && Date.now() > rest) to(at + 1); tick(); }, 2700); }
      function by(i, focus) { rest = Date.now() + 20000; now.setAttribute('aria-live', 'polite'); to(i); if (focus) rail[(i + 12) % 12].focus(); }
      rail.forEach(function (b, i) { b.addEventListener('click', function () { by(i); }); b.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); by(at + (e.key === 'ArrowRight' ? 1 : -1), true); } }); });
      var x0 = null; view.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); window.addEventListener('pointerup', function (e) { if (x0 === null) return; var d = e.clientX - x0; x0 = null; if (Math.abs(d) > 36) by(at + (d < 0 ? 1 : -1)); }); view.addEventListener('dragstart', function (e) { e.preventDefault(); });
      mark(); if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { var was = near; near = en[0].isIntersecting; if (near && !was) { load((at + 1) % 12); tick(); } if (!near) clearTimeout(timer); }, { threshold: .35 }).observe(view); else { near = true; tick(); }
    });
  }

  /* ---------------- The film: nothing of it is fetched before somebody wants to see it; one round button over its picture starts it (without script: the player's own) ---------------- */
  function initFilm() {
    $$('[data-film]').forEach(function (box) {
      var v = $('video', box), b = $('button', box); if (!v.play || !v.canPlayType('video/mp4')) return; b.hidden = false; v.controls = false;
      function go() { b.hidden = true; v.controls = true; }
      b.addEventListener('click', function () { go(); var p = v.play(); if (p && p.catch) p.catch(function () {}); v.focus(); }); v.addEventListener('play', go); v.addEventListener('click', function () { if (!v.controls) b.click(); });
      v.addEventListener('ended', function () { v.controls = false; v.load(); b.hidden = false; });
    });
  }

  function init() {
    initFrom();
    initHeader();
    initLanguage();
    initLaunch();
    initEras();
    initFilm();
    initLights();
    initPausing();
    initPaper();
  }

  if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
