/* 小路的好物分享：心得編輯器的離線快取
   只處理編輯器需要的檔案；網站首頁與試算表資料照常走網路，不受影響。 */
const VERSION = 'lu-editor-v3';
const CORE = [
  'editor.html',
  'fonts/genryu-m-0.woff2',
  'fonts/genryu-b-0.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/marked/15.0.7/marked.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.2.4/purify.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('lu-editor') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const isEditorPage = url => url.origin === location.origin && /\/editor\.html$/.test(url.pathname);
const isCached = (url, req) =>
  CORE.some(p => new URL(p, location.href).href === url.href) ||
  url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' ||
  (url.origin === location.origin && url.pathname.includes('/fonts/')) ||
  (url.origin === location.origin && url.pathname.includes('/photos/') && /editor\.html/.test(req.referrer));

/* 編輯器頁面：先試網路（最多等 3 秒），拿到新版就更新快取；沒網路就用快取 */
async function editorPage(req) {
  const cache = await caches.open(VERSION);
  try {
    const res = await Promise.race([
      fetch(req),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))
    ]);
    if (res.ok) cache.put('editor.html', res.clone());
    return res;
  } catch (err) {
    return (await cache.match('editor.html')) || Response.error();
  }
}

/* 其他資源：有快取就先用，同時在背景更新 */
async function staleWhileRevalidate(req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  const update = fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
    return res;
  }).catch(() => hit);
  return hit || update;
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (isEditorPage(url)) { e.respondWith(editorPage(e.request)); return; }
  if (isCached(url, e.request)) e.respondWith(staleWhileRevalidate(e.request));
});
