/* scroll-driven pixel morph: hero -> AITU -> NSPhM
   Rendered with WebGL (all ~10k tiles in one draw call, animated in the vertex shader).
   Falls back to a 2D canvas if WebGL is not available. */
(function () {
  /* two data sets: PIX (112x112, phones / 2D fallback) and PIXH (224x224, loaded on demand for big frames) */
  let SRC = PIX, N = PIX.n;
  const LV = [0, 70, 140, 205, 255];
  const COL = LV.map(v => 'rgb(' + v + ',' + v + ',' + v + ')');
  const names = ['hero', 'aitu', 'school'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // deterministic randomness so the swarm looks the same every visit
  let seed = 20260612;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let D, OX, OY, IX, IY;
  function setData(d) {
    SRC = d; N = d.n; seed = 20260612;
    D = new Float32Array(N * N); OX = new Float32Array(N * N); OY = new Float32Array(N * N); IX = new Float32Array(N * N); IY = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      D[i] = rnd();
      OX[i] = (rnd() - 0.3) * 1.0;   // leaving tiles drift up and to the right
      OY[i] = (rnd() - 0.8) * 1.0;
      IX[i] = (rnd() - 0.7) * 1.0;   // arriving tiles come from below left
      IY[i] = (rnd() - 0.2) * 1.0;
    }
  }
  setData(PIX);

  const canvas = document.getElementById('stage');
  const cap = document.getElementById('cap');
  const secs = [...document.querySelectorAll('.texts section')];
  const MARGIN = 0.3;
  let S = 0, Sd = 0, tile = 0, off = 0, dpr = 1;   // S: frame css px, Sd: frame device px
  let target = 0, cur = 0, raf = 0, lastLabel = -1, lastT = 0;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------------- WebGL renderer ---------------- */
  const VS = [
    'attribute vec4 a0;', // corner.xy, cell.xy
    'attribute vec4 a1;', // delay, gray
    'attribute vec4 a2;', // leave vec, arrive vec
    'uniform float uT, uMode, uTile, uOff, uFly, uCanvas;',
    'varying float vG;',
    'float ease(float t){ if (t < .5) return 4.*t*t*t; float u = 2. - 2.*t; return 1. - u*u*u*.5; }',
    'void main(){',
    '  vec2 corner = a0.xy;',
    '  vec2 base = uOff + a0.zw * uTile;',
    '  float loc = clamp((uT - a1.x * .6) / .4, 0., 1.);',
    '  bool leave = uMode < .5;',
    '  bool dead = leave ? loc >= 1. : loc <= 0.;',
    '  bool still = leave ? loc <= 0. : loc >= 1.;',
    '  vec2 p;',
    '  if (still) {',
    '    vec2 lo = floor(base + .5), hi = floor(base + uTile + .5);',
    '    p = lo + corner * (hi - lo);',
    '  } else {',
    '    float e = ease(loc);',
    '    float sz = leave ? uTile * (1. - .6 * e) : uTile * (.4 + .6 * e);',
    '    vec2 mv = leave ? a2.xy * uFly * e : a2.zw * uFly * (1. - e);',
    '    vec2 pos = floor(base + (uTile - sz) * .5 + mv + .5);',
    '    p = pos + corner * ceil(sz);',
    '  }',
    '  vec2 c = p / uCanvas * 2. - 1.;',
    '  gl_Position = dead ? vec4(2., 2., 0., 1.) : vec4(c.x, -c.y, 0., 1.);',
    '  vG = a1.y;',
    '}'
  ].join('\n');
  const FS = 'precision mediump float; varying float vG; void main(){ gl_FragColor = vec4(vG, vG, vG, 1.); }';

  const CORNERS = [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1];
  let gl = null, prog = null, bufs = null, U = null;

  function buildBuffers() {
    return names.map(k => {
      const s = SRC[k];
      let cnt = 0;
      for (let i = 0; i < N * N; i++) if (s[i] !== '0') cnt++;
      const data = new Float32Array(cnt * 6 * 12);
      let o = 0;
      for (let lv = 1; lv <= 4; lv++) {            // brighter tiles are drawn last (on top)
        for (let i = 0; i < N * N; i++) {
          if (+s[i] !== lv) continue;
          const col = i % N, row = (i / N) | 0;
          for (let v = 0; v < 6; v++) {
            data[o++] = CORNERS[v * 2]; data[o++] = CORNERS[v * 2 + 1]; data[o++] = col; data[o++] = row;
            data[o++] = D[i]; data[o++] = LV[lv] / 255; data[o++] = 0; data[o++] = 0;
            data[o++] = OX[i]; data[o++] = OY[i]; data[o++] = IX[i]; data[o++] = IY[i];
          }
        }
      }
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return { buf, count: cnt * 6 };
    });
  }

  function initGL() {
    try {
      const g = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false })
             || canvas.getContext('experimental-webgl');
      if (!g) return false;
      const sh = (type, src) => {
        const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s);
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));
        return s;
      };
      const p = g.createProgram();
      g.attachShader(p, sh(g.VERTEX_SHADER, VS));
      g.attachShader(p, sh(g.FRAGMENT_SHADER, FS));
      g.bindAttribLocation(p, 0, 'a0'); g.bindAttribLocation(p, 1, 'a1'); g.bindAttribLocation(p, 2, 'a2');
      g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
      g.useProgram(p);
      gl = g; prog = p;
      U = {};
      ['uT', 'uMode', 'uTile', 'uOff', 'uFly', 'uCanvas'].forEach(n => { U[n] = g.getUniformLocation(p, n); });
      g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.enableVertexAttribArray(2);
      g.clearColor(0, 0, 0, 0);
      bufs = null;
      swapBuffers();
      return true;
    } catch (e) {
      console.warn('WebGL unavailable, using 2D fallback:', e);
      gl = null;
      return false;
    }
  }

  function swapBuffers() {
    if (bufs) bufs.forEach(b => gl.deleteBuffer(b.buf));
    bufs = buildBuffers();
  }

  function bind(b) {
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 48, 0);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 48, 16);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 32);
  }

  function drawGL(P) {
    const k = clamp(Math.floor(P), 0, names.length - 2);
    const t = clamp(P - k, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uT, t);
    if (t < 1) { bind(bufs[k]); gl.uniform1f(U.uMode, 0); gl.drawArrays(gl.TRIANGLES, 0, bufs[k].count); }
    if (t > 0) { bind(bufs[k + 1]); gl.uniform1f(U.uMode, 1); gl.drawArrays(gl.TRIANGLES, 0, bufs[k + 1].count); }
  }

  /* ---------------- 2D fallback ---------------- */
  let ctx = null, layers = null;
  function initFallback() {
    ctx = canvas.getContext('2d');
    buildLayers();
  }
  function buildLayers() {
    layers = names.map(k => {
      const s = SRC[k], by = [[], [], [], [], []];
      for (let i = 0; i < N * N; i++) by[+s[i]].push(i);
      return by;
    });
  }
  function draw2d(P) {
    const k = clamp(Math.floor(P), 0, names.length - 2);
    const t = clamp(P - k, 0, 1);
    const A = layers[k], B = layers[k + 1];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const fly = Sd;
    for (let lv = 1; lv <= 4; lv++) {
      ctx.fillStyle = COL[lv];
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
  }

  /* ---------------- shared ---------------- */
  function draw(P) {
    if (gl) drawGL(P); else if (ctx) draw2d(P);   // neither while a lost WebGL context is being restored
    const idx = clamp(Math.round(P), 0, names.length - 1);
    if (idx !== lastLabel) { lastLabel = idx; cap.textContent = T('cap' + (idx + 1)); }
  }

  // the fine 224x224 set is only fetched for big frames (laptops/desktops) and only when WebGL can draw it
  let hiState = 0;   // 0 = not requested, 1 = loading, 2 = loaded, 3 = failed
  function loadHi() {
    if (hiState) return;
    hiState = 1;
    const s = document.createElement('script');
    s.src = 'pix-hi.js?v=3';
    s.onload = () => { hiState = window.PIXH ? 2 : 3; resize(); onScroll(); };
    s.onerror = () => { hiState = 3; };
    document.head.appendChild(s);
  }

  function resize() {
    if (document.documentElement.classList.contains('para-on')) return;   // stage is hidden
    const el = canvas.parentElement;
    el.style.width = '';                                   // let CSS size the frame, then measure it
    const natural = el.getBoundingClientRect().width;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const big = natural > 300;
    if (gl && big) loadHi();
    const want = (gl && big && hiState === 2) ? PIXH : PIX;
    if (want !== SRC) {
      setData(want);
      if (gl) swapBuffers(); else if (ctx) buildLayers();
    }
    // make one tile an exact whole number of device pixels (even tiles instead of 4px/5px mixes),
    // by nudging the frame size by at most 8%
    let dev = natural * dpr;
    const kf = dev / N, k = Math.round(kf);
    if (k >= 2 && Math.abs(k / kf - 1) <= 0.08) {
      dev = k * N;
      el.style.width = (dev / dpr) + 'px';
    } else dev = Math.round(dev);
    Sd = dev; S = dev / dpr;
    const md = Math.round(Sd * MARGIN);                    // canvas margin, in whole device pixels
    canvas.width = canvas.height = Sd + 2 * md;
    canvas.style.width = canvas.style.height = (canvas.width / dpr) + 'px';
    canvas.style.left = canvas.style.top = (-md / dpr) + 'px';
    tile = Sd / N;
    off = md;
    if (gl) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(U.uTile, tile);
      gl.uniform1f(U.uOff, off);
      gl.uniform1f(U.uFly, Sd);
      gl.uniform1f(U.uCanvas, canvas.width);
    }
    draw(cur);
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

  // scroll only schedules a frame; layout is read and drawing happens once per frame
  function loop(now) {
    raf = 0;
    target = readTarget();
    const dt = lastT ? Math.min(64, now - lastT) : 16;
    lastT = now;
    const d = target - cur;
    cur = (reduce || Math.abs(d) < 0.0008) ? target : cur + d * (1 - Math.exp(-dt / 45));
    draw(cur);
    if (cur !== target) raf = requestAnimationFrame(loop); else lastT = 0;
  }
  function onScroll() { if (!raf && !document.documentElement.classList.contains('para-on')) raf = requestAnimationFrame(loop); }

  if (!initGL()) initFallback();
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; });
  canvas.addEventListener('webglcontextrestored', () => { if (initGL()) resize(); });

  let rt = 0;
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); onScroll(); }, 80); });
  addEventListener('langchange', () => { lastLabel = -1; draw(cur); });
  cur = target = readTarget();
  resize();

  /* programming block: terminal + pixel rain */
  const term = document.getElementById('term');
  if (term) {
    let typed = false;
    const type = () => typeLines(term, [
      { html: '<span class="p">&gt;</span> whoami' },
      { html: T('role_line').toLowerCase(), instant: true },
      { html: '<span class="p">&gt;</span> experience --corporate' },
      { html: T('term_years'), instant: true },
      { html: '<span class="p">&gt;</span> olympiad --school' },
      { html: T('term_team'), instant: true },
      { html: '<span class="p">&gt;</span> stack --list' }
    ], 38);
    const to = new IntersectionObserver(es => {
      if (es[0].isIntersecting) { to.disconnect(); typed = true; type(); }
    }, { threshold: 0.5 });
    to.observe(term);
    addEventListener('langchange', () => { if (typed) type(); });
  }
  const rain = document.getElementById('rain');
  if (rain) pixelField(rain, { dir: 1, density: 0.00006, size: 8, fps: 12, trail: 3, min: 0.12, max: 0.55 });
})();
