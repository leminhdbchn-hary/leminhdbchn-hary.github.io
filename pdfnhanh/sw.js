// PDFnhanh — lưu toàn bộ app vào bộ nhớ để chạy offline
const VERSION='pdfnhanh-8b40fc325a';
const FILES=[
  './',
  './fonts/be-vietnam-pro-latin-400-normal.woff2',
  './fonts/be-vietnam-pro-latin-500-normal.woff2',
  './fonts/be-vietnam-pro-latin-600-normal.woff2',
  './fonts/be-vietnam-pro-latin-700-normal.woff2',
  './fonts/be-vietnam-pro-latin-ext-400-normal.woff2',
  './fonts/be-vietnam-pro-latin-ext-500-normal.woff2',
  './fonts/be-vietnam-pro-latin-ext-600-normal.woff2',
  './fonts/be-vietnam-pro-latin-ext-700-normal.woff2',
  './fonts/be-vietnam-pro-vietnamese-400-normal.woff2',
  './fonts/be-vietnam-pro-vietnamese-500-normal.woff2',
  './fonts/be-vietnam-pro-vietnamese-600-normal.woff2',
  './fonts/be-vietnam-pro-vietnamese-700-normal.woff2',
  './fonts/fonts.css',
  './icons/apple-touch-icon.png',
  './icons/favicon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './index.html',
  './lib/core/tesseract-core-lstm.wasm.js',
  './lib/core/tesseract-core-simd-lstm.wasm.js',
  './lib/jszip.min.js',
  './lib/lang/vie.traineddata.gz',
  './lib/pdf-lib.min.js',
  './lib/pdf.min.js',
  './lib/pdf.worker.min.js',
  './lib/qrcode.js',
  './lib/tesseract-worker.min.js',
  './lib/tesseract.min.js',
  './manifest.webmanifest'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
    .then(()=>self.clients.matchAll()).then(cs=>cs.forEach(c=>c.postMessage('cached'))));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res;
  }).catch(()=>r.mode==='navigate'?caches.match('./index.html'):Response.error())));
});
