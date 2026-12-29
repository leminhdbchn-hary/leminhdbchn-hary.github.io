/* Sổ Thu Chi – service worker: chạy khi mất mạng, tải nhanh hơn */
const CACHE='stc-v133';
const CORE=['./','index.html','app.css?v=133','icons.js?v=133','app.js?v=133','cloud.js?v=133','skin.js?v=133','store.js?v=133','features.js?v=133','ux.js?v=133','more.js?v=133','ux2.js?v=133','ux3.js?v=133','pro.js?v=133','mascot.js?v=133','kaizen.js?v=133','nuoirong.js?v=133','mascot/coin.webp?v=133','manifest.json','icon-192.png?v=133','icon-512.png?v=133','apple-touch-icon.png?v=133','favicon.png?v=133'];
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
  /* màn Nuôi bầy rồng 3D (chỉ chủ app, chỉ tải khi mở màn đó): lấy bản đã lưu trước; mỗi phiên bản app có bộ nhớ riêng nên không bị cũ */
  if(url.pathname.includes('/rong3d/')){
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
