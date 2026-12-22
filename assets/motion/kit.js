// CMS Motion Kit, konsep "Scan & Cetak".
// Tiap klip: { dur, props, build(el, props) => frame(t, dur) }. Semua posisi dihitung dari t, jadi render selalu sama.
import { scene3d } from './kit3d.js';
import { daftarkan } from './gaya.js';

const clamp = (x) => Math.min(1, Math.max(0, x));
const out = (x) => 1 - Math.pow(1 - clamp(x), 4);
const inn = (x) => Math.pow(clamp(x), 3);
const io = (x) => ((x = clamp(x)), x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const seg = (t, a, d, e = out) => e((t - a) / d);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const h = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; };
const BRAND = '/brands/cms/assets/';

const ICON = {
  toner: '<rect x="22" y="6" width="20" height="10" rx="3"/><rect x="17" y="16" width="30" height="42" rx="4"/><path d="M25 28h14v14H25z"/>',
  kalender: '<rect x="8" y="12" width="48" height="44" rx="5"/><path d="M8 26h48M20 6v12M44 6v12M20 38h8M36 38h8"/>',
  acara: '<path d="M8 12h48v30H8zM32 42v10M20 58l12-8 12 8M18 32l9-8 7 6 12-10"/>',
  sewa: '<rect x="14" y="8" width="36" height="16" rx="3"/><rect x="8" y="24" width="48" height="20" rx="4"/><path d="M16 44v12h32V44M20 34h12"/>',
  jual: '<path d="M8 20 32 8l24 12v24L32 56 8 44zM8 20l24 12 24-12M32 32v24"/>',
  service: '<path d="M40 10a14 14 0 0 0-13 19L9 47a6 6 0 0 0 8 8l18-18a14 14 0 0 0 19-15l-9 8-9-3-2-8z"/>',
  sparepart: '<circle cx="32" cy="32" r="9"/><path d="M27 7h10l2 8 5 3 8-2 5 9-6 5v6l6 5-5 9-8-2-5 3-2 8H27l-2-8-5-3-8 2-5-9 6-5v-6l-6-5 5-9 8 2 5-3z"/>',
};
const icon = (n, s = 64) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${ICON[n] || ICON.sewa}</svg>`;
const WA = '<svg width="76" height="76" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.200-1.360A10 10 0 1 0 12 2zm0 18.200a8.200 8.200 0 0 1-4.200-1.150l-.300-.180-3.080.810.820-3-.200-.310A8.200 8.200 0 1 1 12 20.200zm4.500-6.140c-.250-.120-1.460-.720-1.680-.800-.230-.080-.390-.120-.560.120-.160.250-.640.800-.780.970-.150.160-.290.180-.540.060-1.460-.730-2.420-1.300-3.380-2.950-.260-.440.260-.410.730-1.360.080-.160.040-.300-.020-.430-.060-.120-.560-1.340-.760-1.840-.200-.480-.410-.420-.560-.420h-.480c-.160 0-.430.060-.660.310-.230.250-.860.850-.860 2.070s.890 2.400 1.010 2.560c.120.170 1.750 2.670 4.230 3.740 1.570.680 2.190.740 2.970.620.480-.070 1.460-.600 1.670-1.170.210-.580.210-1.070.140-1.180-.060-.100-.220-.160-.470-.290z"/></svg>';

// Baris teks muncul di belakang garis cahaya pemindai.
function scanLine(el, html, css) {
  const n = h(`<div class="line" style="${css}"><div class="body">${html}</div><div class="scan"></div></div>`);
  el.append(n);
  const body = n.firstElementChild, bar = n.lastElementChild;
  return (p) => {
    body.style.clipPath = `inset(-20% -5% ${(1 - p) * 120 - 20}% -5%)`;
    bar.style.top = `${p * 100}%`;
    bar.style.opacity = p <= 0 || p >= 1 ? 0 : Math.min(1, (1 - p) * 5);
  };
}

let nomor = 0;
export const clips = {
  // ---------- Latar ----------
  latar: { dur: 6, props: {}, build(el) {
    el.innerHTML = `<div class="fill" style="background:linear-gradient(165deg,#022B59 0%,#074A8C 55%,#0B60B4 100%)"></div>
      <div class="fill dots" style="background:radial-gradient(circle,#C4E2F4 0 5px,transparent 6px) 0 0/44px 44px;opacity:.2;-webkit-mask:radial-gradient(900px 700px at 100% 100%,#000,transparent)"></div>
      <div class="abs beam" style="left:0;right:0;height:420px;background:linear-gradient(transparent,rgba(196,226,244,.07) 85%,transparent)"></div>`;
    const [, dots, beam] = el.children;
    return (t, d) => { dots.style.backgroundPosition = `0 ${(-88 * t) / d}px`; beam.style.top = `${-420 + 2340 * ((t % d) / d)}px`; };
  } },

  // ---------- Judul ----------
  hook: { dur: 3, props: { kecil: 'Mesin fotocopy', besar: 'Macet lagi?', y: 330 }, build(el, p) {
    const w = h(`<div class="abs" style="left:72px;top:${p.y}px"></div>`); el.append(w);
    const a = scanLine(w, esc(p.kecil), 'font-weight:600;font-size:76px;line-height:1.15');
    const b = scanLine(w, esc(p.besar), 'font-weight:800;font-size:148px;line-height:1.08;letter-spacing:-3px');
    const u = h('<div style="height:16px;width:300px;background:#EC462F;margin-top:26px;transform-origin:0 50%;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)"></div>'); w.append(u);
    return (t, d) => { a(seg(t, 0.05, 0.4, io)); b(seg(t, 0.3, 0.55, io)); u.style.transform = `scaleX(${seg(t, 0.8, 0.45)})`; const o = seg(t, d - 0.3, 0.3, inn); w.style.opacity = 1 - o; w.style.transform = `translateY(${-40 * o}px)`; };
  } },
  // Kata raksasa untuk lapisan di belakang mesin atau orang
  'kata-belakang': { dur: 3, props: { kata: 'SEWA', y: 420, jarak: 270, warna: '#FFFFFF' }, build(el, p) {
    const rows = [1, 0.32, 0.12].map((o, i) => h(`<div class="abs" style="left:50%;white-space:nowrap;top:${p.y + i * p.jarak}px;font-weight:800;font-size:340px;line-height:1;letter-spacing:-12px;color:${p.warna};opacity:${o}">${esc(p.kata)}</div>`));
    el.append(...rows);
    // Muat selebar layar
    const r = document.createRange(); r.selectNodeContents(rows[0]); const s = Math.min(1.25, 980 / r.getBoundingClientRect().width);
    return (t, d) => rows.forEach((n, i) => { const q = seg(t, i * 0.09, 0.55); n.style.transform = `translate(-50%, ${(1 - q) * 160}px) scale(${s})`; n.style.clipPath = `inset(0 -30% ${(1 - q) * 100}% -30%)`; el.style.opacity = 1 - seg(t, d - 0.25, 0.25, inn); });
  } },

  // ---------- Penanda ----------
  label: { dur: 3, props: { teks: 'Service', x: 72, y: 270 }, build(el, p) {
    const n = h(`<div class="abs tag" style="left:${p.x}px;top:${p.y}px">${esc(p.teks)}</div>`); el.append(n);
    return (t, d) => { const a = seg(t, 0, 0.45), o = seg(t, d - 0.3, 0.3, inn); n.style.transform = `translateX(${-90 * (1 - a) + 60 * o}px)`; n.style.opacity = Math.min(a * 2, 1 - o); };
  } },
  'nama-orang': { dur: 4, props: { nama: 'Nama Teknisi', peran: 'Teknisi CMS', y: 1120 }, build(el, p) {
    const n = h(`<div class="abs" style="left:72px;top:${p.y}px;display:flex;align-items:stretch"><div style="width:14px;background:#EC462F"></div><div style="background:#fff;color:#022B59;padding:22px 40px 22px 30px;clip-path:polygon(0 0,100% 0,calc(100% - 22px) 100%,0 100%)"><div style="font-weight:800;font-size:54px;line-height:1.15">${esc(p.nama)}</div><div style="font-weight:500;font-size:38px;line-height:1.25;color:#0B60B4">${esc(p.peran)}</div></div></div>`); el.append(n);
    const [bar, card] = n.children;
    return (t, d) => { const o = seg(t, d - 0.35, 0.35, inn); bar.style.transform = `scaleY(${seg(t, 0, 0.35) * (1 - o)})`; const q = seg(t, 0.18, 0.5) * (1 - o); card.style.clipPath = `inset(0 ${100 - q * 100}% 0 0)`; };
  } },
  angka: { dur: 3.5, props: { dari: 0, ke: 4, depan: '', belakang: '', teks: 'layanan dalam satu vendor', y: 520 }, build(el, p) {
    const n = h(`<div class="abs" style="left:72px;right:72px;top:${p.y}px"><div class="num" style="font-weight:800;font-size:330px;line-height:1;letter-spacing:-12px;font-variant-numeric:tabular-nums"></div><div class="cap" style="font-weight:600;font-size:60px;line-height:1.2;max-width:760px"></div></div>`); el.append(n);
    const [num, cap] = n.children; cap.textContent = p.teks;
    return (t, d) => { const q = seg(t, 0.05, 1); num.textContent = p.depan + Math.round(p.dari + (p.ke - p.dari) * q) + p.belakang; num.style.transform = `translateY(${(1 - seg(t, 0, 0.5)) * 80}px)`; const c = seg(t, 0.45, 0.5); cap.style.opacity = c; cap.style.transform = `translateY(${(1 - c) * 30}px)`; n.style.opacity = Math.min(seg(t, 0, 0.2), 1 - seg(t, d - 0.25, 0.25, inn)); };
  } },
  // Daftar layanan keluar seperti lembar kertas
  layanan: { dur: 4.5, props: { butir: [['sewa', 'Sewa'], ['jual', 'Jual'], ['service', 'Service'], ['sparepart', 'Sparepart']], y: 430 }, build(el, p) {
    const rows = p.butir.map(([i, s], k) => h(`<div class="abs" style="left:72px;width:800px;top:${p.y + k * 190}px;height:164px;background:#fff;color:#022B59;border-radius:14px;display:flex;align-items:center;gap:36px;padding:0 40px"><div style="color:#0B60B4;display:flex">${icon(i, 88)}</div><div style="font-weight:700;font-size:66px">${esc(s)}</div></div>`));
    el.append(...rows);
    return (t, d) => rows.forEach((n, k) => { const q = seg(t, k * 0.28, 0.55), o = seg(t, d - 0.45 + k * 0.05, 0.3, inn); n.style.transform = `translateX(${-960 * (1 - q) + 1100 * o}px)`; });
  } },
  // Bingkai foto asli, dibuka oleh garis pemindai
  'bingkai-foto': { dur: 4, props: { foto: '', posisi: '50% 50%', x: 72, y: 620, w: 900, h: 640, miring: -2, muat: 'cover' }, build(el, p) {
    const n = h(`<div class="abs" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;background:#fff;border-radius:26px;padding:14px"><div style="position:relative;width:100%;height:100%;border-radius:16px;overflow:hidden;background:#C4E2F4"><img style="width:100%;height:100%;object-fit:${p.muat};object-position:${p.posisi}"><div class="scan"></div></div></div>`); el.append(n);
    const img = n.querySelector('img'), bar = n.querySelector('.scan'); if (p.foto) img.src = p.foto; else img.remove();
    return (t, d) => { const a = seg(t, 0, 0.5), s = seg(t, 0.25, 0.7, io), o = seg(t, d - 0.3, 0.3, inn); n.style.opacity = Math.min(a * 2, 1 - o); n.style.transform = `translateY(${120 * (1 - a) - 60 * o}px) rotate(${p.miring * a}deg)`; img.style.clipPath = `inset(0 0 ${100 - s * 100}% 0)`; img.style.transform = `scale(${1 + (0.05 * t) / d})`; bar.style.top = `${s * 100}%`; bar.style.opacity = s <= 0 || s >= 1 ? 0 : 1; };
  } },

  // Foto mesin asli tanpa latar (PNG transparan)
  'mesin-asli': { dur: 4, props: { foto: '', x: 190, y: 640, w: 700, h: 700 }, build(el, p) {
    const n = h(`<div class="abs" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px"><div class="abs" style="left:14%;right:14%;bottom:-14px;height:60px;border-radius:50%;background:radial-gradient(closest-side,rgba(1,24,58,.75),transparent)"></div><img style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%"><div class="scan"></div></div>`); el.append(n);
    const [sh, img, bar] = n.children; if (p.foto) img.src = p.foto; else img.remove();
    return (t, d) => { const s = seg(t, 0.1, 0.9, io), o = seg(t, d - 0.3, 0.3, inn); sh.style.opacity = s; img.style.clipPath = `inset(${100 - s * 100}% 0 0 0)`; bar.style.top = `${100 - s * 100}%`; bar.style.opacity = s <= 0 || s >= 1 ? 0 : 1; n.style.transformOrigin = '50% 100%'; n.style.transform = `scale(${1 + (0.05 * t) / d})`; n.style.opacity = 1 - o; };
  } },

  // ---------- Transisi: tertutup penuh di tengah durasi ----------
  'transisi-kertas': { dur: 1, props: {}, build(el) {
    const s = ['#0B60B4', '#C4E2F4', '#FFFFFF'].map((c) => h(`<div class="abs" style="left:-60px;right:-60px;top:-60px;height:2160px;background:${c}"></div>`)); el.append(...s);
    return (t) => s.forEach((n, i) => { const a = seg(t, i * 0.06, 0.36, io), b = seg(t, 0.56 + (2 - i) * 0.05, 0.36, io); n.style.transform = `translateY(${2200 * (1 - a) - 2200 * b}px) rotate(${(1 - a) * 2 - b * 2}deg)`; });
  } },
  'transisi-scan': { dur: 0.8, props: {}, build(el) {
    el.innerHTML = `<div class="abs" style="top:0;bottom:0;left:0;width:1500px;background:linear-gradient(90deg,transparent,rgba(196,226,244,.55) 40%,#fff 48% 52%,rgba(196,226,244,.55) 60%,transparent)"></div>`;
    const n = el.firstChild; return (t, d) => { const q = io(t / d); n.style.transform = `translateX(${-1500 + 2580 * q}px) scaleX(${1 + Math.sin(q * Math.PI) * 1.8})`; n.style.opacity = t <= 0 || t >= d ? 0 : 1; };
  } },

  // ---------- Logo dan penutup ----------
  logo: { dur: 3, props: { latar: 'dark', y: 760 }, build(el, p) {
    const n = h(`<div class="abs" style="left:140px;width:800px;top:${p.y}px"><img src="${BRAND}cms-logo-on-${p.latar}.png" style="width:100%;display:block"><div class="scan" style="left:auto;right:auto;top:-30px;bottom:-30px;width:10px;height:auto"></div></div>`); el.append(n);
    const [img, bar] = n.children;
    return (t, d) => { const q = seg(t, 0.1, 0.9, io); img.style.clipPath = `inset(0 ${100 - q * 100}% 0 0)`; bar.style.left = `${q * 100}%`; bar.style.opacity = q <= 0 || q >= 1 ? 0 : 1; n.style.transform = `scale(${1 + 0.03 * seg(t, 0.8, d - 0.8, (x) => clamp(x))})`; };
  } },
  penutup: { dur: 5, props: { atas: 'Konsultasi gratis', judul: 'Ceritakan kebutuhan kantor Anda', wa: '0812-1000-8595', situs: 'ciptamultisolution.com' }, build(el, p) {
    el.innerHTML = `<div class="abs panel" style="left:0;right:0;top:560px;bottom:0;background:#fff;color:#022B59"></div>
      <img class="abs" src="${BRAND}cms-logo-on-dark.png" style="left:240px;width:600px;top:270px">
      <div class="abs" style="left:72px;top:660px"><div class="tag">${esc(p.atas)}</div></div>
      <div class="abs" style="left:72px;width:880px;top:780px;color:#022B59;font-weight:800;font-size:92px;line-height:1.12;letter-spacing:-2px;text-wrap:balance">${esc(p.judul)}</div>
      <div class="abs" style="left:72px;top:1150px;background:#60B40B;color:#022B59;border-radius:28px;padding:30px 48px 30px 38px;display:flex;align-items:center;gap:26px;font-weight:800;font-size:82px;line-height:1;white-space:nowrap">${WA}<span>${esc(p.wa)}</span></div>
      <div class="abs" style="left:76px;top:1335px;color:#022B59;font-weight:600;font-size:46px">${esc(p.situs)}</div>`;
    const [panel, ...r] = el.children;
    return (t) => { panel.style.transform = `translateY(${1400 * (1 - seg(t, 0, 0.6))}px)`; r.forEach((n, i) => { const q = seg(t, i === 0 ? 0.05 : 0.25 + i * 0.12, 0.5); n.style.opacity = q; n.style.transform = `translateY(${50 * (1 - q)}px)` + (i === 3 ? ` scale(${1 + 0.025 * Math.max(0, Math.sin((t - 1.4) * 3)) * (t > 1.4)})` : ''); }); };
  } },

  // ---------- Subtitle ----------
  // baris: [{ mulai, selesai, teks }]; atau pakai --srt
  subtitle: { dur: 4, props: { y: 1330, baris: [{ mulai: 0.1, selesai: 2, teks: 'Mesin rusak di jam sibuk?' }, { mulai: 2, selesai: 3.9, teks: 'Teknisi kami bantu cek' }] }, build(el, p) {
    const n = h(`<div class="sub" style="top:${p.y}px"><div class="plate"></div></div>`), plate = n.firstChild; el.append(n);
    if (p.kulit) { plate.style.cssText = p.kulit.plate; el.append(h(`<style>.k${++nomor} .w.on{background:none;color:inherit;${p.kulit.on}}</style>`)); n.classList.add(`k${nomor}`); }
    // Tiap potongan maksimal 5 kata supaya cepat terbaca; waktu kata dibagi menurut panjangnya.
    const parts = p.baris.flatMap((b) => {
      const w = b.teks.trim().split(/\s+/), k = Math.ceil(w.length / 5), len = (x) => x.length + 2, all = w.reduce((s, x) => s + len(x), 0);
      let c = b.mulai; const timed = w.map((x) => { const a = c; c += ((b.selesai - b.mulai) * len(x)) / all; return { x, a, b: c }; });
      const size = Math.ceil(w.length / k), res = []; for (let i = 0; i < timed.length; i += size) res.push(timed.slice(i, i + size));
      // Kata sambung tidak menggantung di akhir potongan
      for (let i = 0; i < res.length - 1; i++) if (res[i].length > 1 && /^(dan|atau|di|ke|dari|yang|untuk|dengan)$/i.test(res[i].at(-1).x)) res[i + 1].unshift(res[i].pop());
      return res;
    });
    let cur = -1;
    return (t) => {
      const i = parts.findIndex((q) => t >= q[0].a && t < q.at(-1).b);
      if (i !== cur) { cur = i; plate.style.width = ''; plate.innerHTML = i < 0 ? '' : parts[i].map((w) => `<span class="w">${esc(w.x)}</span>`).join(' '); }
      n.style.visibility = i < 0 ? 'hidden' : 'visible'; if (i < 0) return;
      if (!plate.style.width) { const r = document.createRange(); r.selectNodeContents(plate); plate.style.width = `${Math.ceil(r.getBoundingClientRect().width) + parseFloat(getComputedStyle(plate).paddingLeft) * 2 + parseFloat(getComputedStyle(plate).borderLeftWidth) * 2 + 4}px`; }
      parts[i].forEach((w, k) => plate.children[k].classList.toggle('on', t >= w.a && t < w.b));
      const q = seg(t, parts[i][0].a, 0.18); plate.style.transform = `translateY(${14 * (1 - q)}px) scale(${0.96 + 0.04 * q})`;
    };
  } },
};

