/* 이범석 아카이브 — 서비스 워커 v4 (2027-01-01, 상단 「공유」 버튼 추가)
   · HTML 문서(index.html)·pwa.js·manifest·sw.js 자체는 network-first — 항상 서버의 최신본을 먼저 받고,
     오프라인일 때만 캐시로 폴백합니다. (v1에서 캐시된 옛 index.html이 계속 보이던 문제 해결)
   · 아이콘·이미지·음성 등 정적 자산은 cache-first — 한 번 받으면 빠르게 재사용합니다.
   · 외부 링크(블로그·수노·부크크 등)는 캐시하지 않고 그대로 네트워크로 보냅니다.
   · 앱을 고쳐 다시 올릴 때는 CACHE 이름의 v4를 v5, v6…로 올려 주세요. */
const CACHE = 'leebeomseok-archive-v4';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './pwa.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png'
];

const SCOPE = new URL(self.registration.scope);
const CORE_PATHS = new Set([
  SCOPE.pathname,
  SCOPE.pathname + 'index.html',
  SCOPE.pathname + 'pwa.js',
  SCOPE.pathname + 'manifest.webmanifest'
]);
const SW_PATH = SCOPE.pathname + 'sw.js';
const INDEX_CACHE_KEY = new URL('./index.html', SCOPE).href;

/* 브라우저 HTTP 캐시(약 10분)까지 우회해 진짜 최신 파일로 사전 캐시 */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(CORE.map((path) => {
        const url = new URL(path, SCOPE).href;
        return fetch(new Request(url, { cache: 'reload' }))
          .then((res) => { if (res && res.ok) return cache.put(url, res); })
          .catch(() => {});
      })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isCoreRequest(req, url) {
  if (req.mode === 'navigate' || req.destination === 'document') return true;
  return CORE_PATHS.has(url.pathname) || url.pathname.endsWith('/');
}

/* network-first: 서버 최신본을 받아 캐시를 갱신하고 반환. 오프라인일 때만 캐시 폴백 */
function networkFirst(url) {
  const isDir = url.pathname === SCOPE.pathname || url.pathname.endsWith('/');
  const cacheKey = isDir ? INDEX_CACHE_KEY : url.origin + url.pathname;
  return fetch(new Request(url.origin + url.pathname, { cache: 'no-store', credentials: 'same-origin' })).then((res) => {
    if (res && res.status === 200 && (res.type === 'basic' || res.type === 'default')) {
      const copy = res.clone();
      caches.open(CACHE).then((cache) => cache.put(cacheKey, copy)).catch(() => {});
    }
    return res;
  }).catch(() =>
    caches.match(cacheKey).then((hit) => hit || caches.match(INDEX_CACHE_KEY))
      .then((hit) => hit || Response.error())
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // 외부 사이트는 캐시하지 않음

  // sw.js 자체는 절대 캐시하지 않고 항상 네트워크에서 최신 확인
  if (url.pathname === SW_PATH) {
    event.respondWith(fetch(new Request(url.href, { cache: 'no-store' })).catch(() => caches.match(url.href)));
    return;
  }

  // HTML/navigation 및 핵심 파일은 network-first
  if (isCoreRequest(req, url)) {
    event.respondWith(networkFirst(url));
    return;
  }

  // 그 외 정적 자산(아이콘·이미지·음성)은 cache-first
  event.respondWith(
    caches.match(req).then((exact) => exact || caches.match(req, { ignoreSearch: true })).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && (res.type === 'basic' || res.type === 'default')) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => Response.error());
    })
  );
});
