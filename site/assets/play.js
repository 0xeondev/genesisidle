(function () {
  'use strict';
  var H = window.HUB, D = document, L = location, Q = new URLSearchParams(L.search), app = D.getElementById('app'), KEEP = { get: function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* for this visit */ } } };
  var hash = new URLSearchParams(L.hash.slice(1)), inTG = hash.has('tgWebAppData') || !!window.TelegramWebviewProxy, tg = null, LOOK = !!window.HUB_LOOK;      // (LOOK: a copy to look at, on another address: nothing is sent)
  var user = {}; try { user = JSON.parse(new URLSearchParams(hash.get('tgWebAppData') || '').get('user') || '{}'); } catch (e) { /* none */ }
  var NAME = /^[\w-]{1,16}$/, from = Q.get('from') || Q.get('utm_source') || ''; if (!NAME.test(from)) from = inTG ? 'skyport' : 'site';
  var via = function (g, way) { return way === 'web' ? g.web + '?from=' + from : g.tg + '?startapp=' + from; };
  var W = H.words, lang = 'en';
  function code(v) {
    v = String(v || '').replace(/-/g, '_'); var b = v.split('_')[0].toLowerCase();
    if (b === 'zh') return /hant|tw|hk|mo/i.test(v) ? 'zh_TW' : 'zh_CN'; if (b === 'pt') return 'pt_BR'; if (b === 'tl') return 'fil'; if (/^(nb|nn|no|da)$/.test(b)) return 'sv'; if (b === 'iw') return 'he'; if (b === 'in') return 'id';
    return H.langs.some(function (l) { return l[0] === b; }) ? b : '';
  }
  function setLang(l, then) {
    if (W[l]) { lang = l; then(); return; }
    var done = false, end = function (w) { if (done) return; done = true; if (w) { W[l] = w; lang = l; } then(); }; setTimeout(end, 4000);
    fetch('/assets/lang/' + l + '.json' + H.stamp).then(function (r) { return r.ok ? r.json() : null; }).then(end, function () { end(); });
  }
  var w = function (k) { var v = (W[lang] || {})[k]; return v === undefined ? W.en[k] : v; }, tx = function (o) { return o[lang] || o.en; }, P = function () { return H.project[lang] || H.project.en; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pic = function (n) { return (window.HUB_IMG && window.HUB_IMG[n]) || '/assets/' + n + '.webp' + H.stamp; }, game = function (id) { return H.games.filter(function (g) { return g.id === id; })[0]; };
  var ICON = { games: '<rect x="4" y="5" width="7" height="14" rx="2"/><rect x="13" y="5" width="7" height="6" rx="2"/><rect x="13" y="13" width="7" height="6" rx="2"/>', news: '<path d="M5 5h11v14H7a2 2 0 0 1-2-2z"/><path d="M16 9h3v8a2 2 0 0 1-2 2M8 9h5M8 12.500h5"/>', project: '<circle cx="12" cy="12" r="8"/><path d="m14.800 9.200-1.700 3.900-3.900 1.700 1.700-3.900z"/>', report: '<path d="M5 6h14v10h-7l-4 3.500V16H5z"/><path d="M12 8.800v2.400M12 13.400v.1"/>',
    back: '<path d="M14.500 5.500 8 12l6.500 6.500"/>', world: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.700 2.900 2.700 13.100 0 16-2.700-2.900-2.700-13.100 0-16z"/>', shut: '<path d="m6 6 12 12M18 6 6 18"/>', go: '<path d="M8 5.500v13l10.500-6.500z"/>', tg: '<path d="M21.700 4.300 18.600 19.200c-.2 1-.9 1.300-1.700.800l-4.700-3.500-2.300 2.200c-.3.300-.5.500-1 .500l.300-4.800 8.800-7.900c.4-.3-.1-.5-.6-.2L6.500 13.200l-4.700-1.500c-1-.3-1-1 .2-1.500L20.400 3.100c.9-.3 1.600.2 1.300 1.200z"/>', add: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="m5 16 4.500-4.500 3.500 3.500 2-2 4 4"/>' };
  var svg = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true" class="i-' + n + '">' + ICON[n] + '</svg>'; };
  var where = function () { var q = new URLSearchParams(L.search), h = L.hash.slice(1), g = game(LOOK ? h : q.get('g')), v = LOOK ? h : q.get('v'); return g ? { v: 'game', g: g } : { v: /^(news|project|report)$/.test(v) ? v : 'games' }; };
  var to = function (q) { if (LOOK) return '#' + (q ? q.split('=')[1] : 'games'); var p = new URLSearchParams(L.search); p.delete('v'); p.delete('g'); if (q) { var a = q.split('='); p.set(a[0], a[1]); } var s = p.toString(); return (s ? '?' + s : L.pathname) + (inTG ? L.hash : ''); };
  var link = function (q, inner, cls, more) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(to(q)) + '" data-to="' + q + '"' + (more || '') + '>' + inner + '</a>'; };

  function top(v) {
    return '<header class="top"><a class="brand" href="' + (inTG || LOOK ? esc(to('')) + '" data-to="' : (lang === 'tr' ? '/tr/' : '/')) + '" aria-label="Genesis Skyport"><img src="' + pic('brand/skyport-mark') + '" alt="" width="46" height="46"><span><small>GENESIS</small>SKYPORT</span></a><nav class="nav">'
      + ['games', 'news', 'project', 'report'].map(function (k) { return link(k === 'games' ? '' : 'v=' + k, svg(k) + '<span>' + w(k === 'report' ? 'tell' : k) + '</span>', '', k === v || (k === 'games' && v === 'game') ? ' aria-current="page"' : ''); }).join('') + '</nav>' + (H.langs.length > 1 ? '<button class="lang" type="button" data-langs aria-label="' + esc(w('language')) + '">' + svg('world') + '<span>' + lang.slice(0, 2).toUpperCase() + '</span></button>' : '') + '</header>';
  }
  function ways(g, big) {
    if (!g.open) return '<span class="tag">' + w('soon') + '</span>';
    var a = function (way, text, why, cls, icon) { return '<a class="go' + cls + '" href="' + via(g, way) + '"' + (LOOK || way === 'tg' ? ' target="_blank"' : '') + ' rel="noopener" data-play="' + g.id + '" data-way="' + way + '">' + svg(icon) + '<span>' + text + (big ? '<small>' + why + '</small>' : '') + '</span></a>'; };
    if (inTG) return '<div class="ways">' + a('tg', w('play'), '', '', 'go') + '</div>' + groups(g, big);
    return '<div class="ways">' + a('tg', w('tg'), w('whyTg'), ' blue', 'tg') + a('web', w('web'), w('whyWeb'), ' two', 'go') + '</div>' + (big ? groups(g, true) : '');
  }
  function groups(g, all) { var l = (H.groups || []).filter(function (x) { return x.g ? g && x.g === g.id : all; }); return l.length ? '<div class="grps">' + l.map(function (x) { return '<a href="' + esc(x.url) + '" rel="noopener" target="_blank" data-out>' + svg('tg') + esc(x.name) + '</a>'; }).join('') + '</div>' : ''; }
  function card(g) {
    return '<article class="card rise' + (g.open ? ' open' : '') + (g.logo ? ' logo' : '') + '" style="--c:' + g.c + '" data-id="' + g.id + '"><picture><source media="(min-width:900px)" srcset="' + pic('cover/' + g.id + '-tall-860') + '">' + (g.card ? '<source media="(min-width:600px)" srcset="' + pic('cover/' + g.id + '-wide-1400') + '">' : '') + '<img src="' + pic(g.card || 'cover/' + g.id + '-wide-900') + '" alt=""></picture>' + link('g=' + g.id, '', 'hit', ' aria-label="' + esc(g.name) + '"')
      + '<div class="in"><h2>' + esc(g.name) + '</h2><p>' + esc(w(g.id)) + '</p>' + ways(g) + '</div></article>';
  }
  var word = function (n) { return '<i class="' + n.k + '">' + w(n.k === 'new' ? 'new' : 'fixed') + '</i>'; }, row = function (n) { return '<li><b>' + esc(tx(n.t)) + '</b>' + word(n) + '</li>'; };
  function told() { var l = H.news.filter(function (n) { return n.told && n.k === 'fix'; }).slice(0, 4); return l.length ? '<section class="told"><h2>' + w('told') + '</h2><ul class="log">' + l.map(row).join('') + '</ul><p>' + link('v=news', w('allNews'), 'link') + '</p></section>' : ''; }
  var draft = { k: '', t: '', p: '' }; H.keep = function (d) { if (d && (d.t || d.k)) { draft = { k: d.k || '', t: d.t || '', p: '' }; show(true); } return { k: draft.k, t: draft.t }; };
  var views = {
    games: function () { return '<main class="games">' + H.games.map(card).join('') + '</main>' + groups(null, true) + '<p class="more">' + w('more') + '</p>'; },
    game: function (g) {
      return '<main>' + link('', svg('back') + w('games'), 'back') + '<div class="game" style="--c:' + g.c + '"><div class="cover rise' + (g.logo ? ' whole' : '') + '"><picture><source media="(max-width:899px)" srcset="' + pic('cover/' + g.id + '-wide-900') + '"><img src="' + pic('cover/' + g.id + '-tall-860') + '" alt=""></picture></div><div class="told-of"><h1>' + esc(g.name) + '</h1><p class="long">' + esc(w(g.id + 'Long')) + '</p><ul class="facts">' + g.facts.map(function (f) { return '<li>' + esc(w(f)) + '</li>'; }).join('') + (g.open ? '' : '<li>' + w('soon') + '</li>') + '</ul>'
        + (g.open ? ways(g, true) : groups(g, true)) + '<div class="shots" style="--r:' + g.ratio + ';--n:' + (g.shots.length === 3 ? 3 : 2) + '">' + g.shots.map(function (s, i) { return '<button type="button" data-big="' + i + '" aria-label="' + esc(g.name) + ' ' + (i + 1) + '"><img src="' + pic(s) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' + (g.id === 'idle' && !inTG && !LOOK ? '<p class="page-link"><a class="link" href="/' + (lang === 'tr' ? 'tr/' : '') + 'genesis-idle">' + (H.project[lang] ? P().about : 'genesisidle.com/genesis-idle') + '</a></p>' : '') + '</div></div></main>';
    },
    news: function () {
      var h = '<main class="page"><h1>' + w('news') + '</h1>', day = null;
      H.news.forEach(function (n) {
        if (n.d + n.g !== day) { h += (day ? '</ul>' : '') + '<h2 class="day"><b>' + esc(n.g ? game(n.g).name : 'Genesis Skyport') + '</b>' + esc(date(n.d)) + '</h2><ul class="log">'; day = n.d + n.g; }
        h += row(n);
      }); return h + '</ul></main>';
    },
    project: function () {
      var t = P(), sec = function (h, b) { return '<section class="sec"><h2>' + h + '</h2>' + b + '</section>'; };
      return '<main class="page"><h1>' + t.h + '</h1>' + sec(t.teamH, '<p>' + t.who + '</p>') + sec(t.gtpH, '<ul class="dots">' + t.gtp.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><p><a class="link" href="/whitepaper" ' + (inTG ? 'data-out ' : '') + '>' + t.paper + '</a></p>')
        + sec(t.roadH, '<ul class="road">' + t.road.map(function (r) { return '<li class="' + r[0] + '"><div><b>' + r[2] + '</b>' + r[3] + '</div></li>'; }).join('') + '</ul>')
        + sec(t.chanH, '<div class="acc">' + t.channels.map(function (a) { return '<a href="' + a[2] + '" rel="noopener" target="_blank" data-out><b>' + a[0] + '</b>' + a[1] + '</a>'; }).join('') + '</div><p>' + t.chanNote + '</p>') + '<p class="foot">' + t.foot + '</p></main>';
    },
    report: function () {
      return '<main class="page"><h1>' + w('tell') + '</h1><p class="lead">' + w('tellLead') + '</p><form class="form"><div class="kinds" role="radiogroup">' + w('kinds').map(function (k, i) { var id = ['look', 'slow', 'ads', 'other'][i]; return '<button type="button" role="radio" aria-checked="' + (id === draft.k) + '" data-kind="' + id + '">' + esc(k) + '</button>'; }).join('') + '</div><textarea maxlength="600" placeholder="' + esc(w('ph')) + '" aria-label="' + esc(w('ph')) + '" dir="auto">' + esc(draft.t) + '</textarea>'
        + '<label class="shot' + (draft.p ? ' has' : '') + '">' + (draft.p ? '<img src="' + draft.p + '" alt="">' : svg('add')) + '<span>' + w('addShot') + '</span><input type="file" accept="image/*">' + (draft.p ? '<button type="button" data-noshot aria-label="' + esc(w('close')) + '">' + svg('shut') + '</button>' : '') + '</label><p class="say" role="status"></p><button class="go" type="submit" disabled>' + w('send') + '</button></form>' + told() + '</main>';
    },
  };
  function date(d) { var x = new Date(d + 'T12:00:00Z'), o = { day: 'numeric', month: 'long', timeZone: 'UTC' }; try { return x.toLocaleDateString(lang === 'pcm' ? 'en' : lang.replace('_', '-'), o); } catch (e) { return x.toLocaleDateString('en', o); } }
  function show(first) {
    var a = where(); D.documentElement.lang = lang.replace('_', '-'); D.documentElement.dir = /^(ar|fa|he|ur)$/.test(lang) ? 'rtl' : 'ltr'; D.body.className = (a.v === 'games' ? 'home' : 'in-' + a.v) + (inTG ? ' tg' : ''); app.innerHTML = '<div class="wrap">' + top(a.v) + views[a.v](a.g) + '</div>'; if (a.v === 'report') ready(); if (!first) scrollTo(0, 0);
    D.title = (a.g ? a.g.name + ' · ' : a.v === 'games' ? '' : (a.v === 'report' ? w('tell') : w(a.v)) + ' · ') + 'Genesis Skyport'; if (tg && tg.BackButton) try { tg.BackButton[a.v === 'games' ? 'hide' : 'show'](); } catch (e) { /* an old Telegram */ }
  }
  var go = function (q) { if (LOOK) L.hash = to(q); else { history.pushState(null, '', to(q)); show(); } };
  addEventListener(LOOK ? 'hashchange' : 'popstate', function () { show(); });
  function play(g, way, el, e) {
    if (tg && tg.HapticFeedback) try { tg.HapticFeedback.impactOccurred('medium'); } catch (x) { /* none */ }
    if (inTG) { e.preventDefault(); if (tg && tg.openTelegramLink) tg.openTelegramLink(via(g, 'tg')); else L.href = via(g, 'tg'); return; }
    if (LOOK || way !== 'web' || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    var c = el.closest('.card,.game'), p = c && (c.querySelector('picture img')); if (!p) return; e.preventDefault();
    var r = p.getBoundingClientRect(), x = D.createElement('div'); x.className = 'enter'; x.style.cssText = '--c:' + g.c + ';left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; x.innerHTML = '<img src="' + (p.currentSrc || p.src) + '" alt="">'; D.body.appendChild(x); void x.offsetWidth;
    x.style.left = x.style.top = '0'; x.style.width = '100%'; x.style.height = '100%'; x.style.borderRadius = '0'; x.classList.add('go2'); setTimeout(function () { L.href = via(g, 'web'); }, 560); setTimeout(function () { x.remove(); }, 6000);
  }
  addEventListener('pageshow', function (e) { if (e.persisted) D.querySelectorAll('.enter').forEach(function (x) { x.remove(); }); });
  function big(i) {
    var g = where().g, n = g.shots.length, d = D.createElement('div'), of = function (s) { return /^era\//.test(s) && !window.HUB_IMG ? s.replace('-720', innerWidth * (devicePixelRatio || 1) > 1300 ? '-1920' : '-1200') : s; };
    d.className = 'big'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', g.name); d.innerHTML = '<img alt=""><button type="button" class="x" aria-label="' + esc(w('close')) + '">' + svg('shut') + '</button><button type="button" class="p" aria-label="&lsaquo;">' + svg('back') + '</button><button type="button" class="n" aria-label="&rsaquo;">' + svg('back') + '</button>';
    var show1 = function (k) { i = (k + n) % n; d.firstChild.src = pic(of(g.shots[i])); }, x0 = null, shut = function () { d.remove(); removeEventListener('keydown', key); var b = app.querySelector('[data-big="' + i + '"]'); if (b) b.focus({ preventScroll: true }); }, key = function (e) { if (e.key === 'Escape') shut(); else if (e.key === 'ArrowLeft') show1(i - 1); else if (e.key === 'ArrowRight') show1(i + 1); };
    d.addEventListener('click', function (e) { if (e.target.closest('.p')) show1(i - 1); else if (e.target.closest('.n')) show1(i + 1); else shut(); });
    d.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true }); d.addEventListener('touchend', function (e) { var m = x0 === null ? 0 : e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(m) > 46) { e.preventDefault(); show1(i + (m < 0 ? 1 : -1)); } });
    addEventListener('keydown', key); show1(i); D.body.appendChild(d); d.querySelector('.x').focus({ preventScroll: true });
  }
  function langs() {
    var d = D.createElement('div'); d.className = 'sheet'; d.innerHTML = '<div class="sheet-in" role="dialog" aria-modal="true" aria-label="' + esc(w('language')) + '"><div class="sheet-top"><b>' + w('language') + '</b><button type="button" data-shut aria-label="' + esc(w('close')) + '">' + svg('shut') + '</button></div><div class="sheet-list">' + H.langs.map(function (l) { return '<button type="button" data-l="' + l[0] + '" lang="' + l[0].replace('_', '-') + '"' + (l[0] === lang ? ' aria-current="true"' : '') + '>' + l[1] + '</button>'; }).join('') + '</div></div>';
    var shut = function () { d.remove(); removeEventListener('keydown', key); var b = app.querySelector('[data-langs]'); if (b) b.focus(); }, key = function (e) { if (e.key === 'Escape') shut(); };
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) { KEEP.set('sky:lang', b.dataset.l); if (Q.has('lang')) { var p = new URLSearchParams(L.search); p.delete('lang'); history.replaceState(null, '', (p.toString() ? '?' + p : L.pathname) + L.hash); } setLang(b.dataset.l, function () { shut(); show(true); }); } else if (e.target === d || e.target.closest('[data-shut]')) shut(); });
    addEventListener('keydown', key); D.body.appendChild(d); var on = d.querySelector('[aria-current]'); if (on) { on.scrollIntoView({ block: 'center' }); on.focus({ preventScroll: true }); }
  }
  function notes() {
    var u = navigator.userAgent, m = /Telegram-Android\/[\d.]+ \(([^;)]+); Android ([\d.]+)/.exec(u), i = /(iPhone|iPad).*? OS ([\d_]+)/.exec(u), a = /Android ([\d.]+); ([^;)]+)/.exec(u);
    return { v: 'skyport', lang: lang, at: inTG ? 'Telegram, skyport' : 'web, skyport', dev: m ? m[1] : i ? i[1] : a ? a[2] : '', os: m ? 'Android ' + m[2] : i ? 'iOS ' + i[2].replace(/_/g, '.') : a ? 'Android ' + a[1] : '', ua: u.slice(0, 220), scr: innerWidth + 'x' + innerHeight + '@' + (devicePixelRatio || 1) };
  }
  function ready() { var f = app.querySelector('.form'), k = f.querySelector('[aria-checked=true]'), s = f.querySelector('textarea').value; draft.k = k ? k.dataset.kind : ''; draft.t = s; f.querySelector('.go').disabled = !(k || s.trim().length > 2 || draft.p) || f.dataset.busy === '1'; f.querySelector('.say').textContent = ''; }
  function picture(file) {
    var u = URL.createObjectURL(file), i = new Image(); i.onload = function () {
      var c = D.createElement('canvas'), k = Math.min(1, 720 / Math.min(i.naturalWidth, i.naturalHeight), 1600 / Math.max(i.naturalWidth, i.naturalHeight)), d = '', q = .82; c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); var x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
      do { d = c.toDataURL('image/jpeg', q); q -= .14; } while (d.length > 255000 && q > .2); URL.revokeObjectURL(u); draft.p = d.length <= 266000 ? d : ''; show(true);
    }; i.onerror = function () { URL.revokeObjectURL(u); }; i.src = u;
  }
  function send(f) {
    var b = f.querySelector('.go'), say = f.querySelector('.say'); if (b.disabled) return; if (LOOK) { say.textContent = H.look[lang] || H.look.en; return; }
    f.dataset.busy = '1'; b.disabled = true; var r = { k: draft.k || 'other', text: draft.t.trim(), d: notes() }; if (draft.p) r.shot = draft.p.split(',')[1];
    fetch(H.api + 'v1/site/report', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(r) }).then(function (x) { return x.status === 200 ? 'ok' : x.status === 429 ? 'often' : 'no'; }, function () { return 'no'; }).then(function (x) {
      f.dataset.busy = ''; if (x === 'ok') { draft = { k: '', t: '', p: '' }; f.innerHTML = '<p class="said" role="status"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#4cc56a"/><path d="M19 33l9 9 17-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>' + w('ok') + '</p>'; return; } b.disabled = false; say.textContent = w(x);
    });
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-play],[data-langs],[data-kind],[data-noshot],[data-out],[data-big],[data-to]'); if (!t) return;
    if (t.dataset.big) big(+t.dataset.big);
    else if (t.dataset.play) play(game(t.dataset.play), t.dataset.way, t, e);
    else if ('langs' in t.dataset) langs();
    else if ('noshot' in t.dataset) { e.preventDefault(); draft.p = ''; show(true); }
    else if (t.dataset.kind) { var on = t.getAttribute('aria-checked') === 'true'; app.querySelectorAll('[data-kind]').forEach(function (b) { b.setAttribute('aria-checked', String(b === t && !on)); }); ready(); }
    else if ('out' in t.dataset) { if (tg && inTG) { e.preventDefault(); if (/^https:\/\/t\.me\//.test(t.href) && tg.openTelegramLink) tg.openTelegramLink(t.href); else if (tg.openLink) tg.openLink(t.href); } }
    else if (!(e.ctrlKey || e.metaKey || e.shiftKey || e.button)) { e.preventDefault(); if (where().v !== 'games' || t.dataset.to) go(t.dataset.to); }
  });
  app.addEventListener('input', function (e) { if (e.target.matches('textarea')) ready(); });
  app.addEventListener('change', function (e) { if (e.target.type === 'file' && e.target.files[0]) picture(e.target.files[0]); });
  app.addEventListener('submit', function (e) { e.preventDefault(); send(e.target); });
  var first = inTG && !Q.get('g') && !Q.get('v') ? hash.get('tgWebAppStartParam') || new URLSearchParams(hash.get('tgWebAppData') || '').get('start_param') || '' : ''; if (first) { if (game(first)) history.replaceState(null, '', to('g=' + first)); else if (/^(news|project|report)$/.test(first)) history.replaceState(null, '', to('v=' + first)); else if (NAME.test(first)) from = first; }
  setLang(code(Q.get('lang')) || code(KEEP.get('sky:lang')) || code(user.language_code) || code(window.HUB_LANG) || code((navigator.languages || [navigator.language])[0]) || 'en', function () { show(true); });
  if (inTG) { var s = D.createElement('script'); s.src = '/assets/telegram-web-app.js' + H.stamp; s.onload = function () { tg = window.Telegram && window.Telegram.WebApp; if (!tg) return; try { tg.ready(); tg.expand(); tg.setHeaderColor('#04050c'); tg.setBackgroundColor('#04050c'); if (tg.setBottomBarColor) tg.setBottomBarColor('#04050c'); } catch (e) { /* an old one */ } if (tg.BackButton) try { tg.BackButton.onClick(function () { go(''); }); if (where().v !== 'games') tg.BackButton.show(); } catch (e) { /* an old one */ } }; D.head.appendChild(s); }
})();
