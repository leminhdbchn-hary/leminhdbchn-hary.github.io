/* Giao diện trận đấu mỗi ngày (mục "Đấu" của màn Nuôi bầy rồng). Luật ở dau.js, diễn 3D ở phong.js (dauVao, dauDon, dauHet, dauRa).
   C: những gì nuoirong.js cho mượn, như lai.js; thêm C.sucManh, C.daThang (hôm nay đã thắng), C.soTran (số trận thắng hôm nay), C.soThang (số ngày thắng), C.soVat, C.ghiThang, C.nhoTu.
   Mỗi lượt: chọn chiêu (có chọn sẵn), trả lời một câu tiếng Anh của lop (hoc.js). Đúng thì bé ra chiêu đó, sai thì mất lượt; cả hai đều hiện lời giải, bấm mới sang câu sau. */
import {GIONG,TAI,TUOI} from './giong.js';
import {HE_DAU,QUAI,VAT,CAN,heDau,khac,quaiNgay,vaoTran,sapDanh,danh,capQuai,TRAN_NGOC} from './dau.js';
import {LopHoc,KIEU,THUOC,cap,ngayGap,thongKe,kyNang,cauDung} from './hoc.js';
import {TU} from './tu-vung.js';
const SU={ghi:['Máu','Ghi sổ đều'],chi:['Sức đánh','Giữ ngân sách'],tk:['Giáp','Góp tiết kiệm']},SAP={danh:'sắp đánh một đòn thường',gong:'sắp gồng mình lấy đà',manh:'sắp giáng đòn mạnh',nghi:'đang thở dốc, lượt này không đánh'};
const Hoa=t=>t[0].toUpperCase()+t.slice(1),cho=ms=>new Promise(ok=>setTimeout(ok,ms));

