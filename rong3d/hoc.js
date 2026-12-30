/* Hai nguồn câu: từ vựng (tu-vung.js, hơn một nửa số câu) và bài luyện (luyen.js: cụm từ, ngữ pháp, tìm lỗi, xếp câu, đọc hiểu, lịch sự, đối đáp).
   Ra câu hỏi tiếng Anh cho trận đấu: trả lời đúng thì bé mới ra đòn. Chỉ dữ liệu và phép chọn, không đụng giao diện (tran.js).
   Mỗi từ có cấp 0..5 và ngày gặp gần nhất: so = {từ: số ngày × 10 + cấp}, nhờ vậy gộp hai máy chỉ cần lấy số lớn hơn. Đúng thì lên một cấp (mỗi ngày tối đa một lần), sai thì tụt hai cấp và được hỏi lại sau vài câu.
   Thứ tự ưu tiên: từ vừa sai, từ đến hạn ôn, rồi từ mới. */
import {TU,NOI} from './tu-vung.js';
import {BAI} from './luyen.js';
export const KHOANG=[0,1,2,4,8,16],THUOC=3;   /* cấp n thì KHOANG[n] ngày sau hỏi lại; từ cấp THUOC trở lên coi là đã thuộc */
/* các từ nghĩa gần nhau: không bao giờ nằm chung trong một câu hỏi, để chỉ có một đáp án đúng */
const GAN=`postpone,reschedule,put off,delay,delayed,overdue,adjourn|invoice,receipt,quote,expense report|increase,growth,expand|decrease,decline|contract,terms,clause,lease|guarantee,warranty,insurance|stock,inventory,supply|estimate,forecast,quote|feedback,input,response,reply,criticism|carrier,courier,supplier,dispatch|package,shipment,pallet,freight,order|revise,amendment,upgrade,renew|repair,maintenance,troubleshoot,install|complaint,criticism,objection,dispute,conflict|questionnaire,survey|brief,concise|recap,summarize,conclude,wrap up,overview,outline,takeaway,adjourn|request,requirement,inquiry,claim|on track,ahead of schedule|approve,consent,permit,license|launch,kick off,set up|terminate,cancel,reject,dismiss|regulation,policy,terms,requirement,clause|figure out,deal with,settle,troubleshoot|responsible,liable|obligation,liability,requirement|resign,retire,dismiss,layoff,step down,turnover|evaluate,appraisal,inspect,audit,analyze,compare|debt,loan,liability,creditor|salary,bonus,payroll,benefits|schedule,timeline,agenda,itinerary,availability|objective,strategy,milestone,scope|risk,hazard|penalty,fee,tax,deposit|document,paperwork,folder,handout,brochure|venue,destination,landmark,booth|colleague,subordinate,supervisor,mentor,intern|customer,recipient,tenant,host|attendee,audience|bargain,discount|wholesale,bulk|colleague,intern,applicant|sample,prototype|invest,fund,allocate|assign,delegate,allocate|collaborate,coordinate|mandatory,binding|initiative,proactive|motivate,convince|update,announcement,newsletter,reminder|track,follow up|reach out,touch base,get back to,follow up|reservation,accommodation|departure,arrival|durable,sustainable,reliable|capacity,output|department,branch,headquarters,facility|competent,experienced,confident,diligent|efficient,affordable,profitable|bug,defective,crash|steady,reliable|label,badge|commute,shuttle,fare|layover,direct flight,round trip|gradually,dramatically,approximately|asset,resource|appreciate,acknowledge|confirm,acknowledge,clarify|punctual,prompt|outcome,output,deliverable|dispute,lawsuit|copyright,patent,trademark|point out,bring up|trade show,booth|presentation,slide,handout|fill in for,take over|confidential,exclusive|manufacture,operate,automate|purchase,reservation|equipment,device,safety gear|bid,proposal|refund,reimburse|overwhelmed,stressful,burnout|video call,conference call|evidence,witness,source|valid,binding,eligible|chart,figure,percentage,average|requirement,qualification|significant,dramatically|hybrid,remotely|profit,revenue,dividend|interview,appraisal|consensus,compromise,consent|package,luggage,carry-on`.split('|').map(x=>new Set(x.split(',')));
export const cap=v=>v%10,ngayGap=v=>Math.floor(v/10);
const y=v=>v.replace(/\(.*?\)/g,'').split(/[,;]/).map(x=>x.trim().toLowerCase()).filter(Boolean);
export const dung_do=(a,b)=>a.en===b.en||!!a.dn&&(a.dn===b.en||a.dn===b.dn)||b.dn===a.en||GAN.some(g=>g.has(a.en)&&g.has(b.en))||y(a.vi).some(p=>y(b.vi).some(q=>p===q||p.includes(q)||q.includes(p)));
export const KIEU={nghia:'Từ này nghĩa là gì?',nguoc:'Từ tiếng Anh nào đúng?',dien:'Điền từ vào chỗ trống',dong:'Từ nào gần nghĩa nhất?',nghe:'Nghe rồi chọn nghĩa',noi:'Bạn sẽ nói câu nào?',go:'Tự gõ từ tiếng Anh',cum:'Chọn từ hợp với cụm',ngu:'Ngữ pháp: chọn từ đúng',sua:'Chạm vào từ bị sai',xep:'Xếp thành câu',doc:'Đọc rồi trả lời',lich:'Cách nói nào lịch sự nhất?',dap:'Bạn đáp lại thế nào?'};
export const KY_NANG={cum:'Cụm từ',ngu:'Ngữ pháp',sua:'Tìm lỗi sai',xep:'Xếp câu',doc:'Đọc hiểu',lich:'Nói lịch sự',dap:'Đối đáp'};
/* so câu tự gõ, tự xếp: bỏ qua chữ hoa, dấu câu, dấu cách thừa */
export const gon=s=>String(s||'').toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z']+/g,' ').trim(),gonTu=s=>gon(s).replace(/[^a-z]/g,'');
/* tỉ lệ các kiểu: chủ yếu là đoán nghĩa */
const TI=[['nghia',50],['nguoc',14],['dien',16],['dong',10],['nghe',10],['go',14]],TI_TU=.58,TI_NOI=.04;   /* go chỉ ra với từ đã nhớ được từ cấp 2 */
const TI_BAI=[['cum',22],['ngu',22],['sua',15],['xep',15],['doc',10],['lich',6],['dap',10]];

