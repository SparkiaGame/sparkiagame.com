// The Go fishing layer's backdrop: the game's Settings / moderation page backdrop (SettingsWindow.DrawBackdrop), drawn
// the same way: a night blue to teal gradient, two big soft glows (gold and cyan) wandering slowly, a faint diamond
// lattice sliding along, and 34 four-point sparks rising and twinkling. Only drawn while it's on screen.
(function () {
  var cv = document.querySelector('.night > canvas.backdrop');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), sec = cv.parentElement, vw = 0, vh = 0, dpr = 1, on = true, start = performance.now();
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function hash(i) { var v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    vw = sec.clientWidth; vh = sec.clientHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function glow(x, y, r, c, a) {
    // rings of the colour, fainter outwards (five, each a little smaller and on top of the last)
    for (var k = 5; k >= 1; k--) { var rr = r * k / 5; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fillStyle = rgba(c, a); ctx.fill(); }
  }
  function bar(x, y, w, h, c) { var r = Math.min(w, h) / 2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fillStyle = c; ctx.fill(); }
  function spark(x, y, s, c, a) {
    if (a <= 0.01) return;
    var th = Math.max(2, s * 0.22);
    bar(x - th / 2, y - s, th, s * 2, rgba(c, a));
    bar(x - s * 0.7, y - th / 2, s * 1.4, th, rgba(c, a));
    var d = th * 1.6; ctx.beginPath(); ctx.arc(x, y, d / 2, 0, 7); ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fill();
  }
  var GOLD = [255, 199, 77], CYAN = [89, 217, 255], SGOLD = [255, 217, 107], SBLUE = [158, 230, 255];
  function draw(now) {
    var t = (now - start) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = ctx.createLinearGradient(0, 0, 0, vh); g.addColorStop(0, '#091229'); g.addColorStop(1, '#0d334d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    var m = Math.max(vw, vh);
    glow(vw * (0.22 + 0.06 * Math.sin(t * 0.11)), vh * (0.30 + 0.08 * Math.cos(t * 0.09)), m * 0.42, GOLD, 0.05);
    glow(vw * (0.80 + 0.05 * Math.cos(t * 0.08)), vh * (0.75 + 0.07 * Math.sin(t * 0.12)), m * 0.48, CYAN, 0.05);
    // the lattice
    var cell = 64, slide = (t * 4) % cell, len = vh * 1.45 + 40;
    ctx.fillStyle = 'rgba(140,204,255,0.035)';
    for (var x = -vh - cell + slide; x < vw + vh + cell; x += cell) {
      for (var sgn = -1; sgn <= 1; sgn += 2) {
        ctx.save(); ctx.translate(x, vh / 2); ctx.rotate(sgn * Math.PI / 4); ctx.fillRect(-1, -len / 2, 2, len); ctx.restore();
      }
    }
    // the sparks
    for (var i = 0; i < 34; i++) {
      var h1 = hash(i * 3 + 1), h2 = hash(i * 3 + 2), h3 = hash(i * 3 + 3);
      var speed = 14 + 22 * h2, span = vh + 80;
      var y = vh + 40 - ((t * speed + h1 * span) % span);
      var sx = h3 * vw + Math.sin(t * (0.4 + h1) + i) * 18;
      var tw = 0.5 + 0.5 * Math.sin(t * (1.6 + h2 * 2.2) + i * 1.7);
      var sz = 6 + 10 * h1;
      var edge = Math.min(1, Math.max(0, y / (vh * 0.25))) * Math.min(1, Math.max(0, (vh + 40 - y) / 120));
      spark(sx, y, sz * (0.7 + 0.3 * tw), h2 > 0.55 ? SGOLD : SBLUE, (0.18 + 0.45 * tw) * edge);
    }
  }
  function loop(now) { if (on && !still) { draw(now); requestAnimationFrame(loop); } }
  size(); draw(performance.now());
  window.addEventListener('resize', function () { size(); draw(performance.now()); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var was = on; on = es[0].isIntersecting;
      if (on && !was && !still) requestAnimationFrame(loop);
    }).observe(sec);
  }
  if (!still) requestAnimationFrame(loop);
})();
