/* Sổ Thu Chi – màn "Nuôi bầy rồng" 3D (v133, thay Nuôi Mèo Xu)
   - CHỈ chủ app (isOwner()) có tính năng này: thẻ ở Tổng quan, mục trong Cài đặt, tab máy tính và màn hình đều do tệp này
     dựng lên khi đúng tài khoản, gỡ sạch khi không phải; người khác không thấy gì và không tải gì trong rong3d/.
   - Cảnh 3D nằm trong rong3d/ (Three.js + mô hình Blender) và CHỈ tải khi mở màn này; rời màn 45 giây thì trả lại bộ nhớ.
   - Trạng thái bầy: tc_rong = {rong:[{m: mã màu, d: điểm lớn, t: tên bạn đặt, tt: lúc đặt, n: ngày nở, n1/n2: ngày thành
     thiếu niên/trưởng thành}], trung:[mã màu chưa nở], ngay:{d: ngày, …điểm từng việc}, qua:{n: số quà, moc: ngày được quà gần nhất}}.
     Đi kèm bản sao lưu và đồng bộ Google của chủ app; khi nhận bản khác thì GỘP lấy phần lớn hơn, rồng không bao giờ nhỏ lại.
   - Điểm mỗi ngày (cả bầy cùng được, tối đa 8): cho ăn 1, tắm 1, ngủ 1, chơi hoặc vuốt ve 1, có ghi sổ hôm nay 2,
     góp tiết kiệm hôm nay 2 (hoặc 1 nếu tháng này thu nhiều hơn chi). Lớn ở 200 và 600 điểm. Chi nhiều chỉ làm rồng buồn.
   - Quà: cứ 7 ngày ghi sổ liên tiếp được một món trang trí phòng (QUA, hình trong rong3d/qua.js); đứt chuỗi không mất quà cũ.
   - Khuya (22h–5h) mở màn thì cả bầy ngủ sẵn; buổi sáng mở lần đầu thì cả bầy dậy chào.
   - Ảnh nhật ký (tc_rong_anh) chỉ nằm trên máy, không vào bản sao lưu; máy khác sẽ tự chụp ảnh của tuổi hiện tại.
   - tc_rong_off = '1': tắt; mục trong Cài đặt vẫn còn để bật lại. */
(function(){
const $=id=>document.getElementById(id);
const get=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const put=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}};
const json=k=>{try{return JSON.parse(get(k)||'null');}catch(e){return null;}};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const chu=()=>{try{return !!isOwner();}catch(e){return false;}};
const tat=()=>get('tc_rong_off')==='1';
const gio=()=>{const h=new Date().getHours();return h>=18||h<6;};   /* tối thì phòng lên đèn */

const MAU={no:'#d98f3e',vui:'#dc5f73',hu:'#eab032'};
/* cùng thứ tự với MAU, KIEU trong rong3d/rong.js */
const BE=[{t:'Cam',a:'#ffb52e',b:'#ff8f1f',d:'khoan thai'},{t:'Đào',a:'#ffa6bd',b:'#ff7fa8',d:'nhảy chân sáo'},{t:'Tím',a:'#bb9dff',b:'#9b78f0',d:'rón rén'},{t:'Đỏ',a:'#ff6440',b:'#ec3a2c',d:'phi nước đại'},{t:'Ngọc',a:'#5fdcab',b:'#28bd93',d:'uốn lượn'},{t:'Biển',a:'#77c3ff',b:'#3d9cf5',d:'lạch bạch'},{t:'Tuyết',a:'#f3f7ff',b:'#c5d3ee',d:'lướt êm'}];
const MOC=[0,200,600,900],TUOI=['Rồng con','Thiếu niên','Trưởng thành'];
const QUA=[['🎏','Dây cờ'],['🏮','Đèn lồng'],['🪴','Chậu hoa'],['🎈','Bóng bay'],['⭐','Dây đèn sao'],['🌙','Trăng khuyết']],CHUOI=7;
const khuya=()=>{const h=new Date().getHours();return h>=22||h<5;},sang=()=>{const h=new Date().getHours();return h>=5&&h<11;};
const H=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const NGAY=/^\d{4}-\d\d-\d\d$/,laNgay=x=>typeof x==='string'&&NGAY.test(x)?x:'';
const gonTen=t=>Array.from(String(t||'').replace(/\s+/g,' ').trim()).slice(0,14).join('');
const VIEC={an:1,tam:1,ngu:1,choi:1,ghi:2,tk:2};
const gd=d=>d>=MOC[2]?2:d>=MOC[1]?1:0,tien=d=>{const g=gd(d);return clamp((d-MOC[g])/(MOC[g+1]-MOC[g]),0,1);};

