// 루트 도메인 - Service Worker
const CACHE_NAME = 'root-domain-v37-home-redesign-d';
const urlsToCache = [
    './',
    './index.html',
    './js/i18n.js',
    './manifest.json',
    './icon-192.svg',
    './icon-512.svg',
    './img/d/logo.svg',
    './img/d/hero.svg',
    './img/d/hsp.svg',
    './img/d/timer.svg',
    './img/d/love.svg',
    './js/locales/ko.json',
    './js/locales/en.json',
    './js/locales/zh.json',
    './js/locales/hi.json',
    './js/locales/ru.json',
    './js/locales/ja.json',
    './js/locales/es.json',
    './js/locales/pt.json',
    './js/locales/id.json',
    './js/locales/tr.json',
    './js/locales/de.json',
    './js/locales/fr.json'
];

// Install
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(urlsToCache))
    );
    self.skipWaiting();
});

// Fetch - GET & same-origin only; network-first for HTML/locales, ok basic cache for static assets
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const requestUrl = new URL(event.request.url);
    if (requestUrl.origin !== self.location.origin) return;

    const isLocaleJson = requestUrl.pathname.includes('/js/locales/') && requestUrl.pathname.endsWith('.json');
    const isHtmlNavigation = event.request.mode === 'navigate' || requestUrl.pathname.endsWith('.html');

    if (isLocaleJson || isHtmlNavigation) {
        event.respondWith(
            fetch(event.request).catch(() => caches.match(event.request))
        );
        return;
    }

    event.respondWith(
        fetch(event.request).then((r) => {
            if (r && r.ok && r.type === 'basic') {
                const c = r.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, c));
            }
            return r;
        }).catch(() => caches.match(event.request))
    );
});

// Activate
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});
