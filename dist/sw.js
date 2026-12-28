// 仅提供用户明确保存的页面、题库和图片。常规浏览不会自动保存整套资源。
const base = new URL(self.registration.scope);
const prefix = 'sams-offline-v1-' + base.pathname + '-';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function cached(req, media) {
  const names = await caches.keys();
  for (const name of names) {
    if (!name.startsWith(prefix)) continue;
    if (media && name === prefix + 'app') continue;
    const hit = await caches.match(req, { cacheName: name });
    if (hit) return hit;
  }
}

async function reply(req, url) {
  const local = url.pathname.slice(base.pathname.length);
  const media = local.startsWith('assets/') || local.startsWith('data/geo-');
  const route = local === '' || local === 'index.html';
  const key = route ? base.href : req;
  if (media) {
    // 原始题图文件名包含内容指纹，可安全复用离线副本。
    const hit = await cached(key, true);
    if (hit) return hit;
  }
  try {
    const live = await fetch(req);
    if (live.ok || live.status < 500) return live;
    return (await cached(key)) || live;
  } catch {
    return (await cached(key)) || Response.error();
  }
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const path = url.pathname.slice(base.pathname.length);
  if (/^(?:index\.html)?$|^(?:assets|js|styles|data\/banks)\//.test(path) || path === 'data/atlas-core.js' || path.startsWith('data/geo-'))
    event.respondWith(reply(req, url));
});
