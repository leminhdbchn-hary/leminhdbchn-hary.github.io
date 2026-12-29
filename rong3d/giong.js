/* Các giống rồng lai: bảng màu, sừng, cánh, hoa văn và luật di truyền. Tệp này chỉ có dữ liệu và phép tính, không đụng tới 3D.
   Bảy bé gốc là hệ 0..6 (khớp MAU trong rong.js): Cam, Đào, Tím, Đỏ, Ngọc, Biển, Tuyết. Mỗi giống lai mang hai hệ (goc).
   Khi lai, mỗi bên góp ngẫu nhiên một hệ của mình; cặp hệ đó tra bảng CAP ra giống con. Bảng tỉ lệ cho người chơi xem và phép
   gieo quẻ dùng CHUNG hàm tiLe nên con số trên màn luôn là số thật. */
export const HE=['Cam','Đào','Tím','Đỏ','Ngọc','Biển','Tuyết'];
export const BAC=['Thường','Hiếm','Cực hiếm'];
export const SUNG={nai:'sừng nai',xoan:'sừng xoắn',sanho:'sừng san hô',la:'sừng cành lá',hoa:'sừng cành đào',pha:'sừng pha lê',trang:'sừng trăng',set:'sừng tia sét',lua:'mào lửa',vuong:'sừng vương giả'};
export const CANH={doi:'cánh dơi',vay:'cánh vây',la:'cánh lá',buom:'cánh bướm',pha:'cánh pha lê',long:'cánh lông vũ'};
/* than/sang/bung/lua/ngon/kem/sung/mat: như MAU. canhM: [gốc, ngọn] màu cánh. hoa: hoa văn trên da. hat: hạt bay quanh (chỉ giống hiếm) */
export const GIONG=[
  {ten:'Dung Nham',bac:0,goc:[3,0],sungL:'xoan',canhL:'doi',hoa:1,ta:'Vảy đá sẫm, khe nứt rực lửa. Trời lạnh cả bầy hay xúm lại sưởi.',
    than:'#5a3a3e',sang:'#7a4a46',bung:'#ffcf96',lua:'#ff5a1c',ngon:'#ffc23a',kem:'#ffd9a8',sung:'#4a3034',canhM:['#e8431a','#ff9a2e'],mat:['#ffb347','#b8420e','#2a0a04']},
  {ten:'San Hô',bac:0,goc:[5,1],sungL:'sanho',canhL:'vay',hoa:10,ta:'Mang màu nước biển nông và rặng san hô hồng. Thích được tắm nhất nhà.',
    than:'#2fb9c4',sang:'#6fe0d8',bung:'#fff3e6',lua:'#ff6f7d',ngon:'#ffb3a6',kem:'#fff1ea',sung:'#ff8578',canhM:['#ff8a86','#ffd9c4'],mat:['#4fc0c4','#14606a','#04242a']},
  {ten:'Lá Non',bac:0,goc:[4,0],sungL:'la',canhL:'la',hoa:9,ta:'Chồi non mọc ngay trên sừng. Đi tới đâu thơm mùi cỏ tới đó.',
    than:'#8cc63f',sang:'#b9e05c',bung:'#fffbd6',lua:'#3f8f2e',ngon:'#9fd64a',kem:'#fbffe2',sung:'#a9743f',canhM:['#4aa23a','#c4ea6a'],mat:['#9a8a2e','#4f4a10','#1a1804']},
  {ten:'Anh Đào',bac:0,goc:[1,6],sungL:'hoa',canhL:'buom',hoa:4,ta:'Hoa đào nở trên sừng và trên lưng, đúng kiểu ngày Tết.',
    than:'#ffc4d4',sang:'#ffdfe6',bung:'#ffffff',lua:'#f0608e',ngon:'#ffb6cc',kem:'#ffffff',sung:'#9a6a58',canhM:['#ff86ac','#fff0f4'],mat:['#c86a8c','#7a2a4a','#2a0c1a']},
  {ten:'Băng Tinh',bac:0,goc:[6,5],sungL:'pha',canhL:'pha',hoa:6,ta:'Sừng và cánh trong như băng. Hắt hơi một cái là có tuyết.',
    than:'#a9dcf7',sang:'#d8f2ff',bung:'#ffffff',lua:'#4f9fe0',ngon:'#c4ecff',kem:'#f6fdff',sung:'#3fb4f5',canhM:['#4fa8f0','#e4faff'],mat:['#6ac4f0','#1c5a9c','#06203c']},
  {ten:'Mộng Mơ',bac:0,goc:[2,1],sungL:'trang',canhL:'buom',hoa:11,ta:'Nửa hồng nửa tím như trời chập tối. Ngủ nhiều nhất nhà.',
    than:'#b48cf0',sang:'#ffb0dc',bung:'#fff2fb',lua:'#8a5ae0',ngon:'#ff9ed6',kem:'#fff4fd',sung:'#ffe08a',canhM:['#9a6af0','#ffc0ea'],mat:['#c07ae8','#5a2a9c','#1c0a3a']},
  {ten:'Sấm Sét',bac:1,goc:[2,0],sungL:'set',canhL:'doi',hoa:5,hat:'set',ta:'Tia chớp chạy dọc thân, lâu lâu loé sáng một cái.',
    than:'#3f4fae',sang:'#5f74e0',bung:'#fff3c0',lua:'#4a3cc8',ngon:'#ffe14a',kem:'#fff8d8',sung:'#ffd21f',canhM:['#3a48a8','#ffd84a'],mat:['#ffd84a','#b87a08','#2c1a02']},
  {ten:'Cực Quang',bac:1,goc:[4,2],sungL:'nai',canhL:'vay',hoa:3,hat:'sao',ta:'Dải sáng xanh tím trôi chậm trên da, đẹp nhất lúc phòng lên đèn.',
    than:'#1f5f78',sang:'#2f9a96',bung:'#e2fff4',lua:'#4fe0b0',ngon:'#b79aff',kem:'#ecfff8',sung:'#b8f5dc',canhM:['#2fb8a0','#b79aff'],mat:['#5fe8c0','#176a72','#04242c']},
  {ten:'Phượng Lửa',bac:1,goc:[3,1],sungL:'lua',canhL:'long',hoa:12,hat:'lua',ta:'Vảy viền vàng, cánh lông vũ đỏ rực. Dáng đi lúc nào cũng oai.',
    than:'#e0304a',sang:'#ff6a3c',bung:'#fff0cc',lua:'#c4183a',ngon:'#ffb42e',kem:'#fff0cf',sung:'#ffc02e',canhM:['#d8203c','#ffc83a'],mat:['#ffb02e','#a83a0c','#300a04']},
  {ten:'Thiên Hà',bac:1,goc:[2,5],sungL:'trang',canhL:'pha',hoa:2,hat:'sao',ta:'Cả bầu trời đêm nằm trên lưng, sao nhấp nháy thật.',
    than:'#2a2c78',sang:'#4a48b0',bung:'#e4e0ff',lua:'#7a4ae0',ngon:'#ff9ae0',kem:'#ece8ff',sung:'#cfd8ff',canhM:['#3a3498','#e88ae8'],mat:['#a08aff','#3a2a9c','#0c0830']},
  {ten:'Hoàng Kim',bac:2,goc:[0,3],sungL:'vuong',canhL:'long',hoa:7,hat:'sao',ta:'Vàng ròng từ đầu tới đuôi, trán đính hồng ngọc. Cặp nào cũng có thể ra, nhưng hiếm lắm.',
    than:'#f0b02c',sang:'#ffd462',bung:'#fff4d0',lua:'#e08a10',ngon:'#ffe89a',kem:'#fff6da',sung:'#ffc93c',canhM:['#e8a01c','#fff0b0'],mat:['#e83a4a','#8c1024','#2c0408']},
  {ten:'Cầu Vồng',bac:2,goc:[1,5],sungL:'pha',canhL:'long',hoa:8,hat:'sao',ta:'Đủ bảy sắc của bảy bé gốc. Chỉ ra khi cả bố lẫn mẹ đều là rồng lai.',
    than:'#ffb0c8',sang:'#fff0d0',bung:'#ffffff',lua:'#ff7aa8',ngon:'#8ad8ff',kem:'#ffffff',sung:'#ff8ad0',canhM:['#ff9ac0','#9ae0ff'],mat:['#a88aff','#4a5ac8','#101440']},
];
/* cặp hệ → [giống hay ra, giống thỉnh thoảng ra, giống hiếm] */
const CAP={'01':[3,0,8],'02':[5,0,6],'03':[0,2,8],'04':[2,0,7],'05':[1,2,6],'06':[2,4,8],'12':[5,3,9],'13':[0,3,8],'14':[3,2,7],'15':[1,5,9],'16':[3,4,7],
  '23':[0,5,6],'24':[2,5,7],'25':[5,1,9],'26':[5,4,7],'34':[2,0,8],'35':[1,0,6],'36':[4,0,8],'45':[1,2,7],'46':[2,4,7],'56':[4,1,9]};
