// 앱 설치용 서비스워커: 화면 파일은 항상 최신을 먼저 받고, 안 되면 저장본 사용 + 새 글 알림 받기
const CACHE = 'notice-v4';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

// 새 글 알림(Firebase): 알림 표시와 눌렀을 때 해당 글 열기는 Firebase가 처리
try {
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
                'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
  firebase.initializeApp({
    apiKey: 'AIzaSyCqKkWreZajcvS4A8VcVPO6lmzijVOAd7o',
    authDomain: 'gs25-share.firebaseapp.com',
    projectId: 'gs25-share',
    storageBucket: 'gs25-share.firebasestorage.app',
    messagingSenderId: '153795432266',
    appId: '1:153795432266:web:42870405001e2bd49a3bb3'
  });
  firebase.messaging();
} catch (e) {}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // 구글 서버 요청은 건드리지 않음
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { // 항상 최신 버전 확인
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
