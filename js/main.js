/* Сценарий открытки: конверт → обложка → календарь → письмо → альбом → «спасибо» → ёлка → телевизор и куранты. */
(function () {
  'use strict';
  const C = window.CONTENT, A = window.ART, S = window.SND;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 60) : ms));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  /* ================= Тексты ================= */
  function fillTexts() {
    $$('.js-son').forEach((n) => (n.textContent = C.sonName));
    $$('.js-parents').forEach((n) => (n.textContent = C.parents));
    $('.js-to').textContent = C.parentsDative;
    $('.js-from').textContent = C.sonName;
    $('.js-pm-city').textContent = `${C.city.toUpperCase()} · ПОЧТАМТ · ${C.city.toUpperCase()} ·`;
    $('.js-letter-title').textContent = C.letterTitle;
    $('.js-letter-sign').textContent = C.letterSign;
    $('.js-toast').textContent = C.toast;
    $('.js-gift-title').textContent = C.gift.title;
    $('.js-gift-text').textContent = C.gift.text;
    document.title = `С Новым ${C.year} годом, ${C.parents.toLowerCase()}!`;
  }

  /* ================= Иллюстрации ================= */
  const TREE = { cx: 200, top: 44, bottom: 458, width: 176, tiers: 6, seed: 21 };
  function drawArt() {
    // обложка
    const coverFir = { cx: 200, top: 62, bottom: 472, width: 140, tiers: 7, seed: 4 };
    A.city($('.js-city'), { width: 400, ground: 300, minH: 110, maxH: 260, fill: '#F2E6CC', litColor: '#D4A63A', darkColor: '#22201D', lit: 0.32, seed: 12 });
    A.swirls($('.js-swirls'));
    $('.js-cover-fir').setAttribute('d', A.firPath(coverFir));
    A.garlandOn($('.js-cover-garland'), coverFir, '#F2E6CC');
    // конверт
    A.city($('.js-mini-city'), { width: 120, ground: 120, minH: 30, maxH: 70, fill: '#2A4060', litColor: '#F2C14E', darkColor: '#1C2F4A', lit: 0.4, seed: 3 });
    $('.js-mini-fir').setAttribute('d', A.firPath({ cx: 60, top: 22, bottom: 116, width: 34, tiers: 4, seed: 2 }));
    $('.js-stamp-fir').setAttribute('d', A.firPath({ cx: 42, top: 34, bottom: 76, width: 22, tiers: 3, seed: 8 }));
    A.perforation($('.js-perf'), 84, 104, 3, 8);
    A.postIndex($('.js-index'), '010127');
    // комната
    A.city($('.js-room-city'), { width: 400, ground: 300, minH: 90, maxH: 220, fill: '#2A4060', roofSnow: '#E8F0F7', litColor: '#F2C14E', darkColor: '#1E3150', lit: 0.45, seed: 31 });
    // ёлка
    $('.js-tree-fir').setAttribute('d', A.firPath(TREE));
    $('.js-tree-fir-hi').setAttribute('d', A.firHighlight(TREE));
    A.firSnow($('.js-tree-snow'), TREE);
    A.lightsOn($('.js-lights'), TREE);
    // звёзды в телевизоре
    const r = A.rng(77), sg = $('.js-tv-stars');
    for (let i = 0; i < 40; i++) A.node('circle', { cx: (r() * 320).toFixed(1), cy: (r() * 150).toFixed(1), r: (r() * 1.2 + .3).toFixed(2), opacity: (.4 + r() * .6).toFixed(2) }, sg);
  }

  /* ================= Вступление: конверт ================= */
  function intro() {
    const intro = $('#intro'), env = $('#envelope');
    let opened = false;
    async function open(withSound) {
      if (opened) return; opened = true;
      S.setSfx(withSound);
      if (withSound) { S.startMusic(C.music); setMusicUI(true); }
      setSfxUI(withSound);
      S.sfx.rip();
      env.classList.add('is-cut');
      await wait(650); S.sfx.paper(); env.classList.add('is-out');
      await wait(1300); intro.classList.add('is-leaving');
      document.body.classList.remove('is-locked');
      $('#main').removeAttribute('aria-hidden');
      $('.garland').hidden = false; $('.dock').hidden = false;
      await wait(500); intro.classList.add('is-gone');
      window.scrollTo(0, 0);
      $('#cover-title').setAttribute('tabindex', '-1'); $('#cover-title').focus({ preventScroll: true });
      await wait(400); intro.hidden = true;
    }
    $('#open-sound').addEventListener('click', () => open(true));
    $('#open-quiet').addEventListener('click', () => open(false));

    // Замок до полуночи (по Екатеринбургу). ?preview — открыть сразу.
    const at = C.unlockAt ? Date.parse(C.unlockAt) : 0;
    const preview = new URLSearchParams(location.search).has('preview');
    if (!at || preview || Date.now() >= at) return;
    const seal = $('#seal'), acts = $('.intro__actions'), hint = $('.intro__hint');
    seal.hidden = false; acts.hidden = true; hint.hidden = true;
    let touched = false;
    const touch = () => { touched = true; S.unlock(); seal.classList.add('is-armed'); };
    intro.addEventListener('pointerdown', touch, { once: true });
    const pad = (n) => String(n).padStart(2, '0');
    const H = $('.js-h', seal), M = $('.js-m', seal), Sx = $('.js-s', seal);
    const tick = () => {
      const left = Math.max(0, at - Date.now()), t = Math.ceil(left / 1000);
      H.textContent = pad(Math.floor(t / 3600)); M.textContent = pad(Math.floor(t / 60) % 60); Sx.textContent = pad(t % 60);
      seal.classList.toggle('is-close', t <= 60);
      if (left > 0) return setTimeout(tick, (left % 1000) || 1000);
      seal.classList.add('is-done'); $('.seal__label', seal).textContent = 'С Новым годом!';
      if (touched) { S.setSfx(true); S.sfx.chime(); }
      setTimeout(() => open(touched), 1800);
    };
    tick();
  }

  /* ================= Гирлянда-навигация ================= */
  function garland() {
    const list = $('.garland__list'), colors = ['#E2463C', '#F2C14E', '#4E8FD1', '#5FB36A'];
    const secs = $$('[data-chapter]');
    const bulbs = secs.map((s, i) => {
      const li = el('li'), a = el('a', 'garland__bulb');
      a.href = '#' + s.id; a.style.setProperty('--c', colors[i % 4]);
      a.setAttribute('aria-label', `Глава: ${s.dataset.chapter}`);
      a.append(el('i'), el('span', 'garland__tip', s.dataset.chapter));
      li.append(a); list.append(li); return a;
    });
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (!e.isIntersecting) return;
        const idx = secs.indexOf(e.target);
        bulbs.forEach((b, i) => { b.classList.toggle('is-lit', i <= idx); b.classList.toggle('is-current', i === idx); b.toggleAttribute('aria-current', i === idx); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    secs.forEach((s) => io.observe(s));
  }

  function reveals() {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    $$('.reveal, .reveal-fade').forEach((n) => io.observe(n));
  }

  /* ================= Глава I: отрывной календарь ================= */
  const MONTHS_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MONTHS_N = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const WD = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  const HOLIDAYS = ['0-1', '0-7', '1-23', '2-8', '4-1', '4-9', '5-12', '10-4', '11-31'];
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };

  function calendar() {
    const stack = $('#cal-stack');
    const items = C.calendar.map((s) => ({ ...s, y: C.year - 1 }));
    items.push({ day: 1, month: 'января', y: C.year, title: 'С Новым годом!', text: 'Первый листок нового года. Пусть и остальные 364 будут такими же счастливыми!', fact: 'Самый важный факт: я вас люблю.', final: true });
    const sheets = items.map((s, i) => {
      const m = Math.max(0, MONTHS_G.indexOf(String(s.month).toLowerCase()));
      const date = new Date(s.y, m, s.day);
      const doy = Math.round((date - new Date(s.y, 0, 1)) / 864e5) + 1;
      const daysInYear = (new Date(s.y, 11, 31) - new Date(s.y, 0, 1)) / 864e5 + 1;
      const left = daysInYear - doy;
      const red = date.getDay() === 0 || HOLIDAYS.includes(`${m}-${s.day}`);
      const sh = el('div', 'sheet' + (red ? ' sheet--red' : '') + (s.final ? ' sheet--final' : ''));
      sh.style.zIndex = items.length - i;
      sh.setAttribute('role', 'group');
      sh.setAttribute('aria-label', `Листок ${s.day} ${MONTHS_G[m]} ${s.y}`);
      const inner = el('div', 'sheet__inner'), front = el('div', 'sheet__face'), back = el('div', 'sheet__face sheet__back');
      front.append(el('span', 'sheet__month', MONTHS_N[m] + (s.final ? ' ' + s.y : '')), el('span', 'sheet__day', s.day), el('span', 'sheet__wd', WD[date.getDay()]));
      const ph = el('div', 'sheet__photo' + (s.photo ? '' : ' sheet__photo--empty'));
      if (s.photo) { ph.style.backgroundImage = `url("${s.photo}")`; ph.style.backgroundPosition = s.pos || 'center 30%'; ph.setAttribute('role', 'img'); ph.setAttribute('aria-label', s.title); }
      front.append(ph, el('h3', 'sheet__title', s.title), el('p', 'sheet__text', s.text));
      const meta = el('div', 'sheet__meta');
      meta.append(el('span', '', `${doy}-й день года`), el('span', '', left ? `до Нового года ${left} ${plural(left, 'день', 'дня', 'дней')}` : 'завтра — Новый год!'));
      if (s.final) meta.lastChild.textContent = `впереди ${left} ${plural(left, 'день', 'дня', 'дней')}`;
      front.append(meta);
      back.append(el('span', 'sheet__back-kicker', 'На обороте'), el('p', 'sheet__fact', s.fact || ''));
      inner.append(front, back); sh.append(inner); stack.append(sh);
      return sh;
    });

    let cur = 0;
    const tearBtn = $('#cal-tear'), flipBtn = $('#cal-flip'), resetBtn = $('#cal-reset'), count = $('#cal-count');
    function update() {
      const last = cur >= sheets.length - 1;
      sheets.forEach((s, i) => { s.toggleAttribute('inert', i !== cur); s.setAttribute('aria-hidden', i !== cur); });
      stack.style.setProperty('--thick', Math.max(2, (sheets.length - cur) * 2) + 'px');
      count.textContent = last ? 'Наступил 2027-й!' : `Листок ${cur + 1} из ${sheets.length - 1}`;
      tearBtn.textContent = last ? 'Читать письмо' : 'Оторвать листок';
      resetBtn.hidden = cur === 0;
      flipBtn.setAttribute('aria-pressed', 'false');
    }
    function tear(dir) {
      if (cur >= sheets.length - 1) { $('#letter').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
      const s = sheets[cur];
      const d = dir || (Math.random() < 0.5 ? -1 : 1);
      s.style.setProperty('--tx', d * (60 + Math.random() * 80) + 'px');
      s.style.setProperty('--rot', d * (10 + Math.random() * 16) + 'deg');
      s.style.transform = '';
      s.classList.remove('is-flipped');
      s.classList.add('is-torn');
      S.sfx.rip();
      cur++; update();
      if (cur === sheets.length - 1) { S.sfx.sparkle(); }
    }
    tearBtn.addEventListener('click', () => tear());
    flipBtn.addEventListener('click', () => {
      const s = sheets[cur]; const on = !s.classList.contains('is-flipped');
      s.classList.toggle('is-flipped', on); flipBtn.setAttribute('aria-pressed', on); S.sfx.paper();
    });
    resetBtn.addEventListener('click', () => { sheets.forEach((s) => s.classList.remove('is-torn', 'is-flipped')); cur = 0; update(); S.sfx.paper(); });

    // жест «смахнуть листок»
    let sx = 0, sy = 0, drag = false, target = null;
    stack.addEventListener('pointerdown', (e) => {
      target = sheets[cur]; if (!target || cur >= sheets.length - 1) return;
      sx = e.clientX; sy = e.clientY; drag = true; target.style.transition = 'none';
    });
    stack.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - sx, dy = Math.min(0, e.clientY - sy);
      if (Math.abs(dx) > 8) target.style.transform = `translate(${dx * 0.6}px, ${dy * 0.4}px) rotate(${dx * 0.04}deg)`;
    });
    const end = (e) => {
      if (!drag) return; drag = false;
      const dx = e.clientX - sx;
      target.style.transition = '';
      if (Math.abs(dx) > 70) tear(Math.sign(dx)); else target.style.transform = '';
    };
    stack.addEventListener('pointerup', end); stack.addEventListener('pointercancel', end);
    function fit() {
      stack.style.height = '0px';
      const h = Math.max(...$$('.sheet__face', stack).map((f) => f.scrollHeight));
      stack.style.height = Math.max(380, h) + 'px';
    }
    fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);
    update();
  }

  /* ================= Глава II: письмо на машинке ================= */
  function letter() {
    const box = $('.letter'), out = $('.js-typed'), sr = $('.js-letter-sr');
    C.letter.forEach((p) => sr.append(el('p', '', p)));
    const full = C.letter.join('\n\n');
    $('.js-ghost').textContent = full;
    let i = 0, started = false, done = false, timer = null;
    function finish() {
      clearTimeout(timer); out.textContent = full; done = true; box.classList.add('is-done');
      setTimeout(() => S.sfx.key(), 300);
    }
    function step() {
      if (done) return;
      const ch = full[i++];
      out.textContent = full.slice(0, i);
      if (ch && ch.trim() && i % 2) S.sfx.key();
      if (ch === '\n' && full[i] === '\n') S.sfx.ding();
      if (i >= full.length) return finish();
      timer = setTimeout(step, /[.!?]/.test(ch) ? 260 : /[,—:]/.test(ch) ? 140 : ch === '\n' ? 200 : 26 + Math.random() * 30);
    }
    $('#letter-skip').addEventListener('click', finish);
    if (reduce) return finish();
    new IntersectionObserver((ents, io) => {
      if (ents[0].isIntersecting && !started) { started = true; io.disconnect(); setTimeout(step, 500); }
    }, { threshold: 0.35 }).observe(box);
  }

  /* ================= Глава III: альбом ================= */
  const CAMERA = '<svg viewBox="0 0 64 48" aria-hidden="true"><rect x="4" y="12" width="56" height="32" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 12l5-7h14l5 7" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="28" r="10" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
  function album() {
    if (!$('#album-grid')) return;
    const grid = $('#album-grid'), lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
    let at = 0;
    C.photos.forEach((p, i) => {
      const li = el('li', 'album__item reveal-fade' + (p.wide ? ' album__item--wide' : '')), b = el('button', 'photo'), im = el('span', 'photo__img');
      b.type = 'button'; b.setAttribute('aria-label', 'Открыть фото: ' + [p.caption, p.year].filter(Boolean).join(', '));
      if (p.photo) im.style.backgroundImage = `url("${p.photo}")`; else { im.classList.add('photo__img--empty'); im.innerHTML = CAMERA; }
      b.append(im);
      const cap = el('div', 'album__cap'); if (p.year) cap.append(el('span', 'album__year', p.year)); cap.append(el('span', 'album__text', p.caption));
      li.append(b, cap); grid.append(li);
      li.style.transitionDelay = (i % 3) * 0.12 + 's';
      b.addEventListener('click', () => show(i));
    });
    function show(i) {
      at = (i + C.photos.length) % C.photos.length;
      const p = C.photos[at];
      lbImg.className = 'lightbox__img' + (p.photo ? '' : ' photo__img--empty');
      lbImg.style.backgroundImage = p.photo ? `url("${p.photo}")` : '';
      lbImg.setAttribute('role', 'img'); lbImg.setAttribute('aria-label', p.caption);
      lbCap.textContent = [p.caption, p.year].filter(Boolean).join(' · ');
      if (!lb.open) lb.showModal();
      S.sfx.paper();
    }
    $('#lb-prev').addEventListener('click', () => show(at - 1));
    $('#lb-next').addEventListener('click', () => show(at + 1));
    $('#lb-close').addEventListener('click', () => lb.close());
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
    let sx = null;
    lb.addEventListener('pointerdown', (e) => (sx = e.clientX));
    lb.addEventListener('pointerup', (e) => { if (sx != null && Math.abs(e.clientX - sx) > 50) show(at + (e.clientX < sx ? 1 : -1)); sx = null; });
  }

  /* ================= Глава IV: спасибо ================= */
  function thanks() {
    const list = $('#thanks-list');
    C.thanks.forEach((t) => list.append(el('li', '', t)));
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (!e.isIntersecting) return;
      $$('li', list).forEach((li, i) => setTimeout(() => li.classList.add('is-in'), i * 160));
      io.disconnect();
    }), { threshold: 0.2 });
    io.observe(list);
  }

  /* ================= Глава V: наряди ёлку ================= */
  function tree() {
    const svg = $('#tree-svg'), hung = $('.js-hung'), box = $('#toybox'), countEl = $('#tree-count'), lightBtn = $('#tree-light');
    const NS = 'http://www.w3.org/2000/svg', SC = 1.05;
    const tiers = A.firTiers(TREE);
    const slots = [];
    tiers.forEach((t, i) => {
      if (i === 0) return;
      const n = i < 3 ? 2 : 3;
      for (let k = 0; k < n; k++) {
        const q = n === 1 ? 0 : (k / (n - 1)) * 2 - 1;
        slots.push({ x: TREE.cx + q * t.w * 0.68 + (i % 2 ? 10 : -10), y: t.yb - 22, used: false });
      }
    });
    let placed = 0, starOn = false, cheers = 0, lastDrag = 0;
    const total = A.TOYS.length;

    function inside(x, y) {
      if (y < TREE.top + 10 || y > TREE.bottom - 4) return false;
      const t = tiers.find((tt) => y >= tt.yt && y <= tt.yb);
      if (!t) return false;
      return Math.abs(x - TREE.cx) <= ((y - t.yt) / (t.yb - t.yt)) * t.w * 0.95 + 6;
    }
    function toSvg(cx, cy) { const p = new DOMPoint(cx, cy).matrixTransform(svg.getScreenCTM().inverse()); return p; }
    function toScreen(x, y) { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()); return p; }

    function hang(toy, x, y) {
      const outer = document.createElementNS(NS, 'g');
      const inner = document.createElementNS(NS, 'g');
      if (toy.top) { x = 200; y = 2; outer.setAttribute('transform', `translate(${200 - 20 * 1.5} ${2}) scale(1.5)`); inner.setAttribute('class', 'hung hung--star hung-pop'); }
      else {
        outer.setAttribute('transform', `translate(${(x - 20 * SC).toFixed(1)} ${(y - 2 * SC).toFixed(1)}) scale(${SC})`);
        inner.setAttribute('class', 'hung hung-pop');
        inner.style.setProperty('--sd', (Math.random() * -3).toFixed(2) + 's');
      }
      inner.innerHTML = toy.svg;
      outer.append(inner); hung.append(outer);
      S.sfx.glass();
      placed++;
      if (toy.top) { starOn = true; $('.js-star-slot').remove(); S.sfx.sparkle(); }
      countEl.textContent = `${placed} из ${total}`;
      lightBtn.disabled = !(starOn && placed >= 6);
      if (!starOn && placed >= 5) countEl.textContent += ' · не забудьте звезду!';
    }
    function freeSlot() {
      const free = slots.filter((s) => !s.used);
      if (!free.length) return { x: TREE.cx + (Math.random() * 2 - 1) * 80, y: 200 + Math.random() * 200 };
      const s = free[Math.floor(Math.random() * free.length)]; s.used = true; return s;
    }
    function useSlotNear(x, y) { slots.forEach((s) => { if (!s.used && Math.hypot(s.x - x, s.y - y) < 40) s.used = true; }); }

    function ghostFor(toy) {
      const g = el('div', 'drag-ghost');
      g.innerHTML = `<svg viewBox="${toy.top ? '-4 0 48 46' : '0 0 40 56'}">${toy.svg}</svg>`;
      document.body.append(g); return g;
    }

    A.TOYS.forEach((toy) => {
      const li = el('li'), b = el('button', 'toy');
      b.type = 'button'; b.setAttribute('aria-label', `Повесить: ${toy.name}`); b.title = toy.name;
      b.innerHTML = `<svg viewBox="${toy.top ? '-4 0 48 46' : '0 0 40 56'}" aria-hidden="true">${toy.svg}</svg>`;
      li.append(b); box.append(li);

      // нажатие: игрушка сама летит на свободную ветку
      b.addEventListener('click', async () => {
        if (Date.now() - lastDrag < 400 || b.classList.contains('is-used')) return;
        b.classList.add('is-used');
        const slot = toy.top ? { x: 200, y: 30 } : freeSlot();
        if (!reduce) {
          const from = b.getBoundingClientRect(), to = toScreen(slot.x, slot.y);
          const g = ghostFor(toy);
          const anim = g.animate([
            { left: from.left + from.width / 2 + 'px', top: from.top + 'px' },
            { left: (from.left + to.x) / 2 + 'px', top: Math.min(from.top, to.y) - 80 + 'px', offset: .5 },
            { left: to.x + 'px', top: to.y + 'px' }
          ], { duration: 650, easing: 'cubic-bezier(.3,.7,.4,1)' });
          await anim.finished; g.remove();
        }
        hang(toy, slot.x, slot.y);
      });

      // перетаскивание
      let ghost = null, sx = 0, sy = 0, down = false;
      b.addEventListener('pointerdown', (e) => { if (b.classList.contains('is-used')) return; down = true; sx = e.clientX; sy = e.clientY; b.setPointerCapture(e.pointerId); });
      b.addEventListener('pointermove', (e) => {
        if (!down) return;
        if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) ghost = ghostFor(toy);
        if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
      });
      const up = (e) => {
        if (!down) return; down = false;
        if (!ghost) return;
        ghost.remove(); ghost = null; lastDrag = Date.now();
        const p = toSvg(e.clientX, e.clientY);
        if (toy.top ? inside(p.x, Math.max(p.y, TREE.top + 20)) || p.y < 120 : inside(p.x, p.y)) {
          b.classList.add('is-used');
          if (!toy.top) useSlotNear(p.x, p.y);
          hang(toy, p.x, p.y);
        }
      };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { down = false; if (ghost) { ghost.remove(); ghost = null; } });
    });

    // «Ёлочка, гори!» — как на утреннике, три раза
    const CHEERS = ['Ёлочка, гори!', 'Ещё раз! Ёлочка, гори!', 'Громче! Ёлочка, ГОРИ!'];
    lightBtn.addEventListener('click', async () => {
      cheers++;
      S.sfx.ding();
      if (cheers < 3) { lightBtn.textContent = CHEERS[cheers]; return; }
      lightBtn.disabled = true; lightBtn.textContent = 'Горит!';
      svg.classList.add('is-lit'); S.sfx.sparkle();
      const r = svg.getBoundingClientRect();
      Fireworks.burst(r.left + r.width / 2, r.top + r.height * 0.08, 50);
      await wait(1200);
      $('#gift').hidden = false;
    });
    $('#gift').addEventListener('click', (e) => {
      const g = e.currentTarget; if (g.classList.contains('is-open')) return;
      g.classList.add('is-open'); S.sfx.sparkle(); S.sfx.boom();
      const r = g.getBoundingClientRect(); Fireworks.burst(r.left + r.width / 2, r.top, 70);
      const card = $('#gift-card'); card.hidden = false;
      setTimeout(() => card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 500);
    });
  }

  /* ================= Глава VI: телевизор ================= */
  function tv() {
    const set = $('.tvset'), stat = $('#tv-static'), sctx = stat.getContext('2d');
    const chans = $$('.screen__ch'), chBtns = $$('.ch-btn');
    let on = false, ch = 1, showTimer = null, staticRAF = 0, chimed = false;

    // эфир
    const addr = $('#tv-address');
    if (C.video) {
      const v = el('video'); v.src = C.video; v.controls = true; v.playsInline = true; v.preload = 'metadata'; addr.append(v);
    } else {
      addr.append(el('h3', '', 'Новогоднее обращение'));
      C.tvAddress.forEach((p, i) => { const n = el('p', '', p); n.style.animationDelay = 0.6 + i * 1.6 + 's'; addr.append(n); });
    }
    const showEl = $('#tv-show');
    const pics = C.photos.filter((p) => p.photo).map((p) => p.photo);
    if (!pics.length) { // без фото — ночной город со снегом
      const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      sv.setAttribute('viewBox', '0 0 320 240'); sv.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      sv.style.cssText = 'width:100%;height:100%';
      A.node('rect', { width: 320, height: 240, fill: '#1C2F4A' }, sv);
      A.city(A.node('g', {}, sv), { width: 320, ground: 240, minH: 70, maxH: 170, fill: '#2A4060', roofSnow: '#E8F0F7', litColor: '#F2C14E', darkColor: '#1E3150', lit: 0.5, seed: 44 });
      showEl.append(sv);
    }

    function noise(ms) {
      stat.classList.add('is-on'); S.sfx.static(ms / 1000);
      const t0 = performance.now();
      cancelAnimationFrame(staticRAF);
      (function frame(t) {
        const img = sctx.createImageData(160, 120), d = img.data;
        for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
        sctx.putImageData(img, 0, 0);
        if (t - t0 < ms) staticRAF = requestAnimationFrame(frame); else stat.classList.remove('is-on');
      })(t0);
    }
    function tune(n) {
      ch = n; S.sfx.knob(); noise(reduce ? 50 : 420);
      $('#tv-knob').style.transform = `rotate(${(n - 1) * 120}deg)`;
      chBtns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.go === n)));
      setTimeout(() => {
        chans.forEach((c) => (c.hidden = +c.dataset.ch !== n));
        if (n === 2) $$('p', addr).forEach((p) => { p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; });
        clearInterval(showTimer);
        if (n === 3) {
          let k = 0;
          const next = () => {
            if (pics.length) { showEl.style.backgroundImage = `url("${pics[k++ % pics.length]}")`; showEl.style.backgroundPosition = 'center 30%'; }
          };
          next(); showTimer = setInterval(next, 3200);
        }
      }, reduce ? 0 : 300);
    }
    function power(state) {
      on = state ?? !on;
      set.classList.toggle('is-on', on);
      $('#tv-power').setAttribute('aria-pressed', on); $('#tv-power').setAttribute('aria-label', on ? 'Выключить телевизор' : 'Включить телевизор');
      if (on) { S.sfx.tvOn(); tune(ch); $('#tv-on').hidden = true; $('#chimes-start').hidden = chimed; }
      else { chans.forEach((c) => (c.hidden = true)); clearInterval(showTimer); $('#tv-on').hidden = false; $('#chimes-start').hidden = true; }
    }
    $('#tv-on').addEventListener('click', () => power(true));
    $('#tv-power').addEventListener('click', () => power());
    $('#tv-knob').addEventListener('click', () => { if (!on) power(true); else tune((ch % 3) + 1); });
    chBtns.forEach((b) => b.addEventListener('click', () => { if (!on) power(true); tune(+b.dataset.go); }));

    // куранты
    $('#chimes-start').addEventListener('click', async () => {
      if (chimed) return; chimed = true;
      $('#chimes-start').hidden = true;
      if (ch !== 1) { tune(1); await wait(500); }
      const cnt = $('#chimes-count');
      S.duck(true);
      cnt.textContent = 'Внимание…';
      const q = S.sfx.quarters();
      set.classList.add('is-midnight');
      await wait(Math.max(q * 1000, 2200));
      for (let i = 1; i <= 12; i++) {
        cnt.textContent = i; S.sfx.chime();
        await wait(reduce ? 300 : 1150);
      }
      cnt.textContent = '';
      $('#screen-hny').hidden = false;
      S.duck(false);
      Fireworks.show(reduce ? 2500 : 9000);
      const fin = $('#finale'); fin.hidden = false;
      await wait(1400);
      fin.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    $('#more-fireworks').addEventListener('click', () => Fireworks.show(6000));
    $('#restart').addEventListener('click', () => { window.scrollTo(0, 0); location.reload(); });
  }

  /* ================= Салют ================= */
  const Fireworks = (function () {
    const cv = $('#fireworks'), ctx = cv.getContext('2d');
    const COLORS = ['#E2463C', '#F2C14E', '#FBF7EE', '#4E8FD1', '#5FB36A', '#FF9EC4'];
    let parts = [], rockets = [], raf = 0, until = 0, nextLaunch = 0, dpr = 1;
    function size() { dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    function burst(x, y, n) {
      n = n || 80; const col = COLORS[Math.floor(Math.random() * COLORS.length)], col2 = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.2, sp = 1.6 + Math.random() * 3.6;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: 0.009 + Math.random() * 0.012, c: Math.random() < .7 ? col : col2, s: 1.6 + Math.random() * 1.6 });
      }
      S.sfx.boom(); loop();
    }
    function launch() {
      rockets.push({ x: innerWidth * (0.15 + Math.random() * 0.7), y: innerHeight + 10, vy: -(9 + Math.random() * 4), vx: (Math.random() - .5) * 2, ty: innerHeight * (0.15 + Math.random() * 0.3) });
    }
    function loop() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick(t) {
      raf = 0;
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(0, 0, innerWidth, innerHeight);
      ctx.globalCompositeOperation = 'lighter';
      if (t < until && t > nextLaunch) { reduce ? burst(innerWidth * (0.2 + Math.random() * .6), innerHeight * (0.2 + Math.random() * .3), 60) : launch(); nextLaunch = t + (reduce ? 900 : 260 + Math.random() * 520); }
      rockets = rockets.filter((r) => {
        r.x += r.vx; r.y += r.vy; r.vy += 0.12;
        ctx.fillStyle = '#FFE7A0'; ctx.fillRect(r.x - 1.5, r.y - 1.5, 3, 6);
        if (r.y <= r.ty || r.vy >= 0) { burst(r.x, r.y); return false; } return true;
      });
      parts = parts.filter((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.vy *= 0.985; p.life -= p.decay;
        if (p.life <= 0) return false;
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
        return true;
      });
      ctx.globalAlpha = 1;
      if (parts.length || rockets.length || t < until) loop(); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
    return { burst, show(ms) { until = performance.now() + ms; nextLaunch = 0; loop(); } };
  })();

  /* ================= Снег ================= */
  function snow() {
    if (reduce) return;
    const cv = $('#snow'), ctx = cv.getContext('2d');
    let flakes = [], w = 0, h = 0, raf = 0;
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(90, Math.round(w / 12));
      flakes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.4, v: 0.3 + Math.random() * 0.9, p: Math.random() * 6.28 }));
    }
    function tick() {
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,.85)';
      flakes.forEach((f) => {
        f.y += f.v; f.p += 0.01; f.x += Math.sin(f.p) * 0.4;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.globalAlpha = 0.35 + f.r / 5; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    }
    size(); addEventListener('resize', size); tick();
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) tick(); });
  }

  /* ================= Патефон и звук ================= */
  function setMusicUI(on) { const b = $('#music-btn'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Остановить патефон' : 'Завести патефон'); }
  function setSfxUI(on) { const b = $('#sfx-btn'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Выключить звуковые эффекты' : 'Включить звуковые эффекты'); }
  function dock() {
    $('#music-btn').addEventListener('click', () => {
      const on = !S.state.music;
      if (on) S.startMusic(C.music); else S.stopMusic();
      setMusicUI(on);
    });
    $('#sfx-btn').addEventListener('click', () => { const on = !S.state.sfx; S.setSfx(on); setSfxUI(on); if (on) S.sfx.ding(); });
    setMusicUI(false); setSfxUI(false);
    document.addEventListener('visibilitychange', () => S.pause(document.hidden));
  }

  /* ================= Запуск ================= */
  const albumSec = $('#album'); // нет ни одного фото — альбом не показываем
  if (!C.photos.some((p) => p.photo)) albumSec.parentNode.removeChild(albumSec);
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  $$('.chapter .chapter__num').forEach((n, i) => (n.textContent = 'Глава ' + ROMAN[i]));
  fillTexts(); drawArt(); intro(); garland(); calendar(); letter(); album(); thanks(); tree(); tv(); snow(); dock(); reveals();
  window.Fireworks = Fireworks;
})();
