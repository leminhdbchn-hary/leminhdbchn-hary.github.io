/* Lucian UX/UI Prompt #096 #097 #151 #158 #299 #462 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/ (lấy ý, viết lại cho Sổ Thu Chi) */
/* Sổ Thu Chi – biểu đồ và thao tác mới (v153, người dùng chọn cả 6 mẫu):
   1. Báo cáo: vòng cơ cấu chi có tổng ở giữa, chạm một nhóm để bỏ ra và tính lại   2. Báo cáo: "Tiền đi đâu" (thu trừ dần từng nhóm)
   3. Báo cáo: lịch chi tiêu 12 tuần     4. Ví tiền: đường số dư rê tay
   5. Ngân sách: dự tính cả tháng, ngày hết tiền     6. Trượt để xác nhận đã trả kỳ vay */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dd=s=>(+s.slice(8,10))+'/'+(+s.slice(5,7));
const cong=(s,k)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+k);return iso(d);};
const THU=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];

/* ---------- 1. VÒNG CƠ CẤU CHI ---------- */
let bo=new Set(),boKy='';
function nhomChi(){const by={};repInRange.forEach(t=>{if(t.type==='chi'&&repCF(t)){const k=t.group||'Khác';by[k]=(by[k]||0)+t.amount;}});return Object.entries(by).sort((a,b)=>b[1]-a[1]);}
/* pro.js gọi sau khi tô màu từng nhóm; màu lấy từ chú thích nên đúng với mọi giao diện */
window.repDonutFx=function(){
  const dn=document.querySelector('#repDonut .donut'),leg=[...document.querySelectorAll('#repDonut .donut-legend > div')];if(!dn||!leg.length)return;
  const rows=nhomChi();if(rows.length!==leg.length)return;
  const ky=$('rangeLabel').textContent;if(ky!==boKy){boKy=ky;bo.clear();}
  [...bo].forEach(g=>{if(!rows.some(r=>r[0]===g))bo.delete(g);});if(bo.size>=rows.length)bo.clear();
  const mau=leg.map(l=>l.querySelector('i').style.background);
  const ve=()=>{
    const con=rows.filter(r=>!bo.has(r[0])),tong=con.reduce((s,r)=>s+r[1],0)||1;let a=0;
    dn.style.background='conic-gradient('+rows.map((r,i)=>{if(bo.has(r[0]))return '';const x=a/tong*360;a+=r[1];return mau[i]+' '+x+'deg '+(a/tong*360)+'deg';}).filter(Boolean).join(',')+')';
    dn.innerHTML='<div class="dn-c"><small>'+(bo.size?'Đã bỏ '+bo.size+' nhóm':'Tổng chi')+'</small><b>'+fmtShort(tong)+'</b><small>'+con.length+' nhóm</small></div>';
    leg.forEach((l,i)=>{const g=rows[i][0],off=bo.has(g);l.classList.toggle('off',off);l.setAttribute('role','button');l.tabIndex=0;l.setAttribute('aria-pressed',String(!off));l.title=off?'Chạm để tính lại nhóm này':'Chạm để bỏ nhóm này ra';
      l.innerHTML='<i style="background:'+mau[i]+'"></i><span>'+esc(g)+'</span><em><u> · </u>'+(off?'đã bỏ':Math.round(rows[i][1]/tong*100)+'%')+'</em>';});
  };
  leg.forEach((l,i)=>{const doi=()=>{const g=rows[i][0];if(bo.has(g))bo.delete(g);else if(bo.size<rows.length-1)bo.add(g);else{showMiniToast('Phải giữ lại ít nhất một nhóm');return;}ve();};
    l.onclick=doi;l.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();doi();}};});
  /* bấm lát bánh: mở chi tiết nhóm đó như trước */
  dn.onclick=e=>{const r=dn.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;let g=Math.atan2(x,-y)*180/Math.PI;if(g<0)g+=360;
    const con=rows.filter(q=>!bo.has(q[0])),tong=con.reduce((s,q)=>s+q[1],0);let a=0;for(const q of con){a+=q[1]/tong*360;if(g<=a+1e-6){openRepGroup(q[0]);return;}}};
  ve();
};
function khung(id,sau){let e=$(id);if(!e){e=document.createElement('div');e.id=id;e.className='rep-card';sau.insertAdjacentElement('afterend',e);}return e;}

