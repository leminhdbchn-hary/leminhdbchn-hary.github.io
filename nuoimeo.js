/* Sổ Thu Chi – màn "Nuôi Mèo Xu" 3D (v127)
   - Cảnh 3D nằm trong meo3d/ (Three.js + mô hình Blender, ~1,3 MB) và CHỈ tải khi mở màn này; rời màn 45 giây thì trả lại bộ nhớ.
   - Tâm trạng mèo tính từ sổ thật, không lưu thêm dữ liệu gì vào sổ:
     No bụng = ghi sổ đều hay không · Vui vẻ = tháng này còn dư nhiều hay ít + vuốt ve · Hũ xu = tiến độ các mục tiêu tiết kiệm.
   - Có khoản mới từ lần xem trước (tiền về, chi lớn, góp/rút mục tiêu, khoản ghi thường) thì mèo diễn lại khi mở màn.
   - tc_meo_off = '1': tắt (ẩn thẻ ở Tổng quan và mục trong menu máy tính); mục trong Cài đặt vẫn còn để bật lại. */
(function(){
const $=id=>document.getElementById(id);
const get=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const put=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}};
const json=k=>{try{return JSON.parse(get(k)||'null');}catch(e){return null;}};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const tat=()=>get('tc_meo_off')==='1';
const gio=()=>{const h=new Date().getHours();return h>=18||h<6;};   /* tối thì phòng lên đèn */

const MAU={no:'#d98f3e',vui:'#dc5f73',hu:'#eab032'};

/* ---------- Tâm trạng tính từ sổ ---------- */
/* chăm sóc trong ngày (vuốt ve, cho ăn, tắm, ngủ): cộng nhẹ vào thanh, sang ngày mới tính lại; phần chính vẫn từ sổ */
function chamHomNay(){const v=json('tc_meo_vuot');return v&&v.d===todayStr()?{v:+v.v||0,an:+v.an||0}:{v:0,an:0};}
function cham(v,an){const c=chamHomNay();put('tc_meo_vuot',JSON.stringify({d:todayStr(),v:Math.min(20,c.v+v),an:Math.min(20,c.an+an)}));}
function huXu(){
  const g=(goals||[]).filter(x=>x&&x.target>0),dich=g.reduce((s,x)=>s+x.target,0),co=g.reduce((s,x)=>s+clamp(x.saved||0,0,x.target),0);
  return {n:g.length,co,dich,pct:dich?co/dich:0};
}
window.meoState=function(){
  const nay=todayStr(),thang=nay.slice(0,7);let cuoi='',hn=0,thu=0,chi=0;
  txs.forEach(t=>{if(!t||!t.date||t.date>nay)return;if(t.date>cuoi)cuoi=t.date;if(t.date===nay)hn++;
    if(t.date.slice(0,7)===thang&&isCashFlow(t)){if(t.type==='thu')thu+=t.amount||0;else if(t.type==='chi')chi+=t.amount||0;}});
  const cach=cuoi?daysBetween(cuoi,nay):-1;
  const c=chamHomNay(),no=Math.min(100,(cach<0?35:cach===0?55+15*hn:Math.max(10,62-17*cach))+c.an);
  const vui=clamp(Math.round(60+(thu>0?30*clamp((thu-chi)/thu,-1,1):0)+c.v),5,100);
  return {no,vui,hn,cach,thu,chi,hu:huXu()};
};
/* ---------- Chuyện mới từ lần xem trước ---------- */
const idMax=()=>txs.reduce((m,t)=>Math.max(m,+t.id||0),0);
function ghiNho(){const h=huXu();put('tc_meo_xem',JSON.stringify({id:idMax(),co:h.co}));}
window.meoChuyenMoi=function(){
  const x=json('tc_meo_xem');if(!x)return [];
  const moi=txs.filter(t=>t&&(+t.id||0)>x.id&&isCashFlow(t)),h=huXu(),st=meoState(),out=[];
  if(h.co!==x.co)out.push({k:'hu',vao:h.co>x.co,to:Math.abs(h.co-x.co)>=Math.max(2e6,h.dich*.1),pct:h.pct});
  else if(moi.some(t=>t.type==='thu'&&t.amount>=1e6))out.push({k:'luong'});
  else if(moi.some(t=>t.type==='chi'&&t.amount>=Math.max(2e6,st.thu*.1)))out.push({k:'chiLon'});
  if(moi.length)out.push({k:'ghi'});
  return out;
};

