// Zakładka „Drzewko”: te same węzły, połączenia, ikony i opisy co w grze. Dane: js/drzewko_dane.js (układ) i js/drzewko_{język}.js (napisy).
window.DRZEWKO = (B, tl, spokoj) => {
  const $ = q => document.querySelector(q), D = window.DRZ, N = window.DRZT, okno = $('#drz'), mapa = $('#drz-mapa'), pl = $('#drz-plotno'), c = pl.getContext('2d'), dymek = $('#drz-dymek'), opis = $('#drz-opis');
  const E = (t, k, ...d) => { const e = document.createElement(t); if (k) e.className = k; e.append(...d.filter(q => q !== null)); return e; };
  const PROM = {s: 15, n: 25, k: 36, c: 50, l: 17}, RAM = {s: 'tr2_fs', n: 'tr2_fn', k: 'tr2_fk', c: 'tr2_fc', l: 'tr2_fl'}, RK = {s: .72 * 46, n: 1.2 * 42, k: 1.68 * 38, c: 2.24 * 41, l: .96 * 44}, rad = a => a * Math.PI / 180;
  const obraz = n => { const i = new Image(); i.onload = () => rysuj(); i.src = B + 'img/d/' + n + '.webp'; return i; }, IK = obraz('ikony'), TLO = obraz('tlo'), ORN = obraz('orn'), jest = i => i.complete && i.naturalWidth;
  let kl = 'paladyn', wsp = false, sc = -1, wez = null, W = 0, H = 0, V = {x: 0, y: 0, z: .3}, cel = null, klatka = 0, DR = [], ZON = [], SAS = [];

  const jasny = k => '#' + [1, 3, 5].map(i => Math.round(parseInt(k.slice(i, i + 2), 16) * .55 + 255 * .45).toString(16).padStart(2, '0')).join('');
  // ---------- węzły wybranego drzewka: d.s = część (ścieżka albo sektor), ostatni sektor wspólnego drzewka to ścieżka klasy ----------
  const zloz = () => {
    const K = D.kl[kl], T = N.kl[kl], s = i => i === undefined ? '' : N.s[i];
    if (wsp) { const P = new Map(D.sciezka.map((i, j) => [i, j])); DR = D.w.map(([x, y, t, big, sec, kol, L], i) => { const j = P.get(i), w = j === undefined ? N.w[i] : T.w[j]; return {i, x, y, t, big, s: sec === -2 ? 6 : sec, kol: sec === -2 ? K.kol : kol, L, ic: j === undefined ? D.wi[i] : K.wi[j], n: s(w[0]), o: s(w[1]), u: s(w[2])}; });
      ZON = [...D.sek.map((css, i) => ({n: N.sek[i], css, kol: DR.find(d => d.s === i).kol, a: -90 + i * 60, r: 905, g: 470})), {n: tl('Ścieżka klasy'), css: jasny(K.kol), kol: K.kol, a: null}]; }
    else { DR = D.k.map(([x, y, t, big, br, , L], i) => { const w = T.t[i]; return {i, x, y, t, big, s: br, kol: br >= 0 ? K.br[br][1] : K.kol, L, ic: K.i[i], n: s(w[0]), o: s(w[1]), u: s(w[2])}; });
      ZON = K.br.map(([css, kol], i) => ({n: T.br[i], css, kol, a: -90 + i * 120, r: 1000, g: 460})); }
    SAS = []; for (const d of DR) { d.r = PROM[d.t] * (d.big ? 1.18 : 1); for (const j of d.L) SAS.push([d, DR[j]]); }
  };

  // ---------- kamera ----------
  const kadr = () => { // cała mapa albo wybrana ścieżka
    const L = sc < 0 ? DR : DR.filter(d => d.s === sc), m = sc < 0 ? (wsp ? 40 : 110) : 74, x0 = Math.min(...L.map(d => d.x)) - m, x1 = Math.max(...L.map(d => d.x)) + m, y0 = Math.min(...L.map(d => d.y)) - m, y1 = Math.max(...L.map(d => d.y)) + m; return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: Math.min(1.25, W / (x1 - x0), H / (y1 - y0))}; };
  const jedz = (v, od = V) => { dymekUkryj(); if (spokoj.matches || !W) { V = v; cel = null; rysuj(); return; } cel = {a: {...od}, b: v, t: performance.now()}; petla(); };
  const petla = () => { if (!klatka) klatka = requestAnimationFrame(t => { klatka = 0; if (!cel) return; const u = Math.min(1, (t - cel.t) / 520), k = u < 0 ? 0 : 1 - (1 - u) ** 3, {a, b} = cel, lz = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k); V = {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: lz}; if (u >= 1) cel = null; maluj(); if (cel) petla(); }); };
  const rysuj = () => { if (cel || !W) return; cancelAnimationFrame(klatka); klatka = requestAnimationFrame(() => { klatka = 0; maluj(); }); };
  const blisko = () => V.z > kadr().z * 1.04 || sc >= 0;

  // ---------- rysowanie ----------
  const KOL = {}, plotno = (w, h) => { const p = document.createElement('canvas'); p.width = w; p.height = h; return p; };
  const krazek = k => KOL[k] ||= (() => { const [x, y, w] = D.r.tr2_disc, p = plotno(w, w), q = p.getContext('2d'); q.drawImage(IK, x, y, w, w, 0, 0, w, w); q.globalCompositeOperation = 'multiply'; q.fillStyle = k; q.fillRect(0, 0, w, w); q.globalCompositeOperation = 'destination-in'; q.drawImage(IK, x, y, w, w, 0, 0, w, w); return p; })();
  const luna = (x, y, r, k, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, k + 'ff'); g.addColorStop(.45, k + '66'); g.addColorStop(1, k + '00'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const klej = (k, x, y, s) => { const [a, b, w] = typeof k === 'number' ? D.ik[k] : D.r[k]; c.drawImage(IK, a, b, w, w, x - s / 2, y - s / 2, s, s); };
  const hex = k => k.length === 7 ? k : '#ffd27a', CZC = 'Grenze,"Almendra",Georgia,serif';
  const maluj = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), {x, y, z} = V; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0b0716'; c.fillRect(0, 0, W, H);
    if (jest(TLO)) { const s = Math.max(W, H) * 1.5; c.globalAlpha = .9; c.drawImage(TLO, W / 2 - s / 2 - x * z * .12, H / 2 - s / 2 - y * z * .12, s, s); }
    c.translate(W / 2 - x * z, H / 2 - y * z); c.scale(z, z); c.globalCompositeOperation = 'lighter';
    ZON.forEach((Z, i) => { if (Z.a !== null) luna(Math.cos(rad(Z.a)) * Z.g, Math.sin(rad(Z.a)) * Z.g, wsp ? 560 : 700, hex(Z.kol), sc < 0 ? .36 : sc === i ? .42 : .07); });
    c.globalCompositeOperation = 'source-over'; if (jest(ORN)) { c.globalAlpha = wsp ? .6 : .5; c.drawImage(ORN, -900, -900, 1800, 1800); }
    if (!jest(IK)) return; const on = d => sc < 0 || d.s === sc || d.t === 'c', x0 = x - W / 2 / z - 60, x1 = x + W / 2 / z + 60, y0 = y - H / 2 / z - 60, y1 = y + H / 2 / z + 60, wid = d => d.x > x0 && d.x < x1 && d.y > y0 && d.y < y1;
    // połączenia
    c.lineCap = 'butt'; const kr = (w, k, f) => { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); for (const [a, b] of SAS) if ((on(a) && on(b)) === f && (wid(a) || wid(b))) { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); } c.stroke(); };
    c.globalAlpha = 1; kr(7, '#0a070c', false); kr(2.6, '#4d4158', false); kr(9, '#3a2406', true); kr(4.5, '#ffe08a', true); c.globalAlpha = .8; kr(1.5, '#ffffff', true);
    // węzły
    for (const d of DR) { if (!wid(d)) continue; const r = d.r, f = on(d), h = d === wez;
      if (f && (d.t === 'k' || d.t === 'c' || d.big || h)) { c.globalCompositeOperation = 'lighter'; luna(d.x, d.y, r * 2.3, d.t === 'c' ? '#ffd27a' : hex(d.kol), h ? .8 : .4); c.globalAlpha = .35; klej('rune', d.x, d.y, r * 3.4); c.globalCompositeOperation = 'source-over'; }
      c.globalAlpha = f ? 1 : .42; if (d.t === 'c') klej('tr_em_' + kl, d.x, d.y, r * 1.72); else { const q = krazek(f ? d.kol : '#3a3444'), s = r * 1.84; c.drawImage(q, d.x - s / 2, d.y - s / 2, s, s); klej(d.ic, d.x, d.y, r * 2 * (d.t === 's' || d.t === 'l' ? .72 : .66)); }
      const w = D.r[RAM[d.t]][2]; klej(RAM[d.t], d.x, d.y, w * r / RK[d.t]); if (h) { c.globalAlpha = 1; c.lineWidth = 3 / z; c.strokeStyle = '#7ff0ff'; c.beginPath(); c.arc(d.x, d.y, r + 5 / z, 0, 7); c.stroke(); } }
    // podpisy
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.globalAlpha = 1; c.setTransform(dpr, 0, 0, dpr, 0, 0); const P = (wx, wy) => [W / 2 + (wx - x) * z, H / 2 + (wy - y) * z];
    const nap = (t, px, py, s, k) => { c.font = `900 ${s}px ${CZC}`; const w = c.measureText(t).width / 2 + 5; px = Math.max(w, Math.min(W - w, px)); c.lineWidth = s * .3; c.strokeStyle = '#0b0716'; c.strokeText(t, px, py); c.fillStyle = k; c.fillText(t, px, py); };
    if (z > .5) for (const d of DR) if (d.n && on(d) && wid(d)) { const [px, py] = P(d.x, d.y + d.r + 13); nap(d.n, px, py + 3, d.t === 'k' ? 18 : 16, ZON[d.s] ? ZON[d.s].css : '#ffd88a'); }
    if (sc < 0) ZON.forEach(Z => { if (Z.a === null) return; const [px, py] = P(Math.cos(rad(Z.a)) * Z.r, Math.sin(rad(Z.a)) * Z.r); nap(Z.n, px, Math.max(18, Math.min(H - 18, py)), Math.max(17, Math.min(26, W / 24)), Z.css); });
  };

  // ---------- dymek z opisem węzła ----------
  const ladnie = (d, bez) => { const o = E('div', '', ...d.o.split('\n').map(q => E('p', '', q))); if (d.u) o.append(E('p', 'uw', d.u)); if (!bez && (d.n || d.t === 'c')) o.prepend(E('b', '', d.n || N.kl[kl].n, d.t === 'k' ? E('small', '', ' ' + tl('kamień węgielny')) : null)); return o; };
  const dymekUkryj = () => { dymek.hidden = true; if (wez) { wez = null; rysuj(); } };
  const dymekPokaz = d => { wez = d; dymek.replaceChildren(...ladnie(d).childNodes); dymek.style.setProperty('--k', ZON[d.s] ? ZON[d.s].css : '#ffd88a'); dymek.hidden = false; const px = W / 2 + (d.x - V.x) * V.z, py = H / 2 + (d.y - V.y) * V.z, w = dymek.offsetWidth, h = dymek.offsetHeight, r = d.r * V.z + 12; dymek.style.left = Math.max(8, Math.min(W - w - 8, px - w / 2)) + 'px'; dymek.style.top = (py - r - h > 8 ? py - r - h : Math.min(H - h - 8, py + r)) + 'px'; rysuj(); };
  const trafiony = (ex, ey, dot) => { const x = V.x + (ex - W / 2) / V.z, y = V.y + (ey - H / 2) / V.z; let n = null, m = 1e9; for (const d of DR) { const q = Math.hypot(d.x - x, d.y - y) - d.r; if (q < m) { m = q; n = d; } } return m * V.z < (dot ? 12 : 4) ? n : null; };

  // ---------- mysz i palce: przeciąganie i szczypanie działa po przybliżeniu, więc zwykłe przewijanie strony zostaje ----------
  const PAL = new Map(); let ruch = 0, szczyp = 0; const poz = e => { const r = pl.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const zbliz = (k, ex = W / 2, ey = H / 2, od = V) => { const z = Math.max(kadrCaly().z * .9, Math.min(1.6, od.z * k)), q = 1 / od.z - 1 / z; return {x: od.x + (ex - W / 2) * q, y: od.y + (ey - H / 2) * q, z}; }, kadrCaly = () => { const s = sc; sc = -1; const k = kadr(); sc = s; return k; };
  const dotyk = () => { pl.style.touchAction = blisko() ? 'none' : 'pan-y'; pl.style.cursor = blisko() ? 'grab' : 'pointer'; };
  pl.addEventListener('pointerdown', e => { PAL.set(e.pointerId, poz(e)); ruch = 0; cel = null; if (blisko()) pl.setPointerCapture(e.pointerId); if (PAL.size === 2) { const [a, b] = [...PAL.values()]; szczyp = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  pl.addEventListener('pointermove', e => { const p = poz(e), s = PAL.get(e.pointerId);
    if (!s) { if (e.pointerType === 'mouse') { const d = trafiony(...p); if (d !== wez) d ? dymekPokaz(d) : dymekUkryj(); } return; }
    if (PAL.size === 2) { PAL.set(e.pointerId, p); const [a, b] = [...PAL.values()], r = Math.hypot(a[0] - b[0], a[1] - b[1]); V = zbliz(r / (szczyp || r), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); szczyp = r; ruch = 99; dymekUkryj(); rysuj(); return; }
    const dx = p[0] - s[0], dy = p[1] - s[1]; ruch += Math.abs(dx) + Math.abs(dy); if (ruch > 6 && blisko()) { V = {x: V.x - dx / V.z, y: V.y - dy / V.z, z: V.z}; dymekUkryj(); rysuj(); } PAL.set(e.pointerId, p); });
  const pusc = e => { const bylo = PAL.delete(e.pointerId); if (e.type !== 'pointerup' || !bylo || ruch > 6) { dotyk(); return; } const p = poz(e), d = trafiony(...p, e.pointerType !== 'mouse');
    if (sc < 0 && (!d || e.pointerType !== 'mouse' || V.z < .5)) { const x = V.x + (p[0] - W / 2) / V.z, y = V.y + (p[1] - H / 2) / V.z; let n = d && d.s >= 0 ? d.s : -1; if (n < 0 && Math.hypot(x, y) > 90) { let m = 1e9; ZON.forEach((Z, i) => { if (Z.a === null) return; const q = Math.abs(((Math.atan2(y, x) * 180 / Math.PI - Z.a) % 360 + 540) % 360 - 180); if (q < m) { m = q; n = i; } }); } if (n >= 0) { wybierz(n); return; } }
    if (d) { dymekPokaz(d); zaznacz(d); } else dymekUkryj(); };
  for (const t of ['pointerup', 'pointercancel']) pl.addEventListener(t, pusc); pl.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !PAL.size) dymekUkryj(); });
  pl.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); V = zbliz(Math.exp(-e.deltaY / 240), ...poz(e)); dymekUkryj(); rysuj(); dotyk(); }, {passive: false});
  for (const b of mapa.querySelectorAll('.drz-lupa button')) b.addEventListener('click', () => { const od = cel ? cel.b : V, v = zbliz(b.dataset.z > 0 ? 1.45 : 1 / 1.45, W / 2, H / 2, od), k = kadrCaly(); jedz(v.z <= k.z ? k : v); pl.style.touchAction = v.z > k.z ? 'none' : 'pan-y'; });

  // ---------- opis obok mapy: postać, jej umiejętności, ścieżki i lista węzłów ----------
  const ikona = (k, kol, kwadrat) => { const i = E('i', 'drz-ik'), [x, y, w] = D.ik[k], s = 44 / w; i.style.cssText = `--k:${kol};background-image:url(${B}img/d/ikony.webp);background-size:${D.rozm[0] * s}px ${D.rozm[1] * s}px;background-position:${-x * s}px ${-y * s}px`; i.setAttribute('aria-hidden', 'true'); return i; };
  const zaznacz = d => { for (const b of opis.querySelectorAll('.drz-lista button')) b.classList.toggle('jest', +b.dataset.i === d.i); };
  const przycisk = (t, on, f, kol) => { const b = E('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', on); if (kol) b.style.setProperty('--k', kol); b.addEventListener('click', f); return b; };
  const nazwane = s => DR.filter(d => d.n && d.s === s).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  const pisz = () => {
    const moce = document.querySelector(`#p-${kl} .moce`), kto = E('div', 'drz-postac', E('h3', '', N.kl[kl].n), moce ? moce.cloneNode(true) : null);
    const ktore = E('div', 'drz-ktore', przycisk(tl('Drzewko klasy'), !wsp, () => ustaw(kl, false)), przycisk(tl('Wspólne drzewko'), wsp, () => ustaw(kl, true)));
    const sciezki = E('div', 'drz-sciezki', przycisk(tl('Całe drzewko'), sc < 0, () => wybierz(-1)), ...ZON.map((Z, i) => przycisk(Z.n, sc === i, () => wybierz(i), Z.css)));
    const lista = E('ul', 'drz-lista' + (sc < 0 ? ' drz-skrot' : ''));
    if (sc < 0) ZON.forEach((Z, i) => { const L = nazwane(i), b = E('button', '', E('b', '', Z.n), E('span', '', L.map(d => d.n).join(', '))); b.type = 'button'; b.style.setProperty('--k', Z.css); b.addEventListener('click', () => wybierz(i)); lista.append(E('li', '', b)); });
    else for (const d of nazwane(sc)) { const b = E('button', '', ikona(d.ic, d.kol), E('b', '', d.n, d.t === 'k' ? E('small', '', ' ' + tl('kamień węgielny')) : null), ladnie(d, true)); b.type = 'button'; b.dataset.i = d.i; b.style.setProperty('--k', ZON[sc].css); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !cel) { wez = d; rysuj(); } }); b.addEventListener('pointerleave', () => { if (wez === d && dymek.hidden) { wez = null; rysuj(); } }); b.addEventListener('click', () => { zaznacz(d); const v = {x: d.x, y: d.y, z: Math.max(kadr().z, .8)}; jedz(v); wez = d; }); lista.append(E('li', '', b)); }
    opis.replaceChildren(kto, ktore, sciezki, E('p', 'drz-rada', tl('Kliknij ścieżkę albo węzeł na mapie, a zobaczysz dokładny opis.')), lista);
    for (const b of okno.querySelectorAll('.drz-kto button')) b.setAttribute('aria-pressed', b.dataset.k === kl); pl.setAttribute('aria-label', `${tl(wsp ? 'Wspólne drzewko' : 'Drzewko klasy')}: ${N.kl[kl].n}`);
  };
  const wybierz = s => { const f = document.activeElement && opis.contains(document.activeElement); sc = s; pisz(); jedz(kadr()); dotyk(); if (f) { const b = opis.querySelector('.drz-sciezki [aria-pressed=true]'); b && b.focus({preventScroll: true}); } };
  const ustaw = (k, w, cicho) => { const inne = k !== kl || w !== wsp; kl = k; wsp = w; if (inne) sc = -1; wez = null; zloz(); pisz(); V = {...kadr()}; if (inne && !spokoj.matches && W) jedz(kadr(), {...kadr(), z: kadr().z * .8}); else rysuj(); dymek.hidden = true; dotyk(); if (!cicho) history.replaceState(history.state, '', '#drzewko-' + k + (w ? '-wspolne' : '')); };
  for (const b of okno.querySelectorAll('.drz-kto button')) b.addEventListener('click', () => ustaw(b.dataset.k, wsp));
  new ResizeObserver(() => { const r = mapa.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return; W = pl.clientWidth; H = pl.clientHeight; pl.width = W * d; pl.height = H * d; V = kadr(); cel = null; maluj(); }).observe(mapa);
  if (document.fonts) document.fonts.ready.then(rysuj);
  return {pokaz: (k, w) => ustaw(D.kl[k] ? k : kl, w, true)};
};
