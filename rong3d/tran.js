/* Giao diện trận đấu mỗi ngày (mục "Đấu" của màn Nuôi bầy rồng). Luật ở dau.js, diễn 3D ở phong.js (dauVao, dauDon, dauHet, dauRa).
   C: những gì nuoirong.js cho mượn, như lai.js; thêm C.sucManh, C.daThang, C.soThang, C.soVat, C.ghiThang. */
import {GIONG,TAI,TUOI} from './giong.js';
import {HE_DAU,QUAI,VAT,CAN,heDau,khac,quaiNgay,vaoTran,sapDanh,danh,capQuai} from './dau.js';
const SU={ghi:['Máu','Ghi sổ đều'],chi:['Sức đánh','Giữ ngân sách'],tk:['Giáp','Góp tiết kiệm']},SAP={danh:'sắp đánh một đòn thường',gong:'sắp gồng mình lấy đà',manh:'sắp giáng đòn mạnh',nghi:'đang thở dốc, lượt này không đánh'};
const Hoa=t=>t[0].toUpperCase()+t.slice(1),cho=ms=>new Promise(ok=>setTimeout(ok,ms));

export function taoTran(C){
  const {$,H}=C;let ai=null,T=null,dang=false,ket=null;
  const he=r=>heDau(C.la(r)?GIONG[r.g].goc:[r.m]),anhQ=q=>`<img src="rong3d/anh/quai-${q}.webp" alt="" width="256" height="256" class="nr-qa">`,the=h=>`<em class="nr-he h${h}">${HE_DAU[h]}</em>`;
  const dat=(id,html)=>{const e=$(id);if(e&&e.nr_!==html){e.nr_=html;e.innerHTML=html;}};
  const so=(r,Q)=>{const h=he(r);return h.some(x=>khac(x,Q.he))?1:h.some(x=>khac(Q.he,x))?-1:0;};
  const thuong=q=>QUAI[q].thuong.map(k=>'1 '+VAT[k][0].toLowerCase()).join(' và ');
  const be=()=>C.D.rong.find(r=>r.m===ai);
  function chonSan(Q){if(!be()){const ds=C.D.rong.slice().sort((a,b)=>so(b,Q)-so(a,Q)||b.d-a.d);ai=ds[0].m;}}
  function veTui(){return '<div class="nr-tui">'+Object.entries(VAT).map(([k,[t,m]])=>`<div><b>${t}: ${C.soVat(k)}</b><small>${m}</small></div>`).join('')+'</div>';}
  function ve(){
    if(T){veTran();return;}
    const nay=todayStr(),q=quaiNgay(nay),Q=QUAI[q],S=C.sucManh();chonSan(Q);
    if(C.daThang()){const m=quaiNgay(C.luiNgay(nay,-1));
      dat('nrTran',(ket===1?`<div class="nr-moi">${anhQ(q)}<div><h3>Thắng rồi!</h3><p class="nr-mo">${Q.ten} ${Q.thua}. Bạn được ${thuong(q)}.</p></div></div>`:`<h3>Hôm nay đã thắng ${Q.ten}</h3>`)+
        `<p class="nr-mo">Mai gặp ${QUAI[m].ten}, hệ ${HE_DAU[QUAI[m].he]}. Tổng cộng đã thắng ${C.soThang()} trận.</p>${veTui()}<p class="nr-mo">Đá ấp và bụi sao dùng ở mục Lai giống.</p>`);dat('nrSuc','');return;}
    const r=be(),ban=C.ban()||dang;
    dat('nrTran',(ket===-1?`<p class="nr-thua">Bé hết sức rồi, nhưng không mất gì cả. Bạn đánh lại được ngay.</p>`:'')+`<div class="nr-moi">${anhQ(q)}<div><small class="nr-mo">Quái hôm nay${capQuai(C.soThang())>1?', cấp '+capQuai(C.soThang()):''}</small><h3>${Q.ten} ${the(Q.he)}</h3><p class="nr-mo">${Q.noi}</p></div></div>`+
      `<p class="nr-mo">${Q.he<3?`Sợ hệ ${HE_DAU[(Q.he+2)%3]}. `:'Không sợ hệ nào. '}Thắng được ${thuong(q)}, thua không mất gì.</p><button type="button" class="save-btn" data-vao${ban?' disabled':''}>Cho bé ${H(C.goi(r))} ra trận</button>`+
      `<h4>Chọn bé ra trận</h4><div class="nr-luoi">${C.D.rong.map(x=>{const l=so(x,Q);return `<button type="button" data-m="${x.m}" aria-pressed="${x===r}"${ban?' disabled':''}><img src="${C.anhBe(x)}" alt="" width="256" height="256" loading="lazy">${H(C.goi(x))}<small>${he(x).map(h=>HE_DAU[h]).join(', ')}</small>${l?`<em class="${l>0?'loi':'hai'}">${l>0?'Lợi':'Yếu'}</em>`:''}</button>`;}).join('')}</div><p class="nr-mo">Lửa khắc Lá, Lá khắc Nước, Nước khắc Lửa. Trăng không khắc ai và không sợ ai.</p>`);
    dat('nrSuc',`<h3>Sức mạnh từ sổ của bạn</h3><ul class="nr-ki">${Object.entries(SU).map(([k,[t,m]])=>`<li><span>${t} <span class="nr-sao" role="img" aria-label="${S[k]} trên 5">${[0,1,2,3,4].map(i=>`<i class="${i<S[k]?'co':''}"></i>`).join('')}</span><small>${m}: ${S.vi[k]}</small></span></li>`).join('')}</ul><p class="nr-mo">Cả bầy mạnh như nhau, tuổi và độ hiếm không làm mạnh hơn. Muốn mạnh thì chăm ghi sổ.</p>`+veTui());
  }
  function thanhMau(){
    let v=$('nrVs');if(!v){v=document.createElement('div');v.id='nrVs';v.className='nr-vs';v.innerHTML='<div><b></b><span class="nr-thanh"><i></i></span><small></small></div><div><b></b><span class="nr-thanh"><i></i></span><small></small></div>';$('nrSan').appendChild(v);}
    [[C.goi(be()),T.mau,T.mauMax],[QUAI[T.q].ten,T.mauQ,T.mauQMax]].forEach(([t,m,M],i)=>{const d=v.children[i];d.children[0].textContent=t;d.querySelector('i').style.width=m/M*100+'%';d.querySelector('i').classList.toggle('yeu',m/M<.3);d.children[2].textContent=m+'/'+M;});
  }
  function so_(ben,chu,k){const e=document.createElement('div');e.className='nr-sat '+(ben?'phai':'trai')+(k?' '+k:'');e.textContent=chu;$('nrSan').appendChild(e);setTimeout(()=>e.remove(),1100);}
  function veTran(){
    const r=be(),Q=QUAI[T.q],y=sapDanh(T),k=dang||T.xong?' disabled':'',tai=C.la(r)?TAI[r.g].ten:'Đại chiêu';
    dat('nrTran',`<p class="nr-y ${y}" aria-live="polite">${dang?'…':Q.ten+' '+SAP[y]+'.'}</p><div class="nr-don">${T.he.map(h=>`<button type="button" data-d="don" data-h="${h}"${k}>Đòn ${HE_DAU[h]}<small>${khac(h,Q.he)?'Khắc, đau hơn':khac(Q.he,h)?'Bị khắc, nhẹ hơn':'Bình thường'}</small></button>`).join('')}`+
      `<button type="button" data-d="tai"${k||(T.nl<CAN?' disabled':'')}>${tai}<small>${T.nl<CAN?`Năng lượng ${T.nl}/${CAN}`:'Sẵn sàng, rất đau'}</small></button><button type="button" data-d="thu"${k}>Thủ<small>Đỡ đòn, hồi chút máu</small></button></div>`+
      `<p class="nr-mo">${y==='manh'?'Nên Thủ, hoặc tung tài để quái mất đà.':'Mỗi lượt đánh hoặc thủ được thêm 1 năng lượng.'}</p><button type="button" class="nr-tat" data-bo${dang?' disabled':''}>Bỏ trận</button>`);
    dat('nrSuc','');thanhMau();
  }
  function het(){T=null;dang=false;$('screen-rong')?.classList.remove('dang-dau');$('nrVs')?.remove();document.querySelectorAll('.nr-sat').forEach(e=>e.remove());C.veBay();}
  async function vao(){
    if(dang||C.ban()||C.daThang())return;dang=true;ket=null;C.dungHang();C.len();C.noi('Đang gọi bé ra sân đấu');
    try{const r=be();if(!r||!await C.raSan([r.m])||!C.p)return het();
      T=vaoTran(C.sucManh(),he(r),quaiNgay(todayStr()),C.soThang());$('screen-rong').classList.add('dang-dau');C.veBay();thanhMau();
      const p=C.p;if(!await p.dauVao(r.m,T.q)||p!==C.p)return het();
      C.noi(QUAI[T.q].ten+' xuất hiện: '+QUAI[T.q].noi);dang=false;C.len();ve();
    }catch(e){console.warn(e);C.p?.dauRa(0);het();}
  }
  async function ra(lam){
    if(dang||!T||T.xong)return;const p=C.p;if(!p||!p.dangDau)return het();const t=T,Q=QUAI[t.q],m0=[t.mau,t.mauQ],viec=danh(t,lam);if(!viec.length)return;dang=true;
    /* luật tính xong ngay, còn thanh máu tụt dần theo từng đòn diễn */
    const that={mau:t.mau,mauQ:t.mauQ};[t.mau,t.mauQ]=m0;veTran();
    for(const v of viec){
      C.noi(v.ai==='be'?{don:'Bé '+C.goi(be())+' tung đòn '+HE_DAU[v.he??0],tai:'Bé '+C.goi(be())+' tung '+(C.la(be())?TAI[be().g].ten:'đại chiêu'),thu:'Bé '+C.goi(be())+' dựng khiên thủ thế'}[v.k]:{danh:Q.ten+' '+Q.don,manh:Q.ten+' '+Q.don+' thật mạnh',gong:Q.ten+' gồng mình lấy đà, coi chừng',nghi:Q.ten+' thở dốc',choang:Q.ten+' choáng váng, mất đà'}[v.k]);
      const ok=await p.dauDon({...v,he:v.he??t.he[0]},()=>{if(T!==t)return;
        if(v.ai==='be'){if(v.k==='thu'){t.mau+=v.hoi;if(v.hoi)so_(0,'+'+v.hoi,'hoi');}else{t.mauQ=Math.max(0,t.mauQ-v.mat);so_(1,'-'+v.mat,v.hieu==='khac'||v.k==='tai'?'to':'');}}
        else{t.mau=Math.max(0,t.mau-v.mat);so_(0,'-'+v.mat,v.k==='manh'?'to':'');}thanhMau();});
      if(!ok||T!==t||p!==C.p)return het();
    }
    t.mau=that.mau;t.mauQ=that.mauQ;
    if(t.xong){ket=t.xong;if(ket>0)C.ghiThang();   /* ghi nhận trước rồi mới diễn, lỡ thoát giữa chừng vẫn được thưởng */
      C.noi(ket>0?Q.ten+' '+Q.thua:'Bé '+C.goi(be())+' hết sức, cả bầy chạy lại dỗ');await p.dauHet(ket);if(p===C.p)p.dauRa(ket);het();
      if(ket>0)showMiniToast('Thắng rồi, được '+thuong(t.q));return;}
    dang=false;veTran();
  }
  $('nrT-dau').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.vao!==undefined)return vao();if(b.dataset.m!==undefined){ai=+b.dataset.m;ve();return;}
    if(b.dataset.bo!==undefined){C.p?.dauRa(0);C.noi('Đã rời trận, lúc nào đánh lại cũng được');het();return;}
    if(b.dataset.d)return ra({k:b.dataset.d,he:+b.dataset.h||0});});
  return {ve,roi(){if(T||dang)het();}   /* cảnh 3D đã đóng giữa trận: coi như bỏ trận */};
}
