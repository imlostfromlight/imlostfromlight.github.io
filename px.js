/* shared pixel helpers */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* drifting / falling pixels on a canvas, stepped like an old sprite engine */
  window.pixelField = function (canvas, o) {
    o = Object.assign({ dir: 1, density: 0.00009, size: 6, fps: 14, trail: 0, min: 0.25, max: 1 }, o || {});
    const ctx = canvas.getContext('2d');
    let w, h, ps = [], last = 0, running = true, visible = true;
    const S = o.size;
    function init() {
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
      const n = Math.round(w * h * o.density);
      ps = [];
      for (let i = 0; i < n; i++) {
        const big = Math.random() < 0.18;
        ps.push({
          x: Math.floor(Math.random() * (w / S)) * S,
          y: Math.random() * h,
          s: big ? S * 2 : S,
          v: (0.35 + Math.random() * 1.6) * S * 0.45,
          a: o.min + Math.random() * (o.max - o.min)
        });
      }
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const y = Math.round(p.y / S) * S;
        ctx.fillStyle = 'rgba(255,255,255,' + p.a + ')';
        ctx.fillRect(p.x, y, p.s, p.s);
        for (let t = 1; t <= o.trail; t++) {
          ctx.fillStyle = 'rgba(255,255,255,' + (p.a * (1 - t / (o.trail + 1)) * 0.7) + ')';
          ctx.fillRect(p.x, y - o.dir * t * S, p.s, p.s);
        }
      }
    }
    function step() {
      for (const p of ps) {
        p.y += o.dir * p.v;
        if (o.dir > 0 && p.y > h + S * (o.trail + 2)) { p.y = -S * 2; p.x = Math.floor(Math.random() * (w / S)) * S; }
        if (o.dir < 0 && p.y < -S * (o.trail + 2)) { p.y = h + S * 2; p.x = Math.floor(Math.random() * (w / S)) * S; }
      }
      draw();
    }
    function frame(t) {
      if (!running) return;
      if (visible && t - last > 1000 / o.fps) { last = t; step(); }
      requestAnimationFrame(frame);
    }
    init();
    addEventListener('resize', init);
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
    if (reduce) { el.innerHTML = lines.map(l => l.html).join('<br>'); return; }
    let li = 0, ci = 0, out = '';
    const cur = '<span class="cur"></span>';
    (function tick() {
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
