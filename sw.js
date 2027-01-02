/* Sổ Thu Chi – service worker: chạy khi mất mạng, tải nhanh hơn */
const CACHE='stc-v154';
const CORE=['./','index.html','app.css?v=154','icons.js?v=154','app.js?v=154','cloud.js?v=154','skin.js?v=154','store.js?v=154','features.js?v=154','ux.js?v=154','more.js?v=154','ux2.js?v=154','ux3.js?v=154','pro.js?v=154','mascot.js?v=154','kaizen.js?v=154','tongket.js?v=154','bieudo.js?v=154','nuoirong.js?v=154','mascot/coin.webp?v=154','manifest.json','icon-192.png?v=154','icon-512.png?v=154','apple-touch-icon.png?v=154','favicon.png?v=154'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))));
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
  const luu=(k,r)=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(k,cp));}return r;};
  /* v149: tệp JS, CSS có ?v= đúng phiên bản này thì không bao giờ đổi nội dung → lấy bản đã lưu, không tải lại ~1 MB mỗi lần mở app */
  const ban=url.searchParams.get('v');
  if(ban&&CACHE==='stc-v'+ban&&/\.(js|css)$/i.test(url.pathname)){
    e.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(hit=>hit||fetch(req.url,{cache:'no-store',credentials:'same-origin'}).then(r=>luu(req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||Response.error()))));
    return;
  }
  const isPage=req.mode==='navigate'||/\.(html|js|css|json)$/i.test(url.pathname)||url.pathname.endsWith('/');
  if(isPage){
    /* mạng trước (luôn lấy bản mới); mất mạng, hoặc mạng quá 3 giây chưa trả lời, thì dùng bản đã lưu. Trang chính luôn lưu một khoá duy nhất */
    const nav=req.mode==='navigate',khoa=nav?'index.html':req,cu=()=>caches.match(khoa).then(r=>r||(nav?undefined:caches.match('index.html')));
    const mang=fetch(req.url,{cache:'no-store',credentials:'same-origin'}).then(r=>luu(khoa,r));
    e.respondWith(new Promise((xong,hong)=>{
      const t=setTimeout(()=>cu().then(r=>{if(r)xong(r);}),3000);
      mang.then(r=>{clearTimeout(t);xong(r);},er=>{clearTimeout(t);cu().then(r=>r?xong(r):hong(er));});
    }));
    return;
  }
  /* ảnh, icon: lấy từ bộ nhớ trước cho nhanh */
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return r;})));
});