const LE=[.50,.30,.17],KIM=.03,VONG_=.08,KIM2=.06;
export const CAN_NO=[8,16,24],GIA=10,DU_LON=24,HEN=4;   /* điểm ấp theo độ hiếm, ngọc mỗi lần lai, điểm tối thiểu để làm bố mẹ, số lần xui trước khi chắc chắn ra giống mới */
const heCua=c=>c.g===undefined?[c.m,c.m]:GIONG[c.g].goc;

/* a, b: {m: mã, g: giống (không có = bé gốc)}. coRoi: tập giống đã có; xui: số lần liên tiếp không ra giống mới. Trả về [[giống, xác suất]] từ cao xuống thấp */
export function tiLe(a,b,coRoi=new Set(),xui=0){
  const p=GIONG.map(()=>0),haiLai=a.g!==undefined&&b.g!==undefined,kim=haiLai?KIM2:KIM,vong=haiLai?VONG_:0,con=1-kim-vong;p[10]+=kim;p[11]+=vong;
  for(const x of heCua(a))for(const y of heCua(b)){
    if(x===y){const r=[a,b].filter(c=>c.g!==undefined&&GIONG[c.g].bac<2).map(c=>c.g);   /* trùng hệ: con giống bố hoặc mẹ */
      if(r.length)r.forEach(g=>p[g]+=con/4/r.length);else p[HAI[x]]+=con/4;continue;}
    CAP[x<y?''+x+y:''+y+x].forEach((g,i)=>p[g]+=con/4*LE[i]/.97);}
  if(xui>=HEN&&p.some((v,g)=>v>0&&!coRoi.has(g))){let s=0;p.forEach((v,g)=>{if(coRoi.has(g))p[g]=0;else s+=v;});p.forEach((v,g)=>p[g]=v/s);}
  return p.map((v,g)=>[g,v]).filter(q=>q[1]>0).sort((q,r)=>r[1]-q[1]);
}
const HAI=[0,3,5,0,2,1,4];   /* hai bên cùng một hệ gốc mà không ai là giống thường: ra giống gần hệ đó nhất */
const so=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(Math.min(255,Math.max(0,v))).toString(16).padStart(2,'0')).join('');
export const pha=(a,b,t)=>{const x=so(a),y=so(b);return hex(x.map((v,i)=>v+(y[i]-v)*t));};

