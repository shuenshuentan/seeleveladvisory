/* See Level Advisory: hero contour loop.
   Drawn live on a canvas at the screen's pixel density, so it is sharp at any size.
   The field repeats exactly every PERIOD seconds, so the loop has no seam. */
(function () {
  var all = document.querySelectorAll('canvas.tide');
  for (var n = 0; n < all.length; n++) setup(all[n]);
  function setup(cv) {
  var seed = +cv.getAttribute('data-seed') || 0;
  var ctx = cv.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PERIOD = 200, TAU = Math.PI * 2;
  var LEVELS = 22;
  // Waves: [kx, ky, cycles per loop, phase, amplitude]
  var W0 = [
    [1.3, 0.55, 1, 0.3, 1.0], [-0.7, 1.4, -1, 1.9, 0.8], [2.1, -0.9, 2, 4.1, 0.45],
    [-1.8, -1.6, 1, 2.6, 0.4], [0.4, 2.6, -2, 5.2, 0.3], [3.2, 1.1, 1, 0.9, 0.22]
  ];
  // a seed rotates and shifts the waves so each page gets its own chart
  var W = W0.map(function (k, i) {
    var a = seed * (0.9 + 0.37 * i), c = Math.cos(a), sn = Math.sin(a);
    return [k[0] * c - k[1] * sn, k[0] * sn + k[1] * c, k[2], k[3] + seed * 1.7 * (i + 1), k[4]];
  });
  var deep = [37, 74, 107], aqua = [127, 169, 177];
  var w, h, dpr, cols, rows, cell, grid, raf, visible = true;

  function field(x, y, t) {
    // gentle domain warp makes the lines meander instead of looking like pure sine
    var ph = TAU * t / PERIOD;
    var wx = x + 0.35 * Math.sin(1.7 * y + ph), wy = y + 0.35 * Math.cos(1.3 * x - ph);
    var v = 0;
    for (var i = 0; i < W.length; i++) {
      var k = W[i];
      v += k[4] * Math.sin(k[0] * wx + k[1] * wy + k[2] * ph + k[3]);
    }
    return v + 0.28 * y; // slight tilt so bands read like a coastline sloping into deep water
  }

  function size() {
    var r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cell = Math.max(6, Math.round(Math.min(w, h) / 70));
    cols = Math.ceil(w / cell) + 1; rows = Math.ceil(h / cell) + 1;
    grid = new Float32Array(cols * rows);
  }

  function draw(t) {
    // re-measure if the box changed size since the last frame (fonts, layout, rotation)
    var bw = cv.clientWidth, bh = cv.clientHeight;
    if (bw && bh && (bw !== w || bh !== h || Math.min(window.devicePixelRatio || 1, 3) !== dpr)) size();
    var s = 6.5 / Math.max(w, h); // field units per css pixel
    var lo = Infinity, hi = -Infinity;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var v = field(i * cell * s, j * cell * s, t);
      grid[j * cols + i] = v;
      if (v < lo) lo = v; if (v > hi) hi = v;
    }
    lo = -2.4; hi = 2.4 + 0.28 * h * s; // fixed range keeps levels steady from frame to frame
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (var L = 1; L <= LEVELS; L++) {
      var iso = lo + (hi - lo) * L / (LEVELS + 1), m = L / LEVELS;
      var c = aqua.map(function (a, n) { return Math.round(a + (deep[n] - a) * m); });
      ctx.strokeStyle = 'rgba(' + c.join(',') + ',' + (0.55 + 0.4 * m).toFixed(2) + ')';
      ctx.lineWidth = (L % 5 === 0) ? 1.5 : 0.9;
      ctx.beginPath();
      for (j = 0; j < rows - 1; j++) for (i = 0; i < cols - 1; i++) {
        var a = grid[j * cols + i], b = grid[j * cols + i + 1], d = grid[(j + 1) * cols + i], e = grid[(j + 1) * cols + i + 1];
        var k = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (e > iso ? 2 : 0) | (d > iso ? 1 : 0);
        if (k === 0 || k === 15) continue;
        var x = i * cell, y = j * cell;
        var T = [x + cell * (iso - a) / (b - a), y], R = [x + cell, y + cell * (iso - b) / (e - b)],
            B = [x + cell * (iso - d) / (e - d), y + cell], Lf = [x, y + cell * (iso - a) / (d - a)];
        var segs = {1:[[Lf,B]],2:[[B,R]],3:[[Lf,R]],4:[[T,R]],5:[[Lf,T],[B,R]],6:[[T,B]],7:[[Lf,T]],
                    8:[[Lf,T]],9:[[T,B]],10:[[Lf,B],[T,R]],11:[[T,R]],12:[[Lf,R]],13:[[B,R]],14:[[Lf,B]]}[k];
        for (var q = 0; q < segs.length; q++) { ctx.moveTo(segs[q][0][0], segs[q][0][1]); ctx.lineTo(segs[q][1][0], segs[q][1][1]); }
      }
      ctx.stroke();
    }
  }

  var t0 = null;
  function frame(now) {
    if (t0 === null) t0 = now;
    draw(((now - t0) / 1000) % PERIOD);
    if (visible) raf = requestAnimationFrame(frame);
  }
  function start() { cancelAnimationFrame(raf); if (still) { draw(3); } else { raf = requestAnimationFrame(frame); } }

  size(); start();
  function refit() { size(); if (still) draw(3); }
  window.addEventListener('resize', refit);
  window.addEventListener('load', refit);
  if ('ResizeObserver' in window) new ResizeObserver(refit).observe(cv.parentNode);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !still) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
    }).observe(cv);
  }
  if (n === 0) window.__tideDraw = function (t) { draw(t); }; // for screenshots
  }
})();