/* ---------- 2. TIỀN ĐI ĐÂU ---------- */
function veTienDiDau(){
  const sau=$('repDonut')&&$('repDonut').closest('.rep-card');if(!sau)return;const el=khung('repFlow',sau);
  const thu=repInRange.filter(t=>t.type==='thu'&&repCF(t)).reduce((s,t)=>s+t.amount,0),rows=nhomChi();
  if(!thu||!rows.length){el.style.display='none';el.innerHTML='';return;}
  el.style.display='';
  const dau=rows.length>5?rows.slice(0,4):rows,khac=rows.slice(dau.length),cot=[{n:'Thu',a:0,b:thu,c:'thu',v:moneyShort(thu)}];let con=thu;
  dau.concat(khac.length?[['Nhóm khác',khac.reduce((s,r)=>s+r[1],0),1]]:[]).forEach(r=>{cot.push({n:r[0],a:con-r[1],b:con,c:'chi',v:'−'+moneyShort(r[1]),g:r[2]?'':r[0]});con-=r[1];});
  cot.push({n:con<0?'Thiếu':'Còn lại',a:Math.min(0,con),b:Math.max(0,con),c:con<0?'am':'con',v:(con<0?'−':'')+moneyShort(con)});
  const mn=Math.min(0,...cot.map(x=>x.a)),mx=thu,H=124,y=v=>(v-mn)/(mx-mn)*H;
  el.innerHTML='<div class="bx-h"><div class="rep-card-t">Tiền đi đâu</div><small>Thu trừ dần từng nhóm chi</small></div><div class="wf">'+cot.map((x,i)=>{
    const noi=i<cot.length-1?'<u style="bottom:'+y(i?x.a:x.b).toFixed(1)+'px"></u>':'';
    return '<div class="wf-c"'+(x.g?' data-g="'+esc(x.g)+'" role="button" tabindex="0"':'')+' title="'+esc(x.n)+': '+fmt(x.b-x.a)+'"><div class="wf-a"><i class="wf-'+x.c+'" style="bottom:'+y(x.a).toFixed(1)+'px;height:'+Math.max(3,y(x.b)-y(x.a)).toFixed(1)+'px"></i><b style="bottom:'+(y(x.b)+4).toFixed(1)+'px">'+x.v+'</b>'+noi+'</div><small>'+esc(x.n)+'</small></div>';}).join('')+'</div>';
  el.querySelectorAll('[data-g]').forEach(c=>{const mo=()=>openRepGroup(c.dataset.g);c.onclick=mo;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mo();}};});
}

/* ---------- 3. LỊCH CHI TIÊU 12 TUẦN (kết thúc ở kỳ đang xem, không quá hôm nay) ---------- */
let lichNgay='';
function veLich(){
  const sau=$('repFlow');if(!sau)return;const el=khung('repHeat',sau),nay=todayStr();
  let cuoi=iso(getRange().end);if(cuoi>nay)cuoi=nay;
  const thu=(new Date(cuoi+'T00:00:00').getDay()+6)%7,dau=cong(cuoi,-thu-77),by={};
  repTxs().forEach(t=>{if(t.type==='chi'&&repCF(t)&&repWalletOk(t)&&t.date>=dau&&t.date<=cuoi)by[t.date]=(by[t.date]||0)+t.amount;});
  const vs=Object.values(by).sort((a,b)=>a-b);if(!vs.length){el.style.display='none';el.innerHTML='';return;}
  el.style.display='';
  /* mức đậm theo chính thói quen chi: ngưỡng ở 30%, 60%, 88% các ngày có chi */
  const q=p=>vs[Math.min(vs.length-1,Math.floor(vs.length*p))],N=[q(.3),q(.6),q(.88)],muc=v=>!v?0:v<=N[0]?1:v<=N[1]?2:v<=N[2]?3:4;
  if(!(lichNgay>=dau&&lichNgay<=cuoi))lichNgay=cuoi;
  let h='<span></span>',th=-1;
  for(let w=0;w<12;w++){const m=+cong(dau,w*7+6).slice(5,7);h+='<span class="ht-m">'+(m!==th?'T'+m:'')+'</span>';th=m;}
  for(let d=0;d<7;d++){h+='<span>'+['T2','','T4','','T6','','CN'][d]+'</span>';for(let w=0;w<12;w++){const n=cong(dau,w*7+d);if(n>cuoi){h+='<span></span>';continue;}
    h+='<button type="button" data-d="'+n+'" class="m'+muc(by[n])+'" aria-label="'+dd(n)+': '+(by[n]?fmt(by[n]):'không chi')+'"></button>';}}
  el.innerHTML='<div class="bx-h"><div class="rep-card-t">Lịch chi tiêu 12 tuần</div><small>Đậm hơn là chi nhiều hơn</small></div><div class="ht">'+h+'</div><div class="ht-f"><div><small id="htD"></small><b id="htV"></b></div><button type="button" class="ht-go" id="htGo">Xem giao dịch</button></div>';
  const chon=n=>{lichNgay=n;el.querySelectorAll('.ht button').forEach(b=>b.classList.toggle('on',b.dataset.d===n));
    $('htD').textContent=(n===nay?'Hôm nay':THU[new Date(n+'T00:00:00').getDay()])+', '+dd(n);$('htV').textContent=by[n]?fmt(by[n]):'Không chi';$('htGo').disabled=!by[n];};
  el.querySelector('.ht').onclick=e=>{const b=e.target.closest('button');if(b)chon(b.dataset.d);};
  $('htGo').onclick=()=>moNgay(lichNgay);chon(lichNgay);
}
function moNgay(n){clearHistF();Object.assign(histF,{type:'chi',month:'range',from:n,to:n,wallet:repWalletId||''});
  showScreen('history');renderHistory();[['hfType','chi'],['hfFrom',n],['hfTo',n]].forEach(([i,v])=>{const e=$(i);if(e)e.value=v;});}

