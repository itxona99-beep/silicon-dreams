// Bosh video, mashinalar yo'li, shahar ko'rsatkichi. Tashqi so'rov va hisoblagich yo'q
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], sokin = matchMedia('(prefers-reduced-motion: reduce)').matches;

const top_ = $('.top'); new IntersectionObserver(([e]) => top_.classList.toggle('qat', !e.isIntersecting), { rootMargin: `-${top_.offsetHeight + 10}px 0px 0px` }).observe($('#bosh'));
const bol = $$('.top nav a').map(a => [a, $(a.getAttribute('href'))]), kor = new IntersectionObserver(L => { for (const e of L) { const a = bol.find(q => q[1] === e.target)[0]; e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); } }, { rootMargin: '-45% 0px -55%' }); bol.forEach(q => kor.observe(q[1]));

// Bosh video: to'rt shahar, har biri 3.2 soniya. Yuklangunicha va harakat kamaytirilganda surat turadi
const kino = $('#kino'), tox = $('#toxta'), sh = $$('.shlar button'), UZ = 12.8 / sh.length; let qol = sokin || navigator.connection?.saveData;
const olib = () => { if (!kino.src) { kino.src = innerWidth < 861 ? kino.dataset.kichik : kino.dataset.mp4; kino.preload = 'auto'; } }, yurgiz = () => { olib(); kino.play().catch(() => belgi()); };
const belgi = () => { tox.classList.toggle('tox', kino.paused); tox.setAttribute('aria-label', kino.paused ? 'Videoni davom ettirish' : "Videoni to\u2018xtatish"); };
let tanla = -1; const ayt = () => { const t = kino.currentTime || 0, n = tanla >= 0 ? tanla : Math.min(sh.length - 1, Math.floor(t / UZ + .01)); sh.forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.style.setProperty('--t', i === n ? Math.max(0, t / UZ - n).toFixed(3) : 0); }); };
for (const x of ['play', 'pause']) kino.addEventListener(x, belgi); for (const x of ['timeupdate', 'seeked']) kino.addEventListener(x, ayt); for (const x of ['playing', 'seeked']) kino.addEventListener(x, () => kino.classList.add('bor')); tox.onclick = () => { qol = !kino.paused; qol ? kino.pause() : yurgiz(); };
kino.addEventListener('seeked', () => { tanla = -1; }); kino.addEventListener('error', () => { kino.classList.remove('bor'); $('.shlar').style.display = 'none'; });
sh.forEach((b, i) => b.onclick = () => { olib(); tanla = i; ayt(); const o = () => { kino.currentTime = i * UZ + .04; }; kino.readyState ? o() : kino.addEventListener('loadedmetadata', o, { once: true }); if (!qol) yurgiz(); });
new IntersectionObserver(([e]) => { if (e.isIntersecting && !qol) yurgiz(); else if (!e.isIntersecting && !kino.paused) kino.pause(); }).observe($('#bosh')); belgi();

// Mashinalar: davlat bo'yicha saralash, sichqoncha bilan surish
const yul = $('#yul'), [ch, un] = $$('.surish button'); const chek = () => { ch.disabled = yul.scrollLeft < 8; un.disabled = yul.scrollLeft > yul.scrollWidth - yul.clientWidth - 8; };
yul.addEventListener('scroll', chek, { passive: true }); addEventListener('resize', chek); chek(); for (const b of [ch, un]) b.onclick = () => yul.scrollBy({ left: b.dataset.sur * yul.clientWidth * .7, behavior: sokin ? 'auto' : 'smooth' });
const dv = $$('.dav button'); for (const b of dv) b.onclick = () => { dv.forEach(x => x.setAttribute('aria-pressed', x === b)); for (const l of yul.querySelectorAll('li')) l.hidden = !!b.dataset.o && l.dataset.o !== b.dataset.o; yul.scrollLeft = 0; chek(); };
let bx = null, bs = 0; yul.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { bx = e.clientX; bs = yul.scrollLeft; } });
addEventListener('pointermove', e => { if (bx !== null) { if (Math.abs(e.clientX - bx) > 4) yul.classList.add('ush'); yul.scrollLeft = bs - (e.clientX - bx); } }); addEventListener('pointerup', () => { bx = null; yul.classList.remove('ush'); }); yul.addEventListener('dragstart', e => e.preventDefault());

// Shaharlar: yangi surat to'liq kelgach, eskisining ustiga chiqadi
const xar = $('#xar'), izoh = $('#izoh'), tt = $$('.gur button'); let nav = 0;
for (const b of tt) { const y = () => { const i = new Image(1920, 1080); i.src = `media/c_${b.dataset.k}.webp`; return i; }; b.addEventListener('pointerenter', y, { once: true });
  b.onclick = async () => { const n = ++nav; tt.forEach(x => x.setAttribute('aria-pressed', x === b)); const i = y(); i.alt = `${b.dataset.n}, o\u2018yindan surat`; await i.decode().catch(() => { }); if (n !== nav) return; const eski = [...xar.children]; xar.append(i); izoh.innerHTML = b.dataset.i; setTimeout(() => eski.forEach(x => x.remove()), sokin ? 0 : 400); if (innerWidth <= 1000) xar.scrollIntoView({ block: 'start', behavior: sokin ? 'auto' : 'smooth' }); }; }

