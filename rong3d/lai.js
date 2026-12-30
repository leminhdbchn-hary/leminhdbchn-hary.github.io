/* Giao diện lai giống, sưu tập, tủ đồ, cảnh chơi và bảng Ngọc Rồng của màn Nuôi bầy rồng. Chỉ tải khi mở màn đó.
   C: những gì nuoirong.js cho mượn (trạng thái C.D, cảnh 3D C.p, lưu, đưa bé ra sân…). Luật chơi nằm ở giong.js. */
import {MAU,KIEU} from './rong.js';
import {GIONG,BAC,SUNG,CANH,DANG_TEN,TAI,PK,O_PK,HE,NGAY_NO,GIA_CANH,DU_LON,TUOI,KIEM,tiLe,laiGiong,bangMau} from './giong.js';
const CANHS={nha:['Trong nhà','phong-ngay'],vuon:['Khu vườn','canh-vuon-ngay'],co:['Bãi cỏ','canh-co-ngay'],may:['Trên mây','canh-may-ngay']};
const Hoa=t=>t[0].toUpperCase()+t.slice(1),pt=v=>{const x=v*100;return x<1?'<1%':x<5?(Math.round(x*10)/10+'%').replace('.',','):Math.round(x)+'%';};
const TIM='<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M32 56C-8 28 12 2 32 20 52 2 72 28 32 56"/></svg>';