/* ---------- Giao diện ---------- */
function dungMan(){
  if($('screen-meo'))return;
  const s=document.createElement('div');s.className='screen';s.id='screen-meo';
  const do_=(k,ten,mau)=>'<div class="nm-d"><span>'+ten+'</span><span class="nm-thanh"><i id="nm-b-'+k+'" style="background:'+mau+'"></i></span><b id="nm-s-'+k+'"></b><small id="nm-g-'+k+'"></small></div>';
  s.innerHTML='<div class="inner"><div class="scr-head"><button class="back-btn" onclick="goBack()" aria-label="Quay lại">‹</button><h2 class="screen-title">Nuôi Mèo Xu</h2></div>'+
    '<div class="nm-san" id="nmSan"><div class="nm-cho" id="nmCho"></div></div><div class="nm-tt" id="nmTt" aria-live="polite"></div>'+
    '<div class="nm-cs" id="nmCs">'+[['an','🐟','Cho ăn'],['tam','🛁','Tắm'],['ngu','🌙','Đi ngủ']].map(([k,e,t])=>'<button type="button" data-k="'+k+'" onclick="meoCham(\''+k+'\')" disabled><span class="nm-e" aria-hidden="true">'+e+'</span><span>'+t+'</span></button>').join('')+'</div>'+
    '<div class="nm-do">'+do_('no','No bụng',MAU.no)+do_('vui','Vui vẻ',MAU.vui)+do_('hu','Hũ xu',MAU.hu)+'</div>'+
    '<div class="nm-nut"><button type="button" class="save-btn" onclick="meoGhi()">Ghi khoản mới</button><button type="button" class="save-btn ghost-btn" id="nmGop" onclick="showScreen(\'goals\')">Góp vào hũ</button></div>'+
    '<button type="button" class="nm-tat" onclick="meoTat()">Tắt Nuôi Mèo Xu</button></div>';
  const goc=$('screen-goals');goc.parentNode.insertBefore(s,goc.nextSibling);
}
function veDo(){
  const s=meoState(),dat=(k,v,t)=>{$('nm-b-'+k).style.width=clamp(v,0,100)+'%';$('nm-s-'+k).textContent=Math.round(v)+'%';$('nm-g-'+k).textContent=t;};
  dat('no',s.no,s.cach<0?'Ghi khoản đầu tiên để cho mèo ăn.':s.cach===0?'Hôm nay bạn đã ghi '+s.hn+' khoản.':'Đã '+s.cach+' ngày chưa ghi khoản nào.');
  dat('vui',s.vui,s.thu>0?(s.chi<=s.thu?'Tháng này còn dư '+(hideBal?'******':fmtShort(s.thu-s.chi)+' VND')+'.':'Tháng này chi nhiều hơn thu.')+' Vuốt mèo để mèo vui hơn.':'Vuốt mèo để mèo vui hơn.');
  dat('hu',s.hu.pct*100,s.hu.n?(hideBal?'Tiến độ '+s.hu.n+' mục tiêu tiết kiệm.':'Đã góp '+fmtShort(s.hu.co)+' / '+fmtShort(s.hu.dich)+' VND cho '+s.hu.n+' mục tiêu.'):'Chưa có mục tiêu tiết kiệm. Thêm một mục tiêu để có hũ xu.');
  $('nmGop').textContent=s.hu.n?'Góp vào hũ':'Thêm mục tiêu';
  if(p){p.S.no=s.no;p.S.vui=s.vui;}
  return s;
}
/* v128: thẻ lớn có hình, ngay dưới Tổng số dư (người dùng muốn dễ thấy, dễ bấm ở trang chủ) */
function veNut(){
  document.querySelectorAll('#nmCs button').forEach(b=>{b.disabled=!p;if(b.dataset.k==='ngu'){const d=!!(p&&p.dangNgu);b.firstChild.textContent=d?'☀️':'🌙';b.lastChild.textContent=d?'Gọi dậy':'Đi ngủ';}});
}
window.meoCham=function(k){
  if(!p)return;hang=[];
  if(k==='an'){cham(0,10);p.ghi();}else if(k==='tam'){cham(5,0);p.tam();}else if(p.dangNgu)p.day();else{cham(5,0);p.ngu();}
  veDo();veNut();
};
function veNha(){
  const nha=document.querySelector('#screen-home > .inner');if(!nha)return;
  let b=$('nmHome');if(tat()){if(b)b.remove();return;}
  if(!b){b=document.createElement('button');b.type='button';b.id='nmHome';b.className='nm-home';b.onclick=()=>showScreen('meo');
    b.innerHTML='<img alt="" aria-hidden="true" decoding="async" draggable="false"><span class="nm-h-t"><b>Nuôi Mèo Xu</b><span id="nmHomeTt"></span>'+
      '<span class="nm-h-d" aria-hidden="true">'+['no','vui','hu'].map(k=>'<span><i style="background:'+MAU[k]+'"></i></span>').join('')+'</span></span><span class="nm-h-m" aria-hidden="true">›</span>';}
  if(nha.firstElementChild!==b)nha.prepend(b);
  const anh=Mascot.src('meo3d-'+(gio()?'dem':'ngay')),im=b.firstChild;if(im.getAttribute('src')!==anh)im.src=anh;
  const s=meoState(),m=meoChuyenMoi();
  $('nmHomeTt').textContent=m.some(x=>x.k==='hu'&&x.vao)?'Đang chờ xem xu rơi vào hũ':m.some(x=>x.k==='luong')?'Nghe tin có tiền về, vào xem nhé':m.length?'Có hạt mới, vào xem mèo ăn':
    s.cach<0?'Ghi khoản đầu tiên để cho mèo ăn':s.no<30?'Đang đói, đã '+s.cach+' ngày chưa ghi sổ':s.cach>0?'Đang chờ bạn ghi sổ':s.vui<40?'Hơi buồn, vào vuốt ve nhé':'No bụng và đang chơi';
  b.querySelectorAll('.nm-h-d i').forEach((e,i)=>{e.style.width=clamp([s.no,s.vui,s.hu.pct*100][i],0,100)+'%';});
}
function veMenu(){
  const m=$('more-meo'),n=document.querySelector('.tab[data-s="meo"]');
  if(m)m.innerHTML='<span>'+icon('paw','#c29a5c',20)+'</span><span>Nuôi Mèo Xu'+(tat()?' (đang tắt)':'')+'</span>';
  if(n){n.style.display=tat()?'none':'';$('nav-meo').innerHTML=icon('paw','currentColor',20);}
}
window.openMeo=function(){if(tat()){put('tc_meo_off',null);veMenu();veNha();}showScreen('meo');};
window.meoTat=function(){
  if(!confirm('Tắt Nuôi Mèo Xu? Mèo sẽ không hiện ở Tổng quan nữa. Bạn bật lại được trong Cài đặt.'))return;
  put('tc_meo_off','1');huy();veMenu();veNha();showScreen('more');showMiniToast('Đã tắt Nuôi Mèo Xu');
};

