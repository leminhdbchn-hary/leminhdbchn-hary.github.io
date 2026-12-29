/* Sừng, cánh, hoa văn da và hạt bay của các giống rồng lai (bảng giống: giong.js). Bảy bé gốc không dùng tệp này trừ hàm rỗng. */
import * as T from './three-lite.js';
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp;

/* ---------- Khối dựng ---------- */
/* ống uốn theo các điểm, bán kính r(t), đầu bo tròn */
function ong(ds,r,n=26,m=12,go=0,mau){
  const c=new T.CatmullRomCurve3(ds.map(p=>V(...p)),false,'centripetal'),f=c.computeFrenetFrames(n),p=[],ix=[],C=[],c0=mau&&new T.Color(mau[0]),c1=mau&&new T.Color(mau[1]),cq=new T.Color();
  for(let i=0;i<=n;i++){const t=i/n,q=c.getPointAt(t),R=r(t)*(t>.9?Math.sqrt(Math.max(0,1-Math.pow((t-.9)/.1,2))):1)*(1+go*Math.abs(Math.sin(t*PI*11)));if(mau){cq.copy(c0).lerp(c1,t*t).multiplyScalar(go?.72+.36*Math.abs(Math.sin(t*PI*11)):1);for(let j=0;j<m;j++)C.push(cq.r,cq.g,cq.b);}
    for(let j=0;j<m;j++){const a=j/m*2*PI;q.toArray(p,p.length);const k=p.length-3,N=f.normals[i],B=f.binormals[i];p[k]+=(N.x*Math.cos(a)+B.x*Math.sin(a))*R;p[k+1]+=(N.y*Math.cos(a)+B.y*Math.sin(a))*R;p[k+2]+=(N.z*Math.cos(a)+B.z*Math.sin(a))*R;}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;ix.push(a,a+m,b,b,a+m,b+m);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(mau)g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();return g;}
/* gộp nhiều khối [hình, màu] thành một, màu nằm trong đỉnh */
function gop(ds){const P=[],N=[],C=[],I=[];for(const [g,mau] of ds){const o=P.length/3,n=g.attributes.position.count,c=mau&&new T.Color(mau);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);
    if(g.attributes.color)C.push(...g.attributes.color.array);else for(let i=0;i<n;i++)C.push(c.r,c.g,c.b);
    if(g.index)for(const i of g.index.array)I.push(i+o);else for(let i=0;i<n;i++)I.push(i+o);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g;}
const dat=(g,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz)));return g;};

/* ---------- Sừng: toạ độ tính từ chân sừng, x ra ngoài (s = -1 trái, 1 phải), y lên, z ra trước ---------- */
const LA='#7cc43c',HOA='#ff8fb4';
/* chiếc lá / cánh hoa nhỏ mập */
const laNho=(x,y,z,rz,k,s)=>dat(new T.SphereGeometry(1,12,8),s*x,y,z,0,s*.3,s*rz,.17*k,.075*k,.035*k);
function boHoa(x,y,z,k,s){const r=[];for(let i=0;i<5;i++){const a=i*2*PI/5+PI/2;r.push([dat(new T.SphereGeometry(1,10,8),s*x+Math.cos(a)*.075*k,y+Math.sin(a)*.075*k,z,0,0,a,.072*k,.056*k,.028*k),i%2?HOA:'#ffb4cc']);}r.push([dat(new T.SphereGeometry(.036*k,10,8),s*x,y,z+.03*k),'#ffd84a']);return r;}
const canhCay=(s,m)=>[[ong([[0,0,0],[s*.13,.20,-.03],[s*.28,.42,-.06],[s*.34,.66,-.08],[s*.30,.88,-.05]],t=>lerp(.15,.085,t)),m],[ong([[s*.20,.30,-.05],[s*.40,.34,.03],[s*.56,.46,.06]],t=>lerp(.09,.060,t),14),m]];
const SUNGF={
  xoan(s,m){const p=[];for(let i=0;i<=34;i++){const t=i/34,a=PI*1.05-t*2*PI*1.36,R=lerp(.40,.03,Math.pow(t,.85)),u=.36+Math.cos(a)*R,v=Math.sin(a)*R;p.push([s*u,v+.06,.02+.42*Math.min(1,t*2.2)-u*.10+t*.12]);}return gop([[ong(p,t=>lerp(.185,.055,t),84,12,.20,[m,'#ffb35a']),null]]);},
  sanho(s,m){const b=(x,y,z,r)=>[dat(new T.SphereGeometry(r,12,10),s*x,y,z),'#ffe2d4'],o=(d,a,c)=>[ong(d.map(q=>[s*q[0],q[1],q[2]]),t=>lerp(a,c,t),18,10),m];
    return gop([o([[0,0,0],[.10,.28,0],[.12,.56,-.02],[.20,.84,0]],.125,.085),o([[.08,.24,0],[.30,.36,.05],[.44,.56,.06]],.085,.07),o([[.12,.46,0],[-.06,.62,.05],[-.10,.80,.04]],.075,.06),o([[.32,.38,.05],[.52,.36,.08],[.66,.46,.08]],.07,.06),o([[.13,.62,0],[.34,.74,-.03],[.42,.92,-.02]],.072,.06),
      b(.20,.84,0,.10),b(.44,.56,.06,.085),b(-.10,.80,.04,.075),b(.66,.46,.08,.075),b(.42,.92,-.02,.075)]);},
  la(s,m){return gop([...canhCay(s,m),[laNho(.44,.92,.02,.35,1.35,s),LA],[laNho(.18,.98,.02,2.3,1.25,s),'#a4dc50'],[laNho(.70,.52,.10,.2,1.25,s),LA],[laNho(.58,.62,.10,1.3,1.0,s),'#a4dc50'],[laNho(.46,.70,.0,.0,1.0,s),'#5fae34']]);},
  hoa(s,m){return gop([...canhCay(s,m),...boHoa(.32,.93,.06,1.35,s),...boHoa(.60,.50,.14,1.15,s),...boHoa(.22,.52,.10,.95,s)]);},
  pha(s,m){const tinh=(x,y,z,rz,h,r)=>{const g=gop([[dat(new T.CylinderGeometry(r,r*.72,h*.62,6,1),0,h*.31,0),m],[dat(new T.ConeGeometry(r,h*.38,6,1),0,h*.81,0),'#ffffff']]).toNonIndexed();return [dat(g,s*x,y,z,0,0,-s*rz),null];};
    return gop([tinh(.04,-.05,.02,.36,1.22,.175),tinh(.20,-.05,.07,.95,.84,.125),tinh(-.08,-.02,.06,-.06,.66,.10)]);},
  trang(s,m){return gop([[ong([[0,0,0],[s*.26,.16,-.02],[s*.50,.42,-.02],[s*.52,.76,.0],[s*.30,1.04,.03],[s*.10,1.12,.05]],t=>.145*Math.pow(1-t,.62)+.012,36,12),m]]);},
  set(s,m){const h=new T.Shape();[[-.12,-.02],[.13,-.02],[.22,.38],[.42,.40],[.40,1.22],[.14,.72],[-.06,.70]].forEach(([x,y],i)=>h[i?'lineTo':'moveTo'](x,y));h.closePath();
    const g=new T.ExtrudeGeometry(h,{depth:.10,bevelEnabled:true,bevelSize:.035,bevelThickness:.045,bevelSegments:3});if(s<0){g.scale(-1,1,1);const a=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<a.length;i+=9)for(let k=0;k<3;k++){[a[i+3+k],a[i+6+k]]=[a[i+6+k],a[i+3+k]];[n[i+3+k],n[i+6+k]]=[n[i+6+k],n[i+3+k]];}g.computeVertexNormals();}
    return gop([[dat(g,0,0,-.05,0,0,-s*.22,1.0),m]]);},
  lua(s,m){const l=(a,L,w,c)=>[ong([[0,0,0],[s*Math.sin(a)*L*.40,Math.cos(a)*L*.36,-.05],[s*Math.sin(a)*L*.62,Math.cos(a)*L*.72,-.10],[s*(Math.sin(a)*L*.70-.10),Math.cos(a)*L*1.05,-.10]],t=>w*Math.sin(PI*Math.min(1,.22+t*.80))*(1-.55*t)+.008,24,12),c];
    return gop([l(.30,1.12,.17,m),l(.85,.90,.14,'#ff7a1c'),l(-.10,.80,.12,'#ffe27a')]);},
  vuong(s,m){const o=(d,a,c)=>[ong(d.map(q=>[s*q[0],q[1],q[2]]),t=>lerp(a,c,t),20,12),m],b=(x,y,z,r)=>[dat(new T.SphereGeometry(r,14,12),s*x,y,z),'#fff3c0'];
    return gop([o([[0,0,0],[.15,.22,-.04],[.34,.44,-.08],[.44,.76,-.08],[.36,1.10,-.04]],.175,.10),o([[.24,.32,-.05],[.50,.32,.04],[.74,.46,.08],[.82,.68,.08]],.12,.08),o([[.42,.62,-.08],[.60,.74,-.12],[.68,.94,-.14]],.10,.075),o([[.12,.20,.0],[.10,.36,.14],[.14,.52,.20]],.085,.06),b(.36,1.13,-.04,.10),b(.82,.72,.08,.085),b(.68,.97,-.14,.08)]);},
  keo(s,m){const p=[[0,0,0],[s*.10,.40,0],[s*.16,.80,0],[s*.36,1.08,0],[s*.60,.94,0],[s*.60,.74,0]],g=ong(p,t=>.115,54,12),c=[],A=new T.Color('#ff5a8c'),B=new T.Color('#ffffff'),m1=12;for(let i=0;i<=54;i++)for(let j=0;j<m1;j++){const q=((i*.20+j/m1)%1)<.5?A:B;c.push(q.r,q.g,q.b);}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return gop([[g,null]]);},
  rau(s,m){return gop([[ong([[0,0,0],[s*.10,.42,.06],[s*.34,.78,.16],[s*.56,.88,.26]],t=>.052,24,8),m],[dat(new T.SphereGeometry(.15,16,12),s*.58,.89,.27),'#ffc52a']]);},
  bo(s,m){return gop([[ong([[0,0,0],[s*.26,.08,.02],[s*.46,.24,.03],[s*.48,.50,.06]],t=>lerp(.155,.045,t),24,12,0,[m,'#8a6a4a']),null]]);},
  nhon(s,m){return gop([[ong([[0,0,0],[s*.16,.26,.04],[s*.24,.58,.12],[s*.20,.96,.24]],t=>lerp(.175,.022,t),26,12),m],[ong([[s*.24,-.10,.10],[s*.44,.02,.14],[s*.56,.22,.20]],t=>lerp(.10,.018,t),14,10),m]]);},
  cao(s,m){const t=(k,c,z)=>[dat(new T.ConeGeometry(.40*k,1.05*k,22,1),s*.14,.42*k-.06,z,0,0,-s*.24,1,1,.42),c];return gop([t(1,m,0),t(.66,'#ffe6d8',.105),[dat(new T.ConeGeometry(.135,.36,18,1),s*.255,.80,.01,0,0,-s*.24,1.05,1,.52),'#5a2a20']]);},
  lan(s,m){if(s<0)return gop([[dat(new T.SphereGeometry(.02,6,4),.42,-.2,-.2),m]]);return gop([[ong([[-.42,-.10,.34],[-.42,.40,.52],[-.42,1.05,.72]],t=>lerp(.17,.012,t),60,14,.30,[m,'#fff6d8']),null]]);},
  den(s,m){const l=(x,y,z,k)=>[[dat(new T.CylinderGeometry(.010,.010,.16*k,6),s*x,y+.02,z),'#7a4a20'],[dat(new T.SphereGeometry(.135*k,16,12),s*x,y-.16*k,z,0,0,0,1,.86,1),'#ff3a24'],[dat(new T.CylinderGeometry(.06*k,.06*k,.28*k,12),s*x,y-.16*k,z),'#ffd04a'],[dat(new T.ConeGeometry(.035*k,.16*k,8),s*x,y-.38*k,z,PI),'#ffd04a']];
    return gop([...canhCay(s,m),...l(.60,.42,.10,1.25),...l(.46,.86,.0,1.05)]);},
  xu(s,m){const x=(X,Y,Z,k,a)=>[[dat(new T.CylinderGeometry(.19*k,.19*k,.06*k,28),s*X,Y,Z,PI/2,0,a),'#ffce3a'],[dat(new T.TorusGeometry(.17*k,.028*k,8,28),s*X,Y,Z+.03*k),'#fff0a0'],[dat(new T.BoxGeometry(.10*k,.10*k,.075*k),s*X,Y,Z),'#a8401a']];
    return gop([...canhCay(s,m),...x(.30,.96,-.02,1.15,.2),...x(.62,.56,.10,.95,.5)]);},
};
const khoS={};
export const sungHinh=(loai,s,mau)=>khoS[loai+s+mau]??=SUNGF[loai](s,mau);
/* viên hồng ngọc trên trán của Hoàng Kim */
export const ngocTran=()=>gop([[dat(new T.OctahedronGeometry(.13,1),0,0,0,0,0,0,.8,1.15,.6),'#ff2a48']]);

