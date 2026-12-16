/* shared pixel helpers */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* drifting / falling pixels on a canvas, stepped like an old sprite engine */
  /* The field lives on a grid of `size` px, so the canvas is only (w/size x h/size) pixels
     and the browser scales it up with image-rendering:pixelated. Drawing a few hundred
     1x1 rects on a tiny canvas is far cheaper than painting a full-screen one. */
  window.pixelField = function (canvas, o) {
    o = Object.assign({ dir: 1, density: 0.00009, size: 6, fps: 14, trail: 0, min: 0.25, max: 1 }, o || {});
    const ctx = canvas.getContext('2d');
    const S = o.size, K = S >= 4 ? 2 : 1;      // 1 canvas px = K css px
    const C = Math.max(1, Math.round(S / K));   // one grid cell, in canvas px
    let cw = 1, ch = 1, cols = 1, ps = [], last = 0, visible = true, timer = 0;
    function init() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      cw = Math.max(1, Math.ceil(w / K));
      ch = Math.max(1, Math.ceil(h / K));
      canvas.width = cw; canvas.height = ch;
      cols = Math.max(1, Math.floor(cw / C));
      const n = Math.round(w * h * o.density);
      ps = [];
      for (let i = 0; i < n; i++) {
        const a = o.min + Math.random() * (o.max - o.min);
        const trail = [];
        for (let t = 1; t <= o.trail; t++) trail.push('rgba(255,255,255,' + (a * (1 - t / (o.trail + 1)) * 0.7).toFixed(3) + ')');
        ps.push({
          x: Math.floor(Math.random() * cols) * C,           // columns stay on the pixel grid
          y: Math.random() * ch,
          s: (Math.random() < 0.18 ? 2 : 1) * C,
          v: (0.35 + Math.random() * 1.6) * 0.45 * S * o.fps / K,   // canvas px per second
          c: 'rgba(255,255,255,' + a.toFixed(3) + ')',
          tr: trail
        });
      }
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, cw, ch);
      for (const p of ps) {
        const y = Math.round(p.y);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, y, p.s, p.s);
        for (let t = 0; t < p.tr.length; t++) {
          ctx.fillStyle = p.tr[t];
          ctx.fillRect(p.x, y - o.dir * (t + 1) * C, p.s, p.s);
        }
      }
    }
    function step(dt) {
      const pad = (o.trail + 2) * C;
      for (const p of ps) {
        p.y += o.dir * p.v * dt / 1000;
        if (o.dir > 0 && p.y > ch + pad) { p.y = -2 * C; p.x = Math.floor(Math.random() * cols) * C; }
        if (o.dir < 0 && p.y < -pad) { p.y = ch + 2 * C; p.x = Math.floor(Math.random() * cols) * C; }
      }
      draw();
    }
    // runs every display frame (smooth motion); the canvas is tiny so this is cheap
    function frame(t) {
      if (visible && !document.hidden) { step(last ? Math.min(64, t - last) : 16); last = t; }
      else last = 0;
      requestAnimationFrame(frame);
    }
    init();
    addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(init, 120); });
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(canvas);
    if (!reduce) requestAnimationFrame(frame);
  };

  /* reveal on scroll */
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.18 });
  document.querySelectorAll('.rv,.stack').forEach(el => io.observe(el));

  /* stepped number counters */
  const co = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
      if (reduce) { el.textContent = to + suf; return; }
      let i = 0;
      const id = setInterval(() => {
        i++;
        el.textContent = Math.min(i, to) + (i >= to ? suf : '');
        if (i >= to) clearInterval(id);
      }, 1200 / Math.max(to, 6));
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(el => { el.textContent = '0'; co.observe(el); });

  /* typewriter */
  window.typeLines = function (el, lines, speed) {
    speed = speed || 34;
    const run = el._run = (el._run || 0) + 1;   // a new call cancels the previous one
    if (reduce) { el.innerHTML = lines.map(l => l.html).join('<br>'); return; }
    let li = 0, ci = 0, out = '';
    const cur = '<span class="cur"></span>';
    (function tick() {
      if (el._run !== run) return;
      if (li >= lines.length) { el.innerHTML = out + cur; return; }
      const L = lines[li];
      if (ci === 0 && L.instant) { out += L.html + '<br>'; li++; return setTimeout(tick, 220); }
      ci++;
      el.innerHTML = out + L.html.slice(0, ci) + cur;
      if (ci >= L.html.length) { out += L.html + '<br>'; li++; ci = 0; return setTimeout(tick, 320); }
      setTimeout(tick, speed);
    })();
  };
})();
