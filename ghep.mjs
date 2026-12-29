// Ghép src thành hai bản. Chạy: node ghep.mjs
//   index.html  bản mở trong Claude
//   docs/       bản web riêng: đăng nhập Google thẳng từ trang, cài được lên màn hình chính, mở được khi mất mạng
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const doc = f => readFileSync(new URL('src/' + f, import.meta.url), 'utf8').trimEnd() + '\n', ra = (f, s) => { writeFileSync(new URL(f, import.meta.url), s); console.log(f, Buffer.byteLength(s)); };
const thay = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('không thấy đúng một lần: ' + a); return s.split(a).join(b); };
const TEN = ['1-nen.js', '2-canh.js', '3-trang.js', 'the-san.js', '4-on.js', '5-nguon.js', 'tai-lieu.js', 'lo-trinh.js', 'bai.js', '6-mo.js'], css = doc('kieu.css'), js = TEN.map(doc).join('\n'), jsR = [...TEN.slice(0, -1), 'nen-hoc.js', TEN.at(-1)].map(doc).join('\n'), khung = doc('khung.html');
for (const s of [css, jsR]) if (/<\/(script|style)/i.test(s)) throw new Error('có thẻ đóng');

const TC = new URL('trang-cu.txt', import.meta.url), cu = existsSync(TC) ? readFileSync(TC, 'utf8').trim() : '';
// rieng.json: {truong: đuôi địa chỉ hộp thư trường, drive2: tên kết nối Google Drive thứ hai}. Chỉ nằm trên máy, không đưa lên kho.
const RT = new URL('rieng.json', import.meta.url), rt = existsSync(RT) ? JSON.parse(readFileSync(RT, 'utf8')) : {}, dien = (s, r) => thay(thay(s, '/*TRUONG*/', r.truong || ''), '/*DRIVE2*/', r.drive2 || '');
const WEB = 'https://nguyenluonggiahuy318-arch.github.io/nhip-song/';
ra('index.html', khung.split('/*KIEU*/').join(css).split('/*TRANG*/').join('{\nconst RIENG = null;\n' + thay(thay(dien(js, rt), '/*TRANGCU*/', cu), '/*WEB*/', WEB) + '}'));

mkdirSync(new URL('docs/chu/', import.meta.url), { recursive: true });
const app = '{\n' + doc('0-google.js') + '\n' + thay(thay(dien(jsR, {}), '/*TRANGCU*/', ''), '/*WEB*/', '').replaceAll('Màu và kính', 'Cài đặt') + '}\n', kieu = doc('chu.css') + css;
if (/claude\.ai/.test(app)) throw new Error('còn đường dẫn riêng');
const ma = s => createHash('sha256').update(s).digest('hex').slice(0, 10);
let k = thay(khung, '<h1>Cập nhật</h1>', '<h1>Nhập thông tin</h1>').replaceAll('Màu và kính', 'Cài đặt').replace(/<meta name="claude:search"[^>]*>\n/, '').replace(/<link rel="preconnect"[^>]*>\n/, '').replace(/<link rel="stylesheet" href="https:[^>]*>\n/, '');
k = thay(k, '<meta name="viewport" content="width=device-width, initial-scale=1">', `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://www.googleapis.com; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex">
<meta name="description" content="Lịch, tài liệu theo môn, đồng hồ tập trung và gợi ý nên học.">
<meta name="theme-color" content="#e9eeea" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1613" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Nhịp sống">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="hinh-192.png">
<link rel="apple-touch-icon" href="hinh-180.png">`);
k = k.replace(/<style>\n\/\*KIEU\*\/\n<\/style>/, () => `<link rel="stylesheet" href="kieu.css?v=${ma(kieu)}">`).replace(/<script>\n\/\*TRANG\*\/\n<\/script>/, () => `<script src="cau-hinh.js"></script>\n<script src="trang.js?v=${ma(app)}"></script>`);
if (/KIEU|TRANG\*/.test(k) || /<script>|<style>/.test(k)) throw new Error('chưa thay hết');
// Web riêng chỉ giữ bốn mục: thêm mục Nên học, đánh dấu để ẩn phần Ghi nhanh
k = thay(thay(thay(k, '<body>', '<body class="gon">'), 'href="#tong-quan" data-v="tong-quan"', 'href="#nen-hoc" data-v="nen-hoc"'), '    <section class="v lich" id="v-lich"', `    <section class="v" id="v-nen-hoc" hidden>
      <div class="tieude"><h1>Nên học</h1></div>
      <div class="haicot"><div class="cot"><div class="the" id="nh-0" hidden></div><div class="the" id="nh-1"></div><div class="the" id="nh-3"></div></div><div class="the" id="nh-2"></div></div>
    </section>
    <section class="v lich" id="v-lich"`);
ra('docs/index.html', k); ra('docs/kieu.css', kieu); ra('docs/trang.js', app);
ra('docs/manifest.webmanifest', JSON.stringify({ name: 'Nhịp sống', short_name: 'Nhịp sống', lang: 'vi', start_url: './', scope: './', display: 'standalone', background_color: '#e9eeea', theme_color: '#e9eeea', icons: [192, 512].map(s => ({ src: `hinh-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any' })).concat({ src: 'hinh-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }) }, null, 1));
const chu = ['latin', 'latin-ext', 'vietnamese'].flatMap(b => [400, 500, 600, 700].map(w => `chu/${b}-${w}.woff2`)), vo = ['./', `kieu.css?v=${ma(kieu)}`, `trang.js?v=${ma(app)}`, 'manifest.webmanifest', 'hinh-180.png', 'hinh-192.png', 'hinh-512.png', ...chu];
ra('docs/sw.js', `// Giữ vỏ trang trên máy để mở được khi mất mạng. Không giữ dữ liệu Google.
const TEN = 'nhip-song-${ma(k + kieu + app)}', VO = ${JSON.stringify(vo)};
addEventListener('install', e => e.waitUntil(caches.open(TEN).then(c => c.addAll([...VO, 'cau-hinh.js'].map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(t => t.startsWith('nhip-song-') && t !== TEN).map(t => caches.delete(t)))).then(() => clients.claim())));
const mang = (r, khoa) => fetch(r).then(async t => { if (t.ok) (await caches.open(TEN)).put(khoa, t.clone()); return t; });
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/cau-hinh.js')) { // mới trước, bản giữ sau
    const khoa = e.request.mode === 'navigate' ? './' : 'cau-hinh.js', cho = caches.match(khoa), m = mang(e.request, khoa);
    e.respondWith(Promise.race([m, new Promise(r => setTimeout(r, 3500)).then(() => cho).then(t => t || m)]).catch(async () => (await cho) || Response.error()));
  } else e.respondWith(caches.match(e.request).then(t => t || (u.pathname.includes('/pdf.') ? mang(e.request, e.request) : fetch(e.request)))); // bộ đọc PDF nặng, giữ lại sau lần dùng đầu
});
`);