/* ---------- Cánh phiến: quạt nhiều phiến mỏng, mỗi phiến một dáng; khép thì vuốt ra sau ---------- */
const hinhLong=t=>Math.min(1,.45+2.2*t)*Math.sqrt(Math.max(0,1-Math.pow(t,4.5))),hinhLa=t=>Math.pow(Math.sin(PI*Math.pow(t,.72)),.8),hinhBuom=t=>t<.70?.08+.92*Math.pow(Math.sin(PI/2*t/.70),1.5):Math.pow(Math.max(0,1-Math.pow((t-.70)/.30,1.9)),.62),hinhPha=t=>t<.62?lerp(.35,1,t/.62):Math.max(0,1-(t-.62)/.38),hinhVay=t=>Math.min(1,.18+1.1*t)*(t>.90?Math.sqrt(Math.max(0,1-Math.pow((t-.90)/.10,2))):1);
function phien(o,c0,c1,vien){   /* a: góc, L: dài, W: nửa rộng, f: dáng, z: lớp, v: vuốt sau */
  const {a,L,W,f,z=0,v=.25,x0=.05,y0=0,n=16,m=8,cong=.10,dom}=o,p=[],c=[],ix=[],A=new T.Color(c0),B=new T.Color(c1),K=new T.Color(vien),q=new T.Color(),dx=Math.cos(a),dy=Math.sin(a);
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n,u=j/m*2-1,w=W*f(t)*u,b=cong*L*t*t;p.push(x0+dx*L*t-dy*(w-b),y0+dy*L*t+dx*(w-b),z-v*L*t*t+.10*W*(1-u*u)+.03*Math.sin(t*3));
    q.copy(A).lerp(B,clamp(t*1.15-.05,0,1)).lerp(K,o.gan?clamp(1-Math.abs(u)*5,0,1)*.65*(1-t*.5):0).lerp(K,Math.pow(Math.max(Math.abs(u),t>.86?(t-.86)/.14:0),6)*(o.dam??.55));if(o.buom){const e=Math.max(Math.pow(Math.abs(u),3.2),t>.72?Math.pow((t-.72)/.28,2):0),g=Math.max(0,1-Math.abs(Math.abs(u)-.42)*14,1-Math.abs(u)*14);q.lerp(K,clamp(e*1.25,0,.95)).lerp(K,g*.55*(1-t*.6));}if(dom)q.lerp(dom.c,clamp((dom.r-Math.hypot((t-dom.t)*L,w-(dom.w||0)))/.035,0,1));c.push(q.r,q.g,q.b);}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=i*(m+1)+j,l=k+m+1;ix.push(k,l,k+1,l,l+1,k+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return [g,null];}