/* ---------- Trạng thái bầy rồng ---------- */
function sach(x){
  const rong=[],co=new Set();
  ((x&&Array.isArray(x.rong))?x.rong:[]).forEach(r=>{const m=r&&+r.m;if(!BE[m]||co.has(m))return;co.add(m);const o={m:m,d:Math.max(0,Math.floor(+r.d||0))},t=typeof r.t==='string'?gonTen(r.t):'';
    if(t)o.t=t;if(+r.tt>0)o.tt=+r.tt;['n','n1','n2'].forEach(k=>{if(laNgay(r[k]))o[k]=r[k];});rong.push(o);});
  if(!rong.length){rong.push({m:0,d:0,n:todayStr()});co.add(0);}
  const n=x&&x.ngay&&typeof x.ngay.d==='string'?x.ngay:{d:''},ngay={d:n.d};Object.keys(VIEC).forEach(k=>{if(+n[k]>0)ngay[k]=Math.min(VIEC[k],+n[k]);});
  const q=x&&x.qua;
  return {rong:rong,trung:BE.map((_,i)=>i).filter(i=>!co.has(i)),ngay:ngay,qua:{n:q&&+q.n>0?Math.min(999,Math.floor(+q.n)):0,moc:q?laNgay(q.moc):''}};   /* bé chưa nở thì luôn còn trứng */
}
let D=sach(json('tc_rong'));
let chon=+get('tc_rong_chon')||0,chonTrung=0;
const be=()=>D.rong.find(r=>r.m===chon)||D.rong[0];
const ghiMay=()=>put('tc_rong',JSON.stringify(D));
function luu(){ghiMay();try{saveAll();}catch(e){console.error(e);}}
/* gộp hai bản: mỗi bé lấy điểm cao hơn, đã nở ở đâu thì là đã nở */
function gop(a,b){
  a=sach(a);b=sach(b);const r=a.rong.map(x=>{const y=b.rong.find(z=>z.m===x.m);if(!y)return x;const o={m:x.m,d:Math.max(x.d,y.d)},z=(y.tt||0)>(x.tt||0)?y:x;   /* tên: lấy lần đặt sau cùng */
    if(z.t)o.t=z.t;if(z.tt)o.tt=z.tt;['n','n1','n2'].forEach(k=>{const v=[x[k],y[k]].filter(Boolean).sort()[0];if(v)o[k]=v;});return o;});
  b.rong.forEach(y=>{if(!r.some(x=>x.m===y.m))r.push(y);});
  const ngay=a.ngay.d>=b.ngay.d?Object.assign({},a.ngay):Object.assign({},b.ngay);
  if(a.ngay.d===b.ngay.d)Object.keys(VIEC).forEach(k=>{const v=Math.max(a.ngay[k]||0,b.ngay[k]||0);if(v)ngay[k]=v;});
  return sach({rong:r,ngay:ngay,qua:{n:Math.max(a.qua.n,b.qua.n),moc:a.qua.moc>b.qua.moc?a.qua.moc:b.qua.moc}});
}
const homNay=()=>Object.keys(VIEC).reduce((s,k)=>s+(D.ngay.d===todayStr()?D.ngay[k]||0:0),0);
/* tính điểm một việc: mỗi việc chỉ tính một lần trong ngày, cả bầy cùng được */
function diem(k,n){
  if(!chu()||tat())return 0;
  const nay=todayStr();if(D.ngay.d!==nay)D.ngay={d:nay};
  const them=Math.min(VIEC[k],n===undefined?VIEC[k]:n)-(D.ngay[k]||0);if(them<=0)return 0;
  D.ngay[k]=(D.ngay[k]||0)+them;D.rong.forEach(r=>{const g=gd(r.d);r.d+=them;for(let i=g+1;i<=gd(r.d);i++)r['n'+i]=nay;});return them;
}

