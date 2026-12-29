/* Bảy con quái của trận đấu mỗi ngày, cùng chất với các bé rồng: thân nặn liền khối, lông lọn mập, mặt vẽ bằng shader mặt rồng.
   Hình: quai/<số>.bin, dựng bằng tools/3d/quai.py (đỉnh chỉ mang mặt nạ), màu ở BANG dưới đây. Mỗi trận chỉ tải một con (~0,3 MB).
   Mặt nhìn về +z, cao khoảng 2. Thứ tự khớp QUAI trong dau.js. */
import * as T from './three-lite.js';
import {MAT_MIENG,SANGDA,TONG} from './rong.js';
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=x=>x*x*(3-2*x),HZ=1.95,CO=.63;
/* c: các cặp màu theo thứ tự trong quai.py [da→bụng, sừng, lông gốc→ngọn, kem, vật 1, vật 2, vật 3, chữ]; sang: đầu; phu: màu phụ trên da; may: mày;
   mat: tròng mắt sáng→tối; mo: mắt mở; doc: mày xếch(-); ha: miệng hé; kl: cặp nào là kim loại; phat: tự sáng */
const BANG=[
  {c:[['#ef4a3c','#ffd9a8'],['#ffb62b','#fff0cf'],['#ff7a14','#ffd84a'],['#ff9a7a','#ffc0a0'],['#3aa6f0','#1c6fc4'],['#ffcf45','#e89a14'],['#ffffff','#ffffff'],['#ffffff','#ffffff']],sang:'#ff6f4e',phu:'#c42a2a',may:'#7a1410',mat:['#e0a02a','#8a3c10','#2a0d05'],mo:.96,doc:-.42,ha:.42},
  {c:[['#6fbf3f','#e6f4ae'],['#ffc637','#ffe27a'],['#2f7a3a','#7ac84a'],['#f2a58c','#ffc4a6'],['#c99a5e','#e2bd84'],['#8a5a34','#8a5a34'],['#fff','#fff'],['#a8620c','#a8620c']],sang:'#97d95a',phu:'#8a4f2c',may:'#1d4a22',mat:['#ff9a3a','#b8380e','#3a0d04'],mo:.74,doc:-.30,ha:.30,kl:[1]},
  {c:[['#d9a271','#f3dcbc'],['#ffd34d','#ffd34d'],['#fff','#fff'],['#fff3dc','#fffdf6'],['#3a211a','#3a211a'],['#ff6f9c','#ffe3ec'],['#58c7e8','#58c7e8'],['#fff','#fff']],sang:'#efc597',phu:'#b47a4a',may:'#6a3a20',mat:['#b08af0','#5a2fb0','#1c0c48'],mo:1,doc:-.34,ha:.45,bong:.6},
  {c:[['#ff8b2c','#fff2dc'],['#ffcf5a','#ffe9a8'],['#f2701a','#ffa64a'],['#ffe4c2','#fffaf0'],['#e23b48','#ff6a6a'],['#e8323c','#e8323c'],['#3a1a14','#3a1a14'],['#ffffff','#ffffff']],sang:'#ffa347',phu:'#5c2a1c',may:'#6a2410',mat:['#6fd06a','#1f7a3c','#06281a'],mo:.72,doc:-.26,ha:.25},
  {c:[['#a99bff','#e6deff'],['#ffd34d','#ffd34d'],['#c9bfff','#fff'],['#8ff0ff','#d8fbff'],['#5a3fb8','#5a3fb8'],['#fffaf0','#fffaf0'],['#ffc637','#ffc637'],['#8a7fc8','#8a7fc8']],sang:'#c9beff',phu:'#8a78f0',may:'#4a35a8',mat:['#ff9ae0','#a02c98','#33083a'],mo:1.05,doc:.30,ha:.55,bay:1,phat:.20},
  {c:[['#8fd13f','#f6fbc8'],['#4f9a2a','#4f9a2a'],['#ff5f8a','#ffb0c4'],['#fff1c9','#fffdf0'],['#e8323c','#e8323c'],['#fff','#fff'],['#ff7a3a','#ff7a3a'],['#fff','#fff']],sang:'#b9e65a',phu:'#ffb43a',may:'#2c5a16',mat:['#ff8a5a','#b83218','#380a06'],mo:.92,doc:-.24,ha:.35,phatR:6},
  {c:[['#7a52d8','#d9c6ff'],['#ffc637','#ffe693'],['#5a34b8','#a88af5'],['#fff3dc','#ffffff'],['#c8203c','#8f1230'],['#36b4f5','#36b4f5'],['#ff4a5c','#8a5230'],['#8a4a08','#8a4a08']],sang:'#9d78f2',phu:'#5a34b8',may:'#2f1674',mat:['#ff8a4a','#b8301c','#360a08'],mo:.84,doc:-.46,ha:.40,kl:[1]},
];
const kho={};
export function taiHinh(i){return kho[i]||(kho[i]=fetch(new URL('./quai/'+i+'.bin',import.meta.url)).then(r=>{if(!r.ok)throw new Error('quai '+r.status);return r.arrayBuffer();}).then(b=>{
  const [n,m,co]=new Float32Array(b,0,3),tay=[...new Float32Array(b,16,3)],p=new Int16Array(b,32,n*4),P=new Float32Array(n*3);for(let j=0;j<n;j++)for(let k=0;k<3;k++)P[j*3+k]=p[j*4+k]/32767*co;
  let o=32+n*8;const at=(K,ch=4)=>{const a=new T.BufferAttribute(new K(b,o,n*4),ch,true);o+=n*4;return a;},g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));
  const N=new Int8Array(b,o,n*4),N3=new Float32Array(n*3);o+=n*4;for(let j=0;j<n;j++)for(let k=0;k<3;k++)N3[j*3+k]=N[j*4+k]/127;g.setAttribute('normal',new T.BufferAttribute(N3,3));g.setAttribute('matna',at(Uint8Array));g.setAttribute('flow',at(Int8Array));g.setIndex(new T.BufferAttribute(new Uint16Array(b,o,m),1));g.computeBoundingSphere();
  return {g,vai:[tay[0],tay[2],-tay[1]]};}).catch(e=>{delete kho[i];throw e;}));}