const day=(n,f)=>[...Array(n)].map((_,i)=>f(n>1?i/(n-1):0,i));
const CANHF={
  long:([a,b])=>[...day(7,u=>phien({a:lerp(.86,-.45,u),L:lerp(1.62,.86,u),W:.165,f:hinhLong,z:-.05,v:.20,gan:1},a,b,'#ffffff')),...day(6,u=>phien({a:lerp(.80,-.32,u),L:lerp(1.05,.62,u),W:.150,f:hinhLong,z:.03,v:.16},a,T_(a,b,.55),'#ffffff')),...day(5,u=>phien({a:lerp(.72,-.18,u),L:lerp(.58,.40,u),W:.135,f:hinhLong,z:.09,v:.1,dam:.2},a,a,'#ffffff'))],
  la:([a,b])=>day(5,(u,i)=>phien({a:lerp(.88,-.55,u),L:[1.22,1.42,1.30,1.05,.78][i],W:[.24,.29,.28,.25,.20][i],f:hinhLa,z:(i%2)*.06,v:.16,gan:1,dam:.25},a,b,'#f4ffc8')),
  buom:([a,b])=>{const k=T_(a,'#7a1f6a',.28),w=new T.Color('#ffffff');return [phien({a:-.50,L:1.10,W:.40,f:hinhBuom,z:-.05,v:.10,m:18,n:22,dam:0,buom:1,cong:-.12,dom:{t:.80,r:.09,c:w}},a,b,k),phien({a:.50,L:1.62,W:.54,f:hinhBuom,z:.02,v:.14,m:20,n:28,dam:0,buom:1,cong:.20,dom:{t:.80,r:.12,c:w}},a,b,k)];},
  pha:([a,b])=>day(5,(u,i)=>phien({a:lerp(.86,-.50,u),L:[1.30,1.55,1.28,.98,.70][i],W:[.15,.18,.17,.15,.12][i],f:hinhPha,z:(i%2)*.07,v:.12,n:8,m:2,gan:1,dam:.3,cong:0},a,b,'#ffffff')),
  ong:([a,b])=>[phien({a:-.30,L:.95,W:.25,f:hinhLong,z:-.05,v:.1,dam:.25,gan:1},a,b,'#8ab4cc'),phien({a:.36,L:1.45,W:.34,f:hinhLong,z:.03,v:.12,n:20,m:12,dam:.3,gan:1},a,b,'#8ab4cc')],
  may:([a,b])=>[[.30,.05,.22],[.62,.22,.29],[1.0,.36,.31],[1.36,.34,.24],[.78,-.08,.23],[1.12,.04,.22],[1.62,.24,.15]].map(([x,y,q],i)=>[dat(new T.SphereGeometry(q,18,14),x,y,-.12*x,0,0,0,1,.92,.62),i%2?b:a]),
  vay:([a,b])=>day(7,u=>phien({a:lerp(.84,-.58,u),L:lerp(1.38,.80,Math.pow(u,1.3)),W:.215,f:hinhVay,z:Math.sin(u*20)*.02,v:.22,gan:1,dam:.35},a,b,'#fff4ea')),
};
const T_=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
export class CanhPhien{
  constructor(loai,s,mau,vl){this.g=new T.Group();this.s=s;const g=gop(CANHF[loai](mau));if(s<0){const p=g.attributes.position,n=g.attributes.normal,i=g.index.array;for(let k=0;k<p.count;k++){p.setX(k,-p.getX(k));n.setX(k,-n.getX(k));}for(let k=0;k<i.length;k+=3)[i[k+1],i[k+2]]=[i[k+2],i[k+1]];}
    this.mang=this.xuong=new T.Mesh(g,vl);this.mang.castShadow=true;this.mang.receiveShadow=true;this.mang.frustumCulled=false;this.g.add(this.mang);this.dat(1,0);}
  dat(gap,cong){this.mang.rotation.set(0,this.s*.80*gap,this.s*(.10*gap+.18*cong),'YZX');const k=1-.16*gap;this.mang.scale.set(k,k,k);}
}

/* ---------- Dáng người: nắn khuôn chung thành dáng khác (dau: cỡ đầu, co: cổ dài thêm, beo: bề ngang, duoi: đuôi dài, map: đuôi mập),
   thêm khối cứng vào từng xương (lung) và thay chùm lửa ở chóp đuôi (chop). Toạ độ khối lung là toạ độ mô hình đứng yên ---------- */
