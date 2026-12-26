// Giữ vỏ trang trên máy để mở được khi mất mạng. Không giữ dữ liệu Google.
const TEN = 'nhip-song-b41856322e', VO = ["./","kieu.css?v=be26bd8595","trang.js?v=d180a1d1a2","manifest.webmanifest","hinh-180.png","hinh-192.png","hinh-512.png","chu/latin-400.woff2","chu/latin-500.woff2","chu/latin-600.woff2","chu/latin-700.woff2","chu/latin-ext-400.woff2","chu/latin-ext-500.woff2","chu/latin-ext-600.woff2","chu/latin-ext-700.woff2","chu/vietnamese-400.woff2","chu/vietnamese-500.woff2","chu/vietnamese-600.woff2","chu/vietnamese-700.woff2"];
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
