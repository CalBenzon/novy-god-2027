/* Процедурные SVG-иллюстрации в духе советской линогравюры. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  function rng(seed) { // детерминированный генератор, чтобы рисунок был одинаковым
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function node(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  const f = (n) => Math.round(n * 10) / 10;

  /* ---------- Ёлка: ярусы с рваным «вырезанным» краем ---------- */
  function firTiers(o) {
    const tiers = [];
    for (let i = 0; i < o.tiers; i++) {
      const p = i / (o.tiers - 1);
      const yb = o.top + (o.bottom - o.top) * (0.2 + 0.8 * p);
      const yt = i === 0 ? o.top : tiers[i - 1].yb - (o.bottom - o.top) * 0.13;
      tiers.push({ yt, yb, w: o.width * (0.28 + 0.72 * p) });
    }
    return tiers;
  }
  function firPath(o) {
    const r = rng(o.seed || 7), cx = o.cx, u = Math.max(0.22, Math.min(1.2, o.width / 150));
    let d = '';
    firTiers(o).forEach((t) => {
      const teeth = Math.max(4, Math.round(t.w / 16));
      d += `M${f(cx)},${f(t.yt)} `;
      // правый край — зубчики хвои
      for (let k = 1; k <= 5; k++) {
        const q = k / 5, x = cx + t.w * q, y = t.yt + (t.yb - t.yt) * q;
        d += `L${f(x - (6 + r() * 4) * u)},${f(y - 2 * u)} L${f(x + 2 * u)},${f(y + (3 + r() * 3) * u)} `;
      }
      // нижний край — свисающие лапы
      for (let k = teeth; k >= -teeth; k--) {
        const x = cx + (t.w * k) / teeth;
        const y = t.yb - (4 + Math.abs(k / teeth) * 2) * u + (k % 2 ? (8 + r() * 6) * u : -2 * u);
        d += `L${f(x)},${f(y)} `;
      }
      // левый край
      for (let k = 5; k >= 1; k--) {
        const q = k / 5, x = cx - t.w * q, y = t.yt + (t.yb - t.yt) * q;
        d += `L${f(x - 2 * u)},${f(y + (3 + r() * 3) * u)} L${f(x + (6 + r() * 4) * u)},${f(y - 2 * u)} `;
      }
      d += 'Z ';
    });
    return d;
  }
  function firHighlight(o) {
    const r = rng((o.seed || 7) + 11), cx = o.cx;
    let d = '';
    firTiers(o).forEach((t) => {
      // светлая «штриховка» на левой стороне яруса, как на линогравюре
      const n = Math.round(t.w / 26);
      for (let k = 0; k < n; k++) {
        const q = 0.2 + (k / n) * 0.7;
        const x0 = cx - t.w * q * 0.85, y0 = t.yt + (t.yb - t.yt) * (0.35 + q * 0.5);
        const len = 8 + r() * 9;
        d += `M${f(x0)},${f(y0)} l${f(-len * 0.8)},${f(len * 0.7)} l4,0 l${f(len * 0.7)},${f(-len * 0.6)}Z `;
      }
    });
    return d;
  }
  function firSnow(g, o) {
    const r = rng((o.seed || 7) + 3);
    firTiers(o).forEach((t, i) => {
      if (i === 0) return;
      const n = Math.round(t.w / 30);
      for (let k = 0; k < n; k++) {
        const x = o.cx + (r() * 2 - 1) * t.w * 0.9;
        const y = t.yb - 6 - r() * 4;
        node('ellipse', { cx: f(x), cy: f(y), rx: f(3 + r() * 4), ry: f(1.2 + r() * 1) }, g);
      }
    });
  }

  /* ---------- Город из панельных домов ---------- */
  function city(g, o) {
    const r = rng(o.seed || 5);
    let x = o.x0 || 0;
    while (x < o.width) {
      const bw = 34 + r() * 46, bh = o.minH + r() * (o.maxH - o.minH);
      const y = o.ground - bh;
      node('rect', { x: f(x), y: f(y), width: f(bw), height: f(bh), fill: o.fill }, g);
      if (o.roofSnow) node('rect', { x: f(x - 1), y: f(y - 2), width: f(bw + 2), height: 3, fill: o.roofSnow }, g);
      const cols = Math.max(2, Math.floor(bw / 9)), rows = Math.floor((bh - 10) / 12);
      const ww = 4.2, gap = (bw - cols * ww) / (cols + 1);
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
        const lit = r() < o.lit;
        node('rect', {
          x: f(x + gap + c * (ww + gap)), y: f(y + 8 + rr * 12), width: ww, height: 6,
          fill: lit ? o.litColor : o.darkColor,
          class: lit && r() < 0.2 ? 'win win--blink' : 'win'
        }, g);
      }
      x += bw + 4 + r() * 10;
    }
  }

  function swirls(g) {
    const paths = [
      'M210 470 C 260 440, 320 470, 400 430', 'M190 500 C 250 470, 330 500, 400 465',
      'M230 530 C 290 505, 340 530, 400 500', 'M170 552 C 240 530, 320 560, 400 540',
      'M250 448 C 300 420, 350 440, 400 405'
    ];
    paths.forEach((d, i) => node('path', { d, transform: 'translate(0 -80)', fill: 'none', stroke: '#C8322A', 'stroke-width': 9 - i, 'stroke-linecap': 'round', opacity: 0.95 }, g));
    const r = rng(9);
    for (let i = 0; i < 9; i++) {
      const cx = 260 + r() * 130, cy = 380 + r() * 170;
      const s = node('g', { transform: `translate(${f(cx)} ${f(cy - 80)})`, stroke: '#F2E6CC', 'stroke-width': 1.4 }, g);
      for (let a = 0; a < 3; a++) node('line', { x1: -6, y1: 0, x2: 6, y2: 0, transform: `rotate(${a * 60})` }, s);
    }
  }

  function garlandOn(g, o, color) {
    firTiers(o).forEach((t, i) => {
      if (i === 0) return;
      const y = t.yt + (t.yb - t.yt) * 0.62, w = t.w * 0.62;
      for (let k = 0; k <= 10; k++) {
        const q = k / 10, x = o.cx - w + 2 * w * q;
        const yy = y + Math.sin(q * Math.PI) * 14 - 6 + (q - 0.5) * 18;
        node('circle', { cx: f(x), cy: f(yy), r: 2.2, fill: color }, g);
      }
    });
  }

  function lightsOn(g, o) {
    const colors = ['#E2463C', '#F2C14E', '#4E8FD1', '#5FB36A'];
    let c = 0;
    firTiers(o).forEach((t, i) => {
      if (i === 0) return;
      const y = t.yt + (t.yb - t.yt) * 0.58, w = t.w * 0.66;
      node('path', {
        d: `M${f(o.cx - w)},${f(y - 8)} Q${f(o.cx)},${f(y + 26)} ${f(o.cx + w)},${f(y + 6)}`,
        fill: 'none', stroke: '#1A2620', 'stroke-width': 1.2
      }, g);
      for (let k = 0; k <= 7; k++) {
        const q = k / 7;
        const x = (1 - q) * (1 - q) * (o.cx - w) + 2 * (1 - q) * q * o.cx + q * q * (o.cx + w);
        const yy = (1 - q) * (1 - q) * (y - 8) + 2 * (1 - q) * q * (y + 26) + q * q * (y + 6);
        const b = node('g', { class: 'bulb', style: `--d:${(c * 0.17) % 1.6}s` }, g);
        node('circle', { cx: f(x), cy: f(yy + 4), r: 11, fill: 'url(#glow)', class: 'bulb__glow' }, b);
        node('ellipse', { cx: f(x), cy: f(yy + 4), rx: 3, ry: 4.2, fill: colors[c % 4], class: 'bulb__glass' }, b);
        c++;
      }
    });
  }

  /* ---------- Почтовые мелочи ---------- */
  function perforation(g, w, h, r, step) {
    for (let x = step / 2; x < w; x += step) { node('circle', { cx: f(x), cy: 0, r }, g); node('circle', { cx: f(x), cy: h, r }, g); }
    for (let y = step / 2; y < h; y += step) { node('circle', { cx: 0, cy: f(y), r }, g); node('circle', { cx: w, cy: f(y), r }, g); }
  }
  // Трафарет цифр почтового индекса СССР: точки 0..5 = TL TR ML MR BL BR
  const P = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]];
  const DIG = {
    0: [[0, 1], [1, 5], [5, 4], [4, 0]],
    1: [[2, 1], [1, 3], [3, 5]],
    2: [[0, 1], [1, 3], [3, 4], [4, 5]],
    7: [[0, 1], [1, 2], [2, 4]]
  };
  function postIndex(svg, digits) {
    const cw = 14, ch = 13, gap = 10;
    digits.split('').forEach((d, i) => {
      const ox = 6 + i * (cw + gap), oy = 7;
      const g = node('g', { transform: `translate(${ox} ${oy})` }, svg);
      // бледный трафарет
      [[0, 1], [1, 5], [5, 4], [4, 0], [2, 3], [2, 1], [3, 4]].forEach(([a, b]) =>
        node('line', { x1: P[a][0] * cw, y1: P[a][1] * ch, x2: P[b][0] * cw, y2: P[b][1] * ch, stroke: '#C8322A', 'stroke-width': 0.8, 'stroke-dasharray': '1.5 1.5', opacity: 0.7 }, g));
      (DIG[d] || []).forEach(([a, b]) =>
        node('line', { x1: P[a][0] * cw, y1: P[a][1] * ch, x2: P[b][0] * cw, y2: P[b][1] * ch, stroke: '#1E3A8A', 'stroke-width': 2.6, 'stroke-linecap': 'round', class: 'idx-stroke' }, g));
    });
  }

  /* ---------- Советские ёлочные игрушки ---------- */
  const cap = '<circle cx="20" cy="3.5" r="2.4" fill="none" stroke="#B9A06A" stroke-width="1.2"/><rect x="16" y="5" width="8" height="5" rx="1" fill="#D4A63A"/><rect x="16" y="6.5" width="8" height="1" fill="#9C7A2A"/>';
  const shine = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55" transform="rotate(-30 ${x} ${y})"/>`;
  const TOYS = [
    { id: 'ball-red', name: 'Красный шар со звездой', svg: cap + '<circle cx="20" cy="27" r="15" fill="#C8322A"/><circle cx="20" cy="27" r="15" fill="none" stroke="#8E1F1A" stroke-width="1"/><polygon points="20,18 22.4,24.6 29.4,24.6 23.8,28.8 25.9,35.4 20,31.4 14.1,35.4 16.2,28.8 10.6,24.6 17.6,24.6" fill="#F2C14E"/>' + shine(13, 20, 3.5, 2) },
    { id: 'ball-blue', name: 'Синий шар со снежинкой', svg: cap + '<circle cx="20" cy="27" r="15" fill="#2F6FA8"/><g stroke="#F7EFDD" stroke-width="1.6" stroke-linecap="round"><line x1="20" y1="18" x2="20" y2="36"/><line x1="12.2" y1="22.5" x2="27.8" y2="31.5"/><line x1="12.2" y1="31.5" x2="27.8" y2="22.5"/></g><circle cx="20" cy="27" r="2.4" fill="#F7EFDD"/>' + shine(13, 20, 3.5, 2) },
    { id: 'cone', name: 'Золотая шишка', svg: cap + '<path d="M20 9c9 4 11 16 8 27-2 7-6 13-8 15-2-2-6-8-8-15-3-11-1-23 8-27z" fill="#C9962E"/><g fill="none" stroke="#8A6418" stroke-width="1"><path d="M13 18q7 5 14 0M12 25q8 5 16 0M12 32q8 5 16 0M14 39q6 4 12 0M16 45q4 3 8 0"/></g>' + shine(15, 18, 2, 4) },
    { id: 'icicle', name: 'Сосулька', svg: cap + '<path d="M14 10h12l-5 44h-2z" fill="#BFE0F0"/><path d="M14 10l6 8 6-8M15 20l5 7 5-7M16 30l4 6 4-6M17.5 40l2.5 5 2.5-5" fill="none" stroke="#6FA6C4" stroke-width="1.1"/>' + shine(17, 18, 1.2, 5) },
    { id: 'corn', name: 'Кукуруза', svg: cap + '<path d="M20 10c7 0 9 10 8 22-1 9-4 16-8 18-4-2-7-9-8-18-1-12 1-22 8-22z" fill="#F2C14E"/><g fill="#D9A21F">' + Array.from({ length: 18 }, (_, i) => `<circle cx="${15 + (i % 3) * 5}" cy="${14 + Math.floor(i / 3) * 6}" r="1.6"/>`).join('') + '</g><path d="M20 52c-9-4-12-14-10-26 3 10 6 16 10 20zM20 52c9-4 12-14 10-26-3 10-6 16-10 20z" fill="#4E8B4A"/>' },
    { id: 'rocket', name: 'Ракета', svg: '<circle cx="20" cy="3.5" r="2.4" fill="none" stroke="#B9A06A" stroke-width="1.2"/><path d="M20 6c6 6 8 16 7 30H13c-1-14 1-24 7-30z" fill="#E9E4D8"/><path d="M20 6c3 3 5 6 6 10H14c1-4 3-7 6-10z" fill="#C8322A"/><circle cx="20" cy="24" r="3.6" fill="#2F6FA8" stroke="#8A8577" stroke-width="1.2"/><path d="M13 30l-6 10h7zM27 30l6 10h-7z" fill="#C8322A"/><path d="M15 36h10l-2 6h-6z" fill="#8A8577"/><path d="M17 42h6l-3 9z" fill="#F2C14E"/>' },
    { id: 'clock', name: 'Часы без пяти двенадцать', svg: cap + '<circle cx="20" cy="27" r="15" fill="#D8D2C2"/><circle cx="20" cy="27" r="11.5" fill="#F7EFDD" stroke="#8A8577" stroke-width="1"/><g stroke="#22201D" stroke-linecap="round"><line x1="20" y1="27" x2="19" y2="19" stroke-width="2"/><line x1="20" y1="27" x2="17" y2="17.5" stroke-width="1.2"/></g><g fill="#22201D"><circle cx="20" cy="17" r=".9"/><circle cx="30" cy="27" r=".9"/><circle cx="20" cy="37" r=".9"/><circle cx="10" cy="27" r=".9"/></g><circle cx="20" cy="27" r="1.2" fill="#C8322A"/>' },
    { id: 'lantern', name: 'Фонарик', svg: cap + '<path d="M11 12h18c3 10 3 24 0 34H11c-3-10-3-24 0-34z" fill="#C8322A"/><g fill="#F2C14E"><rect x="9.6" y="18" width="20.8" height="3"/><rect x="9" y="27" width="22" height="3"/><rect x="9.6" y="36" width="20.8" height="3"/></g><rect x="14" y="46" width="12" height="3" fill="#D4A63A"/>' + shine(14, 16, 1.4, 4) },
    { id: 'house', name: 'Заснеженный домик', svg: '<circle cx="20" cy="3.5" r="2.4" fill="none" stroke="#B9A06A" stroke-width="1.2"/><path d="M20 6l16 16H4z" fill="#8E1F1A"/><path d="M20 6l16 16-3 1-13-12L7 23l-3-1z" fill="#F7EFDD"/><rect x="8" y="22" width="24" height="22" fill="#D9B77A"/><rect x="16" y="27" width="8" height="8" fill="#F2C14E" stroke="#5B3A22" stroke-width="1.4"/><line x1="20" y1="27" x2="20" y2="35" stroke="#5B3A22"/><rect x="6" y="43" width="28" height="4" rx="2" fill="#F7EFDD"/>' },
    { id: 'bell', name: 'Колокольчик', svg: cap + '<path d="M20 10c8 0 10 8 10 16 0 7 3 10 5 12H5c2-2 5-5 5-12 0-8 2-16 10-16z" fill="#D4A63A"/><path d="M5 38h30v3H5z" fill="#9C7A2A"/><circle cx="20" cy="44" r="3.4" fill="#9C7A2A"/>' + shine(14, 20, 1.6, 5) },
    { id: 'star', name: 'Красная звезда на макушку', top: true, svg: '<polygon points="20,1 25.5,17 42,17 28.5,27 33.5,43 20,33 6.5,43 11.5,27 -2,17 14.5,17" fill="#C8322A" stroke="#D4A63A" stroke-width="2" stroke-linejoin="round"/><polygon points="20,8 23,17 20,25 17,17" fill="#E2463C"/>' }
  ];

  window.ART = { rng, node, firPath, firHighlight, firSnow, firTiers, city, swirls, garlandOn, lightsOn, perforation, postIndex, TOYS };
})();