// ---------- 3D ----------
for (const [id, model, dur] of [['3d-mesin', 'copier', 5], ['3d-toner', 'toner', 4], ['3d-kertas', 'paper', 4], ['3d-kunci', 'wrench', 4]])
  clips[id] = { dur, props: { x: 40, y: 460, ukuran: 1000 }, build(el, p) {
    const s = scene3d(model, 1000, 1000);
    s.canvas.style.cssText = `position:absolute;left:${p.x}px;top:${p.y}px;width:${p.ukuran}px;height:${p.ukuran}px`;
    el.append(s.canvas); return (t, d) => s.frame(t, d);
  } };

daftarkan(clips, { h, esc, seg, out, inn, io, clamp, icon, WA, BRAND, scene3d, scanLine, subtitle: clips.subtitle });

// Susun banyak klip di satu garis waktu: [{ klip, mulai, dur, props }]
let layers = [];
window.load = async (list) => {
  document.body.querySelectorAll('.clip').forEach((n) => n.remove());
  await Promise.all([500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px Poppins`)));
  layers = list.map((l) => {
    const c = clips[l.klip]; if (!c) throw new Error(`Klip tidak dikenal: ${l.klip}`);
    const el = h('<div class="clip"></div>'); document.body.append(el);
    return { el, a: l.mulai || 0, d: l.dur || c.dur, f: c.build(el, { ...c.props, ...l.props }) };
  });
  await Promise.all([...document.images].map((i) => i.decode()));
  return Math.max(...layers.map((l) => l.a + l.d));
};
window.seek = (t) => layers.forEach((l) => { const on = t >= l.a - 1e-6 && t < l.a + l.d - 1e-6; l.el.style.display = on ? '' : 'none'; if (on) l.f(t - l.a, l.d); });
window.daftar = Object.fromEntries(Object.entries(clips).map(([k, v]) => [k, { dur: v.dur, props: v.props }]));
window.ready = true;
