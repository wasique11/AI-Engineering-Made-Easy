// Runs synchronously in <head>: decides theme and layout before first paint (spec 7.1 and 12).
// Kept as an external file so the Content Security Policy needs no inline scripts.
(function () {
  var d = document.documentElement;
  try {
    var s = localStorage.getItem('aieme:scheme');
    var t = s === 'dark' || s === 'light' ? s : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    d.dataset.theme = t;
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#111929' : '#f4ebe0';
  } catch (e) {}
  var layout = function (w, h) { return w >= 1200 && h >= 560 ? 'desktop' : w >= 960 && h >= 600 ? 'tablet' : 'stack'; };
  d.dataset.layout = layout(innerWidth, innerHeight);
  window.__aiemeLayout = layout;
})();