const co3=(x,y,z,r,c,sx=1,sy=1,sz=1)=>[dat(new T.SphereGeometry(r,16,12),x,y,z,0,0,0,sx,sy,sz),c];
const non=(x,y,z,r,h,c,rx=0,rz=0,m=6)=>[dat(dat(new T.ConeGeometry(r,h,m,1).toNonIndexed(),0,h*.42,0),x,y,z,rx,0,rz),c];
const ngang=g=>{g[0].rotateX(-PI/2);return g;};   /* phiến dựng → trải ngang, hướng ra sau đuôi */
const DANGF={
  quy:{dau:1,co:-.02,beo:.30,duoi:.62,map:1.15,ha:.35,chop:mm=>[non(0,0,0,.13,.42,mm.sang,-PI/2,0,12)],lung:mm=>{
    const n=60,m=30,g=new T.SphereGeometry(1,n,m,0,2*PI,0,PI*.56),p=g.attributes.position,c=[],A=new T.Color('#2f8f72'),B=new T.Color('#8fe0a8'),K=new T.Color('#1c5a4c'),o=[[0,1,0]];
    for(let i=0;i<6;i++){const a=i*PI/3+PI/6;o.push([Math.sin(a)*.62,.78,Math.cos(a)*.62]);}for(let i=0;i<12;i++){const a=i*PI/6;o.push([Math.sin(a)*.97,.24,Math.cos(a)*.97]);}
    for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));let a=9,b=9;for(const q of o){const d=v.distanceTo(V(...q).normalize());if(d<a){b=a;a=d;}else if(d<b)b=d;}const e=clamp((b-a)/.13,0,1),q=A.clone().lerp(B,clamp(1-a*2.1,0,1)).lerp(K,1-e);c.push(q.r,q.g,q.b);const k=1+.045*e;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k);}
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));dat(g,0,1.12,-.55,0,0,0,1.06,1.06,1.06);g.computeVertexNormals();
    return {lung:[[g,null],[dat(new T.TorusGeometry(1,.11,12,60),0,.96,-.55,PI/2,0,0,1.05,1.05,1),'#f2dfa4']]};}},
  may:{beo:.10,duoi:.72,map:1.2,ha:.25,chop:()=>[[0,0,-.12,.26],[.20,.05,-.25,.21],[-.20,.05,-.25,.21],[0,.16,-.38,.22],[0,-.12,-.35,.19]].map(([x,y,z,q],i)=>co3(x,y,z,q,i%2?'#eaf3ff':'#ffffff')),lung:()=>{
    const v=(z,n,R,y0=1.16)=>day(n,(u,i)=>{const a=lerp(-1.75,1.75,u);return co3(Math.sin(a)*R,y0+Math.cos(a)*R*.92,z+(i%2?.09:-.09),.27+.05*(i%3===1),(i+Math.round(z*9))%3?'#ffffff':'#e2efff');});
    return {nguc:[...v(.34,7,.58,1.24)],lung:[...v(-.08,8,.66),...v(-.42,8,.68)],hong:[...v(-.80,8,.68),...v(-1.14,6,.50,1.22)]};}},
  ca:{beo:-.10,duoi:.92,map:.95,ha:.25,chop:mm=>[-.62,-.22,.22,.62].map((a,i)=>ngang(phien({a:PI/2+a,L:[1.45,1.05,1.05,1.45][i],W:.30,f:hinhVay,z:0,v:-.10,gan:1,dam:.3,n:18},mm.lua,'#ffe8d8','#ffffff'))),lung:mm=>{
    const v=(z,L)=>{const g=phien({a:PI/2+.42,L,W:.24,f:hinhVay,z:0,v:0,gan:1,dam:.3},mm.lua,'#ffd8c0','#fff');g[0].rotateY(PI/2);dat(g[0],0,1.55,z);return g;};
    return {nguc:[v(.10,.62)],lung:[v(-.20,.86)],hong:[v(-.52,.92),v(-.86,.72),v(-1.14,.50)]};}},
  giap:{beo:.10,duoi:.95,map:1.18,ha:.3,chop:mm=>[co3(0,0,-.30,.27,mm.lua),...day(7,(u,i)=>{const a=i*2*PI/7;return non(Math.cos(a)*.18,Math.sin(a)*.18,-.30,.085,.36,'#f4dcb4',0,a-PI/2,8);}),non(0,0,-.46,.10,.38,'#f4dcb4',-PI/2,0,8)],lung:mm=>{
    const v=(z,k,y)=>[-1,1].map(s=>{const g=dat(new T.OctahedronGeometry(1,1),0,0,0,0,0,0,.15*k,.52*k,.34*k),p=g.attributes.position,c=[],A=new T.Color(mm.lua),B=new T.Color(mm.ngon);for(let i=0;i<p.count;i++){const q=A.clone().lerp(B,clamp(p.getY(i)/(.5*k)*.55+.4,0,1));c.push(q.r,q.g,q.b);}g.setAttribute('color',new T.Float32BufferAttribute(c,3));dat(g,s*.27*k,y+.20*k,z,-.18,s*.45,-s*.42);return [g,null];});
    return {nguc:v(.16,.86,1.66),lung:v(-.22,1.12,1.66),hong:[...v(-.62,1.2,1.64),...v(-1.0,.98,1.52)],duoi1:v(-1.42,.70,1.40),duoi3:v(-1.95,.50,1.28)};}},
  cong:{beo:-.04,duoi:.90,map:.9,ha:.2,chop:mm=>[...day(11,(u,i)=>{const a=lerp(-1.18,1.18,u);return ngang(phien({a:PI/2+a,L:1.75+(i%2?.0:.22),W:.19,f:t=>t<.55?.28+.5*t:Math.sqrt(Math.max(0,1-Math.pow((t-.76)/.245,2)))*.98+.02,z:(i%2)*.05,v:-.12,n:26,m:10,gan:1,dam:.1,cong:0,dom:{t:.78,r:.135,c:new T.Color('#ffc83a')}},'#137a7a','#2fd098','#0f4a8a'));}),
      ...day(11,(u,i)=>{const a=lerp(-1.18,1.18,u),L=(1.75+(i%2?.0:.22))*.79;return co3(Math.sin(a)*-L,.13*L*.79+.035+(i%2)*.05+.02,-Math.cos(a)*L,.075,'#1f3ac4',1,.45,1);})]},
  tinh:{beo:0,duoi:1,map:1,ha:.3,chop:mm=>[non(0,0,-.05,.17,.85,'#8a3af0',-PI/2,0),non(.10,.03,-.05,.11,.55,'#c08aff',-PI/2+.1,-.45),non(-.10,.03,-.05,.11,.55,'#c08aff',-PI/2+.1,.45)],lung:()=>{
    const v=(z,k,y)=>[non(0,y,z,.17*k,.92*k,'#8a3af0',-.25),non(.20,y-.06,z+.06,.12*k,.62*k,'#b878ff',-.1,-.55),non(-.20,y-.06,z+.04,.12*k,.66*k,'#a05af4',-.1,.55),non(.02,y-.02,z-.18,.10*k,.52*k,'#e4ccff',-.75)];
    return {nguc:v(.10,.8,1.58),lung:v(-.30,1.12,1.58),hong:v(-.78,1.0,1.56),duoi1:v(-1.46,.62,1.36)};}},
  lan:{dau:.94,co:.16,beo:-.12,duoi:.80,map:.72,ha:.25,chop:mm=>day(9,(u,i)=>{const a=lerp(-.75,.75,u),L=1.15+.25*Math.sin(i*2.3);return [ong([[0,0,0],[Math.sin(a)*L*.4,.16,-L*.40],[Math.sin(a)*L*.85,.10+.1*(i%3),-L*.80],[Math.sin(a)*L*.9+.12*(i%2?1:-1),.36,-L*1.05]],t=>.15*Math.sin(PI*Math.min(1,.18+t*.84))+.01,22,10,0,[['#ff9ad0','#c0a0ff','#8ad4ff'][i%3],'#ffffff']),null];}),lung:()=>{
    const v=(z,y)=>[-1,0,1].map(s=>[ong([[s*.10,y-.05,z],[s*.24,y+.24,z-.10],[s*.38,y+.20,z-.34],[s*.42,y+.02,z-.50]],t=>.115*Math.sin(PI*Math.min(1,.25+t*.76))+.01,18,10,0,[['#ff9ad0','#c0a0ff','#8ad4ff'][s+1],'#ffffff']),null]);
    return {nguc:[...v(.30,1.66),...v(.0,1.68)],lung:v(-.34,1.68)};}},
  cuuvi:{beo:-.06,duoi:.62,map:.8,ha:.3,chop:mm=>day(9,(u,i)=>{const a=lerp(-1.32,1.32,u),L=1.62+.22*Math.cos(a),y=.10+.10*(i%2);return [ong([[0,0,.05],[Math.sin(a)*L*.36,y*.5,-Math.cos(a)*L*.36],[Math.sin(a)*L*.78,y,-Math.cos(a)*L*.76],[Math.sin(a)*L*.98,y+.22,-Math.cos(a)*L*1.0]],t=>.215*Math.pow(Math.sin(PI*Math.min(1,.10+t*.88)),.8)+.008,26,12,0,[mm.than,'#ffffff']),null];})},
  xa:{dau:.90,co:.46,beo:-.16,duoi:1.42,map:1.02,ha:0,chop:null},
};
const khoD={};
/* bé càng nhỏ tuổi: đầu to, cổ ngắn, đuôi cụt, sừng mới nhú (sung, bom, lua: cỡ sừng, bờm, chùm lửa đuôi) */
const NHO=[{dau:1.26,co:-.12,beo:.12,duoi:.48,map:1.12,sung:.50,bom:.74,lua:.58},{dau:1.12,co:-.05,beo:.06,duoi:.74,map:1.06,sung:.74,bom:.88,lua:.80}];
/* lấy dáng của một bảng màu ở một tuổi (0 rất nhỏ, 1 nhỏ, từ 2 trở đi là dáng gốc của khuôn): hình đã gộp, giữ lại dùng chung */
export function layDang(mm,tuoi=2){const d=mm.dang&&DANGF[mm.dang],n=NHO[tuoi];if(!d&&!n)return null;return khoD[(mm.dang||'')+tuoi+(d?mm.than+mm.lua:'')]??={ten:mm.dang||'',khoa:(mm.dang||'')+(n?tuoi:''),dau:(d?.dau??1)*(n?.dau??1),co:(d?.co??0)*(n?.7:1)+(n?.co??0),beo:(d?.beo??0)+(n?.beo??0),duoi:(d?.duoi??1)*(n?.duoi??1),map:(d?.map??1)*(n?.map??1),ha:d?.ha??0,sung:n?.sung??1,bom:n?.bom??1,lua:n?.lua??1,chop:d?.chop?gop(d.chop(mm)):null,lung:Object.entries(d?.lung?.(mm)||{}).map(([x,ds])=>[x,gop(ds)])};}
/* nắn: pos = toạ độ, wd/wc = mức ăn theo xương đầu / cổ, gai = 1 nếu là gai lưng (hạ xuống khi lưng đã có thứ khác) */
export function nanDiem(q,D,n,wd,wc,gai){
  if(D.dau!==1&&wd){q.x+=(q.x-n[0])*(D.dau-1)*wd;q.y+=(q.y-n[1])*(D.dau-1)*wd;q.z+=(q.z-n[2])*(D.dau-1)*wd;}
  q.y+=D.co*(wd+wc*.5);
  const u=(1-wd)*(1-wc);if(D.beo){const e=(q.z+.35)/.85,y=clamp((q.y-.25)/.5,0,1);q.x*=1+D.beo*Math.exp(-e*e)*u*y;}
  if(gai&&D.ha&&!wd)q.y-=D.ha*(q.z<-1.3?.4:1);
  if(q.z<-1.14){const t=-1.14-q.z,k=clamp(t/.35,0,1);q.z=-1.14-t*D.duoi;q.x*=lerp(1,D.map,k);q.y=1.16+(q.y-1.16)*lerp(1,D.map,k);}
  return q;}