/* ---------- Cảnh 3D ---------- */
let p=null,dangMo=null,hen=0,nhip=0,hang=[],luot=0,mauDem=null;
const dangXem=()=>currentScreen()==='meo';
function cho(html){const c=$('nmCho');c.hidden=!html;c.innerHTML=html||'';}
function huy(){
  luot++;clearTimeout(hen);clearInterval(nhip);nhip=0;hang=[];dangMo=null;const cu=p;p=null;window.__meo=null;veNut();
  if(cu)try{cu.huy();}catch(e){}
  const c=document.querySelector('#nmSan canvas');if(c)c.remove();
}
function mo(){
  if(p)return Promise.resolve();if(dangMo)return dangMo;
  const l=++luot;cho('<img src="'+Mascot.src('wave')+'" alt="">Đang gọi Mèo Xu ra…');
  const c=document.createElement('canvas');c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label','Mèo Xu 3D trong phòng. Vuốt lên mèo để vuốt ve.');$('nmSan').prepend(c);
  return dangMo=(async()=>{
    let q=null;
    try{
      const {phong}=await import('./meo3d/phong.js');if(l!==luot)return;
      mauDem=gio();q=await phong(c,mauDem,+get('tc_meo_net')||0);
      if(l!==luot){q.huy();return;}
      p=q;window.__meo=q;
      c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(p===q){huy();if(dangXem())loi();}});
      q.S.onTT=t=>{$('nmTt').textContent='Mèo Xu '+t+'.';};q.S.onTT(q.S.tt);
      q.S.onDoi=()=>{cham(1.5,0);veDo();};q.S.onDoi2=veNut;q.onMuc=m=>put('tc_meo_net',String(m));veNut();
      cho('');q.chay();
    }catch(e){if(l===luot){console.warn('Nuôi Mèo Xu',e);huy();loi();}}
    finally{if(l===luot)dangMo=null;}
  })();
}
function loi(){cho('<img src="'+Mascot.src('hug')+'" alt="">'+(navigator.onLine===false?'Cần có mạng trong lần mở đầu tiên để tải Mèo Xu.':'Chưa mở được cảnh 3D trên máy này.')+'<button type="button" class="save-btn ghost-btn" style="width:auto;margin:0;padding:10px 20px" onclick="meoMoLai()">Thử lại</button>');}
window.meoMoLai=()=>vao();
function dien(x){
  if(x.k==='hu')p.hu_(x.pct,x.vao,x.to);else p[x.k]();
  veDo();veNut();
}
async function vao(){
  clearTimeout(hen);const moi=meoChuyenMoi(),truoc=json('tc_meo_xem');veDo();
  await mo();if(!p||!dangXem())return;
  if(gio()!==mauDem){mauDem=gio();p.sang(mauDem);}
  const h=huXu(),coHu=moi.some(x=>x.k==='hu');
  p.hu0(coHu&&h.dich?clamp(truoc.co/h.dich,0,1):h.pct);veDo();ghiNho();
  hang=moi;clearInterval(nhip);const tiep=()=>{if(!p||!dangXem())return;if(!p.ban&&hang.length)dien(hang.shift());};
  if(hang.length)dien(hang.shift());   /* chuyện mới thì diễn ngay, bỏ dở việc mèo đang làm */
  nhip=setInterval(tiep,400);
}
function ra(){clearInterval(nhip);nhip=0;clearTimeout(hen);hen=setTimeout(huy,45000);}

/* ---------- Gắn vào app ---------- */
let quayLai=false;
window.meoGhi=function(){quayLai=true;showScreen('add');};
dungMan();
const _ss=window.showScreen;
window.showScreen=function(n){
  const cu=currentScreen(),r=_ss.apply(this,arguments),nay=currentScreen();
  if(cu==='meo'&&nay!=='meo')ra();
  if(nay!=='add'&&nay!=='meo')quayLai=false;
  if(nay==='meo')vao();
  return r;
};
/* ghi khoản mới từ màn mèo: lưu xong quay lại để xem mèo ăn */
const _st=window.saveTx;
window.saveTx=function(){
  const ve=quayLai,n=txs.length,r=_st.apply(this,arguments);
  if(ve&&txs.length>n&&currentScreen()!=='add')showScreen('meo');
  return r;
};
const _rh=window.renderHome;
window.renderHome=function(){const r=_rh.apply(this,arguments);try{veNha();}catch(e){console.error(e);}return r;};
if(!json('tc_meo_xem'))ghiNho();
veMenu();veNha();
})();