// Yuklab olish. O'rnatuvchi boshqa xostingda bo'lsa (sayt/joy.json), tugma oddiy havola. Aks holda bo'laklar uchtadan olinadi, SHA-256 bilan tekshiriladi va bitta faylga yig'iladi. Internet uzilsa, olingan bo'laklar qoladi
const mobil = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent), F = JSON.parse($('#fayl')?.textContent || '{"qism":[]}'), tg = $$('[data-yuk]'), hl = $$('[data-hol]'), bor = [], kel = F.qism.map(() => 0); let hol = '', fayl = null;
const yoz = (h, tugma, matn) => { hol = h; for (const b of tg) { b.textContent = tugma; b.classList.toggle('yur', h === 'yur'); } for (const p of hl) { p.hidden = false; p.textContent = matn; } };
const foiz = () => { const p = Math.floor(kel.reduce((a, b) => a + b, 0) / F.hajm * 100); for (const b of tg) { b.style.setProperty('--p', p + '%'); b.textContent = `Yuklanmoqda, ${p}\u00a0%`; } };
const kut = ms => new Promise(q => setTimeout(q, ms)), hesh = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))].map(q => q.toString(16).padStart(2, '0')).join('');
async function bolak(i, umumiy) {
  const [u, n, h] = F.qism[i];
  for (let urin = 0; ; urin++) {
    const c = new AbortController(), uz = () => c.abort(); let jim = 0; const soat = () => { clearTimeout(jim); jim = setTimeout(uz, 30000); }; umumiy.addEventListener('abort', uz);
    try {
      soat(); const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw Object.assign(Error(r.status), { eski: r.status === 404 }); const d = [], o = r.body.getReader(); kel[i] = 0;
      for (; ;) { const { done, value } = await o.read(); if (done) break; soat(); d.push(value); kel[i] += value.length; foiz(); }
      const b = new Blob(d); if (b.size !== n || (crypto.subtle && await hesh(b) !== h)) throw Error('buzilgan'); bor[i] = b; return;
    } catch (x) { kel[i] = 0; if (umumiy.aborted || x.eski || urin >= 3) throw x; foiz(); await kut(1000 * 2 ** urin); } finally { clearTimeout(jim); umumiy.removeEventListener('abort', uz); }
  }
}
function saqla() { const a = document.createElement('a'); a.href = URL.createObjectURL(fayl); a.download = F.nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
async function yukla() {
  if (hol === 'yur') return; if (hol === 'eski') return location.reload(); if (fayl) return saqla(); for (const b of tg) b.style.minWidth = b.offsetWidth + 'px'; yoz('yur', 'Yuklanmoqda', 'Sahifani yopmang. Tugagach, fayl o\u2018zi saqlanadi.'); foiz();
  const c = new AbortController(), nav = F.qism.map((_, i) => i).filter(i => !bor[i]), ishchi = async () => { while (nav.length) await bolak(nav.shift(), c.signal); };
  try { await Promise.all([ishchi(), ishchi(), ishchi()]); fayl = new Blob(bor, { type: 'application/octet-stream' }); yoz('tayyor', 'Qayta saqlash', `${F.nom} saqlandi. Uni brauzerning yuklamalar ro\u2018yxatidan oching.`); saqla(); }
  catch (x) { c.abort(); if (x.eski) yoz('eski', 'Sahifani yangilash', 'O\u2018yinning yangi versiyasi chiqdi. Sahifani yangilab, qayta yuklab oling.'); else yoz('xato', 'Davom ettirish', 'Yuklash uzildi. Internetni tekshirib, tugmani bosing: olingan qismi qayta yuklanmaydi.'); }
}
for (const b of $$('[data-tashqi]')) { if (mobil) b.href = '#yuklash'; else b.addEventListener('click', () => { for (const p of hl) { p.hidden = false; p.textContent = 'Yuklash boshlandi. Fayl brauzerning yuklamalar ro\u2018yxatida chiqadi.'; } }); }
if (!mobil) for (const b of tg) { b.setAttribute('role', 'button'); b.onclick = e => { e.preventDefault(); yukla(); }; b.onkeydown = e => { if (e.key === ' ') { e.preventDefault(); yukla(); } }; }
addEventListener('beforeunload', e => { if (hol === 'yur') e.preventDefault(); });

if (mobil) { $('#yukla').hidden = true; const m = $('.mobil'); m.hidden = false; $('#ulash').onclick = async () => { const d = { title: 'Silicon Dreams', url: location.origin + location.pathname }; try { if (navigator.share) return await navigator.share(d); await navigator.clipboard.writeText(d.url); $('#ulash').textContent = 'Havola nusxalandi'; } catch { } }; }
