// MROKHELM – strona gry: pasek, iskry i głębia sceny, film, bohaterowie, przekrój lochu, numer wersji
{
  const BZ = document.documentElement.dataset.b || '', tl = q => (window.TXT && TXT[q]) || q; const $ = (q, o = document) => o.querySelector(q), $$ = (q, o = document) => [...o.querySelectorAll(q)];
  const spokoj = matchMedia('(prefers-reduced-motion:reduce)'), waski = matchMedia('(max-width:900px)');

  // ---------- zakładki: każda ma swój adres (#drzewko), przycisk wstecz wraca do poprzedniej i w to samo miejsce ----------
  const korzen = document.documentElement, gora = $('#gora'), scena = $('.scena'), pasek = $('#lista-zak'), LZ = $$('a', pasek), spis = $('#spis'), MIEJSCE = {}; let widok = korzen.dataset.zak, klik = false;
  const skocz = y => scrollTo({top: y, behavior: 'instant'}), TYT = document.title;
  const menu = on => { gora.classList.toggle('otwarte', on); spis.setAttribute('aria-expanded', on); };
  const zakladka = powrot => {
    const c = zakCel(), z = c[0], inna = z !== widok; if (inna && widok === 'rozgrywka') document.dispatchEvent(new Event('stop-film'));
    widok = z; $('#widok').textContent = `.zak:not(#${z}){display:none!important}`; korzen.dataset.zak = z; menu(false);
    for (const a of LZ) { const on = a.dataset.g === ZAK[z]; if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); if (on) { document.title = z === 'start' ? TYT : `${a.textContent} · MROKHELM`; const k = a.parentNode; pasek.scrollTo({left: k.offsetLeft - pasek.offsetLeft - (pasek.clientWidth - k.offsetWidth) / 2, behavior: 'instant'}); } }
    if (z === 'krainy') { const g = {101: 1, 201: 2}[c[1]] || 0; $('#szyb').dataset.gr = g; $$('#krainy .podzak a').forEach((a, i) => i === g ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    if (z === 'bohaterowie' && c[1] && $('#t-' + CSS.escape(c[1]))) document.dispatchEvent(new CustomEvent('bohater', {detail: c[1]}));
    if (z === 'drzewko') drzewko(c[1], c.includes('wspolne'));
    const P = $('#' + z + ' .podzak'), A = P && $('[aria-current]', P); if (A) P.scrollTo({left: A.offsetLeft - P.offsetLeft - (P.clientWidth - A.offsetWidth) / 2, behavior: 'instant'});
    skocz(powrot ? MIEJSCE[location.hash] || 0 : 0);
  };
  // drzewko dociąga się dopiero po wejściu w zakładkę
  let drz = null, drzCel = null; const skrypt = f => new Promise((ok, zle) => { const e = document.createElement('script'); e.src = BZ + 'js/' + f; e.onload = ok; e.onerror = zle; document.head.append(e); });
  const drzewko = (k, w) => { drzCel = [k, w]; if (drz && drz.pokaz) { drz.pokaz(k, w); return; } if (drz) return; const lg = korzen.lang.slice(0, 2); drz = Promise.all(['drzewko_dane.js', `drzewko_${lg}.js`, 'drzewko.js'].map(skrypt)).then(() => { drz = DRZEWKO(BZ, tl, spokoj); drz.pokaz(...drzCel); }).catch(() => { drz = null; }); };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  addEventListener('scroll', () => { MIEJSCE[location.hash] = scrollY; }, {passive: true});
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { if (a.getAttribute('href') === location.hash) { menu(false); skocz(0); } else klik = true; } else if (!e.target.closest('#zakladki')) menu(false); });
  addEventListener('hashchange', () => { const k = klik; klik = false; zakladka(!k); });
  spis.addEventListener('click', () => menu(!gora.classList.contains('otwarte'))); document.addEventListener('keydown', e => { if (e.key === 'Escape' && gora.classList.contains('otwarte')) { menu(false); spis.focus(); } });
  setTimeout(() => zakladka(false)); // gdy reszta tego pliku jest już gotowa
  // zmiana języka zostaje w tej samej zakładce
  for (const a of $$('.jez a')) a.addEventListener('click', () => { a.href = a.getAttribute('href').split('#')[0] + location.hash; });

  // ---------- na telefonie najpierw przycisk Androida ----------
  if ($('#p-apk') && /Android/i.test(navigator.userAgent)) { const w = $('#p-win'), a = $('#p-apk'); a.classList.remove('jasny'); w.classList.add('jasny'); w.parentNode.insertBefore(a, w); }

  // ---------- języki: podpowiedź w języku gościa i zamykanie listy ----------
  { const lg = document.documentElement.lang.slice(0, 2), m = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(q => q.slice(0, 2).toLowerCase()).find(q => window.JEZ && JEZ[q]), h = $('.napis h1');
    if (m && m !== lg && h) { const a = document.createElement('a'); a.className = 'jpas'; a.lang = m; a.href = m === 'en' ? BZ || './' : BZ + m + '/'; a.textContent = JEZ[m]; h.after(a); }
    const d = $('.jez'); if (d) document.addEventListener('click', e => { if (d.open && !d.contains(e.target)) d.open = false; }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && d && d.open) { d.open = false; d.querySelector('summary').focus(); } }); }

  // ---------- wejście z TikToka albo z iPhone'a: co zrobić, żeby pobrać ----------
  const pod = $('#podp'), ua = navigator.userAgent, ios = /iPhone|iPad|iPod/i.test(ua), wApce = (ua.match(/(musical_ly|BytedanceWebview|TikTok|trill)|(Instagram)|(FBAN|FBAV|FB_IAB|Messenger)|(Snapchat)/i) || []).slice(1).findIndex(Boolean);
  if (pod && (ios || wApce >= 0)) {
    const E = (t, k, ...d) => { const e = document.createElement(t); if (k) e.className = k; e.append(...d); return e; }, adr = (document.querySelector('link[rel=canonical]') || {href: 'https://mineczek82.github.io/mrokhelm/'}).href;
    const kop = E('button', 'guzik jasny', tl('Skopiuj adres')); kop.type = 'button'; kop.onclick = async () => {
      let ok = false; try { await navigator.clipboard.writeText(adr); ok = true; } catch (e) { const i = E('textarea'); i.value = adr; i.style.cssText = 'position:fixed;opacity:0'; document.body.append(i); i.select(); try { ok = document.execCommand('copy'); } catch (e2) {} i.remove(); }
      kop.textContent = ok ? tl('Skopiowano') : adr.replace('https://', ''); };
    if (ios) pod.append(E('p', '', E('b', '', tl('Na iPhone’a gry jeszcze nie ma.')), tl(' Zagrasz na komputerze z Windowsem albo na telefonie z Androidem. Skopiuj adres i wyślij go sobie na komputer.')), E('div', 'rzad', kop));
    else {
      const chr = E('a', 'guzik', tl('Otwórz w Chrome')); chr.href = adr.replace('https:', 'intent:') + '#Intent;scheme=https;package=com.android.chrome;end';
      pod.append(E('p', '', E('b', '', tl(`Jesteś w przeglądarce ${['TikToka', 'Instagrama', 'Facebooka', 'Snapchata'][wApce]}`)), tl(', a ona często blokuje pobieranie. Otwórz stronę w Chrome i dopiero tam pobierz grę.')), E('div', 'rzad', chr, kop), E('p', 'maly', tl('Nie działa? Kliknij trzy kropki w rogu ekranu i wybierz „Otwórz w przeglądarce”.')));
    }
    pod.hidden = false;
  }

  // ---------- zaproszenie od znajomego: strona/?z=KOD pokazuje kod dużymi literami; adres kodu nie opuszcza strony ----------
  { const z = $('#zapr'), kod = (new URLSearchParams(location.search).get('z') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[O0]/g, 'Q').replace(/[I1]/g, 'L');
    if (z && kod.length === 6) { const E = (t, k, ...d) => { const e = document.createElement(t); if (k) e.className = k; e.append(...d); return e; }, b = E('button', 'guzik jasny', tl('Skopiuj kod')); b.type = 'button'; b.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(kod); ok = true; } catch (e) { const i = E('textarea'); i.value = kod; i.style.cssText = 'position:fixed;opacity:0'; document.body.append(i); i.select(); try { ok = document.execCommand('copy'); } catch (e2) {} i.remove(); } if (ok) { b.textContent = tl('Kod skopiowany'); setTimeout(() => { b.textContent = tl('Skopiuj kod'); }, 2500); } };
      z.append(E('b', 'tyt', tl('Znajomy zaprasza cię do gry')), E('div', 'rzad', (() => { const k = E('span', 'kod', kod.slice(0, 3) + ' ' + kod.slice(3)); k.setAttribute('aria-label', tl('Kod od znajomego') + ': ' + kod.split('').join(' ')); return k; })(), b), E('p', '', tl('Pobierz grę i wpisz ten kod przy pierwszym uruchomieniu. Gdy pokonasz pierwszego bossa, oboje dostaniecie nagrodę.'))); z.hidden = false;
      for (const a of $$('.jez a, a.jpas')) a.href = a.getAttribute('href').split('?')[0] + '?z=' + kod; } }

  // ---------- głębia: olbrzym i półka przesuwają się za myszką ----------
  const olbrzym = $('.vorrakh'), polka = $('.polka'); let widac = true;
  if (matchMedia('(pointer:fine)').matches) scena.addEventListener('pointermove', e => {
    if (spokoj.matches || waski.matches) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    olbrzym.style.translate = `${x * -22}px ${y * -14}px`; polka.style.translate = `${x * 16}px ${y * 5}px`;
  });

  // ---------- iskry nad otchłanią ----------
  const pl = $('#iskry'), c = pl.getContext('2d'), I = []; let W = 0, H = 0, ost = 0, petla = 0;
  const miara = () => { const k = Math.min(devicePixelRatio || 1, 1.5), r = pl.getBoundingClientRect(); W = r.width; H = r.height; pl.width = W * k; pl.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); };
  const nowa = i => ({x: Math.random() * W, y: i ? Math.random() * H : H + 10, r: .8 + Math.random() ** 3 * 3.4, v: 18 + Math.random() * 46, f: Math.random() * 6.3, b: ['#ffb347', '#ff7a2a', '#ffe08a'][Math.random() * 3 | 0]});
  const rysuj = t => {
    petla = 0; if (!widac || document.hidden) return; const dt = Math.min(.05, (t - ost) / 1000); ost = t; c.clearRect(0, 0, W, H);
    for (let i = 0; i < I.length; i++) { const q = I[i]; q.y -= q.v * dt; q.x += Math.sin(t / 900 + q.f) * 14 * dt; if (q.y < -10) I[i] = nowa(0); const a = Math.min(1, q.y / (H * .35)) * (.55 + .45 * Math.sin(t / 260 + q.f)); c.globalAlpha = Math.max(0, a); c.fillStyle = q.b; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 6.3); c.fill(); }
    c.globalAlpha = 1; petla = requestAnimationFrame(rysuj);
  };
  const rusz = () => { if (!spokoj.matches && !petla) { ost = performance.now(); petla = requestAnimationFrame(rysuj); } };
  if (!spokoj.matches) {
    miara(); for (let i = 0; i < (waski.matches ? 26 : 60); i++) I.push(nowa(1));
    const okoSceny = new IntersectionObserver(([e]) => { widac = e.isIntersecting; if (widac) rusz(); }); okoSceny.observe(scena);
    const miarka = new ResizeObserver(miara); miarka.observe(pl); document.addEventListener('visibilitychange', rusz);
  }

  // ---------- film ----------
  const kino = $('#kino'), film = $('#film'); let ktory = 'rozgrywka';
  const FILMY = {rozgrywka: [BZ + 'wideo/rozgrywka.mp4', BZ + 'img/rozgrywka.webp', tl('Nagranie z gry')], film: [BZ + 'wideo/film.mp4', BZ + 'img/film.webp', tl('Film otwierający')]};
  const graj = () => { if (!film.src) film.src = FILMY[ktory][0]; film.controls = true; kino.dataset.gra = 1; const p = film.play(); if (p) p.catch(() => {}); };
  const stop = () => { film.pause(); film.removeAttribute('src'); film.load(); film.controls = false; delete kino.dataset.gra; };
  $('#wlacz').addEventListener('click', graj); document.addEventListener('stop-film', () => { if (kino.dataset.gra) film.pause(); });
  for (const b of $$('.wybor-filmu button')) b.addEventListener('click', () => { if (b.dataset.f === ktory && kino.dataset.gra) return; ktory = b.dataset.f; for (const q of $$('.wybor-filmu button')) q.setAttribute('aria-pressed', q === b); stop(); film.poster = FILMY[ktory][1]; film.setAttribute('aria-label', FILMY[ktory][2]); graj(); });

  // ---------- bohaterowie ----------
  const pole = $('.bohaterowie'), Z = $$('.poczet [role=tab]');
  const wybierz = (z, ruch) => {
    for (const q of Z) { const on = q === z, k = $('#' + q.getAttribute('aria-controls')); q.setAttribute('aria-selected', on); q.tabIndex = on ? 0 : -1; k.hidden = !on; if (on) { pole.style.setProperty('--pole', k.dataset.pole); pole.style.setProperty('--ink', k.dataset.ink); gora.style.setProperty('--pole', k.dataset.pole); gora.style.setProperty('--ink', k.dataset.ink); klatki($('.postac', k)); } }
    if (ruch) z.focus();
  };
  for (const [i, z] of Z.entries()) {
    z.addEventListener('click', () => wybierz(z));
    z.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (d) { e.preventDefault(); wybierz(Z[(i + d + Z.length) % Z.length], true); } });
  }
  document.addEventListener('bohater', e => wybierz($('#t-' + e.detail)));
  // klatki ciosu dokładają się dopiero przy wybranej postaci
  const klatki = p => { if (p.dataset.ok) return; p.dataset.ok = 1; for (let i = 1; i < +p.dataset.n; i++) { const m = new Image(); m.src = `${BZ}img/b/${p.dataset.k}_${i}.webp`; m.alt = ''; p.append(m); } };
  const RYTM = [[1, 90], [2, 150], [3, 60], [4, 260], [0, 0]]; // zamach, wstrzymanie, cios, powrót
  const cios = p => { if (p.dataset.bije) return; const K = $$('img', p); if (K.length < 5 || K.some(k => !k.complete || !k.naturalWidth)) return; p.dataset.bije = 1; const krok = i => { const [k, ms] = RYTM[i]; K.forEach((m, j) => m.style.visibility = j === k ? 'visible' : 'hidden'); if (i < RYTM.length - 1) setTimeout(krok, ms, i + 1); else { K.forEach(m => m.style.visibility = ''); delete p.dataset.bije; } }; krok(0); };
  for (const p of $$('.postac')) { p.addEventListener('click', () => cios(p)); p.addEventListener('pointerenter', () => klatki(p)); }
  const okoPola = new IntersectionObserver(([e]) => { if (e.isIntersecting) { klatki($('.karta:not([hidden]) .postac')); okoPola.disconnect(); } }, {rootMargin: '300px'}); okoPola.observe(pole);

  // ---------- przekrój lochu ----------
  const wczytaj = w => { const m = $('.widok img', w); if (m.dataset.src) { m.src = m.dataset.src; m.removeAttribute('data-src'); } };
  for (const w of $$('.warstwa')) {
    const b = $('.lico', w); b.addEventListener('pointerenter', () => wczytaj(w)); b.addEventListener('focus', () => wczytaj(w));
    b.addEventListener('click', () => { wczytaj(w); const on = w.classList.toggle('otwarta'); b.setAttribute('aria-expanded', on); });
  }

  // ---------- numer wersji prosto z gry (gdy strona stoi w internecie) ----------
  const baza = 'https://raw.githubusercontent.com/mineczek82/mrokhelm/main/';
  const wersja = (plik, id, f) => fetch(baza + plik).then(r => r.ok ? r.json() : null).then(m => { if (m && Number.isInteger(m.v)) $(id).textContent = f(m.v); }).catch(() => {});
  if (/github\.io$/.test(location.hostname)) { const w = document.querySelector('#p-win'), D = w && !/Demo/.test(w.href) ? '' : 'demo/'; wersja(D + 'wersja.json', '#v-pc', v => String(v)); wersja(D + 'android/wersja.json', '#v-tel', v => v % 100 ? `${Math.floor(v / 100)}.${v % 100}` : String(v / 100)); }
}
