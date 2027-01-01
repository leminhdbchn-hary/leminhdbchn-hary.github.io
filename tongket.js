/* =====================================================================
   tongket.js (v148) – TỔNG KẾT NĂM: thu, chi, để dành, lãi vay, nhóm chi nhiều nhất, so với năm trước.
   Mở từ Cài đặt › Tổng kết năm, nút ở Báo cáo › Năm, và thẻ ở Tổng quan (20/12 đến 31/1).
   Chỉ tính các khoản isCashFlow như Tổng quan. Không lưu gì ngoài tc_year_hide (năm đã ẩn thẻ).
   ===================================================================== */
(function(){
const $=id=>document.getElementById(id),esc=s=>pfEsc(s==null?'':s);
let year=0,mon=0,allGrp=false;
const txOf=y=>txs.filter(t=>(t.type==='thu'||t.type==='chi')&&isCashFlow(t)&&t.date&&t.date.slice(0,4)===String(y));
const sum=(a,k)=>a.reduce((s,t)=>s+(t.type===k?(t.amount||0):0),0);
function years(){const s=new Set(txs.filter(t=>(t.type==='thu'||t.type==='chi')&&t.date&&isCashFlow(t)).map(t=>+t.date.slice(0,4)));const cur=+todayStr().slice(0,4);return [...s].filter(y=>y<=cur).sort((a,b)=>a-b);}
/* Năm nên tổng kết: đầu năm (tháng 1) thì xem năm vừa xong */
function defaultYear(){const t=todayStr(),y=+t.slice(0,4),ys=years();if(t.slice(5,7)==='01'&&ys.includes(y-1))return y-1;return ys.includes(y)||!ys.length?y:ys[ys.length-1];}
window.yearData=function(y){
  const today=todayStr(),cur=+today.slice(0,4)===y,list=txOf(y);
  const m=Array.from({length:12},(_,i)=>({m:i+1,thu:0,chi:0,n:0})),by={};
  list.forEach(t=>{const o=m[+t.date.slice(5,7)-1],a=t.amount||0;o.n++;o[t.type]+=a;if(t.type==='chi'){const g=t.group||'Khác';by[g]=(by[g]||0)+a;}});
  const interest=(window.interestPaidList?interestPaidList():[]).filter(x=>x.date.slice(0,4)===String(y)).reduce((s,x)=>s+x.amount,0);
  /* năm nay chưa hết thì so với cùng kỳ năm trước */
  const cut=(y-1)+today.slice(4),prev=txOf(y-1).filter(t=>!cur||t.date<=cut),pm=new Set(prev.map(t=>t.date.slice(0,7))).size,nm=m.filter(x=>x.n).length;
  const pby={};prev.forEach(t=>{if(t.type==='chi'){const g=t.group||'Khác';pby[g]=(pby[g]||0)+(t.amount||0);}});
  const pi=(window.interestPaidList?interestPaidList():[]).filter(x=>x.date.slice(0,4)===String(y-1)&&(!cur||x.date<=cut)).reduce((s,x)=>s+x.amount,0);
  const thu=sum(list,'thu'),chi=sum(list,'chi');
  return {y,cur,list,months:m,nm,thu,chi,net:thu-chi,rate:thu>0?Math.round((thu-chi)/thu*100):null,interest,
    groups:Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([g,v])=>({g,v,p:pby[g]||0})),
    prev:{thu:sum(prev,'thu'),chi:sum(prev,'chi'),interest:pi,nm:pm},
    /* hai năm có số tháng ghi sổ khác nhau thì so mức trung bình mỗi tháng; năm trước dưới 3 tháng thì không so */
    cmp:pm<3?'':pm===nm?'sum':'avg'};
};
function delta(D,a,b,good){
  if(!D.cmp)return '';
  const x=D.cmp==='avg'?a/D.nm:a,y=D.cmp==='avg'?b/D.prev.nm:b;
  if(!y)return x?'<small class="yr-d">mới có</small>':'';
  const d=Math.round((x-y)/y*100);
  return '<small class="yr-d '+(d===0?'':(d>0)===(good==='up')?'pos':'neg')+'">'+(d>0?'▲ ':d<0?'▼ ':'')+(d===0?'không đổi':Math.abs(d)+'%')+'</small>';
}
function chart(D){
  const mx=Math.max(1,...D.months.map(x=>Math.max(x.thu,x.chi))),s=D.months[mon-1],n=s.thu-s.chi;
  return '<div class="rep-card"><div class="rep-card-t">Thu và chi từng tháng</div><div class="trend yr-trend">'+
    D.months.map(x=>'<button type="button" class="trend-col'+(x.m===mon?' cur':'')+'" onclick="yearMonth('+x.m+')" aria-label="Tháng '+x.m+': thu '+fmtShort(x.thu)+', chi '+fmtShort(x.chi)+'"><span class="trend-bars"><div class="tb-t'+(x.thu?'':' z')+'" style="height:'+(x.thu/mx*100)+'%"></div><div class="tb-c'+(x.chi?'':' z')+'" style="height:'+(x.chi/mx*100)+'%"></div></span><span class="trend-lb">'+x.m+'</span></button>').join('')+'</div>'+
    '<div class="trend-leg"><span><i class="tb-t"></i>Thu</span><span><i class="tb-c"></i>Chi</span><span>Chạm vào tháng để xem số</span></div>'+
    '<div class="trend-sum" id="yrSum"><span>T'+mon+': Thu <b>'+moneyShort(s.thu)+'</b></span><span>Chi <b>'+moneyShort(s.chi)+'</b></span><span>Còn lại <b class="'+(n<0?'neg':'pos')+'">'+(n<0?'−':'')+moneyShort(n)+'</b></span></div></div>';
}
function groups(D){
  const top=allGrp?D.groups:D.groups.slice(0,5);if(!top.length)return '';
  return '<div class="section-title" style="padding:0;">Chi nhiều nhất vào đâu</div><div class="ts-card yr-grp">'+top.map(o=>{
    const G=GROUPS.chi.find(x=>x.name===o.g)||{},ac=G.accent||'#7c8b98',p=Math.round(o.v/D.chi*100);
    return '<div class="ts-row"><div class="tx-icon" style="'+grpTintVars('chi',o.g,ac)+'">'+icon(G.icon||'khac',ac,20)+'</div><div class="ts-mid"><div class="ts-top"><span class="ts-n">'+esc(o.g)+'</span><span class="ts-a">'+fmtShort(o.v)+'</span></div><div class="ts-bar"><i style="width:'+Math.max(1,o.v/D.groups[0].v*100)+'%;background:'+ac+'"></i></div><div class="ts-sub"><span>'+p+'% tổng chi · '+moneyShort(o.v/D.nm)+'/tháng</span>'+delta(D,o.v,o.p,'down')+'</div></div></div>';}).join('')+'</div>'+
    (D.groups.length>5?'<button type="button" class="hq-toggle" onclick="yearGroups()">'+(allGrp?'Thu gọn ▴':'Xem cả '+D.groups.length+' nhóm ▾')+'</button>':'');
}
function facts(D){
  const act=D.months.filter(x=>x.n),r=[];
  const mc=act.slice().sort((a,b)=>b.chi-a.chi)[0],ms=act.slice().sort((a,b)=>(b.thu-b.chi)-(a.thu-a.chi))[0];
  if(mc&&mc.chi)r.push(['Tháng chi nhiều nhất','Tháng '+mc.m,fmtShort(mc.chi)]);
  if(ms&&ms.thu-ms.chi>0)r.push(['Tháng để dành nhiều nhất','Tháng '+ms.m,fmtShort(ms.thu-ms.chi)]);
  const b=D.list.filter(t=>t.type==='chi').sort((a,b)=>b.amount-a.amount)[0];
  if(b)r.push(['Khoản chi lớn nhất',esc((b.item||b.group||'Khác')+(b.note?' · '+b.note:''))+' · '+dmy(b.date).slice(0,5),fmtShort(b.amount)]);
  const days=new Set(D.list.map(t=>t.date)).size;
  r.push(['Ghi sổ',days+' ngày',fmtShort(D.list.length)+' giao dịch']);
  return '<div class="section-title" style="padding:0;margin-top:18px;">Đáng nhớ</div><div class="ts-card yr-facts">'+r.map(x=>'<div class="yr-f"><span><small>'+x[0]+'</small>'+x[1]+'</span><b>'+x[2]+'</b></div>').join('')+'</div>';
}
function render(){
  const box=$('yearBody');if(!box)return;const ys=years();if(!year)year=defaultYear();
  const D=yearData(year);
  const nav='<div class="range-nav"><button onclick="yearNav(-1)" aria-label="Năm trước"'+(ys.some(y=>y<year)?'':' disabled')+'>‹</button><div class="range-label">Năm '+year+'</div><button onclick="yearNav(1)" aria-label="Năm sau"'+(ys.some(y=>y>year)?'':' disabled')+'>›</button></div>';
  if(!D.list.length){box.innerHTML=nav+'<div class="empty">Năm '+year+' chưa có khoản thu chi nào trong sổ.</div>';return;}
  if(!mon||!D.months[mon-1].n)mon=D.months.slice().sort((a,b)=>b.chi-a.chi)[0].m;
  const first=D.months.find(x=>x.n).m,note=[];
  if(D.cur)note.push('Tính đến hôm nay.');
  if(D.nm<12&&!D.cur)note.push('Sổ năm này có '+D.nm+' tháng ghi thu chi'+(first>1?', bắt đầu từ tháng '+first:'')+'.');
  note.push(!D.cmp?(D.prev.nm?(D.cur?'Cùng kỳ năm ':'Năm ')+(year-1)+' chỉ có '+D.prev.nm+' tháng dữ liệu nên chưa so sánh.':'Chưa có dữ liệu '+(D.cur?'cùng kỳ ':'')+'năm '+(year-1)+' để so sánh.'):
    D.cmp==='avg'?'▲▼ so mức trung bình mỗi tháng với năm '+(year-1)+', vì hai năm có số tháng ghi sổ khác nhau.':'▲▼ so với '+(D.cur?'cùng kỳ ':'')+'năm '+(year-1)+'.');
  const neg=D.net<0;
  box.innerHTML=nav+
    '<div class="yr-hero'+(neg?' neg':'')+'"><small>'+(neg?'Chi nhiều hơn thu':'Để dành được')+'</small><b>'+fmt(Math.abs(D.net))+'</b>'+
      '<span>'+(D.rate===null?'Năm này chưa ghi khoản thu nào.':neg?'Chi bằng '+Math.round(D.chi/D.thu*100)+'% tổng thu':'Bằng '+D.rate+'% tổng thu, trung bình '+moneyShort(D.net/D.nm)+' mỗi tháng')+'</span></div>'+
    '<div class="summary-row yr-sum"><div class="summary-box"><div class="l">Thu</div><div class="v" style="color:var(--green)">'+moneyShort(D.thu)+'</div>'+delta(D,D.thu,D.prev.thu,'up')+'</div>'+
      '<div class="summary-box"><div class="l">Chi</div><div class="v" style="color:var(--red)">'+moneyShort(D.chi)+'</div>'+delta(D,D.chi,D.prev.chi,'down')+'</div>'+
      (D.interest?'<div class="summary-box" onclick="showScreen(\'loans\')"><div class="l">Lãi vay đã trả ›</div><div class="v">'+moneyShort(D.interest)+'</div>'+delta(D,D.interest,D.prev.interest,'down')+'</div>':'')+'</div>'+
    '<div class="loan-hint yr-note">'+note.join(' ')+'</div>'+
    chart(D)+groups(D)+facts(D)+
    '<button type="button" class="save-btn ghost-btn" style="margin-top:16px;" onclick="yearReport()">Mở Báo cáo năm '+year+'</button>';
}
window.yearNav=function(d){const ys=years(),n=d<0?ys.filter(y=>y<year).pop():ys.find(y=>y>year);if(n){year=n;mon=0;render();}};
window.yearMonth=function(m){mon=m;render();};
window.yearGroups=function(){allGrp=!allGrp;render();};
window.openYear=function(y){year=y||0;mon=0;allGrp=false;showScreen('year');};
window.yearReport=function(){
  const y=year;showScreen('report');const b=[...document.querySelectorAll('#screen-report .period-tabs button')].find(x=>/Năm/.test(x.textContent));
  repWalletId='';repAll=false;setPeriod('year',b);reportRef=new Date(y,0,1);renderReport();
};
/* Nút ở Báo cáo khi đang xem theo năm */
const _re=window.reportExtras;
window.reportExtras=function(inRange,start){
  if(_re)_re.apply(this,arguments);
  let b=$('repYearBtn');const ref=$('repCompare');if(!ref)return;
  if(!b){b=document.createElement('button');b.id='repYearBtn';b.type='button';b.className='yr-open';ref.parentNode.insertBefore(b,ref.nextSibling);}
  const y=start.getFullYear();b.style.display=reportPeriod==='year'&&txOf(y).length?'':'none';b.textContent='Xem tổng kết năm '+y+' ›';b.onclick=()=>openYear(y);
};
/* Thẻ ở Tổng quan quanh giao thừa */
function homeCard(){
  const ref=$('debtCard');if(!ref)return;
  let c=$('yearCard');const t=todayStr(),md=t.slice(5),y=md<='01-31'?+t.slice(0,4)-1:md>='12-20'?+t.slice(0,4):0;
  let hid='';try{hid=localStorage.getItem('tc_year_hide')||'';}catch(e){}
  if(!y||hid===String(y)||txOf(y).length<10){if(c)c.style.display='none';return;}
  if(!c){c=document.createElement('div');c.id='yearCard';c.className='yr-card';ref.parentNode.insertBefore(c,ref);}
  c.style.display='';
  c.innerHTML='<button type="button" class="yr-go" onclick="openYear('+y+')"><b>Tổng kết năm '+y+'</b><small>Xem thu, chi, để dành và so với năm trước</small></button><button type="button" class="bw-x" onclick="yearHide('+y+')" aria-label="Ẩn">✕</button>';
}
window.yearHide=function(y){try{localStorage.setItem('tc_year_hide',String(y));}catch(e){}homeCard();showMiniToast('Muốn xem lại: Cài đặt › Tổng kết năm');};
const _rh=window.renderHome;
window.renderHome=function(){const r=_rh.apply(this,arguments);try{homeCard();}catch(e){console.error(e);}return r;};
window.screenHooks=window.screenHooks||{};window.screenHooks.year=render;
[['more-nhac','bell','Nhắc đến hạn'],['more-year','medal','Tổng kết năm']].forEach(([id,ic,tx])=>{const e=$(id);if(e)e.innerHTML='<span>'+icon(ic,'#c29a5c',20)+'</span><span>'+tx+'</span>';});
{const e=$('more-year');if(e)e.setAttribute('onclick','openYear()');}
setTimeout(()=>{try{homeCard();}catch(e){}},0);
})();