/* hình giả bé xíu cùng chất liệu: vẽ trước một lần để lúc vào trận không khựng */
export const hinhMau=()=>{const g=new T.BufferGeometry(),f=(n,v)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(v),v.length/3));f('position',[0,0,0,.01,0,0,0,.01,0]);f('normal',[0,0,1,0,0,1,0,0,1]);f('matna',Array(12).fill(0));f('flow',Array(12).fill(0));g.setIndex([0,1,2]);return {g,vai:[0,0,0]};};
const c3=c=>new T.Color(c);
function daQuai(u){
  const m=new T.MeshPhysicalMaterial({roughness:.5,clearcoat:.2,clearcoatRoughness:.45,side:T.DoubleSide,shadowSide:T.FrontSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec4 matna,flow;varying vec4 vN_;varying vec4 vF_;varying vec3 vP_,vG_;uniform vec3 uVai;uniform vec2 uTT,uTP;uniform float uT;uniform vec3 uLac;
      vec3 quay(vec3 v,vec2 a){float c=cos(a.x),s=sin(a.x);v.yz=mat2(c,s,-s,c)*v.yz;c=cos(a.y);s=sin(a.y);v.xy=mat2(c,s,-s,c)*v.xy;return v;}`)
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec2 gt_=(flow.x<0.?uTT:uTP)*abs(flow.x);objectNormal=quay(objectNormal,gt_);')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vN_=matna;vF_=flow;vP_=position;vG_=normal;if(abs(flow.x)>.004){vec3 o=uVai*vec3(sign(flow.x),1.,1.);transformed=o+quay(transformed-o,gt_);}
      float q=matna.a,h=position.x*2.1+position.y*1.3;transformed+=q*(vec3(sin(uT*1.9+h),.5*sin(uT*2.3+h),.7*cos(uT*1.6+h))*.055+uLac);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec4 vN_,vF_;varying vec3 vP_,vG_;uniform vec3 uA[8],uB[8],uK[8],uSangD,uPhu,uGai,uM0,uM1,uM2;uniform float uSang,uMo,uNham,uDoc,uPu,uHa,uBuon,uNhay,uDo,uPhat;uniform vec2 uLiec;float gMat=0.,gHl=0.;vec3 gK;${MAT_MIENG}`)
      .replace('#include <color_fragment>',`int k=int(vN_.g*15.+.5);gK=uK[k];float t=vN_.r;t=mix(smoothstep(.05,.95,t),smoothstep(.45,.55,t),gK.z);vec3 a_=uA[k];
      if(k==0){a_=mix(a_,uSangD,smoothstep(.9,2.7,vP_.y));a_*=mix(vec3(1.,.88,.84),vec3(1.),smoothstep(.0,.9,vP_.y));}
      vec3 c=mix(a_,uB[k],t);c=mix(c,uPhu,smoothstep(.46,.54,vF_.z));if(k==0)c=mix(c,vec3(1.,.34,.30),smoothstep(0.,.9,vF_.y)*.55);
      c*=mix(vec3(.56,.36,.34),vec3(1.),smoothstep(.0,1.,vN_.b));
      if(k==0&&vP_.z>.15&&vG_.z>-.15&&vP_.y>1.2){vec2 mf=vec2(vP_.x,2.30+vP_.y-${HZ.toFixed(2)});float ma=clamp(length(vec2(length(dFdx(mf)),length(dFdy(mf))))*.55,.0015,.03);mat_mieng(c,mf,ma);}
      diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(gK.x,.40,gMat);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=gK.y;')
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-gMat;material.specularColor*=1.-.9*gMat;')
      .replace('#include <opaque_fragment>',SANGDA.replace('#include','outgoingLight+=diffuseColor.rgb*(gMat*.22+uPhat+(gK.x>.9?1.1:0.))+vec3(gHl*.9);outgoingLight=mix(outgoingLight,vec3(1.),uNhay);outgoingLight+=vec3(1.,.10,.02)*uDo;\n  #include')).replace('#include <tonemapping_fragment>',TONG);};
  m.customProgramCacheKey=()=>'quai1';return m;
}

export class Quai{
  /* hinh: kết quả của taiHinh(loai) */
  constructor(loai,hinh){
    this.loai=loai;const b=BANG[loai],g=this.g=new T.Group(),F=this.F=new T.Group();g.add(F);this.b=b;this.t=Math.random()*9;this.k=1;this.trungT=9;this.danhT=9;this.gongV=0;this.gong=false;this.thua=-1;this.vao=0;this.cuoi=0;this.nhay=1+Math.random()*2;this.mo=b.mo;this.ha=0;
    const v=(x)=>({value:x}),u=this.u={uA:v(b.c.map(x=>c3(x[0]))),uB:v(b.c.map(x=>c3(x[1]))),uK:v(b.c.map((_,k)=>V(b.phatR===k?1:b.kl?.includes(k)?.26:k===0&&b.bong?.30:[.50,.34,.60,.62,.42,.42,.42,.5][k],b.kl?.includes(k)?.38:0,[0,1,4,5,6,7].includes(k)&&!(loai===4&&k===0)&&!(k===1&&b.kl)?1:0))),
      uSangD:v(c3(b.sang)),uPhu:v(c3(b.phu)),uGai:v(c3(b.may)),uM0:v(c3(b.mat[0])),uM1:v(c3(b.mat[1])),uM2:v(c3(b.mat[2])),uSang:v(1),uMo:v(b.mo),uNham:v(0),uDoc:v(b.doc),uPu:v(.5),uHa:v(0),uBuon:v(0),uNhay:v(0),uDo:v(0),uPhat:v(b.phat||0),uLiec:v(new T.Vector2(-.03,-.01)),uVai:v(V(...hinh.vai)),uTT:v(new T.Vector2()),uTP:v(new T.Vector2()),uT:v(0),uLac:v(V(0,0,0))};
    const m=this.m=new T.Mesh(hinh.g,daQuai(u));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;F.add(m);this.co=CO*[1,1.04,.96,1,1,1.02,1.08][loai];this.zc=0;
  }
  /* chỗ miệng, để đạn bay ra */
  mieng(){return this.F.localToWorld(V(0,HZ-.46,1.02));}
  dau(){return this.F.localToWorld(V(0,HZ,.95));}
  trung(manh){this.trungT=0;this.lucT=manh?1.6:1;}
  danh(manh){this.danhT=0;this.lucD=manh?1.5:1;}
  update(dt){
    const t=this.t+=dt,F=this.F,u=this.u,b=this.b,m=(a,x,k)=>lerp(a,x,1-Math.exp(-dt*k));this.vao=Math.min(1,this.vao+dt/.7);this.trungT+=dt;this.danhT+=dt;this.gongV=m(this.gongV,this.gong?1:0,5);this.cuoi=Math.max(0,this.cuoi-dt);
    const v=this.vao,ra=v<1?1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2):1,th=Math.sin(t*2.6),gn=this.gongV;let nen=.022*th,x=0,y=0,z=0,rz=0,rx=0;
    if(b.bay)y+=.12+.09*Math.sin(t*1.9);
    if(gn>.01){nen-=.12*gn;x+=.03*gn*Math.sin(t*46);}
    const a=this.danhT/.75;if(a<1){const e=a<.35?-smooth(a/.35)*.35:lerp(-.35,1,smooth((a-.35)/.25))*(a<.6?1:1-smooth((a-.6)/.4));z+=.75*e*this.lucD;y+=.35*Math.max(0,Math.sin(PI*clamp((a-.3)/.4,0,1)))*this.lucD;rx+=.30*e;}
    const h=this.trungT/.55;if(h<1){const e=(1-h)*this.lucT;x+=.10*e*Math.sin(h*34);z-=.32*e*Math.sin(PI*Math.min(1,h*1.6));nen-=.16*e*Math.sin(PI*h);rx-=.22*e;}
    if(this.cuoi>0){nen+=.05*Math.abs(Math.sin(t*13));rx-=.08;}
    if(this.thua>=0){this.thua+=dt;const e=clamp(this.thua/1.5,0,1);rz+=e*e*9;y+=1.6*Math.sin(PI*Math.min(1,e*.75));this.k=Math.max(.001,1-smooth(clamp((e-.25)/.75,0,1)));this.g.visible=e<1;}
    F.position.set(x,y,z);F.rotation.set(rx,.05*Math.sin(t*1.1),rz+.025*Math.sin(t*1.7));const c=this.co*ra*this.k*(1+.10*gn);F.scale.set(c*(1-.5*nen),c*(1+nen),c*(1-.5*nen));
    /* lông, vạt áo trễ theo đà lao tới */
    const vz=clamp((z-this.zc)/Math.max(dt,.008),-3,3);this.zc=z;u.uLac.value.z=m(u.uLac.value.z,-vz*.10,9);u.uT.value=t;
    const giu=[0,-.10,0,0,-.05,0,0][this.loai],dg=a<1?-1.15*Math.sin(PI*Math.min(1,a*1.25)):0;
    [[u.uTT,-1],[u.uTP,1]].forEach(([q,s],i)=>{q.value.set(giu+dg+.06*Math.sin(t*2.6+i*1.4)-.35*gn,s*(.05*Math.sin(t*2.1+i)+(b.bay||this.loai===1?.10:.55)*gn));});
    /* mặt: chớp mắt, đau thì nhắm tịt, gồng thì xếch mày, trúng đòn hay cười thì há miệng */
    this.nhay-=dt;if(this.nhay<-.13)this.nhay=2.2+Math.random()*2.4;const dau=h<.8,vui=this.cuoi>0;
    u.uMo.value=m(u.uMo.value,this.nhay<0||dau||vui?0:this.thua>=0?1.1:b.mo*(1-.10*gn),dau?60:30);u.uNham.value=vui?1:0;u.uDoc.value=m(u.uDoc.value,dau||this.thua>=0?.7:b.doc-.35*gn-(a<1?.25:0),12);
    u.uHa.value=m(u.uHa.value,vui?1:a<1?.95:dau||this.thua>=0?.7:gn>.3?.15:b.ha+.10*Math.sin(t*1.3),14);u.uBuon.value=m(u.uBuon.value,dau||this.thua>=0?1:0,12);u.uPu.value=m(u.uPu.value,this.thua>=0?0:gn>.3?.15:.55,8);
    u.uNhay.value=h<.3?.55*(1-h/.3):0;u.uDo.value=gn*(.16+.12*Math.sin(t*12));
  }
  huy(){this.g.removeFromParent();this.m.material.dispose();}   /* hình giữ lại trong kho để đánh trận sau */
}