/* ---------- 4. ĐƯỜNG SỐ DƯ ----------
   Tính ngược từ tổng số dư hôm nay qua từng giao dịch (không gồm thẻ tín dụng, như Tổng số dư các ví) */
let sdKy=90;
window.balSeries=function(songay){
  const nay=todayStr(),W=wallets.filter(w=>w.type!=='credit'),id=new Set(W.map(w=>String(w.id))),ten=new Set(W.map(w=>w.name)),by={};let som=nay;
  txs.forEach(t=>{if(!t.date)return;let v=0;
    if(t.type==='transfer')v=(ten.has(t.toName)?t.amount:0)-(ten.has(t.fromName)?t.amount:0);
    else if(id.has(String(t.walletId)))v=t.type==='family'?famSign(t)*t.amount:t.type==='thu'?t.amount:-t.amount;
    else return;
    const d=t.date>nay?nay:t.date;by[d]=(by[d]||0)+v;if(d<som)som=d;});
  const out=[];let b=W.reduce((s,w)=>s+(+w.balance||0),0),d=nay;
  for(let i=0;i<=songay&&d>=cong(som,-1);i++){out.unshift({d,v:b});b-=by[d]||0;d=cong(d,-1);}
  return out;
};
function veSoDu(){
  const sau=$('accNet');if(!sau)return;let el=$('accTrend');if(!el){el=document.createElement('div');el.id='accTrend';el.className='sd-card';sau.insertAdjacentElement('beforebegin',el);}
  const A=balSeries(sdKy);if(A.length<4){el.style.display='none';el.innerHTML='';return;}
  el.style.display='';
  const W=360,H=120,n=A.length-1,v=A.map(x=>x.v),mn=Math.min(...v),mx=Math.max(...v),X=i=>i/n*W,Y=q=>mx===mn?H/2:H-10-(q-mn)/(mx-mn)*(H-22);
  const pt=A.map((x,i)=>X(i).toFixed(1)+','+Y(x.v).toFixed(1));
  el.innerHTML='<small id="sdD"></small><div class="sd-v" id="sdV"></div><div class="sd-x" id="sdX"></div>'+
    '<div class="sd-g" id="sdG" role="slider" tabindex="0" aria-label="Số dư theo ngày" aria-valuemin="0" aria-valuemax="'+n+'"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="sdC"><rect x="0" y="-10" height="'+(H+20)+'" width="'+W+'"/></clipPath><linearGradient id="sdL" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'+
    '<polyline class="sd-mo" points="'+pt.join(' ')+'"/><g clip-path="url(#sdC)"><polygon points="0,'+H+' '+pt.join(' ')+' '+W+','+H+'" fill="url(#sdL)"/><polyline class="sd-ro" points="'+pt.join(' ')+'"/></g></svg><i id="sdN"></i><span id="sdP"></span></div>'+
    '<div class="sd-k">'+[[30,'1 tháng'],[90,'3 tháng'],[365,'1 năm']].map(k=>'<button type="button" data-k="'+k[0]+'" aria-pressed="'+(k[0]===sdKy)+'" class="'+(k[0]===sdKy?'on':'')+'">'+k[1]+'</button>').join('')+'</div>';
  const G=$('sdG'),kep=i=>Math.max(0,Math.min(n,i));let ht=n;
  const den=i=>{ht=i=kep(i);const a=A[i],d=a.v-A[0].v,an=hideBal;
    $('sdD').textContent=i===n?'Số dư hôm nay':'Số dư cuối ngày '+dd(a.d)+(a.d.slice(0,4)!==A[n].d.slice(0,4)?'/'+a.d.slice(0,4):'');
    $('sdV').textContent=an?'******':fmtShort(a.v);
    $('sdX').innerHTML=i?'<b class="'+(d<0?'neg':'pos')+'">'+(d<0?'▼ ':d>0?'▲ ':'')+(an?'******':fmtShort(Math.abs(d)))+'</b> so với '+dd(A[0].d)+(A[0].d.slice(0,4)!==a.d.slice(0,4)?'/'+A[0].d.slice(0,4):''):'Ngày đầu của khoảng đang xem';
    const x=X(i)/W*100;el.querySelector('#sdC rect').setAttribute('width',X(i));$('sdN').style.left=x+'%';$('sdP').style.left=x+'%';$('sdP').style.top=Y(a.v)/H*100+'%';
    G.setAttribute('aria-valuenow',i);G.setAttribute('aria-valuetext',$('sdD').textContent+': '+$('sdV').textContent);};
  const tu=e=>{const r=G.getBoundingClientRect();den(Math.round((e.clientX-r.left)/r.width*n));};
  G.onpointerdown=e=>{try{G.setPointerCapture(e.pointerId);}catch(x){}G.classList.add('dang');tu(e);};
  G.onpointermove=e=>{if(G.classList.contains('dang')||e.pointerType==='mouse')tu(e);};
  const tha=()=>{G.classList.remove('dang');den(n);};G.onpointerup=e=>{if(e.pointerType==='mouse')G.classList.remove('dang');else tha();};G.onpointercancel=tha;G.onpointerleave=e=>{if(!G.classList.contains('dang'))den(n);};
  G.onkeydown=e=>{const b={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(b){e.preventDefault();den(ht+b);}else if(e.key==='Home'){e.preventDefault();den(0);}else if(e.key==='End'){e.preventDefault();den(n);}};
  el.querySelector('.sd-k').onclick=e=>{const b=e.target.closest('button');if(b){sdKy=+b.dataset.k;veSoDu();}};
  den(n);
}

/* ---------- 5. DỰ TÍNH NGÂN SÁCH ----------
   Nhịp chi hằng ngày chỉ tính các khoản lặt vặt; khoản lớn một lần (từ 20% ngân sách nhóm, như học phí) chỉ tính đúng một lần;
   cộng thêm khoản định kỳ của nhóm chưa ghi trong tháng. Chưa đủ 5 ngày hoặc dưới 3 khoản lặt vặt thì không đoán. */
window.budForecast=function(nhom){
  const b=+budgets[nhom]||0,nay=todayStr(),kym=nay.slice(0,7),ngay=+nay.slice(8),dim=new Date(+nay.slice(0,4),+nay.slice(5,7),0).getDate();if(!b)return null;
  const L=txs.filter(t=>t.type==='chi'&&isCashFlow(t)&&t.group===nhom&&(t.date||'').startsWith(kym)),sp=L.reduce((s,t)=>s+t.amount,0);
  const vat=L.filter(t=>t.amount<b*.2&&t.date<=nay),nhip=ngay>=5&&vat.length>=3?vat.reduce((s,t)=>s+t.amount,0)/ngay:0;
  const dk=recurring.filter(r=>r.type==='chi'&&r.group===nhom&&!(r.lastLoggedYm>=kym)).map(r=>({d:Math.max(ngay,Math.min(r.day,dim)),a:r.amount}));
  if(!nhip&&!dk.length)return null;
  let c=sp,het=0;for(let d=ngay;d<=dim;d++){if(d>ngay)c+=nhip;dk.forEach(r=>{if(r.d===d)c+=r.a;});if(!het&&c>b)het=d;}
  return {b,sp,du:c,het,thang:+kym.slice(5)};
};
function veDuTinh(){
  document.querySelectorAll('#budgetList .bd-card').forEach(c=>{
    const n=c.querySelector('.bd-n'),bar=c.querySelector('.bd-bar'),line=c.querySelector('.bd-line');if(!n||!bar||!line)return;
    const f=budForecast(n.textContent.trim());if(!f||f.sp>f.b||f.du<=f.sp)return;
    const vuot=f.du>f.b,mx=Math.max(f.b,f.du)*(vuot?1.02:1),tron=v=>fmtShort(Math.round(v/10000)*10000),i=bar.querySelector('i');
    i.style.width=f.sp/mx*100+'%';if(vuot&&f.sp/f.b<.9)i.style.background='var(--yellow)';
    bar.classList.add('bd-dt');bar.insertAdjacentHTML('beforeend','<s style="left:'+f.sp/mx*100+'%;width:'+(f.du-f.sp)/mx*100+'%;color:'+i.style.background+'"></s>'+(vuot?'<u style="left:'+f.b/mx*100+'%"></u>':''));
    line.insertAdjacentHTML('afterend','<div class="bd-fc'+(vuot?' over':'')+'">'+(vuot?'Với đà này sẽ hết ngân sách khoảng <b>'+f.het+'/'+f.thang+'</b>, cả tháng vượt khoảng <b>'+tron(Math.max(10000,f.du-f.b))+'</b>':'Dự tính cả tháng khoảng <b>'+tron(f.du)+'</b>, trong mức')+'</div>');
  });
}

/* ---------- 6. TRƯỢT ĐỂ XÁC NHẬN ----------
   chu(): chữ trên thanh; xong(): việc cần làm, trả về false nếu chưa làm được (thanh trượt bật về chỗ cũ) */
window.slideConfirm=function(el,chu,xong){
  el.className='sl';el.innerHTML='<div class="sl-f"></div><span class="sl-t"></span><div class="sl-n" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="sl-m" d="M12 6l6 6-6 6M5 6l6 6-6 6"/><path class="sl-o" d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>';
  const n=el.querySelector('.sl-n'),f=el.querySelector('.sl-f'),t=el.querySelector('.sl-t');let x0=null,x=0,ban=false;
  const dai=()=>Math.max(1,el.clientWidth-n.offsetWidth-8),dat=v=>{x=Math.max(0,Math.min(dai(),v));n.style.transform='translateX('+x+'px)';f.style.width=(x+n.offsetWidth+8)+'px';t.style.opacity=Math.max(0,1-x/dai()*1.7);n.setAttribute('aria-valuenow',Math.round(x/dai()*100));};
  const viet=()=>{const s=chu();t.textContent=s;n.setAttribute('aria-label',s+'. Trượt hết sang phải, hoặc bấm Enter');};
  const ve=()=>{el.classList.remove('keo');dat(0);};
  const chot=()=>{if(ban)return;ban=true;el.classList.remove('keo');dat(dai());el.classList.add('xong');t.textContent='Đang ghi…';
    setTimeout(()=>{let ok=false;try{ok=xong()!==false;}catch(e){console.error(e);}if(!ok&&el.isConnected){el.classList.remove('xong');viet();ve();}ban=false;},320);};
  n.onpointerdown=e=>{if(ban)return;x0=e.clientX-x;try{n.setPointerCapture(e.pointerId);}catch(q){}el.classList.add('keo');e.preventDefault();n.focus({preventScroll:true});};
  n.onpointermove=e=>{if(x0!==null)dat(e.clientX-x0);};
  n.onpointerup=()=>{if(x0===null)return;x0=null;if(x>=dai()*.9)chot();else ve();};n.onpointercancel=()=>{x0=null;ve();};
  n.onkeydown=e=>{if(ban)return;if(e.key==='Enter'){e.preventDefault();chot();}else if(e.key==='ArrowRight'){e.preventDefault();dat(x+dai()*.2);if(x>=dai()*.99)chot();}else if(e.key==='ArrowLeft'){e.preventDefault();dat(x-dai()*.2);}};
  viet();return viet;
};
const _ldp=window.openLoanDuePay;
if(typeof _ldp==='function')window.openLoanDuePay=function(id,date){
  const r=_ldp.apply(this,arguments);
  try{const b=document.querySelector('#appModal .edit-modal-save[onclick^="saveLoanDuePay"]');if(!b)return r;
    const box=b.parentNode,d=document.createElement('div');box.classList.add('sl-acts');b.replaceWith(d);box.prepend(d);
    const so=i=>parseInt(($(i).value||'').replace(/\D/g,''))||0;
    const viet=slideConfirm(d,()=>{const s=so('ldpP')+so('ldpI');return $('ldpW').value==='__mark'?'Trượt để đánh dấu đã trả':'Trượt để trả '+fmtShort(s);},()=>{saveLoanDuePay(id,date);return !document.body.contains(d)||!$('appModal').classList.contains('show');});
    ['ldpP','ldpI','ldpW'].forEach(i=>['input','change'].forEach(k=>$(i).addEventListener(k,viet)));
  }catch(e){console.error(e);}
  return r;
};

/* ---------- GẮN VÀO APP ---------- */
const boc=(ten,ham)=>{const cu=window[ten];if(typeof cu==='function')window[ten]=function(){const r=cu.apply(this,arguments);try{ham();}catch(e){console.error(e);}return r;};};
boc('renderReport',()=>{veTienDiDau();veLich();});
boc('renderAccounts',veSoDu);
boc('renderBudget',veDuTinh);
})();
