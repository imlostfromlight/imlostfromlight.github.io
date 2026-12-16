/* style switcher (pixel / parallax), the painted backdrops and the parallax scroll itself */
(function () {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const buttons = [...document.querySelectorAll('.styleseg button')];
  const scenes = [...document.querySelectorAll('.scene')];
  const on = () => root.classList.contains('para-on');
  const clamp = v => Math.max(0, Math.min(1, v));
  let built = false, raf = 0, mx = 0, sets = [], start = 0, intro = 0;

  /* backdrops for ordinary sections and pages, far to near: [art or .class, class, motion, style]
     y: starts this many vh low and rises   z: grows towards the camera   x: follows the mouse (px)
     s: slides sideways (vw)   lift: flies up (vh) */
  const PINES = [['pine_l', 'near-l', { y: 8, z: .6, s: -14, x: 60 }], ['pine_r', 'near-r', { y: 8, z: .6, s: 14, x: 60 }]];
  const BRANCHES = [['branch_l', 'top-l', { z: .45, s: -12, x: 40, lift: 12 }], ['branch_r', 'top-r', { z: .45, s: 12, x: 40, lift: 12 }]];
  const toy = (art, left, top, lift, x) => [art, 'toy', { lift, x }, 'left:' + left + '%;top:' + top + '%'];
  const SCENERY = {
    dusk: [['.sun', '', { y: -22, x: 8 }], ['clouds', '', { y: -6, x: 16, s: -8 }], ['alatau_dusk', '', { y: 12, z: .12, x: 20 }],
      ['foothills', '', { y: 18, z: .2, x: 30 }], ['koktobe', 'kok', { y: 24, z: .34, x: 42 }], ['city_dusk', '', { y: 10, z: .4, x: 54 }], ...PINES],
    night: [['.moon', '', { y: -18, x: 8 }], ['clouds_night', '', { y: -8, x: 14, s: -8 }], ['alatau_night', '', { y: 18, z: .16, x: 20 }],
      ['city_night', '', { y: 26, z: .38, x: 40 }], toy('sym_tag', 80, 16, 30, 50), toy('sym_braces', 90, 52, 62, 76), toy('sym_prompt', 46, 8, 14, 36), ...PINES],
    gold: [['.sun', '', { y: -24, x: 8 }], ['clouds', '', { y: -8, x: 16, s: -8 }], ['alatau_dusk', '', { y: 16, z: .16, x: 22 }],
      ['foothills', '', { y: 26, z: .34, x: 40 }], toy('ball', 84, 14, 34, 66), toy('glove', 68, 7, 16, 40), toy('clap', 40, 9, 22, 34),
      toy('note', 90, 62, 66, 80), toy('mask', 4, 70, 52, 56), ...BRANCHES],
    day: [['clouds_day', '', { y: -8, x: 16, s: -8 }], ['alatau_day', '', { y: 16, z: .16, x: 24 }], ['autumn', 'trees', { y: 12, z: .34, x: 46 }], ...BRANCHES]
  };

  function build(host) {
    const name = host.dataset.scenery;
    const box = document.createElement('div'), view = document.createElement('div');
    box.className = 'scenery t-' + name + (host === document.body ? ' fixed' : '');
    box.setAttribute('aria-hidden', 'true');
    view.className = 'view';
    for (const [art, cls, move, style] of SCENERY[name]) {
      const plain = art[0] === '.';
      const el = document.createElement(plain ? 'div' : 'img');
      el.className = 'ly ' + (plain ? art.slice(1) : cls);
      if (!plain) { el.alt = ''; el.src = 'para/' + art + '.svg?v=3'; }
      if (style) el.style.cssText = style;
      for (const k in move) el.dataset[k] = move[k];
      view.append(el);
    }
    box.append(view);
    host.prepend(box);
  }

  function load() {
    if (built) return;
    built = true;
    document.querySelectorAll('[data-scenery]').forEach(build);
    document.querySelectorAll('.para img[data-src]').forEach(img => { img.src = img.dataset.src; });
    const num = (el, k) => +el.dataset[k] || 0;
    sets = [...document.querySelectorAll('.scene, .scenery')].map(box => ({
      box, layers: [...box.querySelectorAll('.ly')].map(el => ({ el, x: num(el, 'x'), y: num(el, 'y'), z: num(el, 'z'), s: num(el, 's'), lift: num(el, 'lift') }))
    }));
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { rootMargin: '20% 0px' });
    sets.forEach(s => io.observe(s.box));
  }

  /* 0 → 1 while the reader travels through a scene, a section or a whole page */
  function progress(box, r, vh) {
    if (box.classList.contains('scene')) return clamp(-r.top / (r.height - vh));
    if (box.classList.contains('fixed')) return Math.max(intro, clamp(scrollY / Math.max(1, root.scrollHeight - vh)));
    return clamp((vh - r.top) / (r.height + vh));
  }

  function frame(now) {
    raf = 0;
    if (!on() || reduce) return;
    const vh = window.innerHeight, vw = window.innerWidth;
    /* pages that barely scroll get a short camera push-in when they open */
    const opening = sets.some(s => s.box.classList.contains('fixed'));
    if (opening) {
      start = start || now;
      const t = clamp((now - start) / 2400);
      intro = .65 * (1 - Math.pow(1 - t, 3));
      if (t < 1) tick();
    }
    for (const set of sets) {
      const r = set.box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || !r.height) continue;
      const p = progress(set.box, r, vh);
      for (const l of set.layers) {
        const dx = mx * l.x + (p - .5) * l.s * vw / 100;
        const dy = ((1 - p) * l.y - p * l.lift) * vh / 100;
        l.el.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + (1 + p * l.z).toFixed(3) + ')';
      }
    }
  }
  function tick() { if (!raf) raf = requestAnimationFrame(frame); }

  /* on tall screens the person stands on top of the text card, so measure the cards */
  function measure() {
    if (!on()) return;
    scenes.forEach(s => s.querySelector('.pstage').style.setProperty('--card', s.querySelector('.card').offsetHeight + 'px'));
    tick();
  }

  /* keep the reader in the same section of "My life" when the style changes */
  const ids = ['hero', 'edu', 'school', 'code', 'hobbies', 'blog'];
  const sectionEl = id => document.getElementById(on() && ids.indexOf(id) < 3 ? 'p-' + id : id);
  function current() {
    let found = 'hero';
    for (const id of ids) if (sectionEl(id) && sectionEl(id).getBoundingClientRect().top <= window.innerHeight / 2) found = id;
    return found;
  }

  function setStyle(style, keep) {
    const here = keep && scenes.length ? current() : null;
    root.classList.toggle('para-on', style === 'parallax');
    try { localStorage.setItem('style', style); } catch (e) { /* private mode */ }
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.style === style));
    const edu = document.querySelector('.nav a[data-anchor="edu"]');
    if (edu) edu.href = style === 'parallax' ? '#p-edu' : '#edu';
    if (on()) { load(); measure(); }
    if (here) {
      const el = sectionEl(here);
      // on phones the pixel photo sticks above the text, so land the text below it
      const under = !on() && ids.indexOf(here) < 3 && matchMedia('(max-width: 860px)').matches;
      window.scrollTo({ top: here === 'hero' ? 0 : el.getBoundingClientRect().top + window.scrollY - (under ? window.innerHeight * 0.26 : 52), behavior: 'instant' });
    }
    dispatchEvent(new Event('resize'));   // the pixel stage re-measures itself
    tick();
  }

  buttons.forEach(b => b.addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.delete('style');
    history.replaceState(null, '', url);
    setStyle(b.dataset.style, true);
  }));
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', measure);
  addEventListener('langchange', measure);
  if (!reduce) {
    if (matchMedia('(pointer: fine)').matches) {
      addEventListener('mousemove', e => { mx = e.clientX / window.innerWidth - 0.5; tick(); }, { passive: true });
    } else {
      // phones: tilting the device moves the layers (where the browser reports it without asking)
      addEventListener('deviceorientation', e => { if (e.gamma !== null) { mx = Math.max(-.5, Math.min(.5, e.gamma / 45)); tick(); } }, { passive: true });
    }
  }
  if (document.fonts) document.fonts.ready.then(measure);

  setStyle(on() ? 'parallax' : 'pixel', false);
})();