const goi=r=>r.t||BE[r.m].t;   /* tên bạn đặt, chưa đặt thì gọi theo màu */
/* chuỗi ngày ghi sổ liên tiếp, tính tới hôm nay (hôm nay chưa ghi thì tới hôm qua), chỉ đếm sau lần nhận quà gần nhất */
const luiNgay=(s,n)=>{const [y,m,d]=s.split('-').map(Number),x=new Date(y,m-1,d-n,12);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');};
function chuoi(){
  const nay=todayStr(),co=new Set();txs.forEach(t=>{if(t&&t.date&&t.date<=nay)co.add(t.date);});
  let x=co.has(nay)?nay:luiNgay(nay,1);const cuoi=x;let n=0;while(n<CHUOI&&x>D.qua.moc&&co.has(x)){n++;x=luiNgay(x,1);}
  return {n:n,cuoi:cuoi,nay:co.has(nay)};
}
/* đủ chuỗi thì tặng quà; trả về true nếu vừa có quà mới. Chỉ ghi trên máy như điểm từ sổ */
function xetQua(){
  if(!chu()||tat())return false;const c=chuoi();if(c.n<CHUOI)return false;
  D.qua={n:D.qua.n+1,moc:c.cuoi};ghiMay();return true;
}
const soQua=()=>Math.min(QUA.length,D.qua.n),cat=()=>{const x=json('tc_rong_cat');return Array.isArray(x)?x:[];};
const dangBay=()=>QUA.map((_,i)=>i).filter(i=>i<soQua()&&!cat().includes(i));

/* ---------- Tâm trạng tính từ sổ ---------- */
function chamHomNay(){const v=json('tc_rong_vuot');return v&&v.d===todayStr()?{v:+v.v||0,an:+v.an||0}:{v:0,an:0};}
function cham(v,an){const c=chamHomNay();put('tc_rong_vuot',JSON.stringify({d:todayStr(),v:Math.min(20,c.v+v),an:Math.min(20,c.an+an)}));}
function huXu(){
  const g=(goals||[]).filter(x=>x&&x.target>0),dich=g.reduce((s,x)=>s+x.target,0),co=g.reduce((s,x)=>s+clamp(x.saved||0,0,x.target),0);
  return {n:g.length,co,dich,pct:dich?co/dich:0};
}
function tamTrang(){
  const nay=todayStr(),thang=nay.slice(0,7);let cuoi='',hn=0,thu=0,chi=0;
  txs.forEach(t=>{if(!t||!t.date||t.date>nay)return;if(t.date>cuoi)cuoi=t.date;if(t.date===nay)hn++;
    if(t.date.slice(0,7)===thang&&isCashFlow(t)){if(t.type==='thu')thu+=t.amount||0;else if(t.type==='chi')chi+=t.amount||0;}});
  const cach=cuoi?daysBetween(cuoi,nay):-1;
  const c=chamHomNay(),no=Math.min(100,(cach<0?35:cach===0?55+15*hn:Math.max(10,62-17*cach))+c.an);
  const vui=clamp(Math.round(60+(thu>0?30*clamp((thu-chi)/thu,-1,1):0)+c.v),5,100);
  return {no,vui,hn,cach,thu,chi,hu:huXu()};
}
/* ---------- Chuyện mới từ lần xem trước ---------- */
const idMax=()=>txs.reduce((m,t)=>Math.max(m,+t.id||0),0);
function ghiNho(){const h=huXu(),g={};D.rong.forEach(r=>{g[r.m]=gd(r.d);});put('tc_rong_xem',JSON.stringify({id:idMax(),co:h.co,gd:g,qua:soQua()}));}
/* trả nợ, trả lãi vay, trả thẻ là việc tốt: không làm rồng buồn */
const traNo=t=>!!(t.loanId||t.loanHistId)||/^trả (lãi|nợ|gốc|thẻ|góp)/i.test(t.item||'')||/^(trả|vay) ?nợ/i.test(t.group||'');
function chuyenMoi(){
  const x=json('tc_rong_xem');if(!x)return [];
  const moi=txs.filter(t=>t&&(+t.id||0)>x.id&&isCashFlow(t)),h=huXu(),st=tamTrang(),out=[];
  if(h.co!==x.co)out.push({k:'hu',vao:h.co>x.co,to:Math.abs(h.co-x.co)>=Math.max(2e6,h.dich*.1),pct:h.pct});
  else if(moi.some(t=>t.type==='thu'&&t.amount>=1e6))out.push({k:'luong'});
  else if(moi.some(t=>t.type==='chi'&&!traNo(t)&&t.amount>=Math.max(2e6,st.thu*.1)))out.push({k:'chiLon'});
  if(moi.length)out.push({k:'ghi'});
  return out;
}
const sapLon=()=>{const x=json('tc_rong_xem'),g=x&&x.gd;return g?D.rong.filter(r=>g[r.m]!==undefined&&g[r.m]<gd(r.d)):[];};
const quaMoi=()=>{const x=json('tc_rong_xem');return !!x&&soQua()>(x.qua||0);};
/* điểm từ sổ: hôm nay có ghi khoản nào, có góp tiết kiệm hay tháng này còn dư */
function diemSo(){
  if(!chu()||tat())return 0;
  const s=tamTrang(),nay=todayStr();let n=0;if(s.hn>0)n+=diem('ghi');
  const v=json('tc_rong_hu');
  if(!v||v.d!==nay){put('tc_rong_hu',JSON.stringify({d:nay,co:v?v.nay:s.hu.co,nay:s.hu.co}));}
  else if(v.nay!==s.hu.co)put('tc_rong_hu',JSON.stringify({d:nay,co:v.co,nay:s.hu.co}));
  const goc=json('tc_rong_hu'),gui=txs.some(t=>t&&t.date===nay&&(t.savOf||/^Gửi tiết kiệm/.test(t.note||'')));
  if(gui||(goc&&s.hu.co>goc.co))n+=diem('tk',2);else if(s.hn>0&&s.thu>s.chi)n+=diem('tk',1);
  if(n)ghiMay();xetQua();return n;   /* chỉ ghi trên máy: đi cùng lần lưu sổ kế tiếp, không tự làm hai máy lệch nhau */
}

/* ---------- Giao diện ---------- */
const NUT=[['an','🐟','Cho ăn'],['tam','🛁','Tắm'],['ngu','🌙','Đi ngủ'],['tai','✨','Trổ tài']];
const TRO=[['dao','Đi dạo',1],['duoi','Đuổi bắt',2],['ran','Rồng rắn',3],['bong','Chuyền bóng',2],['mua','Nhảy múa',3],['thuthi','Thủ thỉ',2]];
function dungMan(){
  if($('screen-rong'))return;
  const s=document.createElement('div');s.className='screen';s.id='screen-rong';
  const do_=(k,ten,mau)=>'<div class="nr-d"><span>'+ten+'</span><span class="nr-thanh"><i id="nr-b-'+k+'" style="background:'+mau+'"></i></span><b id="nr-s-'+k+'"></b><small id="nr-g-'+k+'"></small></div>';
  s.innerHTML='<div class="inner"><div class="scr-head"><button class="back-btn" onclick="goBack()" aria-label="Quay lại">‹</button><h2 class="screen-title">Nuôi bầy rồng</h2></div>'+
    '<div class="nr-san" id="nrSan"><div class="nr-cho" id="nrCho"></div></div><div class="nr-tt" id="nrTt" aria-live="polite"></div>'+
    '<div class="nr-ngay"><b id="nrNgay"></b><span class="nr-thanh"><i id="nrNgayB"></i></span></div>'+
    '<div class="nr-cs" id="nrCs">'+NUT.map(([k,e,t])=>'<button type="button" data-k="'+k+'" disabled><span class="nr-e" aria-hidden="true">'+e+'</span><span>'+t+'</span></button>').join('')+'</div>'+
    '<div class="nr-the"><h3>Rủ cả bầy chơi</h3><div class="nr-chon" id="nrTro">'+TRO.map(([k,t,n])=>'<button type="button" data-k="'+k+'" data-it="'+n+'" disabled>'+t+'</button>').join('')+'</div></div>'+
    '<div class="nr-the"><div class="nr-dau"><h3>Bầy rồng</h3><span id="nrSo"></span></div><div class="nr-chon" id="nrBe"></div>'+
      '<div class="nr-dau nr-ten"><span class="nr-t2"><b id="nrTen"></b><button type="button" id="nrDoi">Đổi tên</button></span><span id="nrDiem"></span></div><div class="nr-thanh nr-lon"><i id="nrLon"></i></div><p class="nr-mo" id="nrCon"></p><p class="nr-mo" id="nrHomNay"></p></div>'+
    '<div class="nr-the"><div class="nr-dau"><h3 id="nrNkT"></h3><button type="button" class="nr-lk" id="nrChup" disabled>Chụp ảnh mới</button></div><div class="nr-nk" id="nrNk"></div></div>'+
    '<div class="nr-the"><div class="nr-dau"><h3>Quà trang trí phòng</h3><span id="nrQuaSo"></span></div><div class="nr-chuoi" id="nrChuoi" role="img"></div><p class="nr-mo" id="nrChuoiT"></p><div class="nr-qua" id="nrQua"></div></div>'+
    '<div class="nr-the"><div class="nr-dau"><h3>Tổ trứng</h3><span id="nrSoTrung"></span></div><div class="nr-to" id="nrTo"></div>'+
      '<div class="nr-hoi" id="nrHoi" hidden><span id="nrHoiT"></span><button type="button" class="save-btn" id="nrNo">Cho nở</button></div><p class="nr-mo" id="nrToMo"></p></div>'+
    '<div class="nr-do">'+do_('no','No bụng',MAU.no)+do_('vui','Vui vẻ',MAU.vui)+do_('hu','Hũ xu',MAU.hu)+'</div>'+
    '<div class="nr-nut"><button type="button" class="save-btn" id="nrGhi">Ghi khoản mới</button><button type="button" class="save-btn ghost-btn" id="nrGop" onclick="showScreen(\'goals\')">Góp vào hũ</button></div>'+
    '<button type="button" class="nr-tat" id="nrTat">Tắt Nuôi bầy rồng</button></div>';
  const goc=$('screen-goals');goc.parentNode.insertBefore(s,goc.nextSibling);
  const bam=(id,f)=>{$(id).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)f(b);};};
  bam('nrCs',b=>chamSoc(b.dataset.k));
  bam('nrTro',b=>{if(!p)return;hang=[];lanCuoi=Date.now();if(b.dataset.k==='dao')p.dao();else p.choi(b.dataset.k);xong('choi');len();});
  bam('nrBe',b=>{chonBe(+b.dataset.m);if(p)p.chonBe(chon);len();});
  bam('nrTo',b=>{const m=+b.dataset.m;chonTrung=chonTrung===m?0:m;veBay();});
  $('nrNo').onclick=()=>{if(p&&chonTrung&&p.no(chonTrung)){hang=[];chonTrung=0;veBay();len();}};
  $('nrDoi').onclick=doiTen;
  $('nrChup').onclick=()=>{if(chup(be().m,true))showMiniToast('Đã chụp ảnh bé '+goi(be()));};
  bam('nrQua',b=>{const i=+b.dataset.i,c=cat();put('tc_rong_cat',JSON.stringify(c.includes(i)?c.filter(x=>x!==i):c.concat(i)));if(p)p.bayQua(dangBay());veQua();});
  $('nrGhi').onclick=()=>{quayLai=true;showScreen('add');};
  $('nrTat').onclick=tatDi;
}
const len=()=>{const s=$('nrSan');if(s)s.scrollIntoView({block:'center',behavior:'smooth'});};
function doiTen(){
  const r=be(),v=prompt('Đặt tên cho bé '+BE[r.m].t+' (tối đa 14 chữ). Để trống thì gọi theo màu.',r.t||'');if(v===null)return;
  const t=gonTen(v);if(t===(r.t||''))return;if(t)r.t=t;else delete r.t;r.tt=Date.now();luu();if(p)p.datTen(r.m,t);veBay();veNha();
}
const ngayVN=s=>s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4);
/* nhật ký lớn lên của bé đang chọn: ba mốc, mỗi mốc một ảnh và ngày */
function veNk(){
  const r=be(),g=gd(r.d),a=json('tc_rong_anh')||{};
  $('nrNkT').textContent='Nhật ký của bé '+goi(r);
  $('nrNk').innerHTML=TUOI.map((t,i)=>{const im=a[r.m+'-'+i],toi=i<=g,ng=r[['n','n1','n2'][i]];
    return '<figure class="'+(toi?'':'cho')+'"><span class="nr-anh">'+(toi&&typeof im==='string'&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(im)?'<img alt="Bé '+H(goi(r))+' lúc là '+t.toLowerCase()+'" src="'+im+'">':'<span>'+(toi?'Chưa có ảnh':'Còn '+(MOC[i]-r.d)+' điểm')+'</span>')+'</span><figcaption><b>'+t+'</b><small>'+(!toi?'Chưa tới':ng?(i?'':'Nở ')+ngayVN(ng):i?'Không rõ ngày':'Từ những ngày đầu')+'</small></figcaption></figure>';}).join('');
}
function veQua(){
  const n=soQua(),c=chuoi(),dem=c.n,ct=cat();
  $('nrQuaSo').textContent=n+'/'+QUA.length+' món';
  $('nrChuoi').innerHTML=Array.from({length:CHUOI},(_,i)=>'<i class="'+(i<dem?'co':'')+'"></i>').join('');$('nrChuoi').setAttribute('aria-label','Chuỗi ghi sổ '+dem+' trên '+CHUOI+' ngày');
  $('nrChuoiT').textContent=n>=QUA.length?'Bạn đã có đủ '+QUA.length+' món.':'Đã ghi sổ '+dem+'/'+CHUOI+' ngày liên tiếp, đủ '+CHUOI+' ngày được '+QUA[n][1].toLowerCase()+'.'+(c.nay||D.qua.moc===todayStr()?'':' Hôm nay chưa ghi khoản nào.');
  $('nrQua').innerHTML=QUA.map(([e,t],i)=>'<button type="button" data-i="'+i+'"'+(i<n?' aria-pressed="'+!ct.includes(i)+'"':' disabled')+'><span class="nr-e" aria-hidden="true">'+e+'</span><span>'+t+'</span><small>'+(i>=n?'Chưa có':ct.includes(i)?'Đang cất':'Đang bày')+'</small></button>').join('');
}
/* chụp chân dung một bé ở tuổi đang hiện trên màn; lai = chụp đè ảnh cũ */
function chup(m,lai){
  const b=p&&p.be.find(x=>x.id===m);if(!b)return false;const a=json('tc_rong_anh')||{},k=m+'-'+b.d.gd;if(a[k]&&!lai)return false;
  let u=null;try{u=p.chup(m);}catch(e){console.warn(e);}if(!u)return false;a[k]=u;put('tc_rong_anh',JSON.stringify(a));if($('nrNk'))veNk();return true;
}
function chonBe(m){chon=m;put('tc_rong_chon',String(m));veBay();}
function veBay(){
  if(!$('screen-rong'))return;const r=be(),g=gd(r.d);
  $('nrSo').textContent=D.rong.length+' bé';
  $('nrBe').innerHTML=D.rong.map(x=>'<button type="button" data-m="'+x.m+'" aria-pressed="'+(x===r)+'"><i style="background:'+BE[x.m].b+'"></i>'+H(goi(x))+'</button>').join('');
  $('nrTen').textContent='Bé '+goi(r)+' · '+TUOI[g];$('nrDiem').textContent=r.d+' điểm';$('nrLon').style.width=(g+tien(r.d))/3*100+'%';
  $('nrCon').textContent=(g<2?'Còn '+(MOC[g+1]-r.d)+' điểm nữa thành '+TUOI[g+1].toLowerCase()+'.':'Đã trưởng thành, biết cưỡi mây và phun lửa.')+' Dáng đi: '+BE[r.m].d+'.';
  const h=homNay(),n=D.ngay.d===todayStr()?D.ngay:{},con=[];if(!n.an)con.push('cho ăn');if(!n.tam)con.push('tắm');if(!n.ngu)con.push('cho ngủ');if(!n.choi)con.push('chơi cùng');if(!n.ghi)con.push('ghi sổ');if((n.tk||0)<2)con.push('góp tiết kiệm');
  $('nrHomNay').textContent='Hôm nay cả bầy được '+h+'/8 điểm.'+(con.length?' Còn: '+con.join(', ')+'.':' Đã đủ cho hôm nay.');
  $('nrNgay').textContent='Hôm nay '+h+'/8 điểm';$('nrNgayB').style.width=h/8*100+'%';
  [['an',n.an],['tam',n.tam],['ngu',n.ngu],['tai',n.choi]].forEach(([k,x])=>{const b=document.querySelector('#nrCs [data-k="'+k+'"]');b.classList.toggle('xong',!!x);if(x)b.setAttribute('aria-description','Hôm nay đã làm');else b.removeAttribute('aria-description');});
  if(chonTrung&&!D.trung.includes(chonTrung))chonTrung=0;
  $('nrSoTrung').textContent=D.trung.length?'Còn '+D.trung.length+' quả':'Đã nở hết';
  $('nrTo').innerHTML=D.trung.map(m=>'<button type="button" data-m="'+m+'" aria-pressed="'+(m===chonTrung)+'"><i style="background:linear-gradient('+BE[m].a+','+BE[m].b+')"></i>'+BE[m].t+'</button>').join('');
  $('nrHoi').hidden=!chonTrung;if(chonTrung)$('nrHoiT').textContent='Cho quả trứng '+BE[chonTrung].t+' nở?';
  $('nrToMo').textContent=D.trung.length?'Trứng nằm yên trong tổ, chỉ nở khi bạn chọn rồi bấm Cho nở.':'Cả bảy bé đã về đủ.';
  veNk();veQua();veNut();
}
function veDo(){
  if(!$('screen-rong'))return;
  const s=tamTrang(),dat=(k,v,t)=>{$('nr-b-'+k).style.width=clamp(v,0,100)+'%';$('nr-s-'+k).textContent=Math.round(v)+'%';$('nr-g-'+k).textContent=t;};
  dat('no',s.no,s.cach<0?'Ghi khoản đầu tiên để cho cả bầy ăn.':s.cach===0?'Hôm nay bạn đã ghi '+s.hn+' khoản.':'Đã '+s.cach+' ngày chưa ghi khoản nào.');
  dat('vui',s.vui,s.thu>0?(s.chi<=s.thu?'Tháng này còn dư '+(hideBal?'******':fmtShort(s.thu-s.chi)+' VND')+'.':'Tháng này chi nhiều hơn thu.')+' Vuốt ve để các bé vui hơn.':'Vuốt ve để các bé vui hơn.');
  dat('hu',s.hu.pct*100,s.hu.n?(hideBal?'Tiến độ '+s.hu.n+' mục tiêu tiết kiệm.':'Đã góp '+fmtShort(s.hu.co)+' / '+fmtShort(s.hu.dich)+' VND cho '+s.hu.n+' mục tiêu.'):'Chưa có mục tiêu tiết kiệm. Thêm một mục tiêu để có hũ xu.');
  $('nrGop').textContent=s.hu.n?'Góp vào hũ':'Thêm mục tiêu';
  if(p){p.S.no=s.no;p.S.vui=s.vui;}
}
let banNo=false;
function veNut(){
  if(!$('screen-rong'))return;const b=!p||p.dangNo;banNo=!!(p&&p.dangNo);
  document.querySelectorAll('#nrCs button,#nrTro button,#nrNo').forEach(x=>{x.disabled=b||(x.dataset.it&&D.rong.length<+x.dataset.it);});
  $('nrChup').disabled=b;
  document.querySelectorAll('#nrBe button').forEach(x=>{x.disabled=banNo;});
  const n=document.querySelector('#nrCs [data-k="ngu"]'),d=!!(p&&p.dangNgu);n.firstChild.textContent=d?'☀️':'🌙';n.lastChild.textContent=d?'Gọi dậy':'Đi ngủ';
}
/* xong một việc chăm sóc: cộng điểm, bé nào qua mốc thì lớn ngay trước mắt */
function xong(k){
  const n=diem(k);if(n){luu();lonLen();veBay();showMiniToast('+'+n+' điểm cho cả bầy');}else veNut();
  veDo();return n;
}
function lonLen(){if(p)D.rong.forEach(r=>p.doi(r.m,gd(r.d),tien(r.d)));if(p&&dangXem())ghiNho();}
function chamSoc(k){
  if(!p)return;hang=[];lanCuoi=Date.now();
  if(k==='an'){cham(0,10);p.ghi();xong('an');}
  else if(k==='tam'){cham(5,0);p.tam();xong('tam');}
  else if(k==='tai'){p.taiNang();xong('choi');}
  else if(p.dangNgu){p.day();veNut();}
  else{cham(5,0);p.ngu();xong('ngu');}
}
/* thẻ lớn có hình ngay dưới Tổng số dư, chỉ chủ app thấy */
function veNha(){
  const nha=document.querySelector('#screen-home > .inner');if(!nha)return;
  let b=$('nrHome');if(!chu()||tat()){if(b)b.remove();return;}
  if(!b){b=document.createElement('button');b.type='button';b.id='nrHome';b.className='nr-home';b.onclick=()=>showScreen('rong');
    b.innerHTML='<img alt="" aria-hidden="true" decoding="async" draggable="false"><span class="nr-h-t"><b>Nuôi bầy rồng</b><span id="nrHomeTt"></span>'+
      '<span class="nr-h-d" aria-hidden="true">'+['no','vui','hu'].map(k=>'<span><i style="background:'+MAU[k]+'"></i></span>').join('')+'</span></span><span class="nr-h-m" aria-hidden="true">›</span>';}
  if(nha.firstElementChild!==b)nha.prepend(b);
  const anh=Mascot.src('rong-'+(gio()?'dem':'ngay')),im=b.firstChild;if(im.getAttribute('src')!==anh)im.src=anh;
  const s=tamTrang(),m=chuyenMoi(),l=sapLon(),con=8-homNay();
  $('nrHomeTt').textContent=quaMoi()?'Có quà mới cho phòng rồng, vào xem nhé':l.length?'Bé '+goi(l[0])+' sắp lớn, vào xem nhé':m.some(x=>x.k==='hu'&&x.vao)?'Đang chờ xem xu rơi vào hũ':m.some(x=>x.k==='luong')?'Nghe tin có tiền về, vào xem nhé':m.some(x=>x.k==='chiLon')?'Hơi buồn vì khoản chi lớn, vào dỗ nhé':m.length?'Có cá mới, vào xem cả bầy ăn':
    khuya()?'Cả bầy đang ngủ say':sang()&&get('tc_rong_chao')!==todayStr()?'Cả bầy sắp dậy, vào chào nhé':s.cach<0?'Ghi khoản đầu tiên để cho rồng ăn':s.no<30?'Đang đói, đã '+s.cach+' ngày chưa ghi sổ':s.cach>0?'Đang chờ bạn ghi sổ':s.vui<40?'Hơi buồn, vào vuốt ve nhé':con>0?'Hôm nay còn '+con+' điểm chăm sóc':'No bụng và đang chơi';
  b.querySelectorAll('.nr-h-d i').forEach((e,i)=>{e.style.width=clamp([s.no,s.vui,s.hu.pct*100][i],0,100)+'%';});
}
/* mục trong Cài đặt + tab máy tính: dựng khi là chủ app, gỡ khi không phải */
function veMenu(){
  const la=chu();let m=$('more-rong'),n=document.querySelector('.tab[data-s="rong"]');
  if(!la){
    if(m)m.remove();if(n)n.remove();delete MORE_NAMES['more-rong'];const i=MORE_ORDER_DEFAULT.indexOf('more-rong');if(i>=0)MORE_ORDER_DEFAULT.splice(i,1);
    const s=$('screen-rong');if(s){if(currentScreen()==='rong')showScreen('home');huy();s.remove();}
    return;
  }
  dungMan();
  if(!m){
    if(!MORE_NAMES['more-rong']){MORE_NAMES['more-rong']='Nuôi bầy rồng';MORE_ORDER_DEFAULT.splice(MORE_ORDER_DEFAULT.indexOf('more-goals')+1,0,'more-rong');}
    m=document.createElement('div');m.id='more-rong';m.className='more-item';m.onclick=()=>{if(tat()){put('tc_rong_off',null);veMenu();veNha();}showScreen('rong');};
    $('more-goals').after(m);try{applyMoreOrder();}catch(e){}
  }
  const chuM='<span>'+icon('paw','#c29a5c',20)+'</span><span>Nuôi bầy rồng'+(tat()?' (đang tắt)':'')+'</span>';if(m.dataset.t!==chuM){m.dataset.t=chuM;m.innerHTML=chuM;}
  if(!n){n=document.createElement('button');n.className='tab desk-only';n.dataset.s='rong';n.onclick=()=>showScreen('rong');n.innerHTML='<span class="tab-icon">'+icon('paw','currentColor',20)+'</span><span class="tab-label">Nuôi bầy rồng</span>';document.querySelector('.tab[data-s="goals"]').after(n);}
  n.style.display=tat()?'none':'';
}
function capNhat(){if(chu()&&!json('tc_rong_xem'))ghiNho();diemSo();veMenu();veNha();}
function tatDi(){
  if(!confirm('Tắt Nuôi bầy rồng? Bầy rồng sẽ không hiện ở Tổng quan nữa và tạm ngừng lớn. Bạn bật lại được trong Cài đặt, các bé vẫn còn nguyên.'))return;
  put('tc_rong_off','1');huy();veMenu();veNha();showScreen('more');showMiniToast('Đã tắt Nuôi bầy rồng');
}

