// もくじ：ネットが無くても開けるようにする仕組み（サービスワーカー）
// - ページ本体：ネット優先・無い／遅いときは前回の控え
// - 各アプリの manifest とアイコン（同じサイトの別のフォルダ）：ネット優先・だめなら控え
// - 字（Google Fonts）：一度読めたものを控える
// 開いた順（localStorage）には触らない。
const CACHE = 'mokuji-v2';
const PAGE = './';
const WAIT_MS = 3000;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([new Request(PAGE, { cache: 'reload' }), './manifest.webmanifest', './icon-192.png', './favicon-32.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mokuji-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

function netFirst(req, key) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), WAIT_MS);
    fetch(req, { cache: 'no-cache' }).then((res) => {
      clearTimeout(timer);
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key || req, copy)); }
      resolve(res);
    }, (err) => { clearTimeout(timer); reject(err); });
  }).catch(() => caches.match(key || req, { ignoreSearch: true }).then((hit) => hit || Promise.reject(new Error('no cache'))));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') {
    if (url.origin !== location.origin) return;
    e.respondWith(netFirst(req, PAGE).catch(() => new Response('<meta charset="utf-8"><p style="font:16px sans-serif;padding:24px">一度ネットにつないで開いてください。</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin === location.origin) {
    e.respondWith(netFirst(req).catch(() => fetch(req)));
  }
});