/* ---------- Phụ kiện mặc được. Trả về [xương hoặc 'dau', hình]; toạ độ 'dau' theo khuôn mặt chuẩn (gốc = xương đầu), chỗ khác là toạ độ mô hình ---------- */
const DO=(x)=>x;
const vong=(R,q,c,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1)=>[dat(new T.TorusGeometry(R,q,12,40),x,y,z,rx,ry,rz,sx,sy,1),c];
const DINH=[0,1.60,.30];   /* đỉnh đầu, giữa hai sừng, hơi ngả về trước */
const muLen=(ds,k=1,ng=.20)=>ds.map(([g,c])=>[dat(g,DINH[0],DINH[1],DINH[2],ng,0,0,k),c]);
const bongHoa=(x,y,z,k,c,n='#ffd84a')=>[...day(5,(u,i)=>{const a=i*2*PI/5;return [dat(new T.SphereGeometry(1,10,8),x+Math.cos(a)*.085*k,y+Math.sin(a)*.085*k,z,0,0,a,.08*k,.062*k,.035*k),c];}),co3(x,y,z+.04*k,.045*k,n)];
export const PKF={
  nonla:()=>['dau',muLen([[new T.ConeGeometry(1.02,.72,48,1),'#f0d79a'],...day(6,u=>vong(.17+.80*u,.014,'#c89a4c',0,.27-.56*u,0,PI/2)),vong(1.02,.032,'#b8843c',0,-.36,0,PI/2)].map(q=>[dat(q[0],0,.34,0),q[1]]),1,.16)],
  vuongmien:()=>['dau',muLen([[new T.CylinderGeometry(.40,.36,.22,32,1,true),'#ffc62e'],[dat(new T.CylinderGeometry(.365,.335,.20,32),0,0,0),'#c81e3c'],vong(.37,.04,'#ffe08a',0,-.10,0,PI/2),...day(6,(u,i)=>{const a=i*PI/3+PI/2;return [dat(new T.ConeGeometry(.125,.32,4),Math.cos(a)*.37,.24,Math.sin(a)*.37),'#ffc62e'];}),...day(6,(u,i)=>{const a=i*PI/3+PI/2;return co3(Math.cos(a)*.37,.42,Math.sin(a)*.37,.055,i%2?'#4ab8ff':'#ff3a5a');}),co3(0,0,.42,.075,'#ff3a5a')].map(q=>[dat(q[0],0,.14,.08),q[1]]),1.08)],
  phuthuy:()=>['dau',muLen([[dat(new T.CylinderGeometry(.86,.90,.05,44),0,0,0),'#4a2a8c'],[ong([[0,0,0],[0,.40,0],[.06,.80,-.06],[.30,1.10,-.16],[.52,1.10,-.18]],t=>lerp(.46,.05,Math.pow(t,.8)),36,22),'#5a34a8'],vong(.445,.055,'#ffb52e',0,.09,0,PI/2),[dat(new T.BoxGeometry(.18,.16,.05),0,.10,.47),'#ffe08a']].map(q=>[dat(q[0],0,.02,.04),q[1]]),1,.14)],
  vonghoa:()=>['dau',[...day(13,(u,i)=>{const a=lerp(-1.75,1.75,u),x=Math.sin(a)*.80,y=1.20+.10*Math.cos(a*2)+.18*Math.cos(a),z=.22+Math.cos(a)*.62;return bongHoa(0,0,0,1.55,['#ff7aa8','#fff4ea','#ffb04a','#b48cf0'][i%4]).map(q=>[dat(q[0],x,y,z,-.55,a,0),q[1]]);}).flat(),...day(12,(u,i)=>{const a=lerp(-1.68,1.68,u);return [dat(new T.SphereGeometry(1,10,6),Math.sin(a)*.80,1.17+.10*Math.cos(a*2)+.18*Math.cos(a),.22+Math.cos(a)*.60,0,a,.6,.15,.06,.05),'#5fae4a'];})]],
  sinhnhat:()=>['dau',muLen([[dat(new T.ConeGeometry(.38,.95,32),0,.46,0),'#4ab8f0'],...day(4,u=>vong(.345-.25*u,.024,'#fff4c4',0,.10+.62*u,0,PI/2)),...day(9,(u,i)=>{const a=i*2*PI/9;return co3(Math.cos(a)*.37,.02,Math.sin(a)*.37,.085,i%2?'#ff7aa8':'#ffd04a');}),co3(0,.97,0,.13,'#ff5a7a')],1.08)],
  len:()=>['dau',muLen([[dat(new T.SphereGeometry(.52,32,16,0,2*PI,0,PI/2),0,.02,0,0,0,0,1,1.05,1),'#e8443c'],vong(.50,.095,'#fff4ea',0,.04,0,PI/2),co3(0,.62,0,.17,'#fff4ea'),...day(5,(u,i)=>co3(Math.sin(i*1.25-2.5)*.50,.27,Math.cos(i*1.25-2.5)*.47,.05,'#fff4ea'))],1.04)],
  kinhram:()=>['dau',[-1,1].flatMap(s=>[[dat(new T.SphereGeometry(1,28,16),s*.46,.82,1.10,0,s*.30,0,.35,.29,.07),'#1a1420'],[dat(new T.TorusGeometry(1,.09,10,40),s*.46,.82,1.115,0,s*.30,0,.35,.29,.40),'#ffb52e'],[dat(new T.SphereGeometry(1,12,8),s*.46-.12,.92,1.165,0,s*.30,.5,.10,.035,.02),'#8a86a8'],[ong([[s*.76,.86,1.0],[s*.95,.88,.62],[s*1.0,.88,.25]],()=>.032,12,8),'#ffb52e']]).concat([[ong([[-.14,.86,1.16],[0,.91,1.19],[.14,.86,1.16]],()=>.036,10,8),'#ffb52e']])],
  kinhtron:()=>['dau',[-1,1].flatMap(s=>[[dat(new T.TorusGeometry(.35,.038,12,44),s*.47,.82,1.13,0,s*.30,0),'#4a2a20'],[ong([[s*.80,.86,1.0],[s*.96,.88,.62],[s*1.0,.88,.25]],()=>.030,12,8),'#4a2a20']]).concat([[ong([[-.13,.84,1.18],[0,.90,1.20],[.13,.84,1.18]],()=>.034,10,8),'#4a2a20']])],
  kinhtim:()=>['dau',[-1,1].flatMap(s=>{const h=new T.Shape();h.moveTo(0,-.30);h.bezierCurveTo(-.46,0,-.34,.34,0,.15);h.bezierCurveTo(.34,.34,.46,0,0,-.30);const g=new T.ExtrudeGeometry(h,{depth:.04,bevelEnabled:true,bevelSize:.035,bevelThickness:.03,bevelSegments:3});return [[dat(g.clone(),s*.46,.82,1.09,0,s*.30,0,1.05),'#ff3a6a'],[dat(g,s*.46,.83,1.135,0,s*.30,0,.80),'#ff9ab8'],[ong([[s*.80,.86,1.0],[s*.96,.88,.62],[s*1.0,.88,.25]],()=>.032,12,8),'#ff3a6a']];}).concat([[ong([[-.12,.84,1.16],[0,.88,1.18],[.12,.84,1.16]],()=>.036,10,8),'#ff3a6a']])],
  khan:k=>['nguc',[[dat(new T.TorusGeometry(.50*k.r,.145,14,44),0,k.y,k.z,PI/2-.42,0,0,1,.94,1),'#e8443c'],[dat(new T.TorusGeometry(.52*k.r,.075,10,44),0,k.y+.10,k.z-.03,PI/2-.42,0,0,1,.94,1),'#fff0dc'],...[[-.10,0,.12],[.10,-.02,-.16]].flatMap(([x,y,rz],i)=>[[dat(new T.BoxGeometry(.21,.60,.075,4,8,2),x,k.y-.44+y,k.z+.60*k.r,-.10,0,rz),i?'#d8342e':'#e8443c'],[dat(new T.BoxGeometry(.215,.09,.085),x+rz*.22,k.y-.62+y,k.z+.62*k.r,-.10,0,rz),'#fff0dc']]),co3(0,k.y-.14,k.z+.58*k.r,.15,'#d8342e',1,.9,.8)]],
  chuong:k=>['nguc',[[dat(new T.TorusGeometry(.51*k.r,.055,12,44),0,k.y,k.z,PI/2-.42,0,0,1,.94,1),'#c8283c'],co3(0,k.y-.36,k.z+.60*k.r,.20,'#ffc62e'),[dat(new T.TorusGeometry(.20,.025,8,30),0,k.y-.36,k.z+.60*k.r,PI/2,0,0),'#fff0a0'],[dat(new T.BoxGeometry(.20,.035,.05),0,k.y-.46,k.z+.60*k.r+.165),'#6a3a10'],co3(0,k.y-.42,k.z+.60*k.r+.185,.038,'#6a3a10')]],
  no:k=>['nguc',[...[-1,1].map(s=>[dat(new T.SphereGeometry(1,20,14),s*.25,k.y-.24,k.z+.61*k.r,0,s*-.25,s*.22,.25,.175,.095),'#e8283c']),...[-1,1].map(s=>[dat(new T.SphereGeometry(1,14,10),s*.13,k.y-.50,k.z+.60*k.r,0,0,s*.35,.085,.22,.045),'#c81e34']),co3(0,k.y-.24,k.z+.66*k.r,.095,'#ff6a7a')]],
  ngoctrai:k=>['nguc',day(17,(u,i)=>{const a=lerp(-1.65,1.65,u);return co3(Math.sin(a)*.54*k.r,k.y-.20*Math.cos(a),k.z+.02+Math.cos(a)*.58*k.r,.085+.045*(i===8),i===8?'#8ad4ff':'#fff6ee');})],
  balo:()=>['lung',[[dat(new T.SphereGeometry(1,28,20),0,2.02,-.30,0,0,0,.46,.42,.40),'#3f8fe0'],[dat(new T.SphereGeometry(1,20,14),0,1.98,-.70,0,0,0,.30,.24,.12),'#ffb52e'],[dat(new T.TorusGeometry(.10,.03,8,20,PI),0,2.42,-.26),'#2a5a9c'],co3(0,2.02,-.83,.045,'#fff'),...[-1,1].map(s=>[ong([[s*.30,2.18,-.08],[s*.46,1.90,.14],[s*.62,1.45,.10],[s*.62,1.15,-.10]],()=>.055,18,8),'#2a5a9c'])]],
  aochoang:()=>['lung',(()=>{const n=18,m=14,p=[],c=[],ix=[],A=new T.Color('#c81e3c'),B=new T.Color('#7a0f2a'),K=new T.Color('#ffc62e');for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n,u=j/m*2-1,a=u*lerp(1.15,1.45,t),R=lerp(.72,1.00,t)+.035*Math.sin(u*11)*t;p.push(Math.sin(a)*R*1.05,1.14+Math.cos(a)*R*.98+.03*t,lerp(.22,-1.45,t)-.05*Math.cos(u*9)*t);const q=A.clone().lerp(B,.5+.5*Math.sin(u*11));if(t>.94||Math.abs(u)>.93)q.copy(K);c.push(q.r,q.g,q.b);}
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=i*(m+1)+j,l=k+m+1;ix.push(k,k+1,l,l,k+1,l+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return [[g,null]];})()],
  tuitien:()=>['lung',[co3(0,1.98,-.34,.42,'#d8242e',1.05,.92,.95),[dat(new T.CylinderGeometry(.20,.13,.20,20),0,2.42,-.34),'#d8242e'],vong(.155,.045,'#ffc62e',0,2.33,-.34,PI/2),[dat(new T.CylinderGeometry(.17,.17,.05,26),0,2.02,-.72,PI/2+.05,0,0),'#ffce3a'],[dat(new T.BoxGeometry(.085,.085,.06),0,2.02,-.73),'#a8401a'],...day(5,(u,i)=>[dat(new T.CylinderGeometry(.095,.095,.03,18),Math.cos(i*1.3)*.09,2.56+.02*i,-.34+Math.sin(i*1.3)*.09,.5+i*.5,i,.4),'#ffd84a']),...[-1,1].map(s=>[ong([[s*.26,2.14,-.12],[s*.46,1.88,.12],[s*.62,1.42,.08],[s*.62,1.12,-.10]],()=>.045,18,8),'#ffc62e'])]],
};
const khoP={};
/* co: {gd} – vòng cổ đặt khác nhau theo tuổi */
export function layPk(ten,gd){const k=ten+gd;return khoP[k]??=(()=>{const [x,ds]=PKF[ten]([{y:1.24,z:.34,r:1.08},{y:1.36,z:.40,r:1.0},{y:2.12,z:.50,r:1.02}][gd]);const g=gop(ds);if(gd===2&&x==='lung')g.applyMatrix4(new T.Matrix4().makeScale(1.14,1.1,1.05).setPosition(0,-.06,0));return {x:gd===2&&x==='nguc'?'co':x,g};})();}

