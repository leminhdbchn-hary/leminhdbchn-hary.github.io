/* Luật lai giống (rong3d/giong.js): tổng tỉ lệ = 1, giống nào cũng săn được, gieo thật khớp bảng tỉ lệ, gen hợp lệ. Chạy: node tests/laigiong.js */
(async()=>{
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'../rong3d/giong.js'),'utf8');
const G=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
let loi=0;const dung=(t,ok)=>{console.log((ok?'✓ ':'✗ ')+t);if(!ok)loi++;};
const goc=[...Array(7)].map((_,m)=>({m})),lai=G.GIONG.map((_,g)=>({m:7+g,g})),het=[...goc,...lai],tong=t=>t.reduce((s,x)=>s+x[1],0);
let ok=true;for(const a of het)for(const b of het)if(a!==b&&Math.abs(tong(G.tiLe(a,b))-1)>1e-9)ok=false;dung('mọi cặp có tổng tỉ lệ bằng 100%',ok);
const N_=G.GIONG.length,LAI=[11,25,26,27,29];dung('đủ 30 giống, mỗi giống một tài và một dáng hợp lệ',N_===30&&G.TAI.length===30&&new Set(G.TAI.map(t=>t.ten)).size===30&&G.GIONG.every(x=>G.SUNG[x.sungL]&&G.CANH[x.canhL]&&(!x.dang||G.DANG_TEN[x.dang])));
const ra=new Set();for(const a of goc)for(const b of goc)if(a!==b)G.tiLe(a,b).forEach(([g])=>ra.add(g));dung('bé gốc ra được 25 giống, 5 giống cực hiếm phải lai hai lần',ra.size===25&&LAI.every(g=>!ra.has(g)));
const ra2=new Set();for(const a of lai)for(const b of lai)if(a!==b)G.tiLe(a,b).forEach(([g])=>ra2.add(g));dung('rồng lai với nhau ra đủ 5 giống còn lại',LAI.every(g=>ra2.has(g)));
let k2=true;G.GIONG.forEach((x,i)=>{if(x.bac===2)return;let co=false;for(const a of goc)for(const b of goc)if(a!==b&&G.tiLe(a,b).some(([g,p])=>g===i&&p>.03))co=true;if(!co)k2=false;});dung('giống thường và hiếm đều săn được từ bé gốc (trên 3%)',k2);
const x=G.tiLe({m:0},{m:3},new Set([0,13]),1);dung('trùng một lần thì lần sau chắc chắn ra giống mới',x.every(([g])=>![0,13].includes(g))&&Math.abs(tong(x)-1)<1e-9);
let k3=true;for(const thieu of LAI.concat([10,3])){const co=new Set(G.GIONG.map((_,g)=>g).filter(g=>g!==thieu)),t=G.tiLe({m:0},{m:1},co,1);if(t.length!==1||t[0][0]!==thieu)k3=false;}dung('chỉ còn một giống thì vẫn chắc chắn ra được',k3);
const mm=(m,g,pk={})=>({m,g,pk,mm:{than:'#ff8f1f',sang:'#ffb52e',lua:'#f23a1a',ngon:'#ff9430',...(g!==undefined?{sungL:G.GIONG[g].sungL,canhL:G.GIONG[g].canhL,kieu:2}:{})}}),A=mm(7,0,{dau:'nonla',co:'no'}),B=mm(12,5,{dau:'len'}),dem={},N=40000;let gen=true,keS=0,non=0,len=0,moi=0;
for(let i=0;i<N;i++){const c=G.laiGiong(A,B,new Set(),0);dem[c.g]=(dem[c.g]||0)+1;const m=G.bangMau({m:99,...c});if(!G.SUNG[c.sungL]||!G.CANH[c.canhL]||!/^#[0-9a-f]{6}$/.test(m.than)||!(c.kieu>=0&&c.kieu<7))gen=false;if(c.tuS>=0)keS++;for(const o in c.pk)if(G.PK[c.pk[o]]?.o!==o)gen=false;if(c.pk.dau==='nonla')non++;if(c.pk.dau==='len')len++;if(c.moi.length)moi++;}
dung('gen của con luôn hợp lệ',gen);dung('con có lúc mang sừng của bố mẹ',keS>N*.15&&keS<N*.45);dung('con thừa hưởng phụ kiện của cả bố lẫn mẹ, thỉnh thoảng sinh kèm món mới',non/N>.3&&len/N>.3&&moi/N>.2&&moi/N<.6);
dung('gieo thật khớp bảng tỉ lệ',G.tiLe(A,B).every(([g,p])=>Math.abs((dem[g]||0)/N-p)<.012));
/* nhịp chơi: người chơi thật thu ngọc mỗi ngày, đủ ngọc thì ghép một cặp bất kỳ. Đo số ngày giữa hai giống mới (tính theo ngày trứng nở) */
const s_=fs.readFileSync(path.join(__dirname,'../nuoirong.js'),'utf8'),GIA=JSON.parse(s_.match(/GIA=(\[\d+,\d+\])/)[1])[1];
function choi(nghiMay,phuThem,tran=0){const be=[...Array(7)].map((_,m)=>({m,no:0})),co=new Set(),cho=[],ngayMoi=[];let ngoc=10,xui=0,chuoi=0,so=7,mo=0;
  for(let d=1;d<400&&co.size<30;d++){for(let i=cho.length-1;i>=0;i--)if(cho[i].no<=d){const c=cho.splice(i,1)[0];if(!co.has(c.g)){co.add(c.g);ngayMoi.push(d);}be.push(c);}
    const vao=Math.random()>=nghiMay/2;mo=vao?mo+1:0;if(vao)ngoc+=Math.min(3,mo)+(mo%7?0:5)+tran;if(vao&&Math.random()>=nghiMay/2){ngoc+=3+(Math.random()<.7?1:0)+(Math.random()<.5?1:0)+(Math.random()<.7?2:0);if(++chuoi%7===0)ngoc+=10;}else chuoi=0;
    if(phuThem){if(d%7===0)ngoc+=10;if(d%30===5)ngoc+=20;if(d%30===0&&Math.random()<.5)ngoc+=20;}
    while(ngoc>=GIA&&cho.length<6){const ds=be.filter(b=>d-b.no>=3||b.m<7),a=ds[Math.floor(Math.random()*ds.length)];let b;do b=ds[Math.floor(Math.random()*ds.length)];while(b===a);
      const biet=new Set([...co,...cho.map(c=>c.g)]);let r=Math.random(),g=0;for(const [k,p] of G.tiLe(a,b,biet,xui)){g=k;if((r-=p)<0)break;}xui=biet.has(g)?xui+1:0;ngoc-=GIA;cho.push({m:so++,g,no:d+G.NGAY_NO[G.GIONG[g].bac]});}}
  return ngayMoi;}
const do_=(ten,nghi,them,tran,tbMax)=>{const M=2000,tb=[0,0,0],dem_=[0,0,0],k=[];let xong=0,s90=[];for(let i=0;i<M;i++){const n=choi(nghi,them,tran);xong+=n[n.length-1]/M;n.forEach((d,i)=>{const q=d-(i?n[i-1]:0),h=Math.min(2,Math.floor(i/10));tb[h]+=q;dem_[h]++;k.push(q);});}
  k.sort((a,b)=>a-b);const t=tb.map((x,i)=>x/dem_[i]),q9=k[Math.floor(k.length*.9)],c3=k.filter(x=>x<=3).length/k.length;console.log(`  ${ten}: trung bình ${t.map(x=>x.toFixed(1)).join(' / ')} ngày (10 giống đầu / giữa / cuối), ${(c3*100).toFixed(0)}% trong 3 ngày, 90% trong ${q9} ngày, đủ 30 giống sau ${xong.toFixed(0)} ngày`);dung(ten+' có giống mới trung bình không quá '+tbMax+' ngày, kể cả lúc cuối',t.every(x=>x<=tbMax));};
do_('ghi sổ đều, không đấu',0,true,0,3.2);do_('ghi sổ đều, thắng 3 trận mỗi ngày',0,true,3,3);do_('ghi sổ đều, thắng đủ 10 trận',0,true,10,3);do_('bỏ khoảng 1/4 số ngày, thắng 3 trận',.25,true,3,3.7);
console.log(loi?loi+' lỗi':'Đạt hết');process.exit(loi?1:0);
})();
