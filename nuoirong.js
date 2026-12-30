/* Sổ Thu Chi – màn "Nuôi bầy rồng" 3D (v133, thay Nuôi Mèo Xu)
   - CHỈ chủ app (isOwner()) có tính năng này: thẻ ở Tổng quan, mục trong Cài đặt, tab máy tính và màn hình đều do tệp này
     dựng lên khi đúng tài khoản, gỡ sạch khi không phải; người khác không thấy gì và không tải gì trong rong3d/.
   - Cảnh 3D nằm trong rong3d/ (Three.js + mô hình Blender) và CHỈ tải khi mở màn này; rời màn 45 giây thì trả lại bộ nhớ.
   - Trạng thái bầy: tc_rong = {v:2, rong:[{m: mã, d: điểm lớn, t: tên bạn đặt, tt: lúc đặt, n: ngày nở, n1..n4: ngày lên từng tuổi,
     pk/pt: phụ kiện đang mặc và lúc mặc; bé lai có thêm LAI}], trung:[mã màu gốc chưa nở], trungLai:[bé lai còn trong trứng, no: ngày nở được],
     ngay:{d: ngày, …điểm từng việc}, qua:{n: số quà, moc: ngày được quà gần nhất}, ngoc:{ngày: các việc đã được ngọc (cờ BIT)},
     tran:[ngày có thắng trận đấu], nv:{thứ Hai: nhiệm vụ tuần}, tu:[phụ kiện đã có], mo:[cảnh đã mở], xui: số lần liền ra giống trùng}.
     dt:{ngày: số trận thắng có ngọc}, av:{từ tiếng Anh hoặc mã bài luyện (#c12): số ngày × 10 + cấp nhớ} (rong3d/hoc.js).
     Đi kèm bản sao lưu và đồng bộ Google của chủ app; khi nhận bản khác thì GỘP lấy phần lớn hơn, rồng không bao giờ nhỏ lại.
   - Mã m: 0..6 là bé gốc (bảng màu MAU trong rong3d/rong.js), bé lai lấy mã theo giờ tạo nên hai máy không trùng nhau.
   - NGỌC RỒNG không lưu số dư: soNgoc() = ngọc kiếm được (đếm từ D.ngoc, chuỗi 7 ngày, quà đầu 20) trừ ngọc đã tiêu (đếm từ số bé lai,
     trứng lai và cảnh đã mở). Nhờ vậy gộp hai máy không lệch. Chi tiêu nhiều không bao giờ mất ngọc.
   - Điểm mỗi ngày (cả bầy cùng được, kể cả bé trong hang, tối đa 8): cho ăn 1, tắm 1, ngủ 1, chơi hoặc vuốt ve 1, có ghi sổ hôm nay 2,
     góp tiết kiệm hôm nay 2 (hoặc 1 nếu tháng này thu nhiều hơn chi). Năm tuổi theo MOC. Chi nhiều chỉ làm rồng buồn.
   - Ngoài sân tối đa 6 bé (tc_rong_san, chỉ trên máy), còn lại nghỉ trong hang.
   - Lai giống, sưu tập, tủ đồ, cảnh chơi: giao diện ở rong3d/lai.js, luật ở rong3d/giong.js, chỉ tải khi mở màn này.
   - Quà: cứ 7 ngày ghi sổ liên tiếp được một món trang trí phòng (QUA, hình trong rong3d/qua.js) và 10 ngọc; đứt chuỗi không mất quà cũ.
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
/* khớp với TUOI, MOC, PK, GIONG trong rong3d/giong.js (tests/nuoirong.js so lại) */
const MOC=[0,24,80,240,480,640],TUOI=['Rất nhỏ','Nhỏ','Nhỡ','Thiếu niên','Trưởng thành'],SO_GIONG=30,TOI_DA=6;
const PK_CO={dau:['nonla','vuongmien','phuthuy','vonghoa','sinhnhat','len'],mat:['kinhram','kinhtron','kinhtim'],co:['khan','chuong','no','ngoctrai'],lung:['balo','aochoang','tuitien']},PK_HET=[].concat(...Object.values(PK_CO)),TU_DAU=['nonla','no','kinhtron','khan'];
const CANH_HET=['nha','vuon','co','may'],CANH_SAN=2;
/* ngọc: cờ trong ngày và số ngọc; gop chỉ tính một lần mỗi tuần, luong và nganh một lần mỗi tháng */
const BIT={mo:1,ghi:2,them:4,them2:8,cham:16,gop:32,luong:64,nganh:128},NGOC={ghi:3,them:1,them2:1,cham:2,gop:5,luong:20,nganh:20},NV_NGOC=[6,2,2,0,6],NGOC_DAU=20,NGOC_CHUOI=10,GIA_CANH=30,
  GIA=[10,20],MOC_GIA=Date.UTC(2026,11,29,13),TRAN_NGOC=10;   /* giá một lần lai: 10 trước v139, 20 từ v139 (mã bé lai = lúc ghép nên biết bé nào giá nào, ngọc cũ không bị trừ thêm) */
const gia=m=>GIA[m<MOC_GIA?0:1];
const QUA=[['🎏','Dây cờ'],['🏮','Đèn lồng'],['🪴','Chậu hoa'],['🎈','Bóng bay'],['⭐','Dây đèn sao'],['🌙','Trăng khuyết']],CHUOI=7;
const khuya=()=>{const h=new Date().getHours();return h>=22||h<5;},sang=()=>{const h=new Date().getHours();return h>=5&&h<11;};
const H=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const NGAY=/^\d{4}-\d\d-\d\d$/,laNgay=x=>typeof x==='string'&&NGAY.test(x)?x:'';
const gonTen=t=>Array.from(String(t||'').replace(/\s+/g,' ').trim()).slice(0,14).join('');
const VIEC={an:1,tam:1,ngu:1,choi:1,ghi:2,tk:2};
const gd=d=>{let g=4;while(g&&d<MOC[g])g--;return g;},tien=d=>{const g=gd(d);return clamp((d-MOC[g])/(MOC[g+1]-MOC[g]),0,1);};