/* sinh một bé con. A, B: {m, g, mm: bảng màu đầy đủ của bố mẹ}; ngau: hàm ngẫu nhiên 0..1 */
export function laiGiong(A,B,coRoi,xui,ngau=Math.random){
  let r=ngau(),g=0;const t=tiLe(A,B,coRoi,xui);g=t[t.length-1][0];for(const [k,p] of t){if((r-=p)<0){g=k;break;}}
  const G=GIONG[g],tu=(ten,goc)=>{const x=ngau();const c=x<.20?A:x<.40?B:null,v=c&&c.mm[ten];return v&&v!==goc?[v,c.m]:[goc,-1];};
  const [sungL,tuS]=tu('sungL',G.sungL),[canhL,tuC]=tu('canhL',G.canhL),k=ngau()<.5?A:B;
  /* màu: giữ chất của giống, ngả về màu pha của bố mẹ; vàng kim và cầu vồng ngả rất ít */
  const l=G.bac===2?.08:.24,d={};for(const n of ['than','sang','lua','ngon'])d[n]=pha(G[n],pha(A.mm[n],B.mm[n],.35+.3*ngau()),l*(n==='lua'||n==='ngon'?.7:1));
  return {g,bm:[A.m,B.m],sungL,canhL,tuS,tuC,kieu:k.mm.kieu??k.m,tuK:k.m,mau:d};
}
/* bảng màu đầy đủ của một bé lai để đưa vào MAU */
export const bangMau=c=>({...GIONG[c.g],...c.mau,sungL:c.sungL,canhL:c.canhL,kieu:c.kieu});
