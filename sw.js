const scope = self.registration.scope;
const prefix = 'liuren:' + scope + ':';
const cacheName = prefix + 'v1';
const page = new URL('index.html', scope).href;
const assets = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png']
  .map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const key of await caches.keys()){
      if(key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // 分享参数由页面读取，所有盘面共用一份离线 HTML。
  url.search = url.hash = '';
  const key = url.href === scope ? page : url.href;
  if(!assets.includes(key)) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(event.request, {cache:'no-store'});
      if(response.ok && !response.redirected){
        const copy = response.clone();
        event.waitUntil(caches.open(cacheName).then(cache => cache.put(key, copy)));
      }
      return response;
    } catch {
      return (await caches.match(key, {cacheName})) || Response.error();
    }
  })());
});
