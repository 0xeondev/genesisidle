(function () {
  try {
    var L = location, p = L.pathname, rest = L.search + L.hash;
    if (/(^|\.)genesisidle\.(site|online)$|^www\.genesisidle\.com$/.test(L.hostname)) { L.replace('https://genesisidle.com' + p + rest); return; }
    if (!document.querySelector('link[hreflang="tr"]') || /^\/tr(\/|$)/.test(p)) return;
    var said = ''; try { said = localStorage.getItem('sky:lang') || ''; } catch (e) { /* no storage */ }
    var want = (said || (navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase(); if (want === 'tr') L.replace('/tr' + (p === '/' ? '/' : p) + rest);
  } catch (e) { /* the page as it is */ }
})();
