/* language switch: the HTML holds one language, window.DICT = { ru: {key: html}, ... } holds the others */
(function () {
  const root = document.documentElement;
  const base = root.lang === 'kk' ? 'kz' : root.lang;
  const els = [...document.querySelectorAll('[data-i18n]')];
  const own = els.map(el => el.innerHTML);
  const ownTitle = document.title;
  const LANGS = ['en', 'ru', 'kz'];
  const get = () => { try { return localStorage.getItem('lang'); } catch (e) { return null; } };
  let lang = new URLSearchParams(location.search).get('lang') || get()
    || { ru: 'ru', kk: 'kz', en: 'en' }[(navigator.language || '').slice(0, 2)] || base;
  if (!LANGS.includes(lang)) lang = base;

  const box = document.querySelector('.langs');
  box.innerHTML = LANGS.map(l => '<button type="button" data-lang="' + l + '">' + l.toUpperCase() + '</button>').join('');

  function apply() {
    const d = (window.DICT || {})[lang] || {};
    root.lang = lang === 'kz' ? 'kk' : lang;
    els.forEach((el, i) => { el.innerHTML = d[el.dataset.i18n] ?? own[i]; });
    document.title = d._title || ownTitle;
    box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    document.querySelectorAll('[data-cv]').forEach(a => { a.href = 'Shyntemir-Nadyrkhan-CV' + ({ ru: '-RU', kz: '-KZ' }[lang] || '') + '.pdf'; });
    document.querySelectorAll('[data-ph]').forEach(el => { el.placeholder = d[el.dataset.ph] ?? el.getAttribute('data-own'); });
  }

  document.querySelectorAll('[data-ph]').forEach(el => el.setAttribute('data-own', el.placeholder));
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    lang = b.dataset.lang;
    try { localStorage.setItem('lang', lang); } catch (err) { /* private mode */ }
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    apply();
  });
  apply();
})();