export class LopHoc{
  /* so: sổ nhớ từ (được sửa tại chỗ); ngay: số ngày hôm nay; coNghe: máy đọc được tiếng Anh */
  constructor(so,ngay,coNghe=false,ngau=Math.random){Object.assign(this,{so,ngay,coNghe,ngau});this.sai=[];this.gan=[];this.dem=0;this.nhat=[];}
  chon(ds){return ds[Math.floor(this.ngau()*ds.length)];}
  tron(ds){const a=ds.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(this.ngau()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  layTu(){
    const xa=t=>!this.gan.includes(t.en)&&!this.sai.some(x=>x.q===t),han=TU.filter(t=>{const s=this.so[t.en];return s&&ngayGap(s)<this.ngay&&this.ngay-ngayGap(s)>=KHOANG[cap(s)]&&xa(t);}),moi=TU.filter(t=>!this.so[t.en]&&xa(t));
    if(han.length&&(!moi.length||this.ngau()<.5))return this.chon(han);if(moi.length)return this.chon(moi);
    const con=TU.filter(xa),thap=Math.min(...con.map(t=>cap(this.so[t.en]||0)));return this.chon(con.filter(t=>cap(this.so[t.en]||0)===thap));
  }
  /* ba lựa chọn sai: cùng loại từ, không gần nghĩa với nhau hay với đáp án */
  nhieu(t,khac){const o=[t],ds=this.tron(TU);for(const vong of [x=>x.loai===t.loai&&(!khac||x.c!==t.c),x=>x.loai===t.loai,()=>true])for(const x of ds){if(o.length>3)return o.slice(1);if(vong(x)&&!o.some(q=>dung_do(q,x)))o.push(x);}return o.slice(1);}
  layBai(){
    let r=this.ngau()*TI_BAI.reduce((s,x)=>s+x[1],0),k='cum';for(const [q,v] of TI_BAI){k=q;if((r-=v)<0)break;}
    const ds=BAI.filter(b=>b.k===k&&!this.gan.includes(b.ma)&&!this.sai.some(x=>x.q===b)),so=b=>this.so[b.ma],han=ds.filter(b=>so(b)&&ngayGap(so(b))<this.ngay&&this.ngay-ngayGap(so(b))>=KHOANG[cap(so(b))]),moi=ds.filter(b=>!so(b));
    if(han.length&&(!moi.length||this.ngau()<.5))return this.chon(han);if(moi.length)return this.chon(moi);
    const con=ds.length?ds:BAI.filter(b=>b.k===k),thap=Math.min(...con.map(b=>cap(so(b)||0)));return this.chon(con.filter(b=>cap(so(b)||0)===thap));
  }
  raBai(b,xep){
    this.nho(b.ma);const c={kieu:b.k,b,moi:!this.so[b.ma],hoi:b.hoi||b.cau||b.vi};
    if(b.k==='sua')c.tu=b.cau.split(' ');else if(b.k==='xep'){do c.manh=this.tron(b.manh);while(c.manh.join()===b.manh.join());c.da=[];}else Object.assign(c,xep(b.d,b.s));return this.cau=c;
  }
  /* câu tiếp theo: {kieu, hoi: phần hỏi, lua: 4 lựa chọn, dung: số thứ tự đáp án, t: từ, moi: gặp lần đầu}. Bài luyện có b thay cho t; tìm lỗi có tu (các từ trong câu), xếp câu có manh và da (thứ tự đã xếp), tự gõ có nhap */
  ra(){
    this.dem++;const xep=(d,s)=>{const lua=this.tron([d,...s]);return {lua,dung:lua.indexOf(d)};};
    const cho=this.sai.findIndex(x=>x.luc<=this.dem),lai=cho>=0?this.sai.splice(cho,1)[0].q:null;if(lai&&lai.ma)return this.raBai(lai,xep);
    const may=lai?0:this.ngau();if(may>=TI_TU&&may<1-TI_NOI)return this.raBai(this.layBai(),xep);
    if(may>=1-TI_NOI){const ds=NOI.filter(x=>!this.gan.includes(x.vi)),n=this.chon(ds.length?ds:NOI);this.nho(n.vi);return this.cau={kieu:'noi',hoi:n.vi,n,...xep(n.en,this.tron(NOI.filter(x=>x!==n)).slice(0,3).map(x=>x.en))};}
    const t=lai||this.layTu();this.nho(t.en);const co=TI.filter(([k])=>(k!=='dong'||t.dn)&&(k!=='nghe'||this.coNghe)&&(k!=='go'||cap(this.so[t.en]||0)>1)),moi=!this.so[t.en];let r=this.ngau()*co.reduce((s,x)=>s+x[1],0),kieu='nghia';for(const [k,v] of co){kieu=k;if((r-=v)<0)break;}
    if(kieu==='go')return this.cau={kieu,t,moi,hoi:t.vi,nhap:''};
    const s=this.nhieu(t,kieu==='dien');
    return this.cau={kieu,t,moi,hoi:kieu==='nguoc'?t.vi:kieu==='dien'?t.cau:t.en,...(kieu==='nghia'||kieu==='nghe'?xep(t.vi,s.map(x=>x.vi)):kieu==='dong'?xep(t.dn,s.map(x=>x.en)):xep(t.en,s.map(x=>x.en)))};
  }
  nho(k){this.gan.push(k);if(this.gan.length>40)this.gan.shift();}
  /* trả lời câu đang hỏi: i là số thứ tự lựa chọn (tìm lỗi: thứ tự từ trong câu); tự gõ và xếp câu thì đọc nhap, da. Trả về đúng hay sai */
  tra(i){
    const c=this.cau;if(!c||c.xong)return false;c.xong=true;c.chon=i;const b=c.b,x=b&&b.k==='xep'?gon(c.da.map(j=>c.manh[j]).join(' ')):'',ok=c.kieu==='go'?gonTu(c.nhap)===gonTu(c.t.en):c.kieu==='sua'?i===b.vt:c.kieu==='xep'?x===gon(b.d)||!!b.khac&&x===gon(b.khac):i===c.dung;c.ok=ok;
    this.nhat.push({ok,...(b?{en:cauDung(b),vi:b.k==='lich'?b.hoi:b.vi}:c.t?{en:c.t.en,vi:c.t.vi}:{en:c.n.en,vi:c.n.vi})});if(!c.t&&!b)return ok;const q=c.t||b,ma=b?b.ma:c.t.en;
    const s=this.so[ma]||0,l=cap(s);this.so[ma]=this.ngay*10+(!ok?Math.max(0,l-2):ngayGap(s)===this.ngay?l:Math.min(5,l+1));if(!ok)this.sai.push({q,luc:this.dem+3});return ok;
  }
}
/* câu hoàn chỉnh của một bài, để đọc lại và liệt kê sau trận */
export const cauDung=b=>b.k==='cum'||b.k==='ngu'?b.cau.replace('~',b.d):b.k==='sua'?b.dung:b.k==='doc'||b.k==='dap'?b.hoi+' '+b.d:b.d;
export const kyNang=so=>Object.entries(KY_NANG).map(([k,ten])=>{const ds=BAI.filter(b=>b.k===k),g=ds.filter(b=>so[b.ma]);return {k,ten,tong:ds.length,gap:g.length,thuoc:g.filter(b=>cap(so[b.ma])>=THUOC).length};});
export const thongKe=so=>({gap:TU.filter(t=>so[t.en]).length,thuoc:TU.filter(t=>cap(so[t.en]||0)>=THUOC).length,tong:TU.length});
