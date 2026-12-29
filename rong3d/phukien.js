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
  vay:([a,b])=>day(7,u=>phien({a:lerp(.84,-.58,u),L:lerp(1.38,.80,Math.pow(u,1.3)),W:.215,f:hinhVay,z:Math.sin(u*20)*.02,v:.22,gan:1,dam:.35},a,b,'#fff4ea')),
};
const T_=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
export class CanhPhien{
  constructor(loai,s,mau,vl){this.g=new T.Group();this.s=s;const g=gop(CANHF[loai](mau));if(s<0){const p=g.attributes.position,n=g.attributes.normal,i=g.index.array;for(let k=0;k<p.count;k++){p.setX(k,-p.getX(k));n.setX(k,-n.getX(k));}for(let k=0;k<i.length;k+=3)[i[k+1],i[k+2]]=[i[k+2],i[k+1]];}
    this.mang=this.xuong=new T.Mesh(g,vl);this.mang.castShadow=true;this.mang.receiveShadow=true;this.mang.frustumCulled=false;this.g.add(this.mang);this.dat(1,0);}
  dat(gap,cong){this.mang.rotation.set(0,this.s*.80*gap,this.s*(.10*gap+.18*cong),'YZX');const k=1-.16*gap;this.mang.scale.set(k,k,k);}
}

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
];
export const hoaVan=n=>n?{chung:CHUNG,ma:`{vec3 P=vP_;float mk=(1.-gBung)*(1.-vN_.g)*(1.-vN_.a)*(1.-.88*vF_.z);${HOA_[n]}}`}:{chung:'',ma:''};

/* ---------- Hạt bay quanh giống hiếm ---------- */
const ve=(f)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,32);f(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
const HATF={
  sao:g=>{g.fillStyle='#fff6d0';g.beginPath();for(let i=0;i<8;i++){const q=i%2?7:28,a=i*PI/4;g.lineTo(Math.sin(a)*q,-Math.cos(a)*q);}g.fill();},
  lua:g=>{const d=g.createRadialGradient(0,8,2,0,4,26);d.addColorStop(0,'#fff2b0');d.addColorStop(.5,'#ff9a2a');d.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=d;g.beginPath();g.moveTo(0,-30);g.quadraticCurveTo(20,0,12,20);g.quadraticCurveTo(0,32,-12,20);g.quadraticCurveTo(-20,0,0,-30);g.fill();},
  set:g=>{g.fillStyle='#ffe34a';g.beginPath();[[6,-28],[-14,4],[-2,4],[-8,28],[14,-6],[2,-6]].forEach(([x,y])=>g.lineTo(x,y));g.fill();},
};
const khoH={};
export function taoHat(loai,k=1){
  const n=7,g=new T.Group(),t=khoH[loai]??=ve(HATF[loai]),ds=day(n,(u,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.frustumCulled=false;g.add(m);return {m,p:i/n,a:i*2.4,r:1.05+.25*Math.sin(i*5)};});
  return {g,update(t_){for(const h of ds){const u=(h.p+t_*(loai==='set'?.30:.16))%1,a=h.a+t_*.35;h.m.position.set(Math.sin(a)*h.r,(.35+2.5*u)*k,Math.cos(a)*h.r*.9-.2);const s=Math.sin(PI*u)*(loai==='set'?(Math.sin(t_*9+h.a*7)>.2?1:.25):.75+.25*Math.sin(t_*3+h.a));h.m.scale.setScalar(.17*s+.001);h.m.material.opacity=Math.min(1,s*1.3);}}};
}
