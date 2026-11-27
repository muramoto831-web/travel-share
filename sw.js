const CACHE_NAME = 'travel-list-pwa-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png'
];

// インストール時にアプリ本体をキャッシュ
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 古いキャッシュの削除
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 通信処理（GASのAPI通信はキャッシュせず常に最新を取得、画面ファイルはキャッシュ活用）
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('script.google.com')) {
    return; // スプレッドシート通信はそのままネットへ
  }
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});