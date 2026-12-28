/* Sổ Thu Chi – service worker: chạy khi mất mạng, tải nhanh hơn */
const CACHE='stc-v128';
const CORE=['./','index.html','app.css?v=128','icons.js?v=128','app.js?v=128','cloud.js?v=128','skin.js?v=128','store.js?v=128','features.js?v=128','ux.js?v=128','more.js?v=128','ux2.js?v=128','ux3.js?v=128','pro.js?v=128','mascot.js?v=128','kaizen.js?v=128','nuoimeo.js?v=128','mascot/coin.webp?v=128','manifest.json','icon-192.png?v=128','icon-512.png?v=128','apple-touch-icon.png?v=128','favicon.png?v=128'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
/* bấm thông báo nhắc trả nợ vay → mở app */
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus();}return self.clients.openWindow('./');}));
});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==location.origin)return;
  if(/\.(mp4|webm|mov)$/i.test(url.pathname)||req.headers.get('range'))return; /* video: để trình duyệt tự xử lý */
  if(url.pathname.endsWith('version.json'))return;
  /* màn Nuôi Mèo Xu 3D (~1,3 MB, chỉ tải khi mở màn đó): lấy bản đã lưu trước; mỗi phiên bản app có bộ nhớ riêng nên không bị cũ */
  if(url.pathname.includes('/meo3d/')){
    e.respondWith(caches.open(CACHE).then(c=>c.match(req).then(hit=>hit||fetch(req.url,{cache:'reload',credentials:'same-origin'}).then(r=>{if(r.ok)c.put(req,r.clone());return r;}))));
    return;
  }
  const isPage=req.mode==='navigate'||/\.(html|js|css|json)$/i.test(url.pathname)||url.pathname.endsWith('/');
  if(isPage){
    /* mạng trước (luôn lấy bản mới), mất mạng thì dùng bản đã lưu */
    e.respondWith(fetch(req.url,{cache:'no-store',credentials:'same-origin'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return r;})
      .catch(()=>caches.match(req,{ignoreSearch:req.mode==='navigate'}).then(r=>r||caches.match('index.html'))));
    return;
  }
  /* ảnh, icon: lấy từ bộ nhớ trước cho nhanh */
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return r;})));
});