/* ---------- Hoa văn da: đoạn mã chèn vào shader của rong.js, biến c = màu, gPhat = phần tự phát sáng ---------- */
const CHUNG=`
  vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  vec3 hue_(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.67,.33)));}
  vec2 mat2D(vec3 p,vec3 n){vec3 a=abs(n);return a.x>a.y&&a.x>a.z?p.zy:a.y>a.z?p.xz+vec2(7.3,2.1):p.xy+vec2(3.7,5.9);}`;
const HOA_=[``,
 /* 1 khe nứt dung nham */`{vec3 q=P*2.6,i=floor(q),f=fract(q);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),r=g+h33(i+g+40.)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}float e=sqrt(b)-sqrt(a),n=1.-smoothstep(.02,.13,e),m=mk*(.35+.65*smoothstep(1.9,.3,P.y));c=mix(c,vec3(1.,.42,.06),n*m);gPhat+=vec3(1.,.33,.03)*n*m*(.75+.25*sin(uT*1.6+P.y*2.+P.z*3.));}`,
 /* 2 sao trời */`{float n=.5+.5*sin(P.z*1.9+1.3*sin(P.y*2.1+P.x))*cos(P.y*1.7-P.z);c=mix(c,vec3(.36,.10,.50),n*.45*mk);c=mix(c,vec3(.10,.28,.62),(1.-n)*.30*mk);vec3 q=P*5.2,i=floor(q),h=h33(i+40.);vec3 r=fract(q)-.25-.5*h;float s=step(.35,h.x)*(1.-smoothstep(.05,.15+.10*h.y,length(r)))*(.55+.45*sin(uT*(1.+2.*h.z)+h.x*40.));gPhat+=mix(vec3(1.,.95,.8),vec3(.75,.85,1.),h.y)*s*mk*1.9;}`,
 /* 3 cực quang */`{float t=uT*.35,w=P.y*2.2+.55*sin(P.z*2.3+t*1.7)+.4*sin(P.x*3.+P.z*1.1-t),b=pow(.5+.5*sin(w*2.6-t*1.5),2.2);vec3 k=mix(vec3(.12,.95,.62),vec3(.62,.36,1.),.5+.5*sin(w*1.1+P.z*1.4+t));c=mix(c,k,b*.55*mk);gPhat+=k*b*.30*mk;}`,
 /* 4 hoa đào */`{vec2 q=mat2D(P,vG_)*1.9,i=floor(q);vec3 h=h33(vec3(i,3.)+40.);vec2 r=fract(q)-.5-(h.xy-.5)*.25;float a=atan(r.y,r.x)+h.z*6.,R=.40*(.62+.38*abs(cos(a*2.5)))*step(.20,h.x),d=length(r);c=mix(c,vec3(.88,.16,.36),(1.-smoothstep(R-.02,R+.01,d))*step(.01,R)*mk*.85);c=mix(c,vec3(1.,.80,.25),(1.-smoothstep(.07,.10,d))*step(.01,R)*mk);}`,
 /* 5 tia sét */`{float k=abs(fract(P.y*1.7+.25)-.5)*2.,x=(P.z+abs(P.x)*.55)*1.45+.30*k+.35,d=abs(fract(x)-.5)/(1.+.0*k),w=.085*smoothstep(.15,.6,P.y)*(.55+.45*k),b=(1.-smoothstep(w*.75,w,d))*mk;c=mix(c,vec3(1.,.74,.05),b);float lo=pow(max(0.,sin(uT*1.3+sin(uT*.7)*2.)),24.);gPhat+=vec3(1.,.72,.12)*b*(.20+.9*lo);}`,
 /* 6 băng */`{vec3 q=P*3.4,i=floor(q);vec3 h=h33(floor(q+.35*sin(q.yzx*1.7))+40.);c=mix(c,mix(vec3(.38,.70,.95),vec3(1.),h.x),.38*mk);c=mix(c,vec3(.26,.58,.92),smoothstep(.9,.0,P.y)*.45*mk);float s=pow(max(0.,sin(uT*1.4+h.y*40.)),18.)*step(.72,h.z);gPhat+=vec3(.7,.9,1.)*s*.45*mk;}`,
 /* 7 vàng ròng */`{c=mix(c,c*vec3(1.05,.86,.52),v.x*.5*mk);float s=pow(max(0.,sin(P.z*1.1+P.y*.8-uT*1.1)),60.);gPhat+=vec3(1.,.85,.45)*s*.40;}`,
 /* 8 cầu vồng */`{vec3 k=hue_(fract(P.z*.20+P.y*.26-uT*.035));k=mix(vec3(1.),k,.72);c=mix(c,k,.86*max(mk,(1.-gBung)*.55));gPhat+=k*.05;}`,
 /* 9 lá */`{vec2 q=mat2D(P,vG_)*1.6,i=floor(q);vec3 h=h33(vec3(i,5.)+40.);vec2 r=fract(q)-.5;float a=h.z*6.28;r=mat2(cos(a),sin(a),-sin(a),cos(a))*r;float d=abs(r.y)-.20*(1.-pow(abs(r.x)/.40,2.)),l=(1.-smoothstep(-.012,.012,d))*step(abs(r.x),.40)*step(.12,h.x);c=mix(c,vec3(.07,.36,.06),l*.85*mk);c=mix(c,vec3(.78,.93,.42),l*(1.-smoothstep(.012,.028,abs(r.y)))*.8*mk);}`,
 /* 10 bọt nước */`{vec2 q=mat2D(P,vG_)*2.0,i=floor(q);vec3 h=h33(vec3(i,9.)+40.);vec2 r=fract(q)-.5-(h.xy-.5)*.35;float d=length(r),R=.12+.16*h.z,o=1.-smoothstep(.025,.045,abs(d-R));o=max(o,(1.-smoothstep(.03,.05,length(r-vec2(-.35,.35)*R))));c=mix(c,vec3(.93,1.,.97),o*.62*mk*step(.2,h.x));c=mix(c,vec3(1.,.50,.50),smoothstep(.55,.0,P.y)*.75*mk);}`,
 /* 11 hồng tím chuyển màu + chấm sao */`{c=mix(c,mix(vec3(1.,.42,.70),vec3(.42,.26,.86),smoothstep(.2,1.7,P.y)),.50*mk);vec2 q=mat2D(P,vG_)*2.4,i=floor(q);vec3 h=h33(vec3(i,2.)+40.);vec2 r=abs(fract(q)-.5-(h.xy-.5)*.4);float s=1.-smoothstep(.13,.17,pow(pow(r.x,.55)+pow(r.y,.55),1.82)*.62);c=mix(c,vec3(1.,.95,.78),s*step(.35,h.z)*mk);}`,
 /* 12 vảy viền vàng */`{c=mix(c,vec3(1.,.62,.10),smoothstep(.75,.05,P.y)*.75*mk);c=mix(c,vec3(1.,.76,.20),v.x*.85*(1.-vF_.z*.6)*(1.-gBung));gPhat+=vec3(1.,.45,.08)*v.x*.22*mk*(.7+.3*sin(uT*2.+P.z*3.));}`,
 /* 13 dưa hấu */`{float a=atan(P.x,P.y-1.05),s=sin(a*7.+.55*sin(P.z*7.)+.3*sin(P.z*15.));c=mix(c,vec3(.04,.24,.08),smoothstep(.15,.45,s)*.88*mk);if(vF_.z<.5){vec2 q=P.xy*vec2(4.6,3.6);q.x+=.5*mod(floor(q.y),2.);vec2 r=fract(q)-.5;c=mix(c,vec3(.12,.04,.03),(1.-smoothstep(.15,.20,length(r*vec2(1.6,1.))))*gBung);}}`,
 /* 14 sọc ong */`{float s=sin(P.z*7.2+.6);c=mix(c,vec3(.10,.055,.03),smoothstep(-.10,.06,s)*mk*smoothstep(.35,.55,P.y));c=mix(c,vec3(.10,.055,.03),smoothstep(.42,.30,P.y)*mk);}`,
 /* 15 bánh chưng: lá dong + lạt */`{c=mix(c,c*vec3(.55,.72,.42),(.5+.5*sin(P.y*34.+P.z*5.))*.5*mk);vec2 q=abs(fract(vec2(P.z*1.15+.15,P.y*1.15+.35))-.5);float l=max(smoothstep(.055,.035,q.x),smoothstep(.055,.035,q.y));c=mix(c,vec3(.98,.90,.62),l*mk);c*=1.-.35*mk*(1.-l)*(smoothstep(.09,.05,min(q.x,q.y)));}`,
 /* 16 đốm bò */`{float n=sin(P.z*3.1+1.2*sin(P.y*2.7+1.))+sin(P.y*3.3+P.x*2.6+1.4*sin(P.z*2.1));float m=(1.-gBung)*(1.-vN_.g)*(1.-vN_.a);c=mix(c,vec3(.10,.08,.08),smoothstep(.55,.66,n)*m*(1.-step(.5,vF_.z)*step(P.x,.0)));}`,
 /* 17 koi */`{float n=sin(P.z*2.6+1.5*sin(P.y*2.2+.6)+.5)+.9*sin(P.y*2.9+P.x*2.2+P.z),m=(1.-gBung)*(1.-vN_.g)*(1.-vN_.a);c=mix(c,vec3(.93,.16,.05),smoothstep(.35,.46,n)*m);c=mix(c,vec3(.07,.06,.09),smoothstep(1.05,1.12,sin(P.z*4.3+2.)+.8*sin(P.y*5.1+P.z*2.))*mk);c=mix(c,vec3(1.,.72,.32),v.x*.45*m);}`,
 /* 18 da rùa */`{vec3 q=P*4.2,i=floor(q);vec3 h=h33(i+40.);float d=length(fract(q)-.5-(h-.5)*.4);c=mix(c,vec3(.22,.52,.38),(1.-smoothstep(.22,.30,d))*step(.35,h.x)*.75*mk);c=mix(c,vec3(1.,.90,.55),smoothstep(.45,.10,P.y)*.35*mk);}`,
 /* 19 kẹo xoáy */`{float s=fract(P.y*1.25+P.z*.85+.10*sin(P.z*5.));vec3 k=s<.33?vec3(1.,.60,.80):s<.66?vec3(.98,.97,1.):vec3(.50,.84,.98);c=mix(c,k,.88*mk);}`,
 /* 20 mắt công */`{vec2 q=mat2D(P,vG_)*2.5;q.x+=.5*mod(floor(q.y),2.);vec2 r=fract(q)-.5;float d=length(r*vec2(1.,.86));c=mix(c,vec3(.16,.86,.56),(1.-smoothstep(.36,.40,d))*.75*mk);c=mix(c,vec3(1.,.76,.18),(1.-smoothstep(.24,.27,d))*.9*mk);c=mix(c,vec3(.06,.14,.62),(1.-smoothstep(.14,.17,d))*mk);}`,
 /* 21 bóng đêm */`{float n=sin(P.z*2.4+uT*.5+1.6*sin(P.y*2.-uT*.3))*sin(P.y*2.8+P.x*2.+uT*.4);float e=1.-smoothstep(.0,.10,abs(n));c=mix(c,vec3(.50,.14,.95),e*.65*mk);gPhat+=vec3(.42,.08,.95)*e*.45*mk;}`,
 /* 22 đèn lồng */`{float a=atan(P.x,P.y-1.05),r=1.-smoothstep(.05,.16,abs(fract(a*2.2)-.5));c=mix(c,vec3(1.,.80,.26),r*.8*mk);float g=exp(-pow((P.y-1.1)/.6,2.))*exp(-pow((P.z+.3)/.9,2.));gPhat+=vec3(1.,.42,.10)*g*(.30+.08*sin(uT*2.1))*mk;}`,
 /* 23 thạch anh */`{vec3 q=P*3.2;vec3 h=h33(floor(q+.4*sin(q.zxy*1.6))+40.);c=mix(c,mix(vec3(.42,.16,.78),vec3(.95,.86,1.),h.x),.50*mk);float s=pow(max(0.,sin(uT*1.5+h.y*40.)),20.)*step(.7,h.z);gPhat+=vec3(.85,.6,1.)*s*.5*mk;}`,
 /* 24 xà cừ */`{vec3 k=hue_(fract(P.y*.42+P.z*.30+.12*sin(P.z*3.+uT*.4)));c=mix(c,mix(vec3(1.),k,.32),.8*mk);float w=abs(sin(P.z*3.+2.*sin(P.y*3.)));c=mix(c,vec3(1.,.82,.45),(1.-smoothstep(.03,.09,w))*.65*mk*smoothstep(.4,.7,P.y));}`,
 /* 25 cáo: tất chân sẫm, vệt lửa kem */`{c=mix(c,vec3(.30,.10,.07),smoothstep(.62,.42,P.y+.06*sin(P.z*14.))*mk);float w=P.y-1.25-.22*sin(P.z*4.2)-.10*sin(P.z*9.);c=mix(c,vec3(1.,.93,.80),(1.-smoothstep(.05,.09,abs(w)))*.85*mk);}`,
 /* 26 vảy ngọc viền vàng */`{vec2 z=vay(mat2D(P,vG_)*.72);c=mix(c,vec3(.98,.80,.32),z.x*.90*(1.-gBung)*(1.-.5*vF_.z)*(1.-vN_.g)*(1.-vN_.a));c=mix(c,vec3(.10,.72,.66),z.y*.55*mk);gPhat+=vec3(.05,.5,.42)*pow(max(0.,sin(P.z*1.5-uT*1.2)),12.)*.22*mk;}`,
 /* 27 đồng tiền */`{vec2 q=mat2D(P,vG_)*2.05;q.x+=.5*mod(floor(q.y),2.);vec2 r=fract(q)-.5;float d=length(r),k=max(abs(r.x),abs(r.y));c=mix(c,vec3(1.,.74,.14),(1.-smoothstep(.33,.36,d))*mk);c=mix(c,vec3(.80,.42,.05),(1.-smoothstep(.015,.035,abs(d-.27)))*mk);c=mix(c,vec3(.66,.05,.08),(1.-smoothstep(.10,.12,k))*mk);}`,
 /* 28 âm dương: nửa trái đen, nửa phải trắng */`{float x=P.x+.16*sin(P.y*3.2+P.z*1.3),d=smoothstep(.03,-.03,x),m=(1.-vN_.a);c=mix(c,vec3(.085,.085,.115),d*m*(1.-gBung));c=mix(c,vec3(.20,.20,.26),d*gBung);vec2 q=vec2(P.y-1.15,P.z+.55);float o=1.-smoothstep(.20,.23,length(q));c=mix(c,mix(vec3(.10,.10,.13),vec3(.97),d),o*mk);}`,
 /* 29 */`{}`,
 /* 30 giáp */`{vec2 z=vay(mat2D(P,vG_)*.55);c=mix(c,c*vec3(.50,.36,.32),z.x*.9*mk);c*=1.+.22*z.y*mk;c=mix(c,vec3(.45,.20,.14),smoothstep(1.35,1.75,P.y)*.6*mk);}`,
];
export const hoaVan=n=>n?{chung:CHUNG,ma:`{vec3 P=vP_;float mk=(1.-gBung)*(1.-vN_.g)*(1.-vN_.a)*(1.-.88*vF_.z);${HOA_[n]}}`}:{chung:'',ma:''};