/* ---------- Cảnh 3D ---------- */
let lanCuoi=0,p=null,dangMo=null,hen=0,nhip=0,hang=[],sau=0,luot=0,mauDem=null;
const dangXem=()=>currentScreen()==='rong';
function cho(html){const c=$('nrCho');if(!c)return;c.hidden=!html;c.innerHTML=html||'';}
function huy(){
  luot++;clearTimeout(hen);clearInterval(nhip);nhip=0;hang=[];dangMo=null;const cu=p;p=null;window.__rong=null;veNut();
  if(cu)try{cu.huy();}catch(e){}
  const c=document.querySelector('#nrSan canvas');if(c)c.remove();
}
function mo(){
  if(p)return Promise.resolve();if(dangMo)return dangMo;
  const l=++luot;cho('Đang gọi bầy rồng ra…');
  const c=document.createElement('canvas');c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label','Bầy rồng 3D trong phòng, sau lưng là tổ trứng. Chạm vào một bé để vuốt ve.');$('nrSan').prepend(c);
  return dangMo=(async()=>{
    let q=null;
    try{
      const {phong}=await import('./rong3d/phong.js');if(l!==luot)return;
      /* bé nào lớn từ lần xem trước thì mở màn vẫn ở tuổi cũ, rồi lớn lên cho bạn xem */
      const x=json('tc_rong_xem'),cu=(x&&x.gd)||{};
      const dau=D.rong.map(r=>{const g=gd(r.d),t=Math.min(g,cu[r.m]===undefined?g:cu[r.m]);return {id:r.m,mau:r.m,ten:r.t||'',gd:t,tien:t<g?1:tien(r.d)};});
      mauDem=gio();q=await phong(c,mauDem,+get('tc_rong_net')||0,{be:dau,chon:be().m,trung:D.trung.slice(),qua:dangBay().filter(i=>!x||i<(x.qua||0))});
      if(l!==luot){q.huy();return;}
      p=q;window.__rong=q;
      c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(p===q){huy();if(dangXem())loi();}});
      q.S.onTT=t=>{$('nrTt').textContent=t+'.';};q.S.onTT(q.S.tt);
      q.S.onDoi=()=>{lanCuoi=Date.now();cham(1.5,0);xong('choi');};q.S.onDoi2=veNut;q.onMuc=m=>put('tc_rong_net',String(m));
      q.S.onChon=chonBe;q.S.onTrung=m=>{if(!p||p.dangNo)return;chonTrung=m;veBay();};
      q.S.onNo=m=>{D=sach({rong:D.rong.concat([{m:m,d:0,n:todayStr()}]),ngay:D.ngay,qua:D.qua});luu();ghiNho();chonBe(m);};
      q.S.onLoi=()=>{$('nrTt').textContent='Chưa tải được mô hình. Kiểm tra mạng rồi thử lại.';veBay();};
      veBay();cho('');q.chay();
    }catch(e){if(l===luot){console.warn('Nuôi bầy rồng',e);huy();loi();}}
    finally{if(l===luot)dangMo=null;}
  })();
}
function loi(){cho((navigator.onLine===false?'Cần có mạng trong lần mở đầu tiên để tải bầy rồng.':'Chưa mở được cảnh 3D trên máy này.')+'<button type="button" class="save-btn ghost-btn" style="width:auto;margin:0;padding:10px 20px">Thử lại</button>');const b=document.querySelector('#nrCho button');if(b)b.onclick=()=>vao();}
function dien(x){sau=Date.now()+9000;if(x.k==='hu')p.hu_(x.pct,x.vao,x.to);else p[x.k]();veDo();veNut();}
async function vao(){
  clearTimeout(hen);const moi=chuyenMoi(),truoc=json('tc_rong_xem');veDo();veBay();
  await mo();if(!p||!dangXem())return;
  if(gio()!==mauDem){mauDem=gio();p.sang(mauDem);}
  const h=huXu(),coHu=moi.some(x=>x.k==='hu');
  p.hu0(coHu&&h.dich?clamp(truoc.co/h.dich,0,1):h.pct);veDo();
  const lon=sapLon().length>0,qm=quaMoi();ghiNho();p.bayQua(dangBay(),qm&&!lon);
  if(qm){showMiniToast('Quà mới: '+QUA[soQua()-1][1].toLowerCase()+' cho phòng rồng');sau=Date.now()+6000;}
  if(lon){lonLen();sau=Date.now()+12000;}
  hang=moi;lanCuoi=Date.now();
  if(!lon&&!hang.length&&!qm){   /* khuya: ngủ sẵn; sáng: dậy chào, mỗi ngày một lần */
    if(khuya())nguKhuya(true);else if(sang()&&get('tc_rong_chao')!==todayStr()&&p.chao()){put('tc_rong_chao',todayStr());sau=Date.now()+9000;}
  }
  clearInterval(nhip);const tiep=()=>{if(!p||!dangXem())return;
    if(khuya()&&!p.dangNgu&&!p.dangNo&&!hang.length&&Date.now()-lanCuoi>45000)nguKhuya(false);
    if(!p.dangNgu&&!p.dangNo&&Date.now()-lanCuoi>5000&&Date.now()>=sau){const b=p.be.find(x=>!(json('tc_rong_anh')||{})[x.id+'-'+x.d.gd]);if(b)chup(b.id);}if(p.dangNo!==banNo)veNut();if(hang.length&&Date.now()>=sau&&!p.dangNo)dien(hang.shift());};
  if(hang.length&&!lon&&!qm)dien(hang.shift());   /* chuyện mới thì diễn ngay */
  nhip=setInterval(tiep,400);
}
/* buổi khuya cả bầy tự ngủ thì cũng tính là đã ngủ; chỉ ghi trên máy, đi cùng lần lưu sổ kế tiếp */
function nguKhuya(san){if(!p||!p.nguKhuya(san))return;if(diem('ngu')){ghiMay();lonLen();veBay();}veNut();veDo();}
function ra(){clearInterval(nhip);nhip=0;clearTimeout(hen);hen=setTimeout(huy,45000);}

