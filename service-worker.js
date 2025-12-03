const CACHE_NAME = '4d-cache-v1';
const OFFLINE_URL = '/';

self.addEventListener('install', (e)=>{
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache)=>{
      return cache.addAll([
        '/',
        '/index.html',
        '/style.css',
        '/app.js',
        '/manifest.json'
      ]);
    })
  );
  self.skipWaiting();
});

self.addEventListener('fetch', (e)=>{
  const url = new URL(e.request.url);
  // Bypass API requests to avoid caching dynamic data
  if(url.origin === 'https://script.google.com') {
    e.respondWith(fetch(e.request).catch(()=> caches.match('/index.html')));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((r)=> r || fetch(e.request).then(resp=>{
      return caches.open(CACHE_NAME).then(cache=>{
        cache.put(e.request, resp.clone());
        return resp;
      });
    })).catch(()=> caches.match('/index.html'))
  );
});