export function taoTran(C){
  const {$,H}=C;let ai=null,T=null,dang=false,ket=null,lop=null,chieu=null,ke='',hoiBo=0;
  const he=r=>heDau(C.la(r)?GIONG[r.g].goc:[r.m]),anhQ=q=>`<img src="rong3d/anh/quai-${q}.webp" alt="" width="256" height="256" class="nr-qa">`,the=h=>`<em class="nr-he h${h}">${HE_DAU[h]}</em>`;
  const dat=(id,html)=>{const e=$(id);if(e&&e.nr_!==html){e.nr_=html;e.innerHTML=html;}};
  const so=(r,Q)=>{const h=he(r);return h.some(x=>khac(x,Q.he))?1:h.some(x=>khac(Q.he,x))?-1:0;};
  const thuong=q=>QUAI[q].thuong.map(k=>'1 '+VAT[k][0].toLowerCase()).join(' và ');
  const be=()=>C.D.rong.find(r=>r.m===ai);
  function chonSan(Q){if(!be()){const ds=C.D.rong.slice().sort((a,b)=>so(b,Q)-so(a,Q)||b.d-a.d);ai=ds[0].m;}}
  function veTui(){return '<div class="nr-tui">'+Object.entries(VAT).map(([k,[t,m]])=>`<div><b>${t}: ${C.soVat(k)}</b><small>${m}</small></div>`).join('')+'</div>';}
  /* ---- học từ: sổ từ, đọc thành tiếng ---- */
  const giong=()=>{try{const v=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));return v.find(x=>/US/i.test(x.lang))||v[0];}catch(e){return null;}};giong();   /* gọi sớm một lần vì nhiều máy nạp danh sách giọng chậm */
  function doc(t){const v=giong();if(!v)return;try{const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=.88;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
  const loa=t=>giong()?`<button type="button" class="nr-loa" data-doc="${H(t)}" aria-label="Nghe đọc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke-width="2" stroke-linecap="round"/></svg></button>`:'';
  function veTu(){
    const k=thongKe(C.D.av),on=TU.filter(t=>C.D.av[t.en]&&cap(C.D.av[t.en])<THUOC).sort((a,b)=>ngayGap(C.D.av[b.en])-ngayGap(C.D.av[a.en])||cap(C.D.av[a.en])-cap(C.D.av[b.en])).slice(0,40);
    return `<h4>Từ vựng công sở</h4><p class="nr-mo">Đã gặp ${k.gap}/${k.tong} từ, thuộc ${k.thuoc} từ.</p><span class="nr-thanh nr-tv" aria-hidden="true"><i class="gap" style="width:${k.gap/k.tong*100}%"></i><i style="width:${k.thuoc/k.tong*100}%"></i></span>`+
      (on.length?`<details><summary>Từ đang học (${on.length} từ gần nhất)</summary>${dsTu(on)}</details>`:'')+`<details><summary>Kỹ năng khác</summary><ul class="nr-ki">${kyNang(C.D.av).map(k=>`<li><span>${k.ten}<small>Đã làm ${k.gap}/${k.tong} bài</small></span><b>${k.thuoc} bài đã vững</b></li>`).join('')}</ul></details>`;
  }
  const dsTu=ds=>`<ul class="nr-tu">${ds.map(t=>`<li${t.ok===false?' class="sai"':''}><span><b lang="en">${H(t.en)}</b>${H(t.vi)}</span>${loa(t.en)}</li>`).join('')}</ul>`;
  const datDuoc=()=>[...(ket.ngoc?['1 ngọc']:[]),...(ket.dau?QUAI[ket.q].thuong.map(k=>'1 '+VAT[k][0].toLowerCase()):[])].join(' và ');
  function ve(){
    if(T){veTran();return;}
    if(dang){dat('nrTran','<p class="nr-y">Đang gọi bé ra sân đấu…</p>');dat('nrSuc','');return;}
    const nay=todayStr(),n=C.soTran(),q=quaiNgay(nay,n),Q=QUAI[q],S=C.sucManh();chonSan(Q);
    const r=be(),ban=C.ban()||dang,hoc=ket&&ket.tu.length?`<h4>Vừa học ${ket.tu.length} câu, đúng ${ket.tu.filter(t=>t.ok).length}</h4>${dsTu(ket.tu)}<h4>Trận tiếp theo</h4>`:'';
    dat('nrTran',(ket&&ket.kq>0?`<div class="nr-moi">${anhQ(ket.q)}<div><h3>Thắng rồi!</h3><p class="nr-mo">${QUAI[ket.q].ten} ${QUAI[ket.q].thua}. ${datDuoc()?'Bạn được '+datDuoc()+'.':'Hôm nay đã đủ 10 trận có ngọc, trận này là luyện thêm.'}</p></div></div>`:ket?`<p class="nr-thua">Bé hết sức rồi, nhưng không mất gì cả. Bạn đánh lại được ngay.</p>`:'')+hoc+
      `<div class="nr-moi">${anhQ(q)}<div><small class="nr-mo">${n<TRAN_NGOC?`Hôm nay đã thắng ${n}/${TRAN_NGOC} trận có ngọc`:'Đã đủ 10 trận có ngọc, đánh thêm để luyện từ'}${capQuai(C.soThang())>1?'. Quái cấp '+capQuai(C.soThang()):''}</small><h3>${Q.ten} ${the(Q.he)}</h3><p class="nr-mo">${Q.noi}</p></div></div>`+
      `<p class="nr-mo">Trả lời đúng câu tiếng Anh thì bé mới ra đòn. ${Q.he<3?`Quái này sợ hệ ${HE_DAU[(Q.he+2)%3]}. `:'Quái này không sợ hệ nào. '}${n<TRAN_NGOC?'Thắng được 1 ngọc'+(C.daThang()?'':', thêm '+thuong(q)+' cho trận thắng đầu ngày')+'. ':''}Thua không mất gì.</p><button type="button" class="save-btn" data-vao${ban?' disabled':''}>Cho bé ${H(C.goi(r))} ra trận</button>`+
      `<h4>Chọn bé ra trận</h4><div class="nr-luoi">${C.D.rong.map(x=>{const l=so(x,Q);return `<button type="button" data-m="${x.m}" aria-pressed="${x===r}"${ban?' disabled':''}><img src="${C.anhBe(x)}" alt="" width="256" height="256" loading="lazy">${H(C.goi(x))}<small>${he(x).map(h=>HE_DAU[h]).join(', ')}</small>${l?`<em class="${l>0?'loi':'hai'}">${l>0?'Lợi':'Yếu'}</em>`:''}</button>`;}).join('')}</div><p class="nr-mo">Lửa khắc Lá, Lá khắc Nước, Nước khắc Lửa. Trăng không khắc ai và không sợ ai.</p>`);
    dat('nrSuc',veTu()+`<h4>Sức mạnh từ sổ của bạn</h4><ul class="nr-ki">${Object.entries(SU).map(([k,[t,m]])=>`<li><span>${t} <span class="nr-sao" role="img" aria-label="${S[k]} trên 5">${[0,1,2,3,4].map(i=>`<i class="${i<S[k]?'co':''}"></i>`).join('')}</span><small>${m}: ${S.vi[k]}</small></span></li>`).join('')}</ul><p class="nr-mo">Cả bầy mạnh như nhau, tuổi và độ hiếm không làm mạnh hơn. Muốn mạnh thì chăm ghi sổ.</p>`+veTui()+'<p class="nr-mo">Đá ấp và bụi sao dùng ở mục Lai giống.</p>');
  }
  function thanhMau(){
    let v=$('nrVs');if(!v){v=document.createElement('div');v.id='nrVs';v.className='nr-vs';v.innerHTML='<div><b></b><span class="nr-thanh"><i></i></span><small></small></div><div><b></b><span class="nr-thanh"><i></i></span><small></small></div>';$('nrSan').appendChild(v);}
    [[C.goi(be()),T.mau,T.mauMax],[QUAI[T.q].ten,T.mauQ,T.mauQMax]].forEach(([t,m,M],i)=>{const d=v.children[i];d.children[0].textContent=t;d.querySelector('i').style.width=m/M*100+'%';d.querySelector('i').classList.toggle('yeu',m/M<.3);d.children[2].textContent=m+'/'+M;});
  }
  function so_(ben,chu,k){const e=document.createElement('div');e.className='nr-sat '+(ben?'phai':'trai')+(k?' '+k:'');e.textContent=chu;$('nrSan').appendChild(e);setTimeout(()=>e.remove(),1100);}
  /* chọn sẵn chiêu có lợi nhất; người chơi đổi được trước khi trả lời */
  const chieuDau=()=>{const Q=QUAI[T.q];return {k:'don',he:T.he.slice().sort((a,b)=>(khac(b,Q.he)-khac(Q.he,b))-(khac(a,Q.he)-khac(Q.he,a)))[0]};};
  function cauMoi(){lop.coNghe=!!giong();lop.ra();if(!chieu||chieu.k!=='don')chieu=chieuDau();if(lop.cau.kieu==='nghe')doc(lop.cau.t.en);}
  /* trả lời rồi thì chỉ giữ đáp án đúng và câu đã chọn, để lời giải và nút tiếp nằm gọn trong màn hình */
  function veHoi(){
    const c=lop.cau,x=c.xong,t=c.t,b=c.b,k=x||dang?' disabled':'',lon=['nghia','nguoc','dong','nghe','go'].includes(c.kieu),chen=['dien','cum','ngu'].includes(c.kieu),anh=['nghia','dong','dien','cum','ngu','doc','dap'].includes(c.kieu);
    const dapAn=c.kieu==='dien'?t.en:b?b.d:'';
    let de=c.kieu==='nghe'&&!x?'':chen?H(c.hoi).replace('~',x?`<u>${H(dapAn)}</u>`:'<span class="nr-trong">____</span>'):c.kieu==='dap'?`“${H(c.hoi)}”`:H(c.hoi);
    const dau=t&&(x||['nghia','dong','nghe'].includes(c.kieu))?loa(x&&c.kieu==='dien'?t.cau.replace('~',t.en):t.en):b&&(x&&c.kieu!=='doc'||c.kieu==='dap')?loa(c.kieu==='dap'&&!x?b.hoi:cauDung(b)):'';
    let duoi='';
    if(c.kieu==='sua')de=`<span class="nr-cau" lang="en">${c.tu.map((w,i)=>{const s=x&&i===b.vt;return s&&!b.d?`<s>${H(w)}</s>`:s?`<s>${H(b.sai)}</s> <u>${H(b.d)}</u>${H(w.slice(b.sai.length))}`:`<button type="button" data-a="${i}"${k}${x&&i===c.chon?' class="sai"':''}>${H(w)}</button>`;}).join(' ')}</span>`;
    else if(c.kieu==='xep'){const manh=(i,o)=>`<button type="button" data-${o}="${i}"${k}>${H(c.manh[i])}</button>`;
      duoi=x?`<div class="nr-xep da ${c.ok?'dung':'sai'}" lang="en">${H(c.da.map(i=>c.manh[i]).join(' '))}</div>`:`<div class="nr-xep da" lang="en">${c.da.length?c.da.map(i=>manh(i,'bot')).join(''):'<span class="nr-mo">Chạm các mảnh dưới đây theo thứ tự</span>'}</div><div class="nr-xep" lang="en">${c.manh.map((_,i)=>c.da.includes(i)?`<button type="button" class="het" disabled aria-hidden="true">${H(c.manh[i])}</button>`:manh(i,'them')).join('')}</div><button type="button" class="save-btn" data-kt${c.da.length<c.manh.length||dang?' disabled':''}>Kiểm tra</button>`;}
    else if(c.kieu==='go')duoi=x?(c.ok?'':`<div class="nr-xep da sai" lang="en">${H(c.nhap||'…')}</div>`):`<p class="nr-goi-y" lang="en">${H(t.cau).replace('~',`<b>${H(t.en.replace(/[a-z]/gi,(m,i)=>i&&/[a-z]/i.test(t.en[i-1])?'_':m))}</b>`)}</p><form class="nr-go"><input id="nrGo" type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="60" aria-label="Gõ từ tiếng Anh" placeholder="Gõ từ tiếng Anh" value="${H(c.nhap)}"${k}><button type="submit" class="save-btn"${k}>Trả lời</button></form>`;
    else duoi=`<div class="nr-dap${c.lua.some(l=>l.length>24)?' dai':''}"${c.kieu==='nghia'||c.kieu==='nghe'?'':' lang="en"'}>${c.lua.map((l,i)=>x&&i!==c.dung&&i!==c.chon?'':`<button type="button" data-a="${i}" class="${x?i===c.dung?'dung':'sai':''}"${k}>${x?i===c.dung?'✓ ':'✗ ':''}${H(l)}</button>`).join('')}</div>`;
    const giai=!x?'':t?`<b lang="en">${H(t.en)}</b>: ${H(t.vi)}${t.dn?`, gần nghĩa với <span lang="en">${H(t.dn)}</span>`:''}.${c.kieu==='dien'?'':`<i lang="en">${H(t.cau.replace('~',t.en)).replace(/^./,m=>m.toUpperCase())}</i>`}`:!b?'':c.kieu==='xep'?`<i lang="en">${H(b.d)}</i>`:H(b.vi)+(/[.?!]$/.test(b.vi)?'':'.')+(c.kieu==='sua'?`<i lang="en">${H(b.dung)}</i>`:'');
    return `<div class="nr-q"><small>${KIEU[c.kieu]}${t||b?`<span>${c.moi?t?'Từ mới':'Bài mới':'Ôn lại'}</span>`:''}</small>${c.kieu==='doc'?`<p class="nr-doan" lang="en">${H(b.bai)}</p>`:''}<div class="${lon?'to':''}"${anh?' lang="en"':''}><span${de?'':' class="nr-mo"'}>${de||'Chạm loa để nghe lại'}</span>${dau}</div></div>${duoi}`+
      (x?`<div class="nr-giai" aria-live="polite"><strong>${c.ok?'Đúng rồi!':'Chưa đúng, bé chưa ra đòn được.'}</strong> ${giai}</div>`:'');
  }
  function veTran(){
    const r=be(),Q=QUAI[T.q],y=sapDanh(T),c=lop.cau,k=dang||T.xong||!c||c.xong?' disabled':'',tai=C.la(r)?TAI[r.g].ten:'Đại chiêu',chon=(d,h)=>` aria-pressed="${!!chieu&&chieu.k===d&&(d!=='don'||chieu.he===h)}"`;
    if(!c){dat('nrTran',`<p class="nr-y">${Q.ten} đang tới…</p>`);dat('nrSuc','');thanhMau();return;}
    const roi_=c.xong&&!dang;   /* đang đọc lời giải: cất lời báo và các chiêu cho đỡ rối, sang câu mới hiện lại */
    dat('nrTran',`${roi_?'':`<p class="nr-y ${y}" aria-live="polite">${dang?ke+(/[.!?]$/.test(ke)?'':'.'):Q.ten+' '+SAP[y]+(y==='manh'?', nên Thủ hoặc tung tài':'')+'.'}</p>`}${c.xong?'':`<div class="nr-don" role="group" aria-label="Chọn chiêu trước khi trả lời">${T.he.map(h=>`<button type="button" data-d="don" data-h="${h}"${chon('don',h)}${k}>Đòn ${HE_DAU[h]}<small>${khac(h,Q.he)?'Khắc, đau hơn':khac(Q.he,h)?'Bị khắc':'Bình thường'}</small></button>`).join('')}`+
      `<button type="button" data-d="tai"${chon('tai')}${k||(T.nl<CAN?' disabled':'')}>${tai}<small>${T.nl<CAN?`Năng lượng ${T.nl}/${CAN}`:'Sẵn sàng, rất đau'}</small></button><button type="button" data-d="thu"${chon('thu')}${k}>Thủ<small>Đỡ và hồi máu</small></button></div>`}`+
      veHoi()+(c.xong&&!dang&&!T.xong?'<button type="button" class="save-btn" data-tiep>Câu tiếp theo</button>':'')+`<button type="button" data-bo${dang?' disabled':''}${hoiBo?' class="nr-tat hoi"':' class="nr-tat"'}>${hoiBo?'Bấm lại để bỏ trận':'Bỏ trận'}</button>`);
    dat('nrSuc','');thanhMau();
  }
  function het(){T=null;dang=false;chieu=null;$('screen-rong')?.classList.remove('dang-dau');$('nrVs')?.remove();document.querySelectorAll('.nr-sat').forEach(e=>e.remove());C.veBay();if(currentScreen()==='rong')window.scrollTo(0,0);}
  /* trong trận dòng chữ dưới cảnh được giấu cho gọn, lời kể hiện ngay trên câu hỏi */
  function noi(t){C.noi(t);ke=t;const e=document.querySelector('#nrTran .nr-y');if(T&&dang&&e)e.textContent=t+(/[.!?]$/.test(t)?'':'.');}
  async function vao(){
    if(dang||C.ban())return;dang=true;ket=null;hoiBo=0;$('screen-rong').classList.add('dang-dau');ve();C.dungHang();C.len();noi('Đang gọi bé ra sân đấu');
    try{const r=be();if(!r||!await C.raSan([r.m])||!C.p)return het();
      const [y,m,d]=todayStr().split('-').map(Number),ng=Date.UTC(y,m-1,d)/864e5;if(!lop||lop.ngay!==ng)lop=new LopHoc(C.D.av,ng);lop.so=C.D.av;lop.nhat=[];lop.cau=null;window.__lop=lop;   /* D có thể đã được gộp với máy khác nên lấy lại sổ từ */
      T=vaoTran(C.sucManh(),he(r),quaiNgay(todayStr(),C.soTran()),C.soThang());C.veBay();thanhMau();
      const p=C.p;if(!await p.dauVao(r.m,T.q)||p!==C.p)return het();
      noi(QUAI[T.q].ten+' xuất hiện: '+QUAI[T.q].noi);dang=false;C.len();cauMoi();ve();
    }catch(e){console.warn(e);C.p?.dauRa(0);het();}
  }
  async function ra(lam){
    if(dang||!T||T.xong)return;const p=C.p;if(!p||!p.dangDau)return het();const t=T,Q=QUAI[t.q],m0=[t.mau,t.mauQ],viec=danh(t,lam);if(!viec.length)return;dang=true;
    /* luật tính xong ngay, còn thanh máu tụt dần theo từng đòn diễn */
    const that={mau:t.mau,mauQ:t.mauQ};[t.mau,t.mauQ]=m0;veTran();
    for(const v of viec){
      noi(v.ai==='be'?{don:'Bé '+C.goi(be())+' tung đòn '+HE_DAU[v.he??0],tai:'Bé '+C.goi(be())+' tung '+(C.la(be())?TAI[be().g].ten:'đại chiêu'),thu:'Bé '+C.goi(be())+' dựng khiên thủ thế',hut:'Bé '+C.goi(be())+' ngẩn ra, chưa đánh được'}[v.k]:{danh:Q.ten+' '+Q.don,manh:Q.ten+' '+Q.don+' thật mạnh',gong:Q.ten+' gồng mình lấy đà, coi chừng',nghi:Q.ten+' thở dốc',choang:Q.ten+' choáng váng, mất đà'}[v.k]);
      const ok=await p.dauDon({...v,he:v.he??t.he[0]},()=>{if(T!==t)return;
        if(v.ai==='be'){if(v.k==='hut');else if(v.k==='thu'){t.mau+=v.hoi;if(v.hoi)so_(0,'+'+v.hoi,'hoi');}else{t.mauQ=Math.max(0,t.mauQ-v.mat);so_(1,'-'+v.mat,v.hieu==='khac'||v.k==='tai'?'to':'');}}
        else{t.mau=Math.max(0,t.mau-v.mat);so_(0,'-'+v.mat,v.k==='manh'?'to':'');}thanhMau();});
      if(!ok||T!==t||p!==C.p)return het();
    }
    t.mau=that.mau;t.mauQ=that.mauQ;
    if(t.xong){const thang=t.xong>0,tu=new Map();lop.nhat.forEach(x=>tu.set(x.en,{...x,ok:x.ok&&tu.get(x.en)?.ok!==false}));ket={kq:t.xong,q:t.q,tu:[...tu.values()].sort((a,b)=>a.ok-b.ok),...(thang?C.ghiThang():{})};if(!thang)C.luu();   /* ghi nhận trước rồi mới diễn, lỡ thoát giữa chừng vẫn được thưởng */
      noi(thang?Q.ten+' '+Q.thua:'Bé '+C.goi(be())+' hết sức, cả bầy chạy lại dỗ');await p.dauHet(t.xong);if(p===C.p)p.dauRa(t.xong);het();return;}
    dang=false;veTran();document.querySelector('#nrTran [data-tiep]')?.scrollIntoView({block:'nearest',behavior:'smooth'});   /* đúng hay sai cũng dừng để đọc lời giải, bấm mới sang câu sau */
  }
  function traLoi(i){if(!T||dang||T.xong||!lop.cau||lop.cau.xong)return;const dung=lop.tra(i);C.nhoTu();return ra(dung?chieu:{k:'hut'});}
  $('nrT-dau').addEventListener('input',e=>{if(e.target.id==='nrGo'&&lop?.cau)lop.cau.nhap=e.target.value;});
  $('nrT-dau').addEventListener('submit',e=>{e.preventDefault();const o=$('nrGo');if(!o||!o.value.trim())return;lop.cau.nhap=o.value;o.blur();traLoi(-1);});
  $('nrT-dau').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.vao!==undefined)return vao();if(b.dataset.m!==undefined){ai=+b.dataset.m;ve();return;}
    if(b.dataset.doc!==undefined)return doc(b.dataset.doc);if(!T)return;if(b.dataset.tiep!==undefined){cauMoi();veTran();window.scrollTo({top:0,behavior:'smooth'});return;}
    if(b.dataset.a!==undefined)return traLoi(+b.dataset.a);if(b.dataset.kt!==undefined)return traLoi(-1);
    const c=lop.cau,m=b.dataset.them??b.dataset.bot;if(m!==undefined){if(c&&!c.xong){c.da=b.dataset.them!==undefined?[...c.da,+m]:c.da.filter(i=>i!==+m);veTran();}return;}
    if(b.dataset.bo!==undefined){if(!hoiBo){hoiBo=1;veTran();const t=T;setTimeout(()=>{if(hoiBo){hoiBo=0;if(T===t&&!dang)veTran();}},4000);return;}hoiBo=0;C.p?.dauRa(0);noi('Đã rời trận, lúc nào đánh lại cũng được');het();return;}
    if(b.dataset.d){chieu={k:b.dataset.d,he:+b.dataset.h||0};veTran();}});
  return {ve,roi(){if(T||dang)het();}   /* cảnh 3D đã đóng giữa trận: coi như bỏ trận */};
}