/* ---------- Hạt bay quanh giống hiếm ---------- */
const ve=(f)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,32);f(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
const HATF={
  sao:g=>{g.fillStyle='#fff6d0';g.beginPath();for(let i=0;i<8;i++){const q=i%2?7:28,a=i*PI/4;g.lineTo(Math.sin(a)*q,-Math.cos(a)*q);}g.fill();},
  lua:g=>{const d=g.createRadialGradient(0,8,2,0,4,26);d.addColorStop(0,'#fff2b0');d.addColorStop(.5,'#ff9a2a');d.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=d;g.beginPath();g.moveTo(0,-30);g.quadraticCurveTo(20,0,12,20);g.quadraticCurveTo(0,32,-12,20);g.quadraticCurveTo(-20,0,0,-30);g.fill();},
  set2:g=>{g.fillStyle='#b46aff';g.beginPath();g.arc(0,0,20,0,7);g.globalAlpha=.8;g.fill();g.globalAlpha=1;g.fillStyle='#f0d4ff';g.beginPath();g.arc(-3,-3,9,0,7);g.fill();},
  lam:g=>{const d=g.createRadialGradient(0,8,2,0,4,26);d.addColorStop(0,'#eaffff');d.addColorStop(.5,'#4ab8ff');d.addColorStop(1,'rgba(40,90,255,0)');g.fillStyle=d;g.beginPath();g.moveTo(0,-30);g.quadraticCurveTo(20,0,12,20);g.quadraticCurveTo(0,32,-12,20);g.quadraticCurveTo(-20,0,0,-30);g.fill();},
  xu:g=>{g.fillStyle='#e89a1a';g.beginPath();g.arc(0,0,26,0,7);g.fill();g.fillStyle='#ffd24a';g.beginPath();g.arc(0,-1,22,0,7);g.fill();g.fillStyle='#a8501a';g.fillRect(-7,-8,14,14);},
  set:g=>{g.fillStyle='#ffe34a';g.beginPath();[[6,-28],[-14,4],[-2,4],[-8,28],[14,-6],[2,-6]].forEach(([x,y])=>g.lineTo(x,y));g.fill();},
};
const khoH={};
export function taoHat(loai,k=1){
  const n=7,g=new T.Group(),t=khoH[loai]??=ve(HATF[loai]),ds=day(n,(u,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.frustumCulled=false;g.add(m);return {m,p:i/n,a:i*2.4,r:1.05+.25*Math.sin(i*5)};});
  return {g,update(t_){for(const h of ds){const u=(h.p+t_*(loai==='set'?.30:.16))%1,a=h.a+t_*.35;h.m.position.set(Math.sin(a)*h.r,(.35+2.5*u)*k,Math.cos(a)*h.r*.9-.2);const s=Math.sin(PI*u)*(loai==='set'?(Math.sin(t_*9+h.a*7)>.2?1:.25):.75+.25*Math.sin(t_*3+h.a));h.m.scale.setScalar(.17*s+.001);h.m.material.opacity=Math.min(1,s*1.3);}}};
}
