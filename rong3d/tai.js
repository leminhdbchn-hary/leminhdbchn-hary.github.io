/* Tài riêng của từng giống: mỗi tài là vài đợt hạt [hình, kiểu bay, tuỳ chọn] khai trong TAI (giong.js).
   Mỗi đợt là một InstancedMesh nên cả tài chỉ thêm 2–3 lượt vẽ. Hạt luôn quay mặt về máy quay, trừ kiểu "san" nằm trên mặt đất. */
import * as T from './three-lite.js';
const PI=Math.PI,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x),V=(x,y,z)=>new T.Vector3(x,y,z);
const vongT=(g,cs,R=60)=>{const d=g.createRadialGradient(0,0,1,0,0,R);cs.forEach(([t,c])=>d.addColorStop(t,c));g.fillStyle=d;g.beginPath();g.arc(0,0,R,0,7);g.fill();};
const dagiac=(g,n,R,a0=0)=>{g.beginPath();for(let i=0;i<n;i++)g.lineTo(Math.cos(a0+i*2*PI/n)*R,Math.sin(a0+i*2*PI/n)*R);g.closePath();};
const ngoi=(g,R,r,n=5)=>{g.beginPath();for(let i=0;i<n*2;i++){const q=i%2?r:R,a=i*PI/n-PI/2;g.lineTo(Math.cos(a)*q,Math.sin(a)*q);}g.closePath();};
const to=(g,c,v,w=4)=>{g.fillStyle=c;g.fill();if(v){g.strokeStyle=v;g.lineWidth=w;g.lineJoin='round';g.stroke();}};
const giot=(g,k=1)=>{g.beginPath();g.moveTo(0,-54*k);g.bezierCurveTo(34*k,-8*k,42*k,14*k,30*k,36*k);g.bezierCurveTo(16*k,58*k,-16*k,58*k,-30*k,36*k);g.bezierCurveTo(-42*k,14*k,-34*k,-8*k,0,-54*k);g.closePath();};
const timP=g=>{g.beginPath();g.moveTo(0,50);g.bezierCurveTo(-82,-6,-42,-60,0,-22);g.bezierCurveTo(42,-60,82,-6,0,50);g.closePath();};
/* hình vẽ trên ô 128×128, gốc ở giữa. [vẽ, cỡ, sáng rực?, neo: 0 giữa, 1 chân] */
const HINH={
  lua:[g=>vongT(g,[[0,'#fffbe0'],[.35,'#ffc83a'],[.7,'rgba(255,96,20,.75)'],[1,'rgba(200,30,0,0)']]),.62],
  da:[g=>{dagiac(g,7,46,.3);to(g,'#5a3a34','#ff8a2a',9);g.beginPath();g.moveTo(-22,-14);g.lineTo(2,4);g.lineTo(-6,26);g.moveTo(2,4);g.lineTo(26,-6);g.strokeStyle='#ffd04a';g.lineWidth=6;g.stroke();},.34],
  bong:[g=>{vongT(g,[[0,'rgba(255,255,255,.05)'],[.78,'rgba(170,236,255,.35)'],[.93,'rgba(255,190,220,.95)'],[1,'rgba(255,255,255,0)']],58);g.fillStyle='#fff';g.beginPath();g.ellipse(-20,-24,11,7,-.7,0,7);g.fill();},.36],
  la:[g=>{g.beginPath();g.moveTo(0,-56);g.quadraticCurveTo(44,-6,0,56);g.quadraticCurveTo(-44,-6,0,-56);to(g,'#8fd04a','#4f9a2e',5);g.beginPath();g.moveTo(0,-40);g.lineTo(0,50);g.stroke();},.30],
  hoa:[g=>{for(let i=0;i<5;i++){g.save();g.rotate(i*2*PI/5);g.beginPath();g.ellipse(0,-30,19,28,0,0,7);to(g,'#ffb4cc','#ff7aa4',3);g.restore();}g.beginPath();g.arc(0,0,11,0,7);to(g,'#ffd84a');},.26],
  tuyet:[g=>{g.strokeStyle='#ffffff';g.lineCap='round';g.lineWidth=9;g.shadowColor='#5ab0f0';g.shadowBlur=9;for(let i=0;i<6;i++){g.save();g.rotate(i*PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-50);g.moveTo(0,-30);g.lineTo(15,-44);g.moveTo(0,-30);g.lineTo(-15,-44);g.stroke();g.restore();}},.27],
  bang:[g=>{for(const [x,h,w] of [[-26,62,20],[24,76,22],[0,116,28]]){g.beginPath();g.moveTo(x-w/2,62);g.lineTo(x-w*.42,62-h*.7);g.lineTo(x,62-h);g.lineTo(x+w*.42,62-h*.7);g.lineTo(x+w/2,62);g.closePath();to(g,'#9fe0ff','#e8fbff',4);g.beginPath();g.moveTo(x,62-h);g.lineTo(x,62);g.lineWidth=2;g.stroke();}},1.0,0,1],
  trang:[g=>{g.beginPath();g.arc(0,0,50,.7,5.6);g.arc(22,-8,38,5.2,1.2,true);g.closePath();to(g,'#ffe48a','#fff8d8',4);},.36],
  sao:[g=>{vongT(g,[[0,'rgba(255,240,150,.95)'],[.4,'rgba(255,224,120,.35)'],[1,'rgba(255,220,120,0)']],62);ngoi(g,42,12,4);to(g,'#ffe06a','#fff8d0',3);},.36],
  set:[g=>{g.beginPath();[[8,-62],[-22,-14],[0,-10],[-18,22],[4,24],[-8,62],[30,8],[8,6],[26,-24],[6,-24],[22,-62]].forEach(p=>g.lineTo(...p));g.closePath();g.shadowColor='#ffd21f';g.shadowBlur=10;to(g,'#fff9c4','#ffcf1f',5);},1.5,0,1],
  dai:[g=>{const d=g.createLinearGradient(0,-62,0,62);d.addColorStop(0,'rgba(255,255,255,0)');d.addColorStop(.5,'rgba(255,255,255,.62)');d.addColorStop(1,'rgba(255,255,255,0)');for(let x=-60;x<60;x++){g.globalAlpha=Math.pow(1-Math.abs(x)/60,1.5);g.fillStyle=d;g.fillRect(x,-62,1.4,124);}},1.0,0,1],
  long:[g=>{g.beginPath();g.moveTo(0,58);g.quadraticCurveTo(-34,0,0,-58);g.quadraticCurveTo(34,0,0,58);to(g,'#ff5a2a','#ffc83a',6);g.beginPath();g.moveTo(0,-34);g.lineTo(0,60);g.stroke();},.36],
  bang2:[g=>{const d=g.createLinearGradient(-60,0,48,0);d.addColorStop(0,'rgba(150,120,255,0)');d.addColorStop(1,'rgba(255,240,255,.95)');g.fillStyle=d;g.beginPath();g.moveTo(-62,0);g.lineTo(44,-11);g.lineTo(44,11);g.fill();g.save();g.translate(44,0);ngoi(g,20,8);to(g,'#fff6c4');g.restore();},1.2],
  thoi:[g=>{g.beginPath();g.moveTo(-54,-8);g.quadraticCurveTo(-36,8,-24,-4);g.quadraticCurveTo(0,-44,24,-4);g.quadraticCurveTo(36,8,54,-8);g.quadraticCurveTo(48,36,0,36);g.quadraticCurveTo(-48,36,-54,-8);to(g,'#ffc82e','#c87a10',5);g.beginPath();g.ellipse(0,-10,20,9,0,0,7);g.fillStyle='#fff0a0';g.fill();},.42],
  mau:[g=>{['#ff7a7a','#ffb05a','#ffe66a','#8ae08a','#6ac8ff','#7a90ff','#c48aff'].forEach((c,i)=>{g.fillStyle=c;g.globalAlpha=.88;g.fillRect(-64,-56+i*16,128,16.6);});},.5],
  keo:[g=>{for(const s of [-1,1]){g.beginPath();g.moveTo(s*24,0);g.lineTo(s*58,-22);g.lineTo(s*58,22);g.closePath();to(g,'#ffffff','#ffffff',2);}g.beginPath();g.arc(0,0,31,0,7);to(g,'#ffffff');g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=8;for(let i=-1;i<2;i++){g.beginPath();g.arc(i*20-34,0,34,-.75,.75);g.stroke();}},.30],
  hat:[g=>{giot(g,.8);to(g,'#2a1812','#6a4430',4);},.16],
  duahau:[g=>{g.beginPath();g.arc(0,-26,58,.15,PI-.15);g.closePath();to(g,'#ff5a5f');g.beginPath();g.arc(0,-26,55,.2,PI-.2);g.strokeStyle='#3f9a3c';g.lineWidth=9;g.stroke();g.fillStyle='#2a1812';for(const [x,y] of [[-22,-6],[0,-8],[22,-6],[-10,10],[11,10]]){g.beginPath();g.ellipse(x,y,3.5,6,0,0,7);g.fill();}},.44],
  mat:[g=>{dagiac(g,6,50,PI/6);g.globalAlpha=.92;to(g,'#ffb820','#ffe68a',8);g.globalAlpha=1;g.fillStyle='#fff3c0';g.beginPath();g.ellipse(-14,-20,12,7,-.5,0,7);g.fill();},.32],
  banh:[g=>{g.beginPath();g.roundRect(-46,-46,92,92,12);to(g,'#4f8a34','#2f5f22',5);g.strokeStyle='#ffeeb0';g.lineWidth=7;for(const q of [-18,18]){g.beginPath();g.moveTo(q,-46);g.lineTo(q,46);g.moveTo(-46,q);g.lineTo(46,q);g.stroke();}},.42],
  khien:[g=>{dagiac(g,6,56,PI/6);const d=g.createRadialGradient(0,0,8,0,0,58);d.addColorStop(0,'rgba(140,255,200,.10)');d.addColorStop(1,'rgba(90,240,170,.62)');g.fillStyle=d;g.fill();g.strokeStyle='#e4fff0';g.lineWidth=5;g.stroke();},.62],
  sua:[g=>{giot(g,.92);to(g,'#ffffff','#c4dcf4',5);},.24],
  may:[g=>{for(const [x,y,q] of [[-30,10,26],[0,-6,34],[32,8,28],[8,20,26],[-14,20,24]]){g.beginPath();g.arc(x,y,q,0,7);g.fillStyle='#ffffff';g.fill();}},1.5],
  nuoc:[g=>{giot(g,.9);const d=g.createLinearGradient(0,-50,0,50);d.addColorStop(0,'#d8f6ff');d.addColorStop(1,'#3aa8f0');g.fillStyle=d;g.fill();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(-10,14,6,12,.3,0,7);g.fill();},.20],
  song:[g=>{g.beginPath();g.moveTo(-58,62);g.quadraticCurveTo(-46,-46,22,-44);g.quadraticCurveTo(52,-38,46,-10);g.quadraticCurveTo(34,-26,16,-14);g.quadraticCurveTo(0,6,58,62);g.closePath();to(g,'#3f9ff0','#eafaff',8);},.85,0,1],
  gai:[g=>{g.beginPath();g.moveTo(-34,62);g.lineTo(-8,-60);g.lineTo(12,-20);g.lineTo(34,62);g.closePath();to(g,'#9a6238','#e8b878',6);},.85,0,1],
  congm:[g=>{g.strokeStyle='#4ac890';g.lineWidth=5;g.beginPath();g.moveTo(0,62);g.lineTo(0,-10);g.stroke();for(const [x,y,c] of [[27,38,'#3fcf8c'],[19,26,'#ffc62e'],[11,15,'#1f3ac4']]){g.beginPath();g.ellipse(0,-26,x,y*.92,0,0,7);g.fillStyle=c;g.fill();}},1.75,0,1],
  khoi:[g=>vongT(g,[[0,'rgba(150,80,220,.75)'],[.5,'rgba(110,50,180,.45)'],[1,'rgba(80,30,150,0)']]),1.0],
  doi:[g=>{g.beginPath();g.moveTo(0,-14);g.lineTo(8,-26);g.lineTo(12,-10);g.quadraticCurveTo(34,-34,60,-20);g.quadraticCurveTo(48,-8,48,10);g.quadraticCurveTo(34,0,26,14);g.quadraticCurveTo(12,6,0,24);g.quadraticCurveTo(-12,6,-26,14);g.quadraticCurveTo(-34,0,-48,10);g.quadraticCurveTo(-48,-8,-60,-20);g.quadraticCurveTo(-34,-34,-12,-10);g.lineTo(-8,-26);g.closePath();to(g,'#4a1f8a','#b87aff',4);},.42],
  den:[g=>{vongT(g,[[0,'rgba(255,190,90,.7)'],[1,'rgba(255,150,50,0)']],62);g.beginPath();g.moveTo(-26,-34);g.quadraticCurveTo(-36,10,-20,34);g.lineTo(20,34);g.quadraticCurveTo(36,10,26,-34);g.quadraticCurveTo(0,-46,-26,-34);const d=g.createLinearGradient(0,-40,0,36);d.addColorStop(0,'#ff7a2e');d.addColorStop(1,'#fff0a0');g.fillStyle=d;g.fill();g.fillStyle='#b8401a';g.fillRect(-20,32,40,5);},.62],
  pha:[g=>{for(const [x,h,w,c] of [[-26,66,22,'#a86af4'],[26,78,24,'#8f4af0'],[0,120,32,'#b98aff']]){g.beginPath();g.moveTo(x-w/2,62);g.lineTo(x-w/2,62-h*.75);g.lineTo(x,62-h);g.lineTo(x+w/2,62-h*.75);g.lineTo(x+w/2,62);g.closePath();to(g,c,'#f0dcff',4);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-w*.32,62-h*.74,w*.26,h*.72);}},1.05,0,1],
  tim:[g=>{timP(g);to(g,'#ff86b8','#ffffff',5);},.30],
  lam:[g=>{const d=g.createRadialGradient(0,14,4,0,6,56);d.addColorStop(0,'#f0ffff');d.addColorStop(.45,'#4ac0ff');d.addColorStop(1,'rgba(30,80,255,.1)');giot(g,1.05);g.fillStyle=d;g.fill();},.46],
  xu:[g=>{g.beginPath();g.arc(0,0,50,0,7);to(g,'#ffcb2e','#c87f12',8);g.beginPath();g.arc(0,0,37,0,7);g.strokeStyle='#ffef9a';g.lineWidth=5;g.stroke();g.fillStyle='#b8501a';g.fillRect(-12,-12,24,24);},.30],
  amduong:[g=>{g.beginPath();g.arc(0,0,60,0,7);g.fillStyle='#fff';g.fill();g.fillStyle='#1c1c26';g.beginPath();g.arc(0,0,60,PI/2,PI*1.5);g.arc(0,-30,30,-PI/2,PI/2);g.arc(0,30,30,-PI/2,PI/2,true);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,30,9,0,7);g.fill();g.fillStyle='#1c1c26';g.beginPath();g.arc(0,-30,9,0,7);g.fill();g.beginPath();g.arc(0,0,60,0,7);g.strokeStyle='#c8c8d8';g.lineWidth=4;g.stroke();},3.6],
  den2:[g=>vongT(g,[[0,'#2a2a38'],[.6,'rgba(30,30,44,.8)'],[1,'rgba(20,20,30,0)']],56),.40],
};
const MAU_KEO=['#ff7a9c','#ffd04a','#7ad4f4','#a8e07a','#c89aff'].map(c=>new T.Color(c)),kho={};
const hinh=(ten,troi)=>kho[ten]??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);HINH[ten][0](g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;})();
export const DAI_TAI=4.6;   /* giây hạt còn bay sau khi tung */
/* s: cảnh, cam: máy quay, dat: cao độ mặt đất. Trả về {tung(dợt hạt, chỗ đứng), update(dt), xong} */
export function taoTai(s,cam,dat){
  const dang=[],o=new T.Object3D(),loe=new T.Sprite(new T.SpriteMaterial({map:null,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,blending:T.AdditiveBlending}));
  {const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,1,32,32,32);d.addColorStop(0,'#fff');d.addColorStop(.4,'rgba(255,255,255,.4)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,64,64);loe.material.map=new T.CanvasTexture(c);}
  loe.visible=false;s.add(loe);let sang=9;const o2=new T.Color();
  function dot([ten,kieu,op],b){
    const [,co,rucro,neo]=HINH[ten],n=kieu==='phao'?op.n*14:op.n||24,geo=new T.PlaneGeometry(1,1);if(neo)geo.translate(0,.48,0);if(kieu==='san')geo.rotateX(-PI/2);
    const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map:hinh(ten),transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:rucro?T.AdditiveBlending:T.NormalBlending}),n);m.frustumCulled=false;m.renderOrder=kieu==='san'?-4:6;s.add(m);
    const h=[...Array(n)].map((_,i)=>({a:Math.random(),b:Math.random(),c:Math.random(),i}));
    if(ten==='keo')h.forEach(q=>m.setColorAt(q.i,MAU_KEO[q.i%5]));if(ten==='dai')h.forEach(q=>m.setColorAt(q.i,o2.setHSL(.38+.42*q.i/n,.85,.6)));
    dang.push({m,h,kieu,op,n,co:co*(op.c||1),b,t:0,ten});
  }
  /* vị trí, cỡ (0 = ẩn), góc xoay, kéo cao của hạt q ở giây t */
  const P=V(0,0,0);let K=0,R_=0,sy=1;
  function dat1(d,q){
    const {t,n,op,b}=d,i=q.i,u=i/n,O=b.goc,k=b.k,g=op.g??2,cuoi=clamp((DAI_TAI-t)/.6,0,1);K=0;R_=0;sy=1;
    switch(d.kieu){
      case 'phun':{const t0=.1+u*1.9,a=t-t0;if(a<0)return;if(!q.p){q.p=b.mieng();q.h=b.huong().multiplyScalar(op.v||3.2);q.h.x+=(q.a-.5)*1.1;q.h.y+=(q.b-.3)*1.1;q.h.z+=(q.c-.5)*.9;}const T_=op.T||1.3;P.copy(q.p).addScaledVector(q.h,a*(1-.18*a));P.y-=g*.5*a*a*(g>0?1:1);if(P.y<dat+.06)P.y=dat+.06;K=(.45+1.0*Math.min(1,a*1.6))*(1-smooth(clamp((a-T_*.65)/(T_*.35),0,1)));R_=q.a*6+a*2;return;}
      case 'mua':{const t0=u*1.7,a=t-t0;if(a<0)return;const y0=4.7,v=g<1?1.35:.9,y=y0-v*a-(g<1?0:.5*g*a*a),x=(q.a-.5)*4.7,z=(q.b-.5)*3.4+1.0;P.set(x+(g<1?.32*Math.sin(a*2.2+i):0),Math.max(y,dat+.05+.10*q.c),z);const roi=y<dat+.1;K=cuoi*Math.min(1,a*5);if(roi)q.nam??=t;R_=q.a*6+(q.nam??t)*(g<1?1.1:2.6)*(i%2?1:-1);if(d.ten==='nuoc'&&roi){K=clamp(1-(t-q.nam)*6,0,1);R_=0;}if(d.ten==='nuoc'&&!roi)R_=0;return;}
      case 'xoan':{const h=2.7*((u+t*.42)%1),a=t*4.4+i*2.4,R=(op.R||1.15)*(.62+.28*h)*(.55+.9*k);P.set(O.x+Math.cos(a)*R,dat+.1+h,O.z+Math.sin(a)*R);K=Math.sin(PI*clamp(h/2.7,0,1))*cuoi*Math.min(1,t*2)*1.15;R_=d.ten==='nuoc'||d.ten==='lua'?0:a;return;}
      case 'tru':{const a=u*2*PI+.3,R=1.15+.9*k+.25*q.a,t0=.25+.55*Math.abs(((i*5)%n)/n),e=clamp((t-t0)/.35,0,1);P.set(O.x+Math.cos(a)*R*1.12,dat-.03,O.z+Math.sin(a)*R*.86);K=(.62+.5*q.b)*cuoi;sy=e?smooth(e)*(1+.18*Math.sin(clamp((t-t0-.3)*9,0,PI*2))*Math.exp(-3*Math.max(0,t-t0-.3))):0;if(!sy)K=0;R_=(q.c-.5)*.35-Math.cos(a)*.16;if(d.ten==='thoi'){R_=0;P.y+=.16;}return;}
      case 'bay':{const T_=op.T||2.4,t0=u*1.7,a=t-t0;if(a<0||a>T_)return;const e=a/T_;P.set(O.x+(q.a-.5)*3.6+.22*Math.sin(a*2.3+i),dat+.5+q.b*.8+a*(.75+.35*q.c),O.z+(q.c-.55)*2.2);K=Math.sin(PI*Math.min(1,e*1.05+.02))*1.15;R_=.32*Math.sin(a*2+i);if(d.ten==='doi'){P.x+=(i%2?1:-1)*a*1.1;sy=.6+.5*Math.abs(Math.sin(a*11+i));}return;}
      case 'giang':{const L=Math.floor(clamp((t-.35)/.62,0,2)),a=t-.35-L*.62;if(a<0||a>.34)return;const m_=i%Math.max(1,Math.ceil(n/3));if(Math.floor(i/Math.ceil(n/3))!==L)return;P.set(O.x+[-1.35,1.4,.1][L]+(m_-.8)*.42,dat+m_*.05,O.z+[-.2,.3,-1.0][L]);K=(1+.5*(m_===0))*(Math.sin(a*70)>-.4?1:.35)*(1-clamp((a-.22)/.12,0,1));sy=2.1;R_=(q.a-.5)*.25;return;}
      case 'toa':{const t0=.45,a=t-t0;if(a<0||a>1.7)return;const g1=i*2.399,e=1-Math.exp(-a*2.6),R=2.0*e*(.7+.5*q.a);P.set(O.x+Math.cos(g1)*R,O.y+.9*k+Math.sin(g1)*R*.7*(.5+.5*q.b)+.2*a,O.z+.3+.5*(q.c-.5));if(P.y<dat+.1)P.y=dat+.1;K=(1-smooth(clamp((a-.7)/1.0,0,1)))*Math.min(1,a*8);R_=-g1+PI/2+(d.ten==='long'?PI/2:a*2);if(d.ten==='long')R_=g1-PI/2;return;}
      case 'rem':{const x=(u-.5)*5.6,e=smooth(clamp((t-u*.8)/.7,0,1));P.set(x,dat+.35+.28*Math.sin(x*1.5+t*1.6),-1.2+.30*Math.sin(x*2+t));K=e*cuoi;sy=2.7+.55*Math.sin(x*2.4+t*2.2);R_=.07*Math.sin(x+t);return;}
      case 'chem':{const t0=.15+u*2.2,a=(t-t0)/.62;if(a<0||a>1)return;P.set(lerp(-3.0,2.6,a)+(q.a-.5)*2,lerp(5.0,1.9,a)+(q.b-.5)*1.6,-.6+q.c*1.6);K=Math.sin(PI*a)*1.15;R_=-.52;return;}
      case 'phao':{const j=Math.floor(i/14),v=i%14,t0=.35+j*.42,a=t-t0;if(a<0||a>1.3)return;const g1=v/14*2*PI+j,e=1-Math.exp(-a*3.2),cx=(j%2?1:-1)*(.5+.45*j),cy=2.9+.35*((j*7)%3);P.set(cx+Math.cos(g1)*e*(d.ten==='duahau'?.9:1.05),cy+Math.sin(g1)*e*1.0-.5*a*a,.2);K=(1-smooth(clamp((a-.55)/.7,0,1)))*(d.ten==='duahau'?.75:1);R_=g1+a;return;}
      case 'cau':{const e=smooth(clamp(t/1.7,0,1)),a=PI*(1-u);if(u>e)return;const R=2.5;P.set(Math.cos(a)*R,dat+Math.sin(a)*R*1.12,-.9);K=cuoi*Math.min(1,(e-u)*8+.2);d.keo=.36;R_=a-PI/2;sy=1.5;return;}
      case 'vong':{const e=1-Math.exp(-Math.max(0,t-.3)*1.9),a=u*2*PI;if(t<.3)return;const R=.5+2.1*e;P.set(O.x+Math.cos(a)*R,dat+.12+.55*Math.sin(PI*clamp((t-.3)/1.1,0,1)),O.z+Math.sin(a)*R*.72);K=(1-smooth(clamp((t-1.5)/.9,0,1)))*1.25;R_=d.ten==='song'?0:Math.cos(a)*-.4;return;}
      case 'khien':{const y=(i%3)/2,a=(i-(i%3))/n*2*PI+(i%3)*.52+t*.55,R=(1.35+.35*k)*Math.cos(y*.95),e=clamp((t-.1-u*.7)/.3,0,1);P.set(O.x+Math.cos(a)*R,dat+.42+y*(1.15+.8*k),O.z+Math.sin(a)*R*.85);K=smooth(e)*cuoi*(1+.07*Math.sin(t*5+i));return;}
      case 'tran':{const e=smooth(clamp(t/.9,0,1));P.set((u-.45)*5.4+.15*Math.sin(t+i),4.35+.25*(i%2)+(1-e)*1.4,-.2+.3*(i%3));K=e*cuoi*(.85+.35*q.a);return;}
      case 'quat':{const L=i%3,m_=Math.floor(i/3),w=Math.ceil(n/3),e=smooth(clamp((t-.15)/.9,0,1)),a=lerp(0,lerp(-1.42,1.42,w<2?.5:m_/(w-1)+(L-1)*.04),e);P.set(O.x-Math.sin(a)*-.15,O.y+.45*k,O.z-.75-.06*L);K=cuoi*(1.18-.22*L)*(.55+.45*e)*(.85+.45*k)*(1+.02*Math.sin(t*6+i));R_=-a;return;}
      case 'quay':{const a=u*2*PI+t*2.7+(d.ten==='sao'?PI/n:0),R=1.0+.75*k;P.set(O.x+Math.cos(a)*R*1.1,O.y+.75*k+.35+.22*Math.sin(t*2+i),O.z+Math.sin(a)*R*.75);K=Math.min(1,t*2.5)*cuoi*1.1;R_=0;return;}
      case 'san':P.set(O.x,dat+.012,O.z);K=smooth(clamp(t/.6,0,1))*cuoi;R_=t*1.7;return;
    }}
  return {
    /* b: {goc: V chân bé, k: cỡ, mieng(), huong()} */
    tung(ds,b,anh){ds.forEach(x=>dot(x,b));loe.material.color.set(anh);loe.position.copy(b.goc).add(V(0,.9*b.k,-.35));sang=0;},
    get dang(){return dang.length>0;},
    don(){dang.forEach(d=>{s.remove(d.m);d.m.geometry.dispose();d.m.material.dispose();d.m.dispose?.();});dang.length=0;},
    update(dt){
      sang+=dt;loe.visible=sang<1.1;if(loe.visible){const e=sang/1.1;loe.scale.setScalar(1.5+5*Math.sqrt(e));loe.material.opacity=.75*Math.pow(1-e,1.6);}
      for(let j=dang.length-1;j>=0;j--){const d=dang[j];d.t+=dt;if(d.t>DAI_TAI){s.remove(d.m);d.m.geometry.dispose();d.m.material.dispose();d.m.dispose?.();dang.splice(j,1);continue;}
        for(const q of d.h){dat1(d,q);const c=K*d.co;o.position.copy(P);if(d.kieu==='san')o.rotation.set(0,R_,0);else{o.quaternion.copy(cam.quaternion);o.rotateZ(R_);}
          if(c<=.001)o.scale.setScalar(.00001);else o.scale.set(d.keo?c*d.keo*1.7:c,c*sy,d.kieu==='san'?c:1);o.updateMatrix();d.m.setMatrixAt(q.i,o.matrix);}
        d.m.instanceMatrix.needsUpdate=true;}
    }};
}