/* ---------- Trạng thái bầy rồng ---------- */
const nguyen=(v,a,b)=>Number.isInteger(+v)&&+v>=a&&+v<=b;
function sachPk(x){const o={};if(x&&typeof x==='object')Object.keys(PK_CO).forEach(k=>{if(PK_CO[k].includes(x[k]))o[k]=x[k];});return o;}
/* nét của một bé lai; hỏng chỗ nào thì bỏ cả bé */
function sachLai(r){
  if(!r||!nguyen(r.m,7,1e15)||!nguyen(r.g,0,SO_GIONG-1)||!r.mau||!/^[a-z]+$/.test(r.sungL)||!/^[a-z]+$/.test(r.canhL))return null;
  const mau={};for(const k of ['than','sang','lua','ngon']){if(!/^#[0-9a-f]{6}$/i.test(r.mau[k]))return null;mau[k]=r.mau[k];}
  const ma=v=>nguyen(v,0,1e15)?+v:-1;return {g:+r.g,bm:[ma(r.bm&&r.bm[0]),ma(r.bm&&r.bm[1])],sungL:r.sungL,canhL:r.canhL,tuS:ma(r.tuS),tuC:ma(r.tuC),tuK:ma(r.tuK),kieu:nguyen(r.kieu,0,6)?+r.kieu:0,mau:mau,...(r.da?{da:1}:{}),...(r.bs?{bs:1}:{})};   /* da, bs: đã dùng đá ấp, bụi sao */
}
const la=r=>r.g!==undefined;   /* bé lai */
const TU_AV=/^([A-Za-z][A-Za-z' -]{0,40}|#[a-z]\d{1,4})$/,dem=(x,mau,a,b)=>{const o={};if(x&&typeof x==='object')Object.keys(x).sort().forEach(k=>{if(mau.test(k)&&nguyen(x[k],a,b))o[k]=+x[k];});return o;};
const lonHon=(a,b)=>{const o=Object.assign({},a);Object.keys(b).forEach(k=>{o[k]=Math.max(o[k]||0,b[k]);});return o;};
function sach(x){
  x=x&&typeof x==='object'?x:{};const rong=[],co=new Set(),cu=!(+x.v>=2);
  (Array.isArray(x.rong)?x.rong:[]).forEach(r=>{const m=r&&+r.m,l=m>6?sachLai(r):null;if(!(BE[m]||l)||co.has(m))return;co.add(m);const o=Object.assign({m:m,d:Math.max(0,Math.floor(+r.d||0))},l),t=typeof r.t==='string'?gonTen(r.t):'';
    if(l)o.tg=gonTen(typeof r.tg==='string'&&r.tg||'Rồng lai');if(t)o.t=t;if(+r.tt>0)o.tt=+r.tt;(cu?['n']:['n','n1','n2','n3','n4']).forEach(k=>{if(laNgay(r[k]))o[k]=r[k];});   /* bản trước v135 chỉ có 3 tuổi, mốc khác */
    const pk=sachPk(r.pk);if(Object.keys(pk).length)o.pk=pk;if(+r.pt>0)o.pt=+r.pt;rong.push(o);});
  if(!rong.some(r=>r.m<7)){rong.unshift({m:0,d:0,n:todayStr()});co.add(0);}
  const trungLai=[];(Array.isArray(x.trungLai)?x.trungLai:[]).forEach(r=>{const l=sachLai(r);if(!l||co.has(+r.m))return;co.add(+r.m);trungLai.push(Object.assign({m:+r.m},l,{no:laNgay(r.no)||todayStr(),pk:sachPk(r.pk)}));});
  const n=x.ngay&&typeof x.ngay.d==='string'?x.ngay:{d:''},ngay={d:n.d};Object.keys(VIEC).forEach(k=>{if(+n[k]>0)ngay[k]=Math.min(VIEC[k],+n[k]);});
  const q=x.qua,ngoc={};if(x.ngoc&&typeof x.ngoc==='object')Object.keys(x.ngoc).sort().forEach(k=>{if(laNgay(k)&&nguyen(x.ngoc[k],1,255))ngoc[k]=+x.ngoc[k];});
  const nv={};if(x.nv&&typeof x.nv==='object')Object.keys(x.nv).sort().forEach(k=>{const v=x.nv[k];if(laNgay(k)&&v&&typeof v.g==='string'&&+v.h>=0&&+v.l>=0)nv[k]={g:v.g.slice(0,60),h:+v.h,l:+v.l,x:nguyen(v.x,0,31)?+v.x:0};});
  const chung=(het,dau,ds)=>het.filter(k=>dau.includes(k)||Array.isArray(ds)&&ds.includes(k));
  return {v:2,rong:rong,trung:BE.map((_,i)=>i).filter(i=>!co.has(i)),trungLai:trungLai,ngay:ngay,qua:{n:q&&+q.n>0?Math.min(999,Math.floor(+q.n)):0,moc:q?laNgay(q.moc):''},   /* bé chưa nở thì luôn còn trứng */
    ngoc:ngoc,tu:chung(PK_HET,TU_DAU,x.tu),mo:chung(CANH_HET,CANH_HET.slice(0,CANH_SAN),x.mo),xui:nguyen(x.xui,0,99)?+x.xui:0,dt:dem(x.dt,NGAY,1,TRAN_NGOC),av:dem(x.av,TU_AV,1e5,1e6),tran:[...new Set(Array.isArray(x.tran)?x.tran.filter(laNgay):[])].sort(),nv:nv};
}
let D=sach(json('tc_rong'));
let chon=+get('tc_rong_chon')||0,chonTrung=0;
const be=()=>D.rong.find(r=>r.m===chon)||D.rong[0];
const ghiMay=()=>put('tc_rong',JSON.stringify(D));
function luu(){ghiMay();try{saveAll();}catch(e){console.error(e);}}
/* gộp hai bản: mỗi bé lấy điểm cao hơn, đã nở ở đâu thì là đã nở */
function gop(a,b){
  a=sach(a);b=sach(b);const r=a.rong.map(x=>{const y=b.rong.find(z=>z.m===x.m);if(!y)return x;const o=Object.assign({},x,{d:Math.max(x.d,y.d)}),z=(y.tt||0)>(x.tt||0)?y:x;   /* tên: lấy lần đặt sau cùng */
    delete o.t;delete o.tt;if(z.t)o.t=z.t;if(z.tt)o.tt=z.tt;const w=(y.pt||0)>(x.pt||0)?y:x;delete o.pk;delete o.pt;if(w.pk)o.pk=w.pk;if(w.pt)o.pt=w.pt;['n','n1','n2','n3','n4'].forEach(k=>{const v=[x[k],y[k]].filter(Boolean).sort()[0];if(v)o[k]=v;});return o;});
  b.rong.forEach(y=>{if(!r.some(x=>x.m===y.m))r.push(y);});
  const ngay=a.ngay.d>=b.ngay.d?Object.assign({},a.ngay):Object.assign({},b.ngay);
  if(a.ngay.d===b.ngay.d)Object.keys(VIEC).forEach(k=>{const v=Math.max(a.ngay[k]||0,b.ngay[k]||0);if(v)ngay[k]=v;});
  const ngoc=Object.assign({},a.ngoc);Object.keys(b.ngoc).forEach(k=>{ngoc[k]=(ngoc[k]||0)|b.ngoc[k];});
  /* trứng có ở cả hai bên: ngày nở lấy ngày sớm hơn; đồ đã dùng ở máy nào cũng là đã dùng */
  const dung={};a.rong.concat(a.trungLai,b.rong,b.trungLai).forEach(x=>{const d=dung[x.m]=dung[x.m]||{};if(x.da)d.da=1;if(x.bs)d.bs=1;if(x.no&&(!d.no||x.no<d.no))d.no=x.no;});
  r.forEach(x=>{if(dung[x.m].da)x.da=1;if(dung[x.m].bs)x.bs=1;});const tl=a.trungLai.concat(b.trungLai).map(x=>Object.assign({},x,dung[x.m]));
  const sl=x=>x.trungLai.length+x.rong.filter(la).length,xui=sl(a)===sl(b)?Math.max(a.xui,b.xui):(sl(a)>sl(b)?a:b).xui;   /* máy lai nhiều hơn là máy mới hơn */
  const nv=Object.assign({},a.nv);Object.keys(b.nv).forEach(k=>{const u=a.nv[k],v=b.nv[k];nv[k]=u?Object.assign({},[u,v].sort((p,q)=>p.g<q.g?-1:p.g>q.g?1:p.h-q.h||p.l-q.l)[0],{x:u.x|v.x}):v;});
  return sach({v:2,nv:nv,dt:lonHon(a.dt,b.dt),av:lonHon(a.av,b.av),tran:a.tran.concat(b.tran),trungLai:tl,ngoc:ngoc,tu:a.tu.concat(b.tu),mo:a.mo.concat(b.mo),xui:xui,rong:r,ngay:ngay,qua:{n:Math.max(a.qua.n,b.qua.n),moc:a.qua.moc>b.qua.moc?a.qua.moc:b.qua.moc}});
}
const homNay=()=>Object.keys(VIEC).reduce((s,k)=>s+(D.ngay.d===todayStr()?D.ngay[k]||0:0),0);
/* tính điểm một việc: mỗi việc chỉ tính một lần trong ngày, cả bầy cùng được */
function diem(k,n){
  if(!chu()||tat())return 0;
  const nay=todayStr();if(D.ngay.d!==nay)D.ngay={d:nay};
  const them=Math.min(VIEC[k],n===undefined?VIEC[k]:n)-(D.ngay[k]||0);if(them<=0)return 0;
  D.ngay[k]=(D.ngay[k]||0)+them;D.rong.forEach(r=>{const g=gd(r.d);r.d+=them;for(let i=g+1;i<=gd(r.d);i++)r['n'+i]=nay;});return them;
}

const goi=r=>r.t||(la(r)?r.tg:BE[r.m].t);   /* tên bạn đặt, chưa đặt thì gọi theo màu hoặc theo giống */

/* ---------- Ngọc Rồng ---------- */
const tuan=s=>{const [y,m,d]=s.split('-').map(Number);return Math.floor((Date.UTC(y,m-1,d)/864e5+3)/7);};   /* tuần bắt đầu từ thứ Hai */
function ngocKiem(){
  let n=NGOC_DAU+NGOC_CHUOI*D.qua.n;const da=new Set();
  Object.keys(D.ngoc).forEach(k=>{const v=D.ngoc[k];Object.keys(BIT).forEach(b=>{if(!(v&BIT[b])||b==='mo')return;const kh=b==='gop'?'t'+tuan(k):b==='luong'||b==='nganh'?b+k.slice(0,7):'';if(kh){if(da.has(kh))return;da.add(kh);}n+=NGOC[b];});});
  Object.values(D.nv).forEach(v=>NV_NGOC.forEach((q,i)=>{if(v.x&1<<i)n+=q;}));Object.values(D.dt).forEach(v=>{n+=v;});moLien(q=>{n+=q;});return n;
}
/* mở app đều: ngày đầu 1 ngọc, ngày thứ hai 2, từ ngày thứ ba 3, cứ đủ 7 ngày liền thêm 5; nghỉ một ngày thì đếm lại, ngọc cũ còn nguyên. Trả về số ngày liền tới lần mở gần nhất */
const ngocMo=c=>Math.min(3,c)+(c%7?0:5);
function moLien(f){let c=0,t='';Object.keys(D.ngoc).filter(k=>D.ngoc[k]&BIT.mo).sort().forEach(k=>{c=t&&luiNgay(k,1)===t?c+1:1;t=k;if(f)f(ngocMo(c));});return c;}
const soNgoc=()=>Math.max(0,ngocKiem()-D.trungLai.concat(D.rong.filter(la)).reduce((s,r)=>s+gia(r.m),0)-GIA_CANH*(D.mo.length-CANH_SAN));
/* ---------- Trận đấu mỗi ngày (rong3d/tran.js) ----------
   D.tran = các ngày đã thắng. Số đá ấp, bụi sao cũng TÍNH RA như ngọc: thưởng theo thứ của ngày thắng (THUONG, khớp QUAI trong
   rong3d/dau.js) trừ số trứng, bé đã dùng (cờ da, bs), nên gộp hai máy không lệch. */
const THUONG=[['da'],['bui'],['da'],['bui'],['da'],['bui'],['da','bui']],thuMay=s=>{const [y,m,d]=s.split('-').map(Number);return (Date.UTC(y,m-1,d)/864e5+3)%7;};
const soVat=k=>Math.max(0,D.tran.filter(x=>THUONG[thuMay(x)].includes(k)).length-D.rong.concat(D.trungLai).filter(r=>r[k==='da'?'da':'bs']).length);
const daThang=()=>D.tran.includes(todayStr());
const soTran=()=>D.dt[todayStr()]||0;
/* trả về {ngoc, dau: trận thắng đầu ngày, có đá ấp hoặc bụi sao} */
function ghiThang(){const k=todayStr(),dau=!daThang(),ngoc=soTran()<TRAN_NGOC?1:0;if(dau)D.tran.push(k);if(ngoc)D.dt[k]=soTran()+1;luu();veNha();return {ngoc:ngoc,dau:dau};}
/* sức mạnh 0..5 mỗi mặt, chỉ tính từ sổ; vi = lý do cho người chơi xem */
function sucManh(){
  const nay=todayStr(),co=new Set();txs.forEach(t=>{if(t&&t.date&&t.date<=nay)co.add(t.date);});let ng=0;for(let i=0;i<7;i++)if(co.has(luiNgay(nay,i)))ng++;
  const o={ghi:Math.min(5,Math.ceil(ng*5/7)),chi:2,tk:0,vi:{ghi:'7 ngày qua ghi '+ng+' ngày'}};
  const tong=GROUPS.chi.reduce((s,g)=>s+(budgets[g.name]||0),0),[y,m,d]=nay.split('-').map(Number);
  if(!tong)o.vi.chi='chưa đặt ngân sách, đặt vào để mạnh hơn';
  else{const chi=txs.filter(x=>x&&x.type==='chi'&&isCashFlow(x)&&(x.date||'').slice(0,7)===nay.slice(0,7)&&x.date<=nay&&budIn(x)).reduce((s,x)=>s+(x.amount||0),0),q=chi/(tong*Math.max(.15,d/new Date(y,m,0).getDate()));
    o.chi=q<=.8?5:q<=1?4:q<=1.1?3:q<=1.25?2:q<=1.5?1:0;o.vi.chi='tháng này đã chi '+Math.round(chi/tong*100)+'% ngân sách'+(q>1?', hơi nhanh':'');}
  const tn=tuan(nay),g=new Set(Object.keys(D.ngoc).filter(k=>D.ngoc[k]&BIT.gop&&tn-tuan(k)<4&&k<=nay).map(tuan)).size,t=tamTrang(),du=t.thu>t.chi;
  o.tk=g+(du?1:0);o.vi.tk='4 tuần qua góp '+g+' tuần'+(du?', tháng này còn dư':'');return o;
}
/* ---------- Nhiệm vụ tuần theo tiền thật ----------
   D.nv {thứ Hai: {g nhóm chi cần giữ, h mức tối đa cả tuần, l mức chi của một ngày tiêu ít, x cờ đã xong}}. Đề ra lần đầu mở app trong tuần,
   chỉ dựa vào sổ TRƯỚC thứ Hai. Cờ: 1 giữ nhóm chi (xét khi hết tuần), 2 ghi sổ 5 ngày, 4 hai ngày tiêu ít, 8 đủ cả ba được phụ kiện, 16 đủ cả ba mà tủ đồ đã đầy. */
const NV_LON=2e6;let nvVua=0;
const dauTuan=s=>luiNgay(s,thuMay(s)),hangNgay=x=>!!x&&x.type==='chi'&&isCashFlow(x)&&!traNo(x)&&(x.amount||0)<NV_LON,cong=ds=>ds.reduce((s,x)=>s+(x.amount||0),0);
function deNv(T){
  const tu=luiNgay(T,28),cu=txs.filter(x=>hangNgay(x)&&x.date>=tu&&x.date<T),[y,m]=T.split('-').map(Number),nt=new Date(y,m,0).getDate(),tron=v=>Math.max(1e4,Math.round(v/1e4)*1e4);let ch=null;
  GROUPS.chi.forEach(g=>{const ds=cu.filter(x=>x.group===g.name);if(ds.length<4)return;const tb=cong(ds)/4,b=budgets[g.name]||0,h=tron(b?b*7/nt:tb*.9),d=(b?10:0)+Math.min(9,tb/h);if(!ch||d>ch.d)ch={g:g.name,h:h,d:d};});
  return {g:ch?ch.g:'',h:ch?ch.h:0,l:cu.length>=8?tron(cong(cu)/28*.6):0,x:0};
}
function tinhNv(T){
  const v=D.nv[T],nay=todayStr(),E=luiNgay(T,-6),ds=txs.filter(x=>x&&x.date>=T&&x.date<=E&&x.date<=nay),ng=[...new Set(ds.map(x=>x.date))];
  const chi=cong(ds.filter(x=>x.type==='chi'&&isCashFlow(x)&&x.group===v.g));
  return {het:nay>E,chi:chi,ghi:ng.length,it:v.l?ng.filter(k=>k<nay&&cong(ds.filter(x=>x.date===k&&hangNgay(x)))<=v.l).length:0};
}
function xetNv(){
  const T=dauTuan(todayStr());let doi=false;if(!D.nv[T]){D.nv[T]=deNv(T);doi=true;}
  [luiNgay(T,7),T].forEach(k=>{const v=D.nv[k];if(!v)return;const t=tinhNv(k),bat=b=>{if(!(v.x&b)){v.x|=b;doi=true;nvVua+=NV_NGOC[Math.log2(b)];}};
    if(v.g&&t.het&&t.ghi>=4&&t.chi<=v.h)bat(1);if(t.ghi>=5)bat(2);if(v.l&&t.it>=2)bat(4);
    if((v.x&7)===7&&!(v.x&24)){const con=PK_HET.filter(p=>!D.tu.includes(p));if(con.length){D.tu.push(con[Math.abs(tuan(k))%con.length]);bat(8);}else bat(16);}});
  return doi;
}
function veNv(){
  const o=$('nrNv');if(!o)return;const T=dauTuan(todayStr()),v=D.nv[T];if(!v){o.hidden=true;return;}o.hidden=false;
  const t=tinhNv(T),d=fmtShort,con=7-thuMay(todayStr()),xong=x=>[1,2,4].filter(b=>x&b).length,truoc=D.nv[luiNgay(T,7)],vuot=t.chi>v.h,ds=[];
  if(v.g)ds.push([1,'Giữ '+H(v.g)+' dưới '+d(v.h)+' đ',vuot?'Đã chi '+d(t.chi)+' đ, vượt mức rồi. Tuần sau thử lại nhé.':'Đã chi '+d(t.chi)+' đ, còn được '+d(v.h-t.chi)+' đ. Xét khi hết tuần, cần ghi sổ từ 4 ngày.',clamp(t.chi/v.h,0,1),vuot]);
  ds.push([2,'Ghi sổ 5 ngày trong tuần','Đã ghi '+Math.min(t.ghi,7)+' ngày.',Math.min(1,t.ghi/5)]);
  if(v.l)ds.push([4,'Có 2 ngày chi không quá '+d(v.l)+' đ','Đã được '+t.it+' ngày. Chỉ tính ngày đã qua và có ghi sổ, không tính trả nợ và khoản từ 2 triệu.',Math.min(1,t.it/2)]);
  const html='<div class="nr-dau"><h3>Nhiệm vụ tuần</h3><span>'+(con===1?'Hôm nay là ngày cuối':'Còn '+con+' ngày')+'</span></div><ul class="nr-ki nr-nv">'+ds.map(([b,ten,vi,p,x])=>'<li class="'+(v.x&b?'xong':'')+'"><span>'+ten+'<span class="nr-thanh"><i class="'+(x?'qua':'')+'" style="width:'+Math.round(p*100)+'%"></i></span><small>'+vi+'</small></span><b>'+(v.x&b?'✓ ':'')+'+'+NV_NGOC[Math.log2(b)]+'</b></li>').join('')+'</ul>'+
    '<p class="nr-mo">'+(v.g&&v.l?'Xong cả ba được thêm một phụ kiện chưa có.':'Ghi sổ đều vài tuần, app sẽ ra thêm nhiệm vụ theo chi tiêu thật của bạn.')+(truoc?' Tuần trước xong '+xong(truoc.x)+' nhiệm vụ'+(truoc.x&8?', đã được phụ kiện':'')+'.':'')+'</p>';
  if(o.nr_!==html){o.nr_=html;o.innerHTML=html;}
}
/* việc nào đã được ngọc trong kỳ hiện tại */
function daNgoc(b){const nay=todayStr(),k=Object.keys(D.ngoc).filter(x=>D.ngoc[x]&BIT[b]);return b==='gop'?k.some(x=>tuan(x)===tuan(nay)):b==='luong'||b==='nganh'?k.some(x=>x.slice(0,7)===nay.slice(0,7)):k.includes(nay);}
/* cả tháng trước có ghi chi và không vượt tổng ngân sách */
function trongNganSach(){
  const t=luiNgay(todayStr().slice(0,7)+'-01',1).slice(0,7),tong=GROUPS.chi.reduce((s,g)=>s+(budgets[g.name]||0),0);if(!tong)return false;
  const ds=txs.filter(x=>x&&x.type==='chi'&&isCashFlow(x)&&(x.date||'').slice(0,7)===t);return ds.length>0&&ds.filter(budIn).reduce((s,x)=>s+(x.amount||0),0)<=tong;
}
/* xem hôm nay được thêm ngọc gì; chỉ ghi trên máy, đi cùng lần lưu sổ kế tiếp như điểm từ sổ */
function xetNgoc(hn){
  if(!chu()||tat())return 0;const nay=todayStr(),truoc=soNgoc(),n=D.ngay.d===nay?D.ngay:{},them=(b,x)=>{if(x&&!daNgoc(b))D.ngoc[nay]=(D.ngoc[nay]||0)|BIT[b];};
  them('mo',true);them('ghi',hn>0);them('them',hn>1);them('them2',hn>2);them('cham',n.an&&n.tam&&n.ngu&&n.choi);them('gop',(n.tk||0)>=2);
  if(!daNgoc('luong'))them('luong',txs.some(t=>t&&t.type==='thu'&&(t.date||'').slice(0,7)===nay.slice(0,7)&&t.date<=nay&&/lương/i.test((t.item||'')+' '+(t.group||''))&&isCashFlow(t)));
  if(!daNgoc('nganh'))them('nganh',trongNganSach());
  return soNgoc()-truoc;
}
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
  const q=soNgoc();xetQua();xetNgoc(s.hn);if(xetNv()||n||soNgoc()!==q)ghiMay();return n;   /* chỉ ghi trên máy: đi cùng lần lưu sổ kế tiếp, không tự làm hai máy lệch nhau */
}

/* ---------- Giao diện ---------- */
const NUT=[['an','🐟','Cho ăn'],['tam','🛁','Tắm'],['ngu','🌙','Đi ngủ'],['tai','✨','Trổ tài']];
const TRO=[['dao','Đi dạo',1],['duoi','Đuổi bắt',2],['ran','Rồng rắn',3],['bong','Chuyền bóng',2],['mua','Nhảy múa',3],['thuthi','Thủ thỉ',2]];
const TAB=[['bay','Bầy rồng'],['lai','Lai giống'],['dau','Đấu'],['st','Sưu tập']];let tab='bay';
/* ở Đấu (chưa vào trận) và Sưu tập thì giấu cảnh 3D cho đỡ phải cuộn; cảnh chưa tải xong hay lỗi thì vẫn để hiện */
function anSan(){const s=$('screen-rong');if(s){s.dataset.tab=tab;s.classList.toggle('an-san',!!p&&(tab==='dau'||tab==='st'));}}
function doiTab(k){tab=k;anSan();document.querySelectorAll('#screen-rong .nr-tab button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===k));TAB.forEach(([t])=>{$('nrT-'+t).hidden=t!==k;});veLai();}
function dungMan(){
  if($('screen-rong'))return;
  const s=document.createElement('div');s.className='screen';s.id='screen-rong';
  const do_=(k,ten,mau)=>'<div class="nr-d"><span>'+ten+'</span><span class="nr-thanh"><i id="nr-b-'+k+'" style="background:'+mau+'"></i></span><b id="nr-s-'+k+'"></b><small id="nr-g-'+k+'"></small></div>';
  s.innerHTML='<div class="inner"><div class="scr-head"><button class="back-btn" onclick="goBack()" aria-label="Quay lại">‹</button><h2 class="screen-title">Nuôi bầy rồng</h2><button type="button" class="nr-ngoc" id="nrNgoc"></button></div>'+
    '<div class="nr-tab" role="tablist">'+TAB.map(([k,t])=>'<button type="button" role="tab" data-t="'+k+'">'+t+'</button>').join('')+'</div>'+
    '<div class="nr-san" id="nrSan"><div class="nr-cho" id="nrCho"></div><button type="button" class="nr-bq" id="nrBoQua" hidden>Bỏ qua</button></div><div class="nr-tt" id="nrTt" aria-live="polite"></div>'+
    '<div class="nr-ngay"><b id="nrNgay"></b><span class="nr-thanh"><i id="nrNgayB"></i></span></div>'+
    '<div class="nr-cs" id="nrCs">'+NUT.map(([k,e,t])=>'<button type="button" data-k="'+k+'" disabled><span class="nr-e" aria-hidden="true">'+e+'</span><span>'+t+'</span></button>').join('')+'</div>'+
    '<p class="nr-mo nr-con" id="nrHomNay"></p><div class="nr-canh" id="nrCanh" role="group" aria-label="Cảnh chơi"></div>'+
    '<div id="nrT-lai" hidden><div class="nr-the" id="nrMoi" hidden></div><div class="nr-the" id="nrLai"></div>'+
    '<div class="nr-the"><div class="nr-dau"><h3>Tổ trứng</h3><span id="nrSoTrung"></span></div><div id="nrToLai"></div><div class="nr-to" id="nrTo"></div>'+
      '<div class="nr-hoi" id="nrHoi" hidden><span id="nrHoiT"></span><button type="button" class="save-btn" id="nrNo">Cho nở</button></div><p class="nr-mo" id="nrToMo"></p></div><div class="nr-the" id="nrKiem"></div></div>'+
    '<div id="nrT-dau" hidden><div class="nr-the" id="nrTran"></div><div class="nr-the" id="nrSuc"></div></div>'+
    '<div id="nrT-st" hidden><div class="nr-the" id="nrSt"></div></div><div id="nrT-bay"><div class="nr-the" id="nrNv" hidden></div>'+
    '<div class="nr-the"><h3>Rủ cả bầy chơi</h3><div class="nr-chon" id="nrTro">'+TRO.map(([k,t,n])=>'<button type="button" data-k="'+k+'" data-it="'+n+'" disabled>'+t+'</button>').join('')+'</div></div>'+
    '<div class="nr-the"><div class="nr-dau"><h3>Bầy rồng</h3><span id="nrSo"></span></div><div class="nr-luoi" id="nrBe"></div>'+
      '<div class="nr-dau nr-ten"><span class="nr-t2"><b id="nrTen"></b><button type="button" id="nrDoi">Đổi tên</button></span><span id="nrDiem"></span></div><div class="nr-thanh nr-lon"><i id="nrLon"></i></div><p class="nr-mo" id="nrCon"></p><div id="nrCt"></div></div>'+
    '<div class="nr-the"><div class="nr-dau"><h3 id="nrNkT"></h3><button type="button" class="nr-lk" id="nrChup" disabled>Chụp ảnh mới</button></div><div class="nr-nk" id="nrNk"></div></div>'+
    '<div class="nr-the"><div class="nr-dau"><h3>Quà trang trí phòng</h3><span id="nrQuaSo"></span></div><div class="nr-chuoi" id="nrChuoi" role="img"></div><p class="nr-mo" id="nrChuoiT"></p><div class="nr-qua" id="nrQua"></div></div>'+
    '<div class="nr-do">'+do_('no','No bụng',MAU.no)+do_('vui','Vui vẻ',MAU.vui)+do_('hu','Hũ xu',MAU.hu)+'</div>'+
    '<div class="nr-nut"><button type="button" class="save-btn" id="nrGhi">Ghi khoản mới</button><button type="button" class="save-btn ghost-btn" id="nrGop" onclick="showScreen(\'goals\')">Góp vào hũ</button></div>'+
    '<button type="button" class="nr-tat" id="nrTat">Tắt Nuôi bầy rồng</button></div></div>';
  const goc=$('screen-goals');goc.parentNode.insertBefore(s,goc.nextSibling);
  const bam=(id,f)=>{$(id).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)f(b);};};
  bam('nrCs',b=>chamSoc(b.dataset.k));
  bam('nrTro',b=>{if(!p)return;hang=[];lanCuoi=Date.now();if(b.dataset.k==='dao')p.dao();else p.choi(b.dataset.k);xong('choi');len();});
  bam('nrBe',b=>{chonBe(+b.dataset.m);if(p&&!p.dangNo)p.chonBe(chon);});
  document.querySelector('#screen-rong .nr-tab').onclick=e=>{const b=e.target.closest('button');if(b){doiTab(b.dataset.t);window.scrollTo(0,0);}};
  $('nrNgoc').onclick=()=>{doiTab('lai');$('nrKiem').scrollIntoView({block:'start',behavior:'smooth'});};
  $('nrBoQua').onclick=()=>{if(p)p.boQua();};doiTab(tab);
  bam('nrTo',b=>{const m=+b.dataset.m;chonTrung=chonTrung===m?0:m;veBay();});
  $('nrNo').onclick=()=>{if(chonTrung)choNo(chonTrung);};
  $('nrDoi').onclick=doiTen;
  $('nrChup').onclick=()=>{if(chup(be().m,true))showMiniToast('Đã chụp ảnh bé '+goi(be()));};
  bam('nrQua',b=>{const i=+b.dataset.i,c=cat();put('tc_rong_cat',JSON.stringify(c.includes(i)?c.filter(x=>x!==i):c.concat(i)));if(p&&canh()==='nha')p.bayQua(dangBay());veQua();});
  $('nrGhi').onclick=()=>{quayLai=true;showScreen('add');};
  $('nrTat').onclick=tatDi;
}
/* ---------- Ai ở ngoài sân, trứng nào trong tổ ---------- */
let L=null,TR=null,ban2=false;   /* L: giao diện lai giống (rong3d/lai.js); ban2: đang đổi bé ngoài sân */
const ban=()=>!p||p.dangNo||ban2;
function san(){const x=json('tc_rong_san'),co=m=>D.rong.some(r=>r.m===m);let ds=Array.isArray(x)?x.filter((m,i)=>co(m)&&x.indexOf(m)===i).slice(0,TOI_DA):[];if(!ds.length)ds=D.rong.slice(0,TOI_DA).map(r=>r.m);return ds;}
const ghiSan=ds=>put('tc_rong_san',JSON.stringify(ds));
const vatly=r=>({id:r.m,mau:r.m,ten:goi(r),gd:gd(r.d),tien:tien(r.d),pk:r.pk||{}});
const canh=()=>{const k=get('tc_rong_canh');return D.mo.includes(k)?k:'nha';};
const oTo=(n,dau)=>(dau===undefined?[]:[dau]).concat(D.trungLai.map(t=>t.m),D.trung).filter((m,i,a)=>a.indexOf(m)===i).slice(0,n);   /* tổ chỉ bày được 6 quả: trứng lai trước */
function napMau(){if(L)D.rong.concat(D.trungLai).forEach(r=>{if(la(r))L.napMau(r);});}
/* gọi các bé cần thiết ra sân, chật thì bé khác về hang */
async function raSan(can,toiDa){
  if(!p)return false;toiDa=toiDa||TOI_DA;const ds=san();can.forEach(m=>{if(!ds.includes(m))ds.push(m);});
  while(ds.length>toiDa){const i=ds.findIndex(m=>!can.includes(m));if(i<0)break;ds.splice(i,1);}
  return datSan(ds);
}
async function datSan(ds){
  if(ban())return false;if(ds.slice().sort().join()===p.be.map(b=>b.id).sort().join()){ghiSan(ds);return true;}
  ban2=true;const q=p;veNut();try{const ok=await q.doiBay(ds.map(m=>vatly(D.rong.find(r=>r.m===m))));if(ok&&p===q){ghiSan(ds);return true;}return false;}
  catch(e){console.warn(e);$('nrTt').textContent='Chưa tải được mô hình. Kiểm tra mạng rồi thử lại.';return false;}finally{ban2=false;veBay();}
}
/* cho nở một quả trứng (gốc hoặc lai): chừa một chỗ ngoài sân rồi mới nở */
async function choNo(m){
  const t=D.trungLai.find(x=>x.m===m);if(ban()||!t&&!D.trung.includes(m)||t&&t.no>todayStr())return;
  hang=[];len();$('nrMoi').hidden=true;if(!await raSan([],TOI_DA-1)||!p)return;
  p.xepTrung(oTo(6,m));if(p.no(m)){chonTrung=0;veBay();}
}
function daNo(m){
  const t=D.trungLai.find(x=>x.m===m),nay=todayStr();let mon=[];
  if(t){D.trungLai=D.trungLai.filter(x=>x!==t);const o=Object.assign({},t,{d:0,n:nay,tg:L.tenGiong(t.g,D.rong.filter(r=>r.g===t.g).length)});delete o.no;if(!Object.keys(o.pk).length)delete o.pk;
    mon=Object.values(t.pk).filter(x=>!D.tu.includes(x));D.tu=D.tu.concat(mon);D.rong.push(o);const b=p&&p.be.find(x=>x.id===m);if(b)b.ten=o.tg;}
  else if(D.trung.includes(m)){D.trung=D.trung.filter(x=>x!==m);D.rong.push({m:m,d:0,n:nay});}else return;
  ghiSan(san().filter(x=>x!==m).slice(0,TOI_DA-1).concat(m));luu();ghiNho();chonBe(m);if(t)L.vuaNo(m,mon);
}
/* trả về lời hứa; báo lỗi nếu không tải được cảnh */
function doiCanh(k){const q=p;return q.canh(k).then(()=>{put('tc_rong_canh',k);q.bayQua(k==='nha'?dangBay():[]);});}
function veLai(){veNv();if($('nrNgoc')){$('nrNgoc').textContent=soNgoc()+' ngọc';$('nrNgoc').setAttribute('aria-label',soNgoc()+' ngọc, xem cách kiếm thêm');}if(L&&$('screen-rong')){L.ve(tab);if(tab==='dau')TR.ve();}}
async function napLai(){
  if(L)return;const [{taoLai},{taoTran}]=await Promise.all([import('./rong3d/lai.js'),import('./rong3d/tran.js')]);
  const C={$:$,H:H,get D(){return D;},get p(){return p;},ban:ban,luu:luu,goi:goi,gd:gd,la:la,soNgoc:soNgoc,daNgoc:daNgoc,chuoi:()=>chuoi().n,san:san,raSan:raSan,datSan:datSan,choNo:choNo,oTo:oTo,canh:canh,doiCanh:doiCanh,chonBe:chonBe,be:be,veBay:veBay,len:len,luiNgay:luiNgay,anhBe:anhBe,
    dungHang:()=>{hang=[];lanCuoi=Date.now();},noi:t=>{$('nrTt').textContent=/[.!?]$/.test(t)?t:t+'.';},soVat:soVat,sucManh:sucManh,daThang:daThang,soTran:soTran,nhoTu:ghiMay,gia:()=>gia(Date.now()),moLien:()=>moLien(),soThang:()=>D.tran.length,ghiThang:ghiThang,sangLai:()=>doiTab('lai')};
  TR=taoTran(C);L=taoLai(C);
  napMau();
}
const mauCua=r=>la(r)?r.mau.than:BE[r.m].b;
const anhBe=r=>'rong3d/anh/'+(la(r)?7+r.g:r.m)+'-'+(gd(r.d)>2?2:0)+'.webp';
const len=()=>{const s=$('nrSan');if(s)s.scrollIntoView({block:'center',behavior:'smooth'});};
function doiTen(){
  const r=be(),v=prompt('Đặt tên cho bé '+(la(r)?r.tg:BE[r.m].t)+' (tối đa 14 chữ). Để trống thì gọi theo '+(la(r)?'giống':'màu')+'.',r.t||'');if(v===null)return;
  const t=gonTen(v);if(t===(r.t||''))return;if(t)r.t=t;else delete r.t;r.tt=Date.now();luu();if(p)p.datTen(r.m,goi(r));veBay();veNha();
}
const ngayVN=s=>s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4);
/* nhật ký lớn lên của bé đang chọn: ba mốc, mỗi mốc một ảnh và ngày */
function veNk(){
  const r=be(),g=gd(r.d),a=json('tc_rong_anh')||{};
  $('nrNkT').textContent='Nhật ký của bé '+goi(r);
  $('nrNk').innerHTML=TUOI.map((t,i)=>{const im=a[r.m+'t'+i]||(i?null:a[r.m+'-0']),toi=i<=g,ng=r[i?'n'+i:'n'];
    return '<figure class="'+(toi?'':'cho')+'"><span class="nr-anh">'+(toi&&typeof im==='string'&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(im)?'<img alt="Bé '+H(goi(r))+' lúc là '+t.toLowerCase()+'" src="'+im+'">':'<span>'+(toi?'Chưa có ảnh':'Còn '+(MOC[i]-r.d)+' điểm')+'</span>')+'</span><figcaption><b>'+t+'</b><small>'+(!toi?'Chưa tới':ng?(i?'':'Nở ')+ngayVN(ng):i?'Không rõ ngày':'Từ những ngày đầu')+'</small></figcaption></figure>';}).join('');
}
function veQua(){
  const n=soQua(),c=chuoi(),dem=c.n,ct=cat();
  $('nrQuaSo').textContent=n+'/'+QUA.length+' món';
  $('nrChuoi').innerHTML=Array.from({length:CHUOI},(_,i)=>'<i class="'+(i<dem?'co':'')+'"></i>').join('');$('nrChuoi').setAttribute('aria-label','Chuỗi ghi sổ '+dem+' trên '+CHUOI+' ngày');
  $('nrChuoiT').textContent=n>=QUA.length?'Bạn đã có đủ '+QUA.length+' món. Đã ghi sổ '+dem+'/'+CHUOI+' ngày liên tiếp, đủ '+CHUOI+' ngày được '+NGOC_CHUOI+' ngọc.':'Đã ghi sổ '+dem+'/'+CHUOI+' ngày liên tiếp, đủ '+CHUOI+' ngày được '+QUA[n][1].toLowerCase()+' và '+NGOC_CHUOI+' ngọc.'+(c.nay||D.qua.moc===todayStr()?'':' Hôm nay chưa ghi khoản nào.');
  $('nrQua').innerHTML=QUA.map(([e,t],i)=>'<button type="button" data-i="'+i+'"'+(i<n?' aria-pressed="'+!ct.includes(i)+'"':' disabled')+'><span class="nr-e" aria-hidden="true">'+e+'</span><span>'+t+'</span><small>'+(i>=n?'Chưa có':ct.includes(i)?'Đang cất':'Đang bày')+'</small></button>').join('');
}
/* chụp chân dung một bé ở tuổi đang hiện trên màn; lai = chụp đè ảnh cũ */
const ANH_TOI_DA=60;   /* tự chụp tới 60 tấm thì thôi, để bộ nhớ máy còn chỗ cho sổ */
function chup(m,lai){
  const b=p&&p.be.find(x=>x.id===m);if(!b)return false;const a=json('tc_rong_anh')||{},k=m+'t'+b.d.gd;if(!lai&&(a[k]||Object.keys(a).length>=ANH_TOI_DA))return false;
  let u=null;try{u=p.chup(m);}catch(e){console.warn(e);}if(!u)return false;a[k]=u;put('tc_rong_anh',JSON.stringify(a));if($('nrNk'))veNk();return true;
}
function chonBe(m){chon=m;put('tc_rong_chon',String(m));veBay();}
function veBay(){
  if(!$('screen-rong'))return;const r=be(),g=gd(r.d);
  const sn=san();$('nrSo').textContent=D.rong.length+' bé, '+sn.length+'/'+TOI_DA+' bé ngoài sân';
  $('nrBe').innerHTML=D.rong.map(x=>'<button type="button" data-m="'+x.m+'" aria-pressed="'+(x===r)+'"><img src="'+anhBe(x)+'" alt="" width="256" height="256" loading="lazy">'+H(goi(x))+'<small>'+TUOI[gd(x.d)]+'</small>'+(sn.includes(x.m)?'<em>Sân</em>':'')+'</button>').join('');
  $('nrTen').textContent='Bé '+goi(r)+' · '+TUOI[g];$('nrDiem').textContent=r.d+' điểm';$('nrLon').style.width=(g+tien(r.d))/5*100+'%';
  $('nrCon').textContent=(g<4?'Còn '+(MOC[g+1]-r.d)+' điểm nữa thành '+TUOI[g+1].toLowerCase()+'.':la(r)?'Đã trưởng thành.':'Đã trưởng thành, biết cưỡi mây và phun lửa.')+' Dáng đi: '+BE[la(r)?r.kieu:r.m].d+'.';
  const h=homNay(),n=D.ngay.d===todayStr()?D.ngay:{},con=[];if(!n.an)con.push('cho ăn');if(!n.tam)con.push('tắm');if(!n.ngu)con.push('cho ngủ');if(!n.choi)con.push('chơi cùng');if(!n.ghi)con.push('ghi sổ');if((n.tk||0)<2)con.push('góp tiết kiệm');
  $('nrHomNay').textContent=h>=8?'Đã đủ 8/8 điểm cho hôm nay.':'Còn: '+con.join(', ')+'.';
  $('nrNgay').textContent='Hôm nay '+h+'/8 điểm';$('nrNgayB').style.width=h/8*100+'%';
  [['an',n.an],['tam',n.tam],['ngu',n.ngu],['tai',n.choi]].forEach(([k,x])=>{const b=document.querySelector('#nrCs [data-k="'+k+'"]');b.classList.toggle('xong',!!x);if(x)b.setAttribute('aria-description','Hôm nay đã làm');else b.removeAttribute('aria-description');});
  if(chonTrung&&!D.trung.includes(chonTrung))chonTrung=0;
  const st=D.trung.length+D.trungLai.length;$('nrSoTrung').textContent=st?st+' quả':'Tổ đang trống';
  $('nrTo').innerHTML=D.trung.map(m=>'<button type="button" data-m="'+m+'" aria-pressed="'+(m===chonTrung)+'"><i style="background:linear-gradient('+BE[m].a+','+BE[m].b+')"></i>'+BE[m].t+'</button>').join('');
  $('nrHoi').hidden=!chonTrung;if(chonTrung)$('nrHoiT').textContent='Cho quả trứng '+BE[chonTrung].t+' nở?';
  $('nrToMo').textContent=D.trung.length?'Trứng bé gốc nở lúc nào cũng được: chọn một quả rồi bấm Cho nở.':'Cả bảy bé gốc đã về đủ.';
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
  if(!$('screen-rong'))return;anSan();const b=ban();banNo=!!(p&&p.dangNo);$('nrBoQua').hidden=!(p&&p.dangLai);
  document.querySelectorAll('#nrCs button,#nrTro button,#nrNo').forEach(x=>{x.disabled=b||(x.dataset.it&&san().length<+x.dataset.it);});
  $('nrChup').disabled=b;
  document.querySelectorAll('#nrBe button').forEach(x=>{x.disabled=banNo;});
  const n=document.querySelector('#nrCs [data-k="ngu"]'),d=!!(p&&p.dangNgu);n.firstChild.textContent=d?'☀️':'🌙';n.lastChild.textContent=d?'Gọi dậy':'Đi ngủ';veLai();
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
/* đủ điều kiện lai ngay: hai bé từ tuổi Nhỏ, đủ ngọc, tổ còn chỗ */
const laiDuoc=()=>soNgoc()>=gia(Date.now())&&D.trungLai.length<6&&D.rong.filter(r=>r.d>=MOC[1]).length>1;
/* dòng tóm tắt trên thẻ: trứng, ngọc, trận đấu */
function tomTat(boTrung){
  const nay=todayStr(),no=D.trungLai.map(t=>t.no).sort()[0],ng=soNgoc(),o=[];
  if(no&&!(boTrung&&no<=nay))o.push(no<=nay?'Trứng nở được rồi':no===luiNgay(nay,-1)?'Trứng nở ngày mai':'Trứng nở ngày '+no.slice(8)+'/'+no.slice(5,7));
  o.push(laiDuoc()?ng+' ngọc, đủ để lai':ng+' ngọc');if(soTran()<TRAN_NGOC)o.push('Còn '+(TRAN_NGOC-soTran())+' trận có ngọc');return o.join(' · ');
}
/* báo số ngọc vừa được cộng nhờ ghi sổ; chạm vào thì mở màn lai giống */
let chipT=0;
function baoNgoc(n){
  let c=$('nrChip');if(!c){c=document.createElement('button');c.type='button';c.id='nrChip';c.className='nr-chip';c.setAttribute('aria-live','polite');c.onclick=()=>{c.classList.remove('hien');showScreen('rong');doiTab('lai');};document.body.appendChild(c);}
  c.innerHTML='<b>+'+n+' ngọc rồng</b><span>'+(nvVua?'Xong nhiệm vụ tuần, đang có '+soNgoc():laiDuoc()?'Đủ ngọc để lai, chạm để vào':'Đang có '+soNgoc()+' ngọc')+'</span>';
  clearTimeout(chipT);requestAnimationFrame(()=>c.classList.add('hien'));chipT=setTimeout(()=>c.classList.remove('hien'),3600);
}
/* thẻ lớn có hình ngay dưới Tổng số dư, chỉ chủ app thấy */
function veNha(){
  const nha=document.querySelector('#screen-home > .inner');if(!nha)return;
  let b=$('nrHome');if(!chu()||tat()){if(b)b.remove();return;}
  if(!b){b=document.createElement('button');b.type='button';b.id='nrHome';b.className='nr-home';b.onclick=()=>{if(!dangDau())doiTab(/^Có trứng/.test($('nrHomeTt').textContent)?'lai':'bay');showScreen('rong');};
    b.innerHTML='<img alt="" aria-hidden="true" decoding="async" draggable="false"><span class="nr-h-t"><b>Nuôi bầy rồng</b><span id="nrHomeTt"></span><span class="nr-h-n" id="nrHomeNg"></span>'+
      '<span class="nr-h-d" aria-hidden="true">'+['no','vui','hu'].map(k=>'<span><i style="background:'+MAU[k]+'"></i></span>').join('')+'</span></span><span class="nr-h-m" aria-hidden="true">›</span>';}
  if(nha.firstElementChild!==b)nha.prepend(b);
  const anh=Mascot.src('rong-'+(gio()?'dem':'ngay')),im=b.firstChild;if(im.getAttribute('src')!==anh)im.src=anh;
  const s=tamTrang(),m=chuyenMoi(),l=sapLon(),con=8-homNay();
  $('nrHomeTt').textContent=quaMoi()?'Có quà mới cho phòng rồng, vào xem nhé':l.length?'Bé '+goi(l[0])+' sắp lớn, vào xem nhé':D.trungLai.some(t=>t.no<=todayStr())?'Có trứng sẵn sàng nở, vào xem nhé':m.some(x=>x.k==='hu'&&x.vao)?'Đang chờ xem xu rơi vào hũ':m.some(x=>x.k==='luong')?'Nghe tin có tiền về, vào xem nhé':m.some(x=>x.k==='chiLon')?'Hơi buồn vì khoản chi lớn, vào dỗ nhé':m.length?'Có cá mới, vào xem cả bầy ăn':
    khuya()?'Cả bầy đang ngủ say':sang()&&get('tc_rong_chao')!==todayStr()?'Cả bầy sắp dậy, vào chào nhé':s.cach<0?'Ghi khoản đầu tiên để cho rồng ăn':s.no<30?'Đang đói, đã '+s.cach+' ngày chưa ghi sổ':s.cach>0?'Đang chờ bạn ghi sổ':s.vui<40?'Hơi buồn, vào vuốt ve nhé':con>0?'Hôm nay còn '+con+' điểm chăm sóc':'No bụng và đang chơi';
  $('nrHomeNg').textContent=tomTat(/^Có trứng/.test($('nrHomeTt').textContent));
  b.querySelectorAll('.nr-h-d i').forEach((e,i)=>{e.style.width=clamp([s.no,s.vui,s.hu.pct*100][i],0,100)+'%';});
}
/* mục trong Cài đặt + tab máy tính: dựng khi là chủ app, gỡ khi không phải */
function veMenu(){
  const la=chu();let m=$('more-rong'),n=document.querySelector('.tab[data-s="rong"]');
  if(!la){
    if(m)m.remove();if(n)n.remove();delete MORE_NAMES['more-rong'];const i=MORE_ORDER_DEFAULT.indexOf('more-rong');if(i>=0)MORE_ORDER_DEFAULT.splice(i,1);
    const cp=$('nrChip');if(cp)cp.remove();const s=$('screen-rong');if(s){if(currentScreen()==='rong')showScreen('home');huy();s.remove();}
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
function capNhat(){if(chu()&&!json('tc_rong_xem'))ghiNho();nvVua=0;diemSo();veMenu();veNha();if(nvVua)baoNgoc(nvVua);}
function tatDi(){
  if(!confirm('Tắt Nuôi bầy rồng? Bầy rồng sẽ không hiện ở Tổng quan nữa và tạm ngừng lớn. Bạn bật lại được trong Cài đặt, các bé vẫn còn nguyên.'))return;
  put('tc_rong_off','1');huy();veMenu();veNha();showScreen('more');showMiniToast('Đã tắt Nuôi bầy rồng');
}

/* ---------- Cảnh 3D ---------- */
let lanCuoi=0,p=null,dangMo=null,hen=0,nhip=0,hang=[],sau=0,luot=0,mauDem=null,chupLuc=0;
const dangXem=()=>currentScreen()==='rong',dangDau=()=>!!($('screen-rong')&&$('screen-rong').classList.contains('dang-dau'));
function cho(html){const c=$('nrCho');if(!c)return;c.hidden=!html;c.innerHTML=html||'';}
function huy(){
  luot++;clearTimeout(hen);clearInterval(nhip);nhip=0;hang=[];dangMo=null;const cu=p;p=null;window.__rong=null;veNut();
  if(cu)try{cu.huy();}catch(e){}if(TR)TR.roi();
  const c=document.querySelector('#nrSan canvas');if(c)c.remove();
}
function mo(){
  if(p)return Promise.resolve();if(dangMo)return dangMo;
  const l=++luot;cho('Đang gọi bầy rồng ra…');
  const c=document.createElement('canvas');c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label','Bầy rồng 3D trong phòng, sau lưng là tổ trứng. Chạm vào một bé để vuốt ve.');$('nrSan').prepend(c);
  return dangMo=(async()=>{
    let q=null;
    try{
      const [{phong}]=await Promise.all([import('./rong3d/phong.js'),napLai()]);if(l!==luot)return;
      /* bé nào lớn từ lần xem trước thì mở màn vẫn ở tuổi cũ, rồi lớn lên cho bạn xem */
      const x=json('tc_rong_xem'),cu=(x&&x.gd)||{};
      napMau();const sn=san(),dau=D.rong.filter(r=>sn.includes(r.m)).map(r=>{const g=gd(r.d),t=Math.min(g,cu[r.m]===undefined?g:cu[r.m]);return Object.assign(vatly(r),{gd:t,tien:t<g?1:tien(r.d)});});
      mauDem=gio();q=await phong(c,mauDem,+get('tc_rong_net2')||0,{nam5:true,canh:canh(),be:dau,chon:sn.includes(be().m)?be().m:sn[0],trung:oTo(6),qua:canh()==='nha'?dangBay().filter(i=>!x||i<(x.qua||0)):[]});
      if(l!==luot){q.huy();return;}
      p=q;window.__rong=q;
      c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(p===q){huy();if(dangXem())loi();}});
      q.S.onTT=t=>{$('nrTt').textContent=t+'.';};q.S.onTT(q.S.tt);
      q.S.onDoi=()=>{lanCuoi=Date.now();cham(1.5,0);xong('choi');};q.S.onDoi2=veNut;q.onMuc=m=>put('tc_rong_net2',String(m));
      q.S.onChon=chonBe;q.S.onTrung=m=>{if(ban())return;doiTab('lai');if(D.trung.includes(m))chonTrung=m;veBay();$('nrTo').closest('.nr-the').scrollIntoView({block:'center',behavior:'smooth'});};
      q.S.onNo=daNo;
      q.S.onLoi=()=>{$('nrTt').textContent='Chưa tải được mô hình. Kiểm tra mạng rồi thử lại.';veBay();};
      veBay();cho('');q.chay();
    }catch(e){if(l===luot){console.warn('Nuôi bầy rồng',e);huy();loi();}}
    finally{if(l===luot)dangMo=null;}
  })();
}
function loi(){cho((navigator.onLine===false?'Cần có mạng trong lần mở đầu tiên để tải bầy rồng.':'Chưa mở được cảnh 3D trên máy này.')+'<button type="button" class="save-btn ghost-btn" style="width:auto;margin:0;padding:10px 20px">Thử lại</button>');const b=document.querySelector('#nrCho button');if(b)b.onclick=()=>vao();}
function dien(x){sau=Date.now()+9000;if(x.k==='hu')p.hu_(x.pct,x.vao,x.to);else p[x.k]();veDo();veNut();}
async function vao(){
  clearTimeout(hen);const moi=chuyenMoi(),truoc=json('tc_rong_xem');if((moi.length||sapLon().length||quaMoi())&&(tab==='dau'||tab==='st')&&!dangDau())doiTab('bay');   /* có chuyện để xem thì phải thấy cảnh */veDo();veBay();
  await mo();if(!p||!dangXem())return;
  if(gio()!==mauDem){mauDem=gio();p.sang(mauDem);}
  const h=huXu(),coHu=moi.some(x=>x.k==='hu');
  p.hu0(coHu&&h.dich?clamp(truoc.co/h.dich,0,1):h.pct);veDo();
  const lon=sapLon().length>0,qm=quaMoi();ghiNho();if(canh()==='nha')p.bayQua(dangBay(),qm&&!lon);
  if(qm){showMiniToast('Quà mới: '+QUA[soQua()-1][1].toLowerCase()+' cho phòng rồng');sau=Date.now()+6000;}
  if(lon){lonLen();sau=Date.now()+12000;}
  hang=moi;lanCuoi=Date.now();
  if(!lon&&!hang.length&&!qm){   /* khuya: ngủ sẵn; sáng: dậy chào, mỗi ngày một lần */
    if(khuya())nguKhuya(true);else if(sang()&&get('tc_rong_chao')!==todayStr()&&p.chao()){put('tc_rong_chao',todayStr());sau=Date.now()+9000;}
  }
  clearInterval(nhip);const tiep=()=>{if(!p||!dangXem())return;
    if(khuya()&&!p.dangNgu&&!p.dangNo&&!hang.length&&Date.now()-lanCuoi>45000)nguKhuya(false);
    if(!p.dangNgu&&!p.dangNo&&Date.now()-lanCuoi>5000&&Date.now()>=sau&&Date.now()-chupLuc>4000){const a=json('tc_rong_anh')||{},b=Object.keys(a).length<ANH_TOI_DA&&p.be.find(x=>!a[x.id+'t'+x.d.gd]);if(b){chupLuc=Date.now();chup(b.id);}}if(p.dangNo!==banNo){veNut();if(!ban())p.xepTrung(oTo(6));}$('nrBoQua').hidden=!p.dangLai;if(hang.length&&Date.now()>=sau&&!p.dangNo)dien(hang.shift());};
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
window.saveAll=function(){try{nvVua=0;const q=soNgoc();diemSo();if(chu()&&soNgoc()>q)baoNgoc(soNgoc()-q);}catch(e){console.error(e);}return _sa.apply(this,arguments);};
/* đi cùng sao lưu + đồng bộ, chỉ với tài khoản chủ app */
const _bp=window.buildCloudPayload;
window.buildCloudPayload=function(){const o=_bp.apply(this,arguments);if(o&&chu())o.rong=JSON.parse(JSON.stringify(D));return o;};
const _ap=window.applyCloudPayload;
window.applyCloudPayload=function(o){
  const r=_ap.apply(this,arguments);
  try{if(o&&o.rong&&chu()){
    const ds=()=>D.rong.concat(D.trungLai).map(x=>x.m).sort().join(),cu=ds(),cuR=D.rong.map(x=>x.m);const co=san();D=gop(D,o.rong);ghiMay();napMau();ghiSan(co.concat(D.rong.map(x=>x.m).filter(m=>!cuR.includes(m)&&!co.includes(m))).slice(0,TOI_DA));   /* bé nở ở máy kia: còn chỗ thì ra sân luôn */
    if(ds()!==cu&&(p||dangMo)){huy();if(dangXem())vao();}else{lonLen();if(p){D.rong.forEach(x=>{const b=p.be.find(y=>y.id===x.m);if(!b)return;b.ten=goi(x);const o=x.pk||{},c=b.d.pk||{};if(Object.keys(PK_CO).some(k=>o[k]!==c[k]))p.mac(x.m,o);});if(canh()==='nha')p.bayQua(dangBay());}}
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
  f.text().then(t=>{const o=JSON.parse(t);if(!o||!o.rong||!chu())return;const so=()=>D.trungLai.length*1000+D.rong.length,cu=so();D=gop(D,o.rong);ghiMay();napMau();if(p&&so()!==cu)huy();veBay();veNha();}).catch(()=>{});
},true);
window.addEventListener('cloud-auth-changed',()=>{try{capNhat();}catch(e){console.error(e);}});
window.Rong={ngoc:soNgoc,trangThai:()=>JSON.parse(JSON.stringify(D)),tamTrang:tamTrang,chuyenMoi:chuyenMoi,capNhat:capNhat};
/* dọn dấu vết màn Nuôi Mèo Xu cũ */
['tc_meo_xem','tc_meo_vuot','tc_meo_off','tc_meo_net','tc_rong_net'].forEach(k=>put(k,null));
try{capNhat();}catch(e){console.error(e);}
})();