/* ---------- Gắn vào app ---------- */
let quayLai=false;
const _ss=window.showScreen;
window.showScreen=function(n){
  if(n==='rong'){if(!chu())arguments[0]=n='home';else dungMan();}
  const cu=currentScreen(),r=_ss.apply(this,arguments),nay=currentScreen();
  if(cu==='rong'&&nay!=='rong')ra();
  if(nay!=='add'&&nay!=='rong')quayLai=false;
  if(nay==='rong'){diemSo();vao();}
  return r;
};
/* ghi khoản mới từ màn rồng: lưu xong quay lại để xem cả bầy ăn */
const _st=window.saveTx;
window.saveTx=function(){
  const ve=quayLai,n=txs.length,r=_st.apply(this,arguments);
  if(ve&&txs.length>n&&currentScreen()!=='add')showScreen('rong');
  return r;
};
const _rh=window.renderHome;
window.renderHome=function(){const r=_rh.apply(this,arguments);try{capNhat();}catch(e){console.error(e);}return r;};
const _sa=window.saveAll;
window.saveAll=function(){try{diemSo();}catch(e){console.error(e);}return _sa.apply(this,arguments);};
/* đi cùng sao lưu + đồng bộ, chỉ với tài khoản chủ app */
const _bp=window.buildCloudPayload;
window.buildCloudPayload=function(){const o=_bp.apply(this,arguments);if(o&&chu())o.rong=JSON.parse(JSON.stringify(D));return o;};
const _ap=window.applyCloudPayload;
window.applyCloudPayload=function(o){
  const r=_ap.apply(this,arguments);
  try{if(o&&o.rong&&chu()){
    const cu=D.rong.map(x=>x.m).join();D=gop(D,o.rong);ghiMay();
    if(D.rong.map(x=>x.m).join()!==cu&&(p||dangMo)){huy();if(dangXem())vao();}else{lonLen();if(p){D.rong.forEach(x=>{const b=p.be.find(y=>y.id===x.m);if(b)b.ten=x.t||'';});p.bayQua(dangBay());}}
    veBay();
  }}catch(e){console.error(e);}
  return r;
};
/* bản sao lưu thủ công (tệp JSON) cũng mang theo bầy rồng */
const _ej=window.exportJSON,_df=window.downloadFile;let dangXuat=false;
if(_ej&&_df){
  window.downloadFile=function(noi,ten,kieu){
    if(dangXuat&&chu()&&typeof noi==='string')try{const o=JSON.parse(noi);if(o&&typeof o==='object'&&!Array.isArray(o)&&!o.rong){o.rong=D;arguments[0]=JSON.stringify(o,null,2);}}catch(e){}
    return _df.apply(this,arguments);
  };
  window.exportJSON=function(){dangXuat=true;try{const r=_ej.apply(this,arguments);if(r&&r.finally)r.finally(()=>{dangXuat=false;}).catch(()=>{});else dangXuat=false;return r;}catch(e){dangXuat=false;throw e;}};
}
document.addEventListener('change',e=>{
  const f=e.target&&e.target.type==='file'&&e.target.files&&e.target.files[0];if(!f||!chu()||!/json/i.test(f.type+f.name)||f.size>5e7)return;
  f.text().then(t=>{const o=JSON.parse(t);if(!o||!o.rong||!chu())return;const cu=D.rong.length;D=gop(D,o.rong);ghiMay();if(p&&D.rong.length!==cu)huy();veBay();veNha();}).catch(()=>{});
},true);
window.addEventListener('cloud-auth-changed',()=>{try{capNhat();}catch(e){console.error(e);}});
window.Rong={trangThai:()=>JSON.parse(JSON.stringify(D)),tamTrang:tamTrang,chuyenMoi:chuyenMoi,capNhat:capNhat};
/* dọn dấu vết màn Nuôi Mèo Xu cũ */
['tc_meo_xem','tc_meo_vuot','tc_meo_off','tc_meo_net'].forEach(k=>put(k,null));
try{capNhat();}catch(e){console.error(e);}
})();