export function taoLai(C){
  const {$,H}=C;let cap=[],dang=false,rac=false,xemG=-1,hoiCanh='';
  const be=m=>C.D.rong.find(r=>r.m===m),ten=m=>{const r=be(m);return r?C.goi(r):'';},co=()=>new Set(C.D.rong.filter(C.la).map(r=>r.g)),coCaTrung=()=>new Set([...co(),...C.D.trungLai.map(t=>t.g)]);
  const napMau=r=>{MAU[r.m]=bangMau(r);MAU[r.m].pk=r.pk;},mm=r=>({m:r.m,g:r.g,pk:r.pk||{},mm:MAU[r.m]});
  const anhG=(g,t=0)=>`rong3d/anh/${7+g}-${t}.webp`,im=(src,k='')=>`<img src="${src}" alt="" width="256" height="256" loading="lazy" class="${k}">`,bac=g=>`<small class="nr-b${GIONG[g].bac}">${BAC[GIONG[g].bac]}</small>`;
  const thanh=v=>`<span class="nr-thanh"><i style="width:${v}%"></i></span>`;
  /* chỉ thay khi khác, để ảnh không nháy và chỗ đang bấm không mất */
  const dat=(id,html)=>{const e=$(id);if(e&&e.nr_!==html){e.nr_=html;e.innerHTML=html;}};
  const net=c=>{const G=GIONG[c.g],tu=m=>m>=0&&ten(m)?' giống bé '+H(ten(m)):'',bm=c.bm.map(ten),mac=Object.values(c.pk||{}).map(k=>PK[k].ten.toLowerCase());
    return ['Tài: '+TAI[c.g].ten+'. '+TAI[c.g].ta,G.dang&&Hoa(DANG_TEN[G.dang]),Hoa(SUNG[c.sungL]||'sừng nai')+tu(c.tuS),c.canhL!=='khong'&&CANH[c.canhL]&&Hoa(CANH[c.canhL])+tu(c.tuC),bm[0]&&bm[1]&&'Màu pha từ bé '+H(bm[0])+' và bé '+H(bm[1]),'Dáng đi '+KIEU[c.kieu].ten+tu(c.tuK),mac.length&&'Đang mặc '+mac.join(', ')].filter(Boolean);};
  const ngayCon=no=>{const [a,b]=[new Date(),no.split('-').map(Number)];return Math.max(0,Math.round((new Date(b[0],b[1]-1,b[2],12)-new Date(a.getFullYear(),a.getMonth(),a.getDate(),12))/864e5));};

  function veCanh(){dat('nrCanh',Object.entries(CANHS).map(([k,[t,a]])=>`<button type="button" data-c="${k}" aria-pressed="${C.canh()===k}"${C.ban()?' disabled':''}><span style="background-image:url(rong3d/${a}.jpg)"></span>${t}${C.D.mo.includes(k)?'':`<small>${hoiCanh===k?'Bấm lại để mở':'Mở '+GIA_CANH+' ngọc'}</small>`}</button>`).join(''));}
  function veCap(){
    cap=cap.filter(be);const nb=C.soVat('bui');if(!nb)rac=false;const [a,b]=cap.map(be),D=C.D,ngoc=C.soNgoc(),o=(r,i)=>`<button type="button" data-i="${i}" class="${r?'co':''}">${r?im(C.anhBe(r))+'<b>'+H(C.goi(r))+'</b>':i?'Chọn bé thứ hai':'Chọn bé thứ nhất'}</button>`;
    let t='',goi=null;if(a&&b){const c=co(),r=tiLe(mm(a),mm(b),coCaTrung(),D.xui,rac),dong=([g,v])=>`<li>${im(anhG(g),c.has(g)?'':'kin')}<span>${c.has(g)?GIONG[g].ten:'Giống chưa có'} <small class="nr-b${GIONG[g].bac}">${BAC[GIONG[g].bac].toLowerCase()}</small>${thanh(v*100)}</span><b>${pt(v)}</b></li>`;
      t='<h4>Có thể ra</h4><ul class="nr-ra">'+r.slice(0,3).map(dong).join('')+'</ul>'+(r.length>3?`<details><summary>Xem thêm ${r.length-3} giống</summary><ul class="nr-ra">${r.slice(3).map(dong).join('')}</ul></details>`:'');}
    const non=[a,b].filter(r=>r&&r.d<DU_LON),day=D.trungLai.length>=6,het=coCaTrung().size>=GIONG.length,lon=D.rong.filter(r=>r.d>=DU_LON).length,it=D.rong.length<2;
    const ly=it?'Cần ít nhất hai bé. Chọn một quả trứng trong tổ ở dưới rồi cho nở.':lon<2?`Cần hai bé từ tuổi Nhỏ. Mỗi ngày chăm và ghi sổ đủ được 8 điểm, tuổi Nhỏ cần ${DU_LON} điểm.`:day?'Tổ đã đủ 6 quả trứng lai, cho nở bớt rồi lai tiếp.':non.length?`Bé ${H(C.goi(non[0]))} còn rất nhỏ, thêm ${DU_LON-non[0].d} điểm nữa mới ghép đôi được.`:ngoc<C.gia()?`Còn thiếu ${C.gia()-ngoc} ngọc. Chạm số ngọc ở góc trên để xem cách kiếm.`:D.xui&&!het?'Lần trước ra giống trùng, nên lần này chắc chắn ra giống bạn chưa có.':'Con có thể thừa hưởng sừng, cánh, dáng đi và phụ kiện bố mẹ đang mặc.';
    dat('nrLai',`<h3>Chọn hai bé để ghép đôi</h3><div class="nr-cap">${o(a,0)}${TIM}${o(b,1)}</div>${!cap.length&&!het&&(goi=capTot(-1))?`<div class="nr-goi"><p>Gợi ý: ${doi(goi)}, ${pt(goi.v)} ra một giống bạn chưa có.</p><button type="button" class="nr-lk" data-cap="${goi.a.m},${goi.b.m}">Chọn cặp này</button></div>`:''}${t}${nb?`<button type="button" class="nr-bui" data-bui aria-pressed="${rac}">${rac?'✓ Đã rắc':'Rắc'} bụi sao, gấp đôi cơ hội ra giống hiếm<small>Còn ${nb}</small></button>`:''}<button type="button" class="save-btn" data-lai${dang||C.ban()||!a||!b||non.length||ngoc<C.gia()||day?' disabled':''}>Ghép đôi, tốn ${C.gia()} ngọc</button><p class="nr-mo">${ly}</p><div class="nr-luoi">${D.rong.map(r=>`<button type="button" data-m="${r.m}" aria-pressed="${cap.includes(r.m)}"${r.d<DU_LON?' disabled':''}>${im(C.anhBe(r))}${H(C.goi(r))}<small>${TUOI[C.gd(r.d)]}</small></button>`).join('')}</div>`);
    dat('nrToLai',D.trungLai.map(c=>{const n=NGAY_NO[GIONG[c.g].bac],con=ngayCon(c.no),M=MAU[c.m];return `<div class="nr-trung"><i style="background:linear-gradient(${M.sang},${M.than})"></i><span>Trứng của ${H(ten(c.bm[0])||'bé rồng')} và ${H(ten(c.bm[1])||'bé rồng')}${thanh(Math.max(0,n-con)/n*100)}<small>${con?`Còn ${con} ngày nữa nở`:'Sẵn sàng nở'}</small>${con&&!c.da&&C.soVat('da')?`<button type="button" class="nr-lk" data-da="${c.m}">Dùng đá ấp, nở sớm 1 ngày (còn ${C.soVat('da')})</button>`:''}</span><button type="button" class="save-btn" data-no="${c.m}"${con||dang||C.ban()?' disabled':''}>Cho nở</button></div>`;}).join(''));
  }
  function veKiem(){
    const c=C.chuoi(),nh={ngày:'Mỗi ngày một lần',tuần:'Mỗi tuần một lần',tháng:'Mỗi tháng một lần'};
    dat('nrKiem',`<div class="nr-dau"><h3>Kiếm Ngọc Rồng</h3><b>Đang có ${C.soNgoc()}</b></div><ul class="nr-ki">${KIEM.map(([k,t,n,nhip])=>{const hai=k==='them'?C.daNgoc('them')+C.daNgoc('them2'):0,x=k==='them'?hai===2:k==='dau'?C.soTran()>9:k!=='chuoi'&&C.daNgoc(k);
      const g=k==='them'?`Tối đa 2 khoản mỗi ngày, hôm nay ${hai}/2`:k==='mo'?`Ngày đầu 1, ngày thứ hai 2, từ ngày thứ ba 3. Đủ 7 ngày liền thêm 5. Đang ${C.moLien()} ngày liền`:k==='dau'?`Tối đa 10 trận mỗi ngày, hôm nay ${C.soTran()}/10`:k==='chuoi'?`Đang được ${c}/7 ngày`:k==='nganh'?'Xét tháng trước, vào đầu tháng':nh[nhip];return `<li class="${x?'xong':''}"><span>${t}<small>${g}</small></span><b>${x?'✓ ':''}+${n}</b></li>`;}).join('')}</ul><p class="nr-mo">Ngọc tự cộng khi bạn dùng sổ. Chi nhiều không bị trừ ngọc.</p>`);
  }
  /* hai cặp dễ ra giống g nhất, để người chơi biết nên thử gì */
  function goiY(g){if(g===11)return 'Chỉ ra khi cả hai bên đều là rồng lai, cặp nào cũng được, tỉ lệ 4%.';if(g===10||g===28)return 'Cặp nào cũng có 1,5%, hai bên đều là rồng lai thì 2,5%.';
    if(GIONG[g].bac===2){let m=null;for(let a=0;a<GIONG.length;a++)for(let b=a+1;b<GIONG.length;b++){if(GIONG[a].bac===2||GIONG[b].bac===2)continue;const v=tiLe({m:99,g:a},{m:98,g:b}).find(x=>x[0]===g);if(v&&(!m||v[1]>m[0]))m=[v[1],a,b];}return `Chỉ ra khi cả hai bên đều là rồng lai. Dễ nhất: ${GIONG[m[1]].ten} ghép ${GIONG[m[2]].ten} (${pt(m[0])}).`;}
    const r=[];for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){const v=tiLe({m:a},{m:b}).find(x=>x[0]===g);if(v)r.push([v[1],a,b]);}r.sort((x,y)=>y[0]-x[0]);return 'Dễ ra nhất: '+r.slice(0,2).map(([v,a,b])=>`${HE[a]} ghép ${HE[b]} (${pt(v)})`).join(', ')+'.';}
  /* cặp trong bầy của bạn: g < 0 = dễ ra một giống chưa có nhất, g >= 0 = dễ ra đúng giống g nhất. Tỉ lệ là tỉ lệ thật của lần lai tới */
  function capTot(g){
    const ds=C.D.rong.filter(r=>r.d>=DU_LON),c=coCaTrung();let m=null;
    for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++){let v=0;for(const [k,p] of tiLe(mm(ds[i]),mm(ds[j]),c,C.D.xui))if(g<0?!c.has(k):k===g)v+=p;if(v>0&&(!m||v>m.v+1e-9))m={v,a:ds[i],b:ds[j]};}
    return m;
  }
  const nutCap=m=>`<button type="button" class="save-btn" data-cap="${m.a.m},${m.b.m}"${dang||C.ban()?' disabled':''}>Chọn cặp này</button>`,doi=m=>`<b>${H(C.goi(m.a))}</b> ghép <b>${H(C.goi(m.b))}</b>`;
  function goiCap(g){const m=capTot(g);if(m)return `<div class="nr-goi"><p>Trong bầy của bạn: ${doi(m)}, ${pt(m.v)} ra giống này.</p>${nutCap(m)}</div>`;
    return `<div class="nr-goi"><p>${C.D.rong.filter(r=>r.d>=DU_LON).length<2?`Cần hai bé từ tuổi Nhỏ (${DU_LON} điểm) mới lai được.`:'Các bé đủ tuổi trong bầy chưa ra được giống này. Nuôi thêm bé theo gợi ý ở trên nhé.'}</p></div>`;}
  function goiChung(){const m=capTot(-1);return m?`<div class="nr-goi"><p>Nên thử tiếp: ${doi(m)}, ${pt(m.v)} ra một giống bạn chưa có.</p>${nutCap(m)}</div>`:'';}
  const layCap=b=>{cap=b.dataset.cap.split(',').map(Number);C.sangLai();veCap();$('nrLai').scrollIntoView({block:'start',behavior:'smooth'});};
  function veSt(){
    const c=co(),n=c.size,chi=g=>{const x=c.has(g),G=GIONG[g];return `<div class="nr-ct" id="nrCtG"><div class="nr-hai"><span>${im(anhG(g,0),x?'':'kin')}Lúc nhỏ</span><span>${im(anhG(g,2),x?'':'kin')}Trưởng thành</span></div><h4>${x?G.ten:'Giống chưa có'} ${bac(g)}</h4>${x?`<p>${G.ta}</p><p>Tài: ${TAI[g].ten}. ${TAI[g].ta}.</p>`:''}<p>${goiY(g)}</p>${x||coCaTrung().has(g)?'':goiCap(g)}${!x&&coCaTrung().has(g)?'<p>Trong tổ đang có trứng của giống này.</p>':''}</div>`;};
    dat('nrSt',`<div class="nr-dau"><h3>Cuốn sưu tập</h3><b>${n}/${GIONG.length}</b></div>${thanh(n/GIONG.length*100)}${n<GIONG.length?goiChung():''}`+BAC.map((B,b)=>{const ds=GIONG.map((_,g)=>g).filter(g=>GIONG[g].bac===b);return `<h4>${B} <small>${ds.filter(g=>c.has(g)).length}/${ds.length}</small></h4>${ds.includes(xemG)?chi(xemG):''}<div class="nr-luoi">${ds.map(g=>{const x=c.has(g);return `<button type="button" data-g="${g}"${x?'':' aria-label="Giống chưa có, xem gợi ý"'} aria-pressed="${g===xemG}">${im(anhG(g,x?2:0),x?'':'kin')}${x?GIONG[g].ten+'<small>'+TAI[g].ten+'</small>':''}</button>`;}).join('')}</div>`;}).join('')+'<p class="nr-mo">Chạm vào một ô để xem giống đó, hoặc xem gợi ý nếu chưa có.</p>');
  }
  /* phần thêm trong thẻ của bé đang chọn: nét di truyền, ra sân / vào hang, tủ đồ */
  function veCt(){
    const r=C.be(),trong=C.san().includes(r.m),pk=r.pk||{},D=C.D;
    dat('nrCt',(C.la(r)?`<h4>${GIONG[r.g].ten} ${bac(r.g)}</h4><ul class="nr-net">${net(r).map(x=>'<li>'+x+'</li>').join('')}</ul>`:'')+`<div class="nr-chon"><button type="button" data-v="tai"${C.ban()?' disabled':''}>Trổ tài</button><button type="button" data-v="san"${C.ban()||trong&&C.san().length<2?' disabled':''}>${trong?'Cho vào hang nghỉ':'Cho ra sân chơi'}</button></div>`+
      `<h4>Tủ đồ <small>${D.tu.length}/${Object.keys(PK).length} món</small></h4><div class="nr-chon nr-tudo">`+Object.entries(O_PK).map(([o,t])=>{const ds=D.tu.filter(k=>PK[k].o===o);return ds.length?`<div role="group" aria-label="${t}">${ds.map(k=>`<button type="button" data-pk="${k}" aria-pressed="${pk[o]===k}">${PK[k].ten}</button>`).join('')}</div>`:'';}).join('')+'</div><p class="nr-mo">Chạm để mặc, chạm lần nữa để cởi. Bé trong hang vẫn lớn như các bé ngoài sân.</p>');
  }
  function ve(tab){veCanh();if(tab==='lai'){veCap();veKiem();}else if(tab==='st')veSt();else veCt();}

  /* ---------- Bấm ---------- */
  const lam=f=>async e=>{if(dang)return;dang=true;try{await f(e);}catch(x){console.warn(x);C.noi('Chưa tải được mô hình. Kiểm tra mạng rồi thử lại');}finally{dang=false;C.veBay();}};
  const ghep=lam(async()=>{
    if(C.ban()||cap.length<2)return;const [a,b]=cap;C.dungHang();$('nrMoi').hidden=true;C.len();C.noi('Đang gọi hai bé ra sân');if(!await C.raSan([a,b]))return;
    const D=C.D,p=C.p,A=be(a),B=be(b);if(!p||!A||!B||A.d<DU_LON||B.d<DU_LON||C.soNgoc()<C.gia()||D.trungLai.length>=6)return;
    p.xepTrung(C.oTo(5));   /* chừa một chỗ trong tổ cho quả trứng mới */
    const {moi,...con}=laiGiong(mm(A),mm(B),coCaTrung(),D.xui,Math.random,rac),nay=todayStr(),c={m:Date.now(),...con,no:C.luiNgay(nay,-NGAY_NO[GIONG[con.g].bac])};if(rac&&C.soVat('bui')>0)c.bs=1;napMau(c);
    if(p.lai(a,b,c.m)){D.xui=coCaTrung().has(c.g)?D.xui+1:0;D.trungLai.push(c);rac=false;C.luu();}
  });
  $('nrLai').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.lai!==undefined)return ghep();if(b.dataset.cap)return layCap(b);if(b.dataset.bui!==undefined){rac=!rac;veCap();return;}
    if(b.dataset.i!==undefined){if(cap[+b.dataset.i]!==undefined){cap.splice(+b.dataset.i,1);veCap();}return;}
    const m=+b.dataset.m;cap=cap.includes(m)?cap.filter(x=>x!==m):cap.length<2?[...cap,m]:[cap[0],m];veCap();});
  $('nrToLai').addEventListener('click',e=>{const d=e.target.closest('[data-da]');if(d){const c=C.D.trungLai.find(t=>t.m===+d.dataset.da);if(c&&!c.da&&C.soVat('da')>0){c.da=1;c.no=C.luiNgay(c.no,1);C.luu();C.veBay();showMiniToast(ngayCon(c.no)?'Trứng ấm hơn, mai là nở được':'Trứng đã sẵn sàng nở');}return;}
    const b=e.target.closest('[data-no]');if(b&&!b.disabled&&!dang)C.choNo(+b.dataset.no);});
  $('nrSt').addEventListener('click',e=>{const q=e.target.closest('[data-cap]');if(q){if(!q.disabled)layCap(q);return;}const b=e.target.closest('[data-g]');if(!b)return;xemG=xemG===+b.dataset.g?-1:+b.dataset.g;veSt();const x=$('nrCtG');if(x)x.scrollIntoView({block:'nearest',behavior:'smooth'});});
  $('nrCanh').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled||dang||C.ban())return;const k=b.dataset.c,t=CANHS[k][0].toLowerCase();if(k===C.canh())return;
    const moi=!C.D.mo.includes(k);
    if(moi){const thieu=GIA_CANH-C.soNgoc();if(thieu>0){C.noi(`Cảnh ${t} mở bằng ${GIA_CANH} ngọc, còn thiếu ${thieu} ngọc`);return;}
      if(hoiCanh!==k){hoiCanh=k;veCanh();setTimeout(()=>{if(hoiCanh===k){hoiCanh='';veCanh();}},4000);return;}}
    hoiCanh='';dang=true;C.noi('Đang sang '+t);
    try{await C.doiCanh(k);if(moi&&!C.D.mo.includes(k)){C.D.mo.push(k);C.luu();}C.noi('Cả bầy đang ở '+t);}catch(x){console.warn(x);C.noi('Chưa tải được cảnh này. Kiểm tra mạng rồi thử lại');}finally{dang=false;C.veBay();}});
  const viec=lam(async k=>{const r=C.be();C.dungHang();C.len();
    if(k==='san'){if(C.san().includes(r.m))await C.datSan(C.san().filter(m=>m!==r.m));else if(await C.raSan([r.m])&&C.p)C.p.chonBe(r.m);}
    else if(await C.raSan([r.m])&&C.p){C.p.chonBe(r.m);C.p.taiNang();}});
  $('nrCt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.v)return viec(b.dataset.v);
    const k=b.dataset.pk,o=PK[k].o,r=C.be(),pk={...r.pk};if(pk[o]===k)delete pk[o];else pk[o]=k;if(Object.keys(pk).length)r.pk=pk;else delete r.pk;r.pt=Date.now();if(C.la(r))MAU[r.m].pk=pk;C.luu();if(C.p&&C.san().includes(r.m))C.p.mac(r.m,pk);C.veBay();});

  return {ve,napMau,tenGiong:(g,n)=>GIONG[g].ten+(n?' '+(n+1):''),
    vuaNo(m,mon){const c=be(m),n=co().size,la1=C.D.rong.filter(r=>r.g===c.g).length===1;
      dat('nrMoi',`<div class="nr-moi">${im(C.anhBe(c))}<div><h3>${la1?'Giống mới: ':'Thêm một bé '}${GIONG[c.g].ten}</h3>${bac(c.g)}<ul class="nr-net">${net(c).map(x=>'<li>'+x+'</li>').join('')}</ul></div></div><p class="nr-mo">${GIONG[c.g].ta} Sưu tập ${n}/${GIONG.length}.${mon.length?' Tủ đồ có thêm '+mon.map(x=>PK[x].ten.toLowerCase()).join(', ')+'.':''}</p>`);$('nrMoi').hidden=false;}};
}
