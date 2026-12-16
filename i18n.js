/* three languages: [English, Russian, Kazakh] */
(function () {
  const D = {
    t_home: ['Portfolio', 'Портфолио', 'Портфолио'],
    t_links: ['Links', 'Ссылки', 'Сілтемелер'],
    t_life: ['My life', 'Моя жизнь', 'Менің өмірім'],
    t_cv: ['CV', 'CV', 'CV'],

    menu: ['&lt; MENU', '&lt; МЕНЮ', '&lt; МӘЗІР'],
    nav_edu: ['EDU', 'УЧЁБА', 'ОҚУ'],
    nav_code: ['CODE', 'КОД', 'КОД'],
    nav_hob: ['HOBBIES', 'ХОББИ', 'ХОББИ'],
    nav_blog: ['BLOG', 'БЛОГ', 'БЛОГ'],
    st_pixel: ['PIXEL', 'ПИКСЕЛЬ', 'ПИКСЕЛЬ'],
    st_para: ['PARALLAX', 'ПАРАЛЛАКС', 'ПАРАЛЛАКС'],

    where: ['Almaty, Kazakhstan &middot; 20 y.o.', 'Алматы, Казахстан &middot; 20 лет', 'Алматы, Қазақстан &middot; 20 жас'],
    from: ['From Almaty, Kazakhstan. 20 years old, born in 2006.',
      'Я из Алматы, Казахстан. Мне 20 лет, 2006 года рождения.',
      'Алматыданмын, Қазақстан. Жасым <span style="white-space:nowrap">20-да</span>, 2006 жылы туғанмын.'],
    airole: ['AI&nbsp;Researcher', 'AI-исследователь', 'AI&nbsp;зерттеуші'],

    home_links: ['Links', 'Ссылки', 'Сілтемелер'],
    home_links_p: ['Only links. CV, social media, GitHub.', 'Только ссылки: CV, соцсети, GitHub.', 'Тек сілтемелер: CV, әлеуметтік желілер, GitHub.'],
    home_life: ['My life', 'Моя жизнь', 'Менің өмірім'],
    home_life_p: ['Education, code, sport, films. Scroll down.', 'Учёба, код, спорт, кино. Листай вниз.', 'Оқу, код, спорт, кино. Төмен қарай айналдыр.'],

    role_line: ['FDE / SWE / AI researcher', 'FDE / SWE / AI-исследователь', 'FDE / SWE / AI зерттеуші'],

    hello: ['HELLO, WORLD', 'ПРИВЕТ, МИР', 'СӘЛЕМ, ӘЛЕМ'],
    chip_ai: ['AI RESEARCHER', 'AI-ИССЛЕДОВАТЕЛЬ', 'AI ЗЕРТТЕУШІ'],
    chip_cyber: ['CYBERSECURITY DIPLOMA', 'ДИПЛОМ КИБЕРБЕЗОПАСНОСТИ', 'КИБЕРҚАУІПСІЗДІК ДИПЛОМЫ'],
    chip_army: ['RESERVE ARMY OFFICER', 'ОФИЦЕР ЗАПАСА', 'ЗАПАСТАҒЫ ОФИЦЕР'],
    hero_p: ['I build software, deploy it next to real customers and research AI. Cybersecurity graduate. Officer of the reserve. Hackathon winner.',
      'Разрабатываю софт, внедряю его рядом с реальными клиентами и исследую ИИ. Выпускник по кибербезопасности. Офицер запаса. Победитель хакатонов.',
      'Бағдарлама жасаймын, оны нақты клиенттердің қасында енгіземін және жасанды интеллектті зерттеймін. Киберқауіпсіздік түлегі. Запастағы офицер. Хакатон жеңімпазы.'],
    scroll: ['SCROLL', 'ЛИСТАЙ', 'ТӨМЕН'],

    edu_tag: ['// 01 EDUCATION', '// 01 ОБРАЗОВАНИЕ', '// 01 БІЛІМ'],
    cyber: ['Cybersecurity', 'Кибербезопасность', 'Киберқауіпсіздік'],
    edu_p: ['Astana IT University. Graduated with a diploma in Cybersecurity.',
      'Astana IT University. Диплом по специальности «Кибербезопасность».',
      'Astana IT University. «Киберқауіпсіздік» мамандығы бойынша диплом.'],
    sch_tag: ['// 02 EDUCATION', '// 02 ОБРАЗОВАНИЕ', '// 02 БІЛІМ'],
    sch_name: ['NSPhM', 'РФМШ', 'РФММ'],
    school: ['School', 'Школа', 'Мектеп'],
    sch_p: ['Where it started. School years and the olympiad programming team.',
      'Здесь всё началось. Школьные годы и команда по олимпиадному программированию.',
      'Бәрі осы жерден басталды. Мектеп жылдары және олимпиадалық бағдарламалау командасы.'],

    cap1: ['01 / ME', '01 / Я', '01 / МЕН'],
    cap2: ['02 / AITU - CYBERSECURITY DIPLOMA', '02 / AITU - ДИПЛОМ КИБЕРБЕЗОПАСНОСТИ', '02 / AITU - КИБЕРҚАУІПСІЗДІК ДИПЛОМЫ'],
    cap3: ['03 / NSPhM', '03 / РФМШ', '03 / РФММ'],

    code_h: ['Programming<br>&amp; experience', 'Программирование<br>и опыт', 'Бағдарламалау<br>және тәжірибе'],
    num_years: ['years of corporate development', 'года корпоративной разработки', 'жылдан астам корпоративтік әзірлеу'],
    olymp: ['OLYMPIAD', 'ОЛИМПИАДА', 'ОЛИМПИАДА'],
    olymp_s: ['school programming team', 'школьная команда программистов', 'мектептің бағдарламалау командасы'],
    term_years: ['3+ years', '3+ года', '3+ жыл'],
    term_team: ['programming team member', 'участник команды программистов', 'бағдарламалау командасының мүшесі'],
    d_job1: ['JUN 2026 - NOW', 'ИЮНЬ 2026 - СЕЙЧАС', 'МАУСЫМ 2026 - ҚАЗІР'],
    d_job2: ['DEC 2024 - NOW', 'ДЕК 2024 - СЕЙЧАС', 'ЖЕЛТОҚСАН 2024 - ҚАЗІР'],
    d_job3: ['DEC 2023 - DEC 2024', 'ДЕК 2023 - ДЕК 2024', 'ЖЕЛТОҚСАН 2023 - ЖЕЛТОҚСАН 2024'],
    m_job1: ['truemasters.kz, full-time', 'truemasters.kz, полная занятость', 'truemasters.kz, толық жұмыс күні'],
    m_job2: ['self-employed', 'самозанятость', 'өз бетімен жұмыс'],
    m_job3: ['Oysyn, part-time, Astana', 'Oysyn, частичная занятость, Астана', 'Oysyn, жартылай жұмыс күні, Астана'],
    stack: ['STACK', 'СТЕК', 'СТЕК'],
    wins: ['WINS', 'ПОБЕДЫ', 'ЖЕҢІСТЕР'],
    r1: ['1ST', '1-Е', '1-ОРЫН'],
    r2: ['2ND', '2-Е', '2-ОРЫН'],
    rw: ['WIN', 'ПРИЗ', 'ЖҮЛДЕ'],
    w_su: ['SU Game Jam 2021 - Best Junior Team', 'SU Game Jam 2021 - лучшая junior-команда', 'SU Game Jam 2021 - үздік жас команда'],

    hob_h: ['Hobbies', 'Хобби', 'Хобби'],
    sport: ['SPORT', 'СПОРТ', 'СПОРТ'],
    years10: ['YEARS', 'ЛЕТ', 'ЖЫЛ'],
    football: ['Football', 'Футбол', 'Футбол'],
    martial: ['Martial arts', 'Единоборства', 'Жекпе-жек'],
    creative: ['CREATIVE', 'ТВОРЧЕСТВО', 'ШЫҒАРМАШЫЛЫҚ'],
    producer: ['PRODUCER', 'ПРОДЮСЕР', 'ПРОДЮСЕР'],
    producer_s: ['Filming movies', 'Снимаю фильмы', 'Фильм түсіремін'],
    acting: ['ACTING', 'АКТЁРСТВО', 'АКТЕРЛІК'],
    acting_s: ['On stage and on camera', 'На сцене и в кадре', 'Сахнада да, кадрда да'],
    singing: ['SINGING', 'ПЕНИЕ', 'ӘН АЙТУ'],
    lala: ['La la la', 'Ля-ля-ля', 'Ля-ля-ля'],

    blog_h: ['My blog', 'Мой блог', 'Менің блогым'],
    blog_p: ['Everything I post lives here. Find me where you like.', 'Всё, что я публикую, — здесь. Найди меня, где удобно.', 'Жариялағанымның бәрі осында. Қалаған жерден тап.'],
    f_links: ['LINKS', 'ССЫЛКИ', 'СІЛТЕМЕЛЕР'],

    back: ['&lt; BACK', '&lt; НАЗАД', '&lt; АРТҚА'],
    print: ['PRINT / SAVE PDF', 'ПЕЧАТЬ / PDF', 'PDF САҚТАУ'],
    cv_role: ['FDE / SWE / AI RESEARCHER<br>CYBERSECURITY GRADUATE / RESERVE ARMY OFFICER',
      'FDE / SWE / AI-ИССЛЕДОВАТЕЛЬ<br>ВЫПУСКНИК ПО КИБЕРБЕЗОПАСНОСТИ / ОФИЦЕР ЗАПАСА',
      'FDE / SWE / AI ЗЕРТТЕУШІ<br>КИБЕРҚАУІПСІЗДІК ТҮЛЕГІ / ЗАПАСТАҒЫ ОФИЦЕР'],
    cv_where: ['Almaty, Kazakhstan &middot; born 2006 (20 y.o.)', 'Алматы, Казахстан &middot; 2006 г.р. (20 лет)', 'Алматы, Қазақстан &middot; 2006 ж.т. (20 жас)'],
    cv_exp: ['Experience', 'Опыт работы', 'Жұмыс тәжірибесі'],
    cv_w1: ['Full-time, Jun 2026 - present', 'Полная занятость, июнь 2026 - сейчас', 'Толық жұмыс күні, маусым 2026 - қазір'],
    cv_j2: ['Forward Deployed Engineer - self-employed', 'Forward Deployed Engineer - самозанятость', 'Forward Deployed Engineer - өз бетімен'],
    cv_w2: ['Dec 2024 - present', 'Декабрь 2024 - сейчас', 'Желтоқсан 2024 - қазір'],
    cv_w3: ['Part-time, Dec 2023 - Dec 2024, Astana', 'Частичная занятость, декабрь 2023 - декабрь 2024, Астана', 'Жартылай жұмыс күні, желтоқсан 2023 - желтоқсан 2024, Астана'],
    cv_sum: ['3+ years of corporate software development. Member of the school olympiad programming team.',
      '3+ года корпоративной разработки. Участник школьной команды по олимпиадному программированию.',
      '3+ жыл корпоративтік бағдарламалық әзірлеу. Мектептің олимпиадалық бағдарламалау командасының мүшесі.'],
    cv_edu: ['Education', 'Образование', 'Білімі'],
    cv_aitu: ['Diploma in Cybersecurity', 'Диплом по кибербезопасности', 'Киберқауіпсіздік дипломы'],
    cv_hack: ['Hackathons', 'Хакатоны', 'Хакатондар'],
    cv_h1: ['AIESEC 2026 - 1st place (Polka.ai)', 'AIESEC 2026 - 1 место (Polka.ai)', 'AIESEC 2026 - 1-орын (Polka.ai)'],
    cv_h2: ['Decentrathon 2025 - 2nd place', 'Decentrathon 2025 - 2 место', 'Decentrathon 2025 - 2-орын'],
    cv_h3: ['GameDev vs GovTech Hackathon (Terricon Valley), 2022 - 1st place', 'Хакатон GameDev vs GovTech (Terricon Valley), 2022 - 1 место', 'GameDev vs GovTech хакатоны (Terricon Valley), 2022 - 1-орын'],
    cv_h4: ['SU Game Jam 2021, Satpayev University - Best Junior Team', 'SU Game Jam 2021, Satpayev University - лучшая junior-команда', 'SU Game Jam 2021, Satpayev University - үздік жас команда'],
    cv_proj: ['Selected projects', 'Избранные проекты', 'Таңдаулы жобалар'],
    p_polka: ['ML for retail: product placement per store and sales forecasting, AIESEC 2026 winner', 'ML для ритейла: раскладка товаров по магазинам и прогноз продаж, победитель AIESEC 2026', 'Ритейлге арналған ML: дүкен бойынша тауар орналастыру және сатылымды болжау, AIESEC 2026 жеңімпазы'],
    p_one: ['e-signature and contracts platform (Django, ECP / SIGEX, SMS OTP, AI summaries)', 'платформа договоров и электронной подписи (Django, ЭЦП / SIGEX, SMS OTP, AI-резюме)', 'шарттар мен электрондық қолтаңба платформасы (Django, ЭЦҚ / SIGEX, SMS OTP, AI түйіндеме)'],
    p_deep: ['Deepfake Image Detector', 'Детектор дипфейк-изображений', 'Дипфейк суреттерді анықтағыш'],
    p_arp: ['ARP spoofing detection', 'обнаружение ARP-спуфинга', 'ARP-спуфингті анықтау'],
    p_qr: ['Malicious QR code detection', 'Обнаружение вредоносных QR-кодов', 'Зиянды QR-кодтарды анықтау'],
    cv_skills: ['Skills', 'Навыки', 'Дағдылар'],
    cv_skills_p: ['Python, Django, REST APIs, JavaScript, TypeScript, HTML/CSS, Dart, SQL, AI / ML, LLM apps, pentesting, Git.',
      'Python, Django, REST API, JavaScript, TypeScript, HTML/CSS, Dart, SQL, AI / ML, LLM-приложения, пентест, Git.',
      'Python, Django, REST API, JavaScript, TypeScript, HTML/CSS, Dart, SQL, AI / ML, LLM қосымшалары, пентест, Git.'],
    cv_other: ['Other', 'Другое', 'Басқа'],
    cv_other_p: ['Reserve army officer. Football 10+ years, martial arts 5 years. Film producer, actor, singer.',
      'Офицер запаса. Футбол 10+ лет, единоборства 5 лет. Продюсер фильмов, актёр, певец.',
      'Запастағы офицер. Футбол 10+ жыл, жекпе-жек 5 жыл. Фильм продюсері, актер, әнші.']
  };

  const LANGS = ['en', 'ru', 'kz'];
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  let lang = new URLSearchParams(location.search).get('lang') || store.get('lang');
  if (!LANGS.includes(lang)) lang = 'en';
  window.T = k => D[k] ? D[k][LANGS.indexOf(lang)] : k;

  function apply() {
    document.documentElement.lang = lang === 'kz' ? 'kk' : lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = T(el.dataset.i18n); });
    const t = document.documentElement.dataset.title;
    if (t) document.title = T(t) + ' - Nadyrkhan Shyntemir';
    document.querySelectorAll('.langseg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  }

  document.querySelectorAll('.langseg').forEach(seg => {
    seg.innerHTML = LANGS.map(l => '<button type="button" data-lang="' + l + '">' + l.toUpperCase() + '</button>').join('');
    seg.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      lang = b.dataset.lang;
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
      store.set('lang', lang);
      apply();
      dispatchEvent(new Event('langchange'));
    });
  });
  apply();
})();
