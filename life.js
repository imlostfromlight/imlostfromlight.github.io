/* scroll-driven pixel morph: hero -> AITU -> NSPhM */
(function () {
  const N = PIX.n;
  const LV = [0, 70, 140, 205, 255];
  const COL = LV.map(v => 'rgb(' + v + ',' + v + ',' + v + ')');
  const names = ['hero', 'aitu', 'school'];
  const labels = ['01 / ME', '02 / AITU - CYBERSECURITY DIPLOMA', '03 / NSPhM'];

  // per image: tile indices grouped by gray level (level 0 = black = background, skipped)
  const layers = names.map(k => {
    const s = PIX[k], by = [[], [], [], [], []];
    for (let i = 0; i < N * N; i++) by[+s[i]].push(i);
    return by;
  });

  // deterministic randomness so the swarm looks the same every visit
  let seed = 20260612;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const D = new Float32Array(N * N), OX = new Float32Array(N * N), OY = new Float32Array(N * N), IX = new Float32Array(N * N), IY = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) {
    D[i] = rnd();
    OX[i] = (rnd() - 0.3) * 1.0;   // leaving tiles drift up and to the right
    OY[i] = (rnd() - 0.8) * 1.0;
    IX[i] = (rnd() - 0.7) * 1.0;   // arriving tiles come from below left
    IY[i] = (rnd() - 0.2) * 1.0;
  }

  const canvas = document.getElementById('stage');
  const cap = document.getElementById('cap');
  const ctx = canvas.getContext('2d');
  const secs = [...document.querySelectorAll('.texts section')];
  const MARGIN = 0.3;
  let S = 0, tile = 0, off = 0, dpr = 1;
  let target = 0, cur = 0, raf = 0, lastLabel = -1;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function resize() {
    const frame = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    S = frame.width;
    const m = Math.round(S * MARGIN);
    const full = S + 2 * m;
    canvas.style.width = canvas.style.height = full + 'px';
    canvas.style.left = canvas.style.top = -m + 'px';
    canvas.width = canvas.height = Math.round(full * dpr);
    tile = S * dpr / N;
    off = m * dpr;
    draw(cur);
  }

  function draw(P) {
    const k = clamp(Math.floor(P), 0, names.length - 2);
    const t = clamp(P - k, 0, 1);
    const A = layers[k], B = layers[k + 1];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const fly = S * dpr;
    for (let lv = 1; lv <= 4; lv++) {
      ctx.fillStyle = COL[lv];
      // leaving tiles
      const a = A[lv];
      for (let j = 0; j < a.length; j++) {
        const i = a[j];
        const loc = clamp((t - D[i] * 0.6) / 0.4, 0, 1);
        const x = off + (i % N) * tile, y = off + ((i / N) | 0) * tile;
        if (loc === 0) { ctx.fillRect(Math.round(x), Math.round(y), Math.round(x + tile) - Math.round(x), Math.round(y + tile) - Math.round(y)); continue; }
        if (loc >= 1) continue;
        const e = ease(loc), sz = tile * (1 - 0.6 * e);
        ctx.fillRect(Math.round(x + (tile - sz) / 2 + OX[i] * fly * e), Math.round(y + (tile - sz) / 2 + OY[i] * fly * e), Math.ceil(sz), Math.ceil(sz));
      }
      // arriving tiles
      const b = B[lv];
      for (let j = 0; j < b.length; j++) {
        const i = b[j];
        const loc = clamp((t - D[i] * 0.6) / 0.4, 0, 1);
        if (loc === 0) continue;
        const x = off + (i % N) * tile, y = off + ((i / N) | 0) * tile;
        if (loc >= 1) { ctx.fillRect(Math.round(x), Math.round(y), Math.round(x + tile) - Math.round(x), Math.round(y + tile) - Math.round(y)); continue; }
        const e = ease(loc), sz = tile * (0.4 + 0.6 * e), r = 1 - e;
        ctx.fillRect(Math.round(x + (tile - sz) / 2 + IX[i] * fly * r), Math.round(y + (tile - sz) / 2 + IY[i] * fly * r), Math.ceil(sz), Math.ceil(sz));
      }
    }
    const idx = clamp(Math.round(P), 0, names.length - 1);
    if (idx !== lastLabel) { lastLabel = idx; cap.textContent = labels[idx]; }
  }

  function readTarget() {
    const vh = window.innerHeight;
    let P = 0;
    for (let i = 1; i < secs.length; i++) {
      const top = secs[i].getBoundingClientRect().top;
      P += clamp((vh * 0.95 - top) / (vh * 0.68), 0, 1);
    }
    return P;
  }

  function loop() {
    raf = 0;
    const d = target - cur;
    cur = Math.abs(d) < 0.0008 ? target : cur + d * 0.16;
    draw(cur);
    if (cur !== target) raf = requestAnimationFrame(loop);
  }
  function onScroll() { target = readTarget(); if (!raf) raf = requestAnimationFrame(loop); }

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { resize(); onScroll(); });
  resize();
  target = cur = readTarget();
  draw(cur);

  /* programming block: terminal + pixel rain */
  const term = document.getElementById('term');
  if (term) {
    const to = new IntersectionObserver(es => {
      if (es[0].isIntersecting) {
        to.disconnect();
        typeLines(term, [
          { html: '<span class="p">&gt;</span> whoami' },
          { html: 'fde / swe / ai researcher', instant: true },
          { html: '<span class="p">&gt;</span> experience --corporate' },
          { html: '4+ years', instant: true },
          { html: '<span class="p">&gt;</span> olympiad --school' },
          { html: 'programming team member', instant: true },
          { html: '<span class="p">&gt;</span> stack --list' }
        ], 38);
      }
    }, { threshold: 0.5 });
    to.observe(term);
  }
  const rain = document.getElementById('rain');
  if (rain) pixelField(rain, { dir: 1, density: 0.00006, size: 8, fps: 12, trail: 3, min: 0.12, max: 0.55 });
})();
