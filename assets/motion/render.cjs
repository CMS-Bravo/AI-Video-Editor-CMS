#!/usr/bin/env node
// Render CMS Motion Kit. Jalankan dari akar repo; lihat README.md di folder ini.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const { once } = require('events');

const ROOT = path.resolve(__dirname, '../..');
const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (opt[args[i].slice(2)] = args[++i]) : pos.push(args[i]);
const [what, outFile] = pos;
const FPS = Number(opt.fps || 30);
const die = (m) => { console.error(m); process.exit(1); };
if (!what || (what !== 'daftar' && !outFile)) die('Pakai: render.cjs <klip|susunan.json|daftar> <keluaran.mov|.webm|.mp4|.png> [--props \'{"teks":"..."}\'] [--srt berkas.srt] [--dur detik] [--saat detik]');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ttf': 'font/ttf', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});

// Foto lokal boleh di mana saja, dimasukkan sebagai data URL
const inline = (l) => {
  const f = l.props?.foto;
  if (!f || f.startsWith('data:')) return l;
  if (!fs.existsSync(f)) die(`Foto tidak ditemukan: ${f}`);
  return { ...l, props: { ...l.props, foto: `data:${TYPES[path.extname(f).toLowerCase()]};base64,${fs.readFileSync(f).toString('base64')}` } };
};
const srt = (f) => {
  const s = (x) => { const [a, b, c] = x.trim().replace(',', '.').split(':'); return +a * 3600 + +b * 60 + +c; };
  return fs.readFileSync(f, 'utf8').replace(/\r/g, '').trim().split(/\n\s*\n/).map((b) => {
    const l = b.split('\n'), i = l.findIndex((x) => x.includes('-->')); if (i < 0) return null;
    const [a, z] = l[i].split('-->'); return { mulai: s(a), selesai: s(z), teks: l.slice(i + 1).join(' ').replace(/<[^>]+>/g, '') };
  }).filter((b) => b && b.teks.trim());
};

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/assets/motion/kit.html`);
  await page.waitForFunction('window.ready', null, { timeout: 20000 }).catch(() => die('Kit gagal dimuat: ' + errors.join('; ') + '. Sudah menjalankan npm install di assets/motion?'));
  if (what === 'daftar') { console.log(JSON.stringify(await page.evaluate('daftar'), null, 1)); await browser.close(); server.close(); return; }

  let list;
  if (what.endsWith('.json')) list = JSON.parse(fs.readFileSync(what, 'utf8'));
  else {
    const props = opt.props ? JSON.parse(opt.props) : {}; let dur = opt.dur && Number(opt.dur);
    if (opt.srt) { props.baris = srt(opt.srt); dur = dur || Math.max(...props.baris.map((b) => b.selesai)) + 0.2; }
    list = [{ klip: what, dur, props }];
  }
  const total = await page.evaluate((l) => load(l), list.map(inline));
  const ext = path.extname(outFile), shot = (t) => page.evaluate((x) => seek(x), t).then(() => page.screenshot(ext === '.mp4' ? { type: 'jpeg', quality: 96 } : { omitBackground: true, type: 'png' }));
  fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  if (ext === '.png') fs.writeFileSync(outFile, await shot(Number(opt.saat ?? total / 2)));
  else {
    const codec = { '.mov': ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0'], '.webm': ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '24', '-row-mt', '1'], '.mp4': ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-movflags', '+faststart'] }[ext];
    if (!codec) die(`Format tidak didukung: ${ext}`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', ext === '.mp4' ? 'mjpeg' : 'png', '-framerate', FPS, '-i', '-', ...codec, outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round(total * FPS);
    for (let i = 0; i < n; i++) if (!ff.stdin.write(await shot(i / FPS))) await once(ff.stdin, 'drain');
    ff.stdin.end();
    const [code] = await once(ff, 'close'); if (code) die(`ffmpeg gagal (${code})`);
  }
  if (errors.length) die('Galat di halaman: ' + errors.join('; '));
  console.log(`${outFile} (${total.toFixed(2)} dtk)`);
  await browser.close(); server.close();
})().catch((e) => die(e.stack));
