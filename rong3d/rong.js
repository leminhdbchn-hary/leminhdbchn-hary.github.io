/* Con rồng: da tô theo bảng màu, cánh, mắt, xương và các tư thế. Mô hình: tools/3d/rong.py.
   Hệ trục: rồng nhìn về +Z, Y hướng lên, 1 đơn vị = 10 cm. */
import * as T from './three-lite.js';

export const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=T.MathUtils.lerp,smooth=t=>t*t*(3-2*t);
const X=V(1,0,0),Y=V(0,1,0),PI=Math.PI;

/* màu: than = thân, sang = đầu, bung = bụng, lua = bờm lửa/gai (gốc), ngon = ngọn lửa, kem = bờm má, sung = sừng, mat = tròng mắt (sáng → tối) */
export const MAU=[
  {ten:'Cam',than:'#ff8f1f',sang:'#ffb52e',bung:'#fff0d2',lua:'#f4411c',ngon:'#ff9a35',kem:'#fff1dc',sung:'#ffb62b',mat:['#c9742a','#6a3212','#241009']},
  {ten:'Đào',than:'#ff7fa8',sang:'#ffa6bd',bung:'#fff0ea',lua:'#e02d7c',ngon:'#ff93bd',kem:'#fff2f1',sung:'#ffcf7a',mat:['#b85a86','#6d2350','#250a20']},
  {ten:'Tím',than:'#9b78f0',sang:'#bb9dff',bung:'#f8eeff',lua:'#5a2fd0',ngon:'#c06bf5',kem:'#f7f0ff',sung:'#ffd06a',mat:['#9a6ae0','#4a2596','#170a38']},
  {ten:'Đỏ',than:'#ec3a2c',sang:'#ff6440',bung:'#ffe9c4',lua:'#ff9d12',ngon:'#ffd552',kem:'#fff0d4',sung:'#ffc02e',mat:['#c98a2a','#6e3a10','#261005']},
  {ten:'Ngọc',than:'#28bd93',sang:'#5fdcab',bung:'#f6fbdc',lua:'#0b8a83',ngon:'#58d6c4',kem:'#f4ffef',sung:'#ffcb4d',mat:['#3f9f7c','#14584a','#04201c']},
  {ten:'Biển',than:'#3d9cf5',sang:'#77c3ff',bung:'#f0f9ff',lua:'#1c4fd4',ngon:'#5fb4ff',kem:'#f1f9ff',sung:'#ffd267',mat:['#4589d8','#1c3f8c','#081530']},
  {ten:'Tuyết',than:'#dfe8f8',sang:'#f3f7ff',bung:'#ffffff',lua:'#8aa6f2',ngon:'#c5d8ff',kem:'#ffffff',sung:'#f6cf7e',mat:['#7f9be0','#3a4f9c','#121a3e']},
];
const mau3=c=>new T.Color(c);

/* ---------- Da: mặt nạ trong đỉnh + bảng màu; vảy cá chìm, nếp bụng chữ V, viền sáng ---------- */
function daRong(u){
  const m=new T.MeshPhysicalMaterial({roughness:.52,clearcoat:.18,clearcoatRoughness:.5,envMapIntensity:1});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 matna;attribute vec3 flow;varying vec4 vN_;varying vec3 vF_,vP_,vG_;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvN_=matna;vF_=flow;vP_=position;vG_=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec4 vN_;varying vec3 vF_,vP_,vG_;uniform vec3 uThan,uSangD,uBung,uGai,uNgon,uVuot;uniform float uSang;float gBung,gNep;
      /* vảy cá: hàng so le, trả về (nét viền, độ sáng trong vảy) */
      vec2 vay(vec2 p){vec2 r=vec2(0.);float best=9.;p*=5.2;float h=floor(p.y)-1.;for(int i=0;i<3;i++){float y=h+float(i),o=mod(y,2.)*.5,cx=floor(p.x-o+.5)+o;vec2 d=(p-vec2(cx,y+.25))/vec2(.56,1.02);float l=length(d);if(l<1.&&float(i)<best){best=float(i);r=vec2(smoothstep(.80,.97,l),1.-l);}}return r;}`)
      .replace('#include <color_fragment>',`
      gBung=smoothstep(.44,.56,vN_.r);float x=fract(vF_.x*4.0+abs(vP_.x)*.55*step(-3.,vF_.x)),d=min(x,1.-x);gNep=vF_.x<-3.?0.:gBung*smoothstep(.11,.0,d);
      vec3 w=abs(normalize(vG_));w=pow(w,vec3(4.));w/=w.x+w.y+w.z;vec2 v=vay(vP_.zy*vec2(1.,1.))*w.x+vay(vP_.xy)*w.z+vay(vP_.xz)*w.y;
      float co=smoothstep(.35,.75,.5+.5*sin(vP_.z*3.1+vP_.y*2.3+1.)*cos(vP_.y*2.9-vP_.z*1.7))*.65+.35;co*=1.-.75*vF_.z;co*=smoothstep(.10,.45,vP_.y);
      vec3 da=mix(uThan,uSangD,clamp(vF_.z+.22*smoothstep(.5,1.6,vP_.y),0.,1.));da*=mix(vec3(1.),vec3(1.,.86,.80),smoothstep(1.,.1,vP_.y)*.5);
      da=mix(da,da*da*vec3(1.,.80,.74),v.x*.50*co)*(1.+.10*v.y*co);
      vec3 c=mix(da,uBung,gBung);c=mix(c,c*vec3(.93,.76,.60),gNep*.75);
      c=mix(c,mix(uGai,uNgon,.18),vN_.g);c=mix(c,uVuot,vN_.a);c=mix(c,vec3(1.,.34,.26),vF_.y*.50);
      float ao=vN_.b;c*=mix(vec3(.62,.38,.32),vec3(1.),ao);diffuseColor.rgb=c;`)
      .replace('#include <opaque_fragment>',SANGDA);
  };
  m.customProgramCacheKey=()=>'rong2';return m;
}
/* viền sáng ấm quanh mép, giữ màu tươi như tranh (tông màu của phòng làm nhạt đi) */
const SANGDA=`vec3 V0=normalize(vViewPosition);float vien=pow(1.-max(0.,dot(normal,V0)),2.4);
  float lu=dot(outgoingLight,vec3(.2126,.7152,.0722));outgoingLight=max(vec3(0.),mix(vec3(lu),outgoingLight,1.22));
  outgoingLight+=diffuseColor.rgb*vec3(.20,.16,.13)*uSang+mix(diffuseColor.rgb,vec3(1.,.93,.80),.30)*vien*.26*uSang;
  #include <opaque_fragment>`;
/* bờm: r = loại (0 kem, .5 vàng, 1 lửa), g = gốc → ngọn, b = nhịp; ngọn đung đưa theo gió và theo đầu */
function bomMat(u){
  const m=new T.MeshPhysicalMaterial({roughness:.55,clearcoat:.12,clearcoatRoughness:.5});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 matna;varying vec4 vN_;uniform float uT;uniform vec3 uLac;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vN_=matna;float q=matna.g*matna.g,h=matna.b*6.283;transformed+=q*(vec3(sin(uT*1.7+h),.6*sin(uT*2.1+h*1.7),.7*cos(uT*1.5+h))*.030+uLac*(.8+.4*sin(h)));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vN_;uniform vec3 uGai,uNgon,uKem,uSung;uniform float uSang;')
      .replace('#include <color_fragment>',`float t=vN_.g;vec3 kem=mix(uKem*vec3(.93,.82,.72),uKem,smoothstep(0.,.45,t)),vg=mix(uSung,mix(uSung,uKem,.35),t),lua=mix(uGai,uNgon,smoothstep(.35,1.,t)*.85);
      diffuseColor.rgb=vN_.r<.25?kem:vN_.r<.6?vg:vN_.r<.9?mix(uNgon,uSung,t*.6):lua;`)
      .replace('#include <opaque_fragment>',SANGDA);};
  m.customProgramCacheKey=()=>'bom';return m;
}
/* chất liệu một màu, cùng kiểu sáng với da */
function tron(mau,u,o={}){const m=new T.MeshPhysicalMaterial({color:mau,roughness:.5,clearcoat:.2,clearcoatRoughness:.45,...o});
  m.onBeforeCompile=s=>{s.uniforms.uSang=u.uSang;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSang;').replace('#include <opaque_fragment>',SANGDA);};m.customProgramCacheKey=()=>'tron';return m;}

/* ---------- Mắt: tròng to có thớ sáng, đáy mắt hắt sáng, đồng tử tròn ---------- */
function matTex(mm){
  const n=384,k=document.createElement('canvas');k.width=k.height=n;const g=k.getContext('2d'),im=g.createImageData(n,n),d=im.data,rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),[A,B,C]=mm.map(rgb);
  const bam=i=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x);},nh=(u,m)=>{const i=Math.floor(u),f=u-i,w=f*f*(3-2*f);return bam((i%m+m)%m+m*7)*(1-w)+bam(((i+1)%m+m)%m+m*7)*w;};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x-n/2+.5)/(n/2),v=(y-n/2+.5)/(n/2),q=Math.hypot(u,v),a=Math.atan2(v,u)/(2*PI)+.5,o=(y*n+x)*4;
    const tho=nh(a*70,70)*.6+nh(a*180+q*5,180)*.4,e=clamp(.62-v*.62+(q-.6)*.9+(tho-.5)*.16,0,1),c=e<.5?A.map((p,j)=>lerp(p,B[j],e*2)):B.map((p,j)=>lerp(p,C[j],e*2-1));
    const s=1+(tho-.5)*.35*clamp((.9-q)*5,0,1),vien=smooth(clamp((q-.86)/.10,0,1));
    for(let j=0;j<3;j++)d[o+j]=clamp(c[j]*s*(1-vien)+C[j]*.35*vien,0,255);d[o+3]=255;}
  g.putImageData(im,0,0);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
const dang=(x,y,phia)=>y*(1-.06*x*x)+.05*x*phia;
function nhanMat(eg,phia){const g=eg.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,dang(p.getX(i),p.getY(i),phia));g.computeVertexNormals();return g;}
function cungMat(){const c=new T.CatmullRomCurve3([-1,-.6,0,.6,1].map(x=>V(x*.20,.11*(1-x*x)-.04,-.05*x*x)));return new T.TubeGeometry(c,24,.027,8);}

/* ---------- Cánh dơi mềm: tính lại đỉnh theo độ gập (0 xoè, 1 khép) ---------- */
class Canh{
  constructor(s,da,mang){
    this.s=s;this.g=new T.Group();this.gap=1;
    /* [xoè, khép]: ra ngoài, lên, ra sau */
    this.P={c:[[.62,.62,.02],[.26,.50,.06]],n:[[[1.62,.86,.16],[.56,.46,1.10]],[[1.42,.12,.34],[.50,.10,1.06]],[[.92,-.30,.42],[.36,-.14,.88]]],b:[[.03,-.42,.36],[.12,-.16,.52]]};
    this.N=10;this.M=9;const N=this.N,M=this.M,ix=[];this.tam=4;
    for(let k=0;k<3;k++)for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=k*(N+1)*(M+1)+i*(M+1)+j,b=a+M+1;ix.push(a,b,a+1,b,b+1,a+1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*(N+1)*(M+1)*3),3));g.setIndex(ix);
    this.mang=new T.Mesh(g,mang);
    /* xương: cánh tay + 3 ngón, mỗi ống R cạnh × K khúc */
    this.R=8;this.K=9;const R=this.R,K=this.K,iy=[];for(let k=0;k<4;k++)for(let i=0;i<K;i++)for(let j=0;j<R;j++){const a=k*(K+1)*R+i*R+j,b=k*(K+1)*R+i*R+(j+1)%R;iy.push(a,b,a+R,b,b+R,a+R);}
    const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(new Float32Array(4*(K+1)*R*3),3));h.setIndex(iy);this.xuong=new T.Mesh(h,da);
    this.khop=new T.Mesh(new T.SphereGeometry(.088,16,12),da);
    for(const m of [this.mang,this.xuong,this.khop]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.g.add(m);}
    this.dat(1,0);
  }
  dat(gap,cong){   /* cong: đầu cánh cong theo gió khi vỗ */
    if(Math.abs(gap-this.gapC)<.002&&Math.abs(cong-this.congC)<.004)return;this.gapC=gap;this.congC=cong;
    const s=this.s,p=([a,b])=>{const v=V(lerp(a[0],b[0],gap),lerp(a[1],b[1],gap)+.30*Math.sin(PI*gap)*(a[0]>.9?1:0),-lerp(a[2],b[2],gap));v.y+=cong*Math.max(0,v.x-.3)*.5;v.x*=s;return v;};
    const O=V(0,0,0),E=p(this.P.c),F=this.P.n.map(p),B=p(this.P.b),{N,M,R,K}=this,a=this.mang.geometry.attributes.position,q=V(0,0,0),u=V(0,0,0);let i=0;
    const phong=(e,a_,b_,t)=>{const k=1+.10*Math.sin(PI*e)*0;return k;};
    const dai=(f,e)=>{const m=f.clone().sub(E);return E.clone().addScaledVector(m,e).add(V(0,.10*Math.sin(PI*e)*m.length(),0));};
    for(let k=0;k<3;k++){const A_=F[k],C_=k<2?F[k+1]:B;
      for(let x=0;x<=N;x++)for(let y=0;y<=M;y++){const e=x/N,t=y/M,l=Math.sin(PI*t),r=e*(1-.20*l*(k<2?1:.7));
        q.copy(dai(A_,r));u.copy(k<2?dai(C_,r):O.clone().lerp(E,1-0).lerp(C_,r).lerp(O.clone().lerp(C_,r),smooth(t)));if(k<2)q.lerp(u,t);else q.lerp(u,t);
        q.z-=.10*l*e*(1-gap*.6);a.setXYZ(i++,q.x,q.y,q.z);}}
    a.needsUpdate=true;this.mang.geometry.computeVertexNormals();
    const b=this.xuong.geometry.attributes.position,n1=V(0,0,0),n2=V(0,0,0),d=V(0,0,0);i=0;
    for(let k=0;k<4;k++)for(let x=0;x<=K;x++){const e=x/K;if(k===0){q.copy(O).lerp(E,e);d.copy(E);}else{q.copy(dai(F[k-1],e));d.copy(F[k-1]).sub(E);}
      d.normalize();n1.set(0,0,1).addScaledVector(d,-d.z).normalize();n2.crossVectors(d,n1);const r=(k===0?lerp(.115,.080,e):lerp(.066,.016,Math.pow(e,.8)))*(x===K&&k?.3:1);
      for(let j=0;j<R;j++){const t=j/R*2*PI;b.setXYZ(i++,q.x+(n1.x*Math.cos(t)+n2.x*Math.sin(t))*r,q.y+(n1.y*Math.cos(t)+n2.y*Math.sin(t))*r,q.z+(n1.z*Math.cos(t)+n2.z*Math.sin(t))*r);}}
    b.needsUpdate=true;this.xuong.geometry.computeVertexNormals();this.khop.position.copy(E);
  }
}

const TU={ // cao hông, hông trước/sau, độ nghiêng (thế giới) hông-lưng-ngực-cổ-đầu, chân trước/sau [x,z,gập], đuôi [nâng, cong, xoè ngang], cánh khép
  dung:{hy:1.17,hz:-.80,p:[0,0,0,0,0],ft:[.38,.54,0],fs:[.42,-.62,0],d:[-.10,.17,.10],bend:0,canh:.80},
  vui: {hy:1.15,hz:-.80,p:[0,0,-.05,-.10,-.04],ft:[.38,.54,0],fs:[.42,-.62,0],d:[.25,.16,.0],bend:0,canh:.25},
  ngoi:{hy:.66,hz:-.62,p:[-.55,-.47,-.36,-.10,.02],ft:[.29,.42,0],fs:[.62,.14,-1.0],d:[-.18,.24,.20],bend:0,canh:.70},
  ngoc:{hy:.66,hz:-.62,p:[-.62,-.56,-.44,-.12,.02],ft:[.25,.98,-1.05],fs:[.64,.18,-1.0],d:[-.18,.24,.20],bend:0,canh:.70,nangT:.80},
  tam: {hy:.66,hz:-.62,p:[-.55,-.47,-.36,-.10,.02],ft:[.29,.42,0],fs:[.62,.14,-1.0],d:[.75,.10,.0],bend:0,canh:.98},
  nam: {hy:.69,hz:-.80,p:[.02,-.04,-.08,-.04,.02],ft:[.42,.98,-.55],fs:[.64,-.10,-1.0],d:[-.10,.17,.22],bend:.04,canh:.97},
  buon:{hy:.67,hz:-.80,p:[.03,.05,.12,.24,.16],ft:[.46,.98,-.55],fs:[.64,-.10,-1.0],d:[-.1,.0,.28],bend:.04,canh:1.0},
  ngu: {hy:.67,hz:-.70,p:[.04,.06,.10,.22,.10],ft:[.38,.74,-.60],fs:[.62,-.05,-1.0],d:[-.1,.0,.46],bend:.16,canh:1.0},
  an:  {hy:1.02,hz:-.80,p:[.02,.10,.30,.70,.93],ft:[.44,.62,0],fs:[.44,-.62,0],d:[-.05,.14,.08],bend:0,canh:.85},
  giat:{hy:1.02,hz:-.92,p:[-.05,-.03,-.06,-.12,-.04],ft:[.46,.62,0],fs:[.48,-.70,0],d:[.75,.08,.0],bend:0,canh:.45},
  bay: {hy:1.22,hz:-.72,p:[-.42,-.40,-.34,-.14,.0],ft:[.36,.50,.75],fs:[.40,-.34,.85],d:[-.75,.22,.05],bend:0,canh:0},
  phun:{hy:1.06,hz:-.84,p:[-.02,-.02,-.10,-.02,.02],ft:[.46,.62,0],fs:[.48,-.66,0],d:[-.05,.16,.06],bend:0,canh:.12},
};
/* nét mặt: mo = mắt mở, doc = mày xếch(-)/rủ(+), tai = vây tai cụp ra sau, xoe = ngả xuống, pu = đồng tử, cuoi = miệng hé, nuoc = rơm rớm */
const NET={
  thuong:{mo:1,doc:0,tai:0,xoe:0,pu:.45,cuoi:0,nuoc:0},
  chuY:  {mo:1.05,doc:.10,tai:-.25,xoe:-.25,pu:.85,cuoi:.15,nuoc:0},
  hai:   {mo:1,doc:.10,tai:0,xoe:-.05,pu:.65,cuoi:.80,nuoc:0},
  an:    {mo:.94,doc:.05,tai:.10,xoe:.10,pu:.5,cuoi:0,nuoc:0},
  buon:  {mo:.74,doc:.95,tai:.35,xoe:1.0,pu:.80,cuoi:0,nuoc:1},
  so:    {mo:1.12,doc:.60,tai:.7,xoe:.4,pu:.10,cuoi:.30,nuoc:0},
  xin:   {mo:1.06,doc:.75,tai:0,xoe:.35,pu:1,cuoi:0,nuoc:0},
  ve:    {mo:0,doc:.10,tai:.10,xoe:.25,pu:.4,cuoi:.70,nuoc:0},
  ngu:   {mo:0,doc:.05,tai:.15,xoe:.45,pu:.4,cuoi:0,nuoc:0},
  gang:  {mo:.72,doc:-.60,tai:.45,xoe:-.2,pu:.45,cuoi:0,nuoc:0},
};

export class Rong{
  /* gltf: mô hình giai đoạn, gd: {hs,n} từ rong.json, mm: bảng màu, co: {canh: cỡ cánh, k: cỡ người} */
  constructor(gltf,gd,mm,co){
    const g=this.g=new T.Group(),src=gltf.getObjectByProperty('isSkinnedMesh',true);gltf.updateMatrixWorld(true);this.k=co.k;this.co=co;
    /* dựng lại xương không xoay sẵn để tính tư thế bằng toạ độ cho gọn */
    const old=src.skeleton.bones,at={},B=this.B={};old.forEach(b=>at[b.name]=b.getWorldPosition(V(0,0,0)));
    old.forEach(b=>{const n=B[b.name]=new T.Bone();n.name=b.name;});
    old.forEach(b=>{const p=B[b.parent?.name],n=B[b.name];n.position.copy(at[b.name]);if(p){n.position.sub(at[b.parent.name]);p.add(n);}else g.add(n);});
    this.at=at;g.updateMatrixWorld(true);
    const u=this.u={uThan:{value:mau3(mm.than)},uBung:{value:mau3(mm.bung)},uSangD:{value:mau3(mm.sang)},uGai:{value:mau3(mm.lua)},uNgon:{value:mau3(mm.ngon)},uKem:{value:mau3(mm.kem)},uSung:{value:mau3(mm.sung)},uVuot:{value:mau3('#fff0d0')},uT:{value:0},uLac:{value:V(0,0,0)},uSang:{value:1}};
    const sk=new T.Skeleton(old.map(b=>B[b.name])),geo=src.geometry;geo.setAttribute('matna',geo.attributes.color);geo.deleteAttribute('color');geo.setAttribute('flow',geo.attributes._flow||geo.attributes._FLOW);
    const da=this.da=daRong(u),skin=this.skin=new T.SkinnedMesh(geo,da);skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;g.add(skin);skin.bind(sk,new T.Matrix4());
    const xuongM=tron(mm.lua,u),mang=tron(mm.ngon,u,{side:T.DoubleSide,emissive:mm.ngon,emissiveIntensity:.12}),daT=tron(mau3(mm.sang).lerp(mau3(mm.than),.45),u),bom=this.bomM=bomMat(u);
    /* nét mặt: nhóm F gắn vào xương đầu, toạ độ chuẩn × cỡ đầu */
    const F=this.F=new T.Group(),N0=V(0,1.48,.70);F.scale.setScalar(gd.hs);B.dau.add(F);this.hs=gd.hs;
    for(const n of ['MuiT','MuiP','Mieng','MomMo','MomNgam','LuoiMo','LuoiNgam','MayT','MayP','SungT','SungP','TaiT','TaiP','TrongT','TrongP','Bom','Nanh']){const m=gltf.getObjectByName(n);m.removeFromParent();m.position.sub(N0);F.add(m);m.castShadow=/Sung|Tai|Bom/.test(n);m.receiveShadow=true;this[n]=m;}
    this.SungT.material=this.SungP.material=tron(mm.sung,u,{roughness:.32,clearcoat:.5,clearcoatRoughness:.25});this.TaiT.material=this.TaiP.material=daT;this.TrongT.material=this.TrongP.material=tron(mau3(mm.lua).lerp(mau3('#ff8d86'),.45),u);
    this.MayT.material=this.MayP.material=tron(mau3(mm.lua).lerp(mau3(mm.than),.12),u);
    for(const k of ['T','P']){const a=this['Tai'+k],b=this['Trong'+k];b.position.set(0,0,0);a.add(b);}
    const ld=this.LongDuoi=gltf.getObjectByName('LongDuoi');ld.removeFromParent();ld.position.sub(at.duoi6);B.duoi6.add(ld);ld.castShadow=ld.receiveShadow=true;
    for(const m of [this.Bom,ld]){m.geometry.setAttribute('matna',m.geometry.attributes.color);m.geometry.deleteAttribute('color');m.material=bom;m.frustumCulled=false;}
    this.may0={T:this.MayT.position.clone(),P:this.MayP.position.clone()};
    /* miệng: nội suy giữa khuôn ngậm và khuôn há */
    this.mom=[['MomMo','MomNgam'],['LuoiMo','LuoiNgam']].map(([a,b])=>{const m=this[a],x=m.geometry.attributes.position,y=this[b].geometry.attributes.position;this[b].visible=false;m.castShadow=false;m.material.side=T.DoubleSide;
      if(x.count!==y.count)throw Error('khuôn miệng lệch số điểm');return {m,mo:x.array.slice(),ng:y.array.slice()};});this.momV=-1;
    const mt=matTex(mm.mat),em=new T.MeshPhysicalMaterial({map:mt,emissive:'#ffffff',emissiveMap:mt,emissiveIntensity:.34,roughness:.10,clearcoat:1,clearcoatRoughness:.04}),tr=new T.MeshBasicMaterial({color:'#ffffff'}),tg=new T.MeshPhysicalMaterial({color:'#fffdf8',emissive:'#ffffff',emissiveIntensity:.22,roughness:.18,clearcoat:1,clearcoatRoughness:.06}),den=new T.MeshBasicMaterial({color:'#140c18'}),nau=new T.MeshStandardMaterial({color:'#3c2230',roughness:.5}),cg=cungMat(),eg=new T.SphereGeometry(1,40,28);
    {const p=eg.attributes.position,uv=eg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+1)/2,(p.getY(i)+1)/2);}
    this.mat_=['T','P'].map((k,i)=>{const a=gltf.getObjectByName('Mat'+k).position,h=gltf.getObjectByName('MatHuong'+k).position.clone().sub(a),g=new T.Group(),cau=new T.Group();g.position.copy(a).sub(N0);g.rotation.order='YXZ';g.rotation.set(-Math.atan2(h.y,Math.hypot(h.x,h.z))*.6,Math.atan2(h.x,h.z)*.86,0);
      const sg=i?1:-1,RX=.268,RY=.318,l=new T.Mesh(nhanMat(eg,sg),tg),e=new T.Mesh(eg,em),long=new T.Group();l.scale.set(RX,RY,.090);e.scale.set(.222,.268,.032);e.position.set(0,0,.073);long.position.set(-sg*.022,-.008,0);
      const dt_=new T.Mesh(eg,den);dt_.position.set(0,.010,.090);dt_.scale.set(.12,.165,.018);
      const s1=new T.Mesh(eg,tr),s2=new T.Mesh(eg,tr),s3=new T.Mesh(eg,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.30,depthWrite:false}));s1.position.set(.068,.110,.100);s1.scale.set(.066,.076,.014);s2.position.set(-.072,-.080,.100);s2.scale.set(.022,.024,.008);s3.position.set(.0,-.160,.088);s3.scale.set(.090,.034,.012);long.add(e,dt_,s1,s2,s3);cau.add(l,long);
      const diem=(t,z)=>{const x=Math.cos(t);return V(x*RX*1.012,dang(x,Math.sin(t),sg)*RY*1.012,z);},net=(ds,day)=>{const c=new T.CatmullRomCurve3(ds),N=40,R=8,g_=new T.TubeGeometry(c,N,1,R),p=g_.attributes.position;
        for(let j=0;j<=N;j++){const u=j/N,o=c.getPointAt(u),k_=day(u);for(let m=0;m<=R;m++){const q=j*(R+1)+m;p.setXYZ(q,o.x+(p.getX(q)-o.x)*k_,o.y+(p.getY(q)-o.y)*k_,o.z+(p.getZ(q)-o.z)*k_);}}return new T.Mesh(g_,nau);};
      const tren=[...Array(11)].map((_,j)=>diem(sg>0?PI*(.95-.91*j/10):PI*(.05+.91*j/10),.026)),cuoi=tren[tren.length-1];tren.push(V(cuoi.x+sg*.050,cuoi.y+.026,.004));
      cau.add(net(tren,u=>.008+.026*Math.pow(Math.sin(PI*clamp(u*.86+.07,0,1)),.8)*(u>.9?(1-u)*10:1)),net([...Array(11)].map((_,j)=>diem(PI*(1.08+.84*j/10),.014)),u=>.002+.006*Math.sin(PI*u)));
      const c=new T.Mesh(cg,nau);c.position.z=.028;g.add(cau,c);F.add(g);return {g,cau,c,long,x0:long.position.x,dt:dt_,p0:g.position.clone()};});
    this.le_=new T.Mesh(eg,new T.MeshPhysicalMaterial({color:'#a9dcff',roughness:.05,clearcoat:1,transparent:true,opacity:.85}));F.add(this.le_);this.leT=0;
    this.mom0=V(0,1.74,2.00+gd.mom).sub(N0);
    /* cánh gắn vào ngực */
    this.canh=!co.canh?[]:[-1,1].map(s=>{const c=new Canh(s,xuongM,mang);c.g.position.set(s*.30,1.52,.02).sub(at.nguc);c.g.scale.setScalar(co.canh);c.g.rotation.order='YXZ';B.nguc.add(c.g);return c;});
    /* ngọc rồng ôm trước ngực */
    this.ngoc=new T.Mesh(new T.SphereGeometry(.30,40,28),new T.MeshPhysicalMaterial({color:'#ffc62e',emissive:'#ff9d12',emissiveIntensity:.30,roughness:.14,clearcoat:1,clearcoatRoughness:.05}));this.ngoc.castShadow=true;this.ngoc.visible=false;g.add(this.ngoc);this.omV=0;
    /* tham số đang chạy */
    this.p=JSON.parse(JSON.stringify(TU.ngoi));this.to=TU.ngoi;this.tu='ngoi';this.nhin=null;this.ly=0;this.lp=0;this.vay=1;this.t=0;this.chop=2;this.buoc=0;this.di=0;this.nhay=0;this.gio=0;this.gioTo=0;this.nghieng=0;this.nghiengTo=0;
    this.n={...NET.thuong};this.nTo=NET.thuong;this.act=null;this.ham=0;this.anT=0;this.ngang=1;this.gat=0;this.dop=false;this.giatTai=[0,0];this.liec=V(0,0,0);this.liecT=0;this.tyG=this.tpG=0;this.nhanh=0;this.vt={};this.nhipTu=4;this.lac=0;this.nhac=[0,0,0,0];this.vo=0;this.voTo=0;this.voT=0;this.phunTo=0;this.phun=0;
    this.legs=['T','P'].flatMap((k,i)=>[{k:['ct1'+k,'ct2'+k,'ct3'+k],par:'nguc',s:i?1:-1,front:true,ph:i?.75:.25},{k:['cs1'+k,'cs2'+k,'cs3'+k,'cs4'+k],par:'hong',s:i?1:-1,front:false,ph:i?.5:0}]);
    for(const l of this.legs){const q=l.k.map(n=>at[n]);l.off=q[0].clone().sub(at[l.par]);l.r=q.slice(1).map((v,i)=>v.clone().sub(q[i]));l.L=l.r.map(v=>v.length());
      const tip=l.front?V(l.s*.38,.12,.52):V(l.s*.42,.12,-.62);l.last=tip.clone().sub(q[q.length-1]);l.tip=tip;}
    this.dr=[...Array(7)].map((_,i)=>i<6?at['duoi'+(i+1)].clone().sub(at['duoi'+i]):at.duoi6.clone().sub(at.duoi5));
  }
  tuThe(n,nhanh=0){if(n==='an'&&this.tu!=='an'){this.anT=0;this.ngang=1;}this.tu=n;this.to=TU[n];this.nhanh=nhanh;}
  bieuCam(n){this.nTo=NET[n];}
  /* cử chỉ một lần: keu, ngap (ngáp), cham (chớp mắt chậm), hat (hắt hơi) */
  cuChi(ten,giay){this.act={ten,t:0,T:giay??{keu:.95,ngap:3,cham:1.9,hat:1.5}[ten]};}
  lx(ten,x,dich,toc,dt){const w=toc*2.1,v=this.vt[ten]||0,d=x-dich,m=(v+w*d)*dt,ex=Math.exp(-w*dt);this.vt[ten]=(v-w*m)*ex;return dich+(d+m)*ex;}
  update(dt){
    this.t+=dt;const t=this.t,p=this.p,q=this.to,k=this.lx('nhip',this.nhipTu,this.nhanh||(this.tu==='ngu'?2.2:4),6,dt),B=this.B,cu=this.legs.map(l=>l.front?[p.ft[0],p.ft[1]]:[p.fs[0],p.fs[1]]);this.nhipTu=k;
    for(const n of ['hy','hz','bend','canh'])p[n]=this.lx(n,p[n],q[n],n==='canh'?k*1.3:k,dt);for(const n of ['p','ft','fs','d'])for(let i=0;i<p[n].length;i++)p[n][i]=this.lx(n+i,p[n][i],q[n][i],k*(n==='p'?1.12-.05*i:1),dt);
    const e=(ten,a,b,r)=>this.lx(ten,a,b,r,dt);
    this.di=e('di',this.di,this.diTo||0,6);this.gio=e('gio',this.gio,this.gioTo,9);this.nghieng=e('nghieng',this.nghieng,this.nghiengTo,5);
    this.buoc+=dt*(this.nhip||1.15);
    const w=this.di,ph=this.buoc*PI*2,breath=Math.sin(t*(this.tu==='ngu'?1.5:2.4))*(1-w),bay=this.tu==='bay';
    const eat=this.tu==='an'?1:0,n=this.n;for(const a in n)n[a]=e('n'+a,n[a],this.nTo[a],a==='mo'?9:a==='pu'?4:6);
    let ham=0,mo=n.mo,taiB=n.tai,xoe=n.xoe,gat=0,cui=0,roll=0;this.dop=false;this.hatBat=false;
    /* ăn: cúi đớp, nhấc đầu lên một chút, nghiêng đầu nhai, thỉnh thoảng ngẩng nhìn */
    if(eat){this.anT+=dt;const cy=2.5,c=this.anT%cy,v=Math.floor(this.anT/cy),ben=v%2?1:-1,ngo=v%3===1;
      if(c<.95){const k=c-.30;this.ngangTo=c<.30?.0:.10*(.5-.5*Math.cos(k*22));if(c>.22){ham=.40*(.5-.5*Math.cos(k*22+1.2));this.dop=true;}}
      else{this.ngangTo=ngo&&c<2.2?2.5:1;const m=(c-1.05)*2*PI*3.3;if(c>1.05&&c<2.35){ham=.15*(.5-.5*Math.cos(m))+.02;roll=ben*(.13+.04*Math.sin(m*.5));gat+=.018*Math.sin(m);mo*=.86+.05*Math.sin(m);}}
      this.ngang=e('ngang',this.ngang,this.ngangTo,c<.95?13:7);cui=-this.ngang;}
    cui=this.cuiV=e('cui',this.cuiV||0,cui,11);
    if(this.act){const a=this.act;a.t+=dt;const x=a.t/a.T;if(x>=1)this.act=null;else if(a.ten==='keu'){const o=smooth(clamp(x/.22,0,1))*smooth(clamp((1-x)/.45,0,1));ham=.50*o;gat-=.16*o;mo*=1-.30*o;}
      else if(a.ten==='ngap'){const o=smooth(clamp(x/.42,0,1))*smooth(clamp((1-x)/.28,0,1));ham=.62*o;gat-=.34*o;mo*=1-clamp(o*1.3,0,1);taiB+=.45*o;}
      else if(a.ten==='hat'){const o=smooth(clamp(x/.45,0,1))*(x<.55?1:0),b=x>=.55?Math.exp(-(x-.55)*9):0;gat+=-.36*o+.42*b;ham=.12*o+.62*b;mo*=1-clamp(o*1.1+b,0,1);if(x>=.55&&!a.ban){a.ban=true;this.hatBat=true;}}
      else if(a.ten==='cham'){const o=smooth(clamp(x/.38,0,1))*smooth(clamp((1-x)/.42,0,1));mo*=1-o;gat+=.04*o;}}
    /* phun lửa: há miệng, đầu rung nhẹ */
    this.phun=e('phun',this.phun,this.phunTo,9);if(this.phun>.02){ham=Math.max(ham,.60*this.phun);gat+=(-.10+.02*Math.sin(t*31))*this.phun;}
    this.gat=e('gat',this.gat,gat,22);this.roll=e('roll',this.roll||0,roll,8);
    /* vỗ cánh: nhịp xuống nhanh, nhịp lên chậm */
    const voTo=bay?1:this.voTo;this.vo=e('vo',this.vo,voTo,7);this.voT+=dt*(bay?2.0:3.1)*lerp(1.25,.85,clamp(this.co.canh-.5,0,1));
    const vp=this.voT*2*PI,vs=Math.sin(vp+.35*Math.sin(vp)),nang=bay?-.07*Math.cos(vp):0;
    const bob=w*.045*Math.sin(ph*2)+.012*breath+nang;const nga=(1-w)*(this.tu==='ngu'?0:.022*Math.sin(t*.62));B.hong.position.set(w*.05*Math.sin(ph)+nga,p.hy-w*.05+bob+this.nhay,p.hz);
    const wp=[...p.p];wp[1]-=.012*breath;wp[2]+=.012*breath+w*.02*Math.sin(ph*2+1);wp[3]+=w*.05*Math.sin(ph*2+.6)+cui*.12;wp[4]+=this.gat+cui*.12;
    /* cổ dài thì khi nằm phải gục cổ xuống, không ngóc đầu ngủ */
    this.guc=e('guc',this.guc||0,this.tu==='ngu'?1:this.tu==='buon'?.55:0,3);wp[3]+=this.guc*(this.co.guc||0);
    this.anV=e('anV',this.anV||0,eat,4);wp[3]+=(this.co.cuiCo||0)*this.anV;wp[4]+=(this.co.cuiDau||0)*this.anV;
    /* nhìn theo mục tiêu (toạ độ thế giới) */
    let ty=0,tp=0;if(this.nhin){const h=B.dau.getWorldPosition(V(0,0,0)),d=this.nhin.clone().sub(h);d.applyQuaternion(this.g.quaternion.clone().invert());ty=clamp(Math.atan2(d.x,d.z)-p.bend*3,-1.25,1.25);tp=clamp(-Math.atan2(d.y,Math.hypot(d.x,d.z)),-.75,.6);}
    if((this.xoayT=(this.xoayT||0)-dt)<0||Math.hypot(ty-this.tyG,tp-this.tpG)>.45){this.tyG=ty;this.tpG=tp;this.xoayT=.9+Math.random()*1.4;}
    this.ly=e('ly',this.ly,this.tyG,5);this.lp=e('lp',this.lp,this.tpG,5);
    const follow=this.theo=e('theo',this.theo??1,this.tu==='ngu'?0:eat?clamp((this.ngang-1)/1.5,0,1)*.6:this.tu==='buon'?.45:1,5);wp[3]+=this.lp*.35*follow;wp[4]+=this.lp*.75*follow;
    const sway=w*.07*Math.sin(ph),names=['hong','lung','nguc','co','dau'];
    names.forEach((n,i)=>{B[n].rotation.set(wp[i]-(i?wp[i-1]:0),i===0?sway-p.bend*.6:i<3?p.bend-sway*.7:p.bend*.75+this.ly*follow*(i===3?.45:.5),(i===4?this.nghieng+this.roll:i===0?-nga*.8:i===2?nga*.9:0)+this.lac*(i?.10:.13)*Math.sin(t*34-i*.75),'YXZ');});
    const M={};let acc=new T.Matrix4();for(const n of names){B[n].updateMatrix();acc=acc.clone().multiply(B[n].matrix);M[n]=acc;}
    const Q=n=>new T.Quaternion().setFromRotationMatrix(M[n]);
    /* chân: đặt bàn chân trước, rồi tính ngược khớp gối / khuỷu */
    const T0=.62,stride=.46;this.omV=e('om',this.omV,this.tu==='ngoc'?1:0,4.5);{const o=this.omV,k=smooth(clamp((o-.55)/.4,0,1));this.ngoc.visible=k>.02;if(k>.02){this.ngoc.scale.setScalar(k);this.ngoc.position.set(0,1.19+.012*Math.sin(t*2.4),1.13);}}
    this.chan=[];const tha=this.tha=e('tha',this.tha||0,bay?1:0,6);
    this.legs.forEach((l,li)=>{
      const f=l.front?p.ft:p.fs,tr=Math.hypot(f[0]-cu[li][0],f[1]-cu[li][1])/Math.max(dt,.001);this.nhac[li]=this.lx('nh'+li,this.nhac[li],Math.min(.13,Math.max(0,tr-.05)*.12)*(1-w),9,dt);let foot=V(l.s*f[0],.12,f[1]),fold=f[2];
      foot.y+=Math.max(0,this.nhac[li])+(l.front?.12*clamp(-f[2],0,1)*(1-this.omV)+this.omV*(.78+.012*Math.sin(t*2.4)):0)+tha*((l.front?.72:.02)+.04*Math.sin(t*2.2+li*1.4));foot.z+=tha*.05*Math.sin(t*1.8+li*2);if(this.nhay>0)foot.y+=this.nhay*.85;
      if(w>.01){const u=((this.buoc+l.ph)%1);let dz,up=0,got=0;if(u<T0){dz=lerp(.5,-.5,u/T0);got=smooth(clamp((-dz-.1)/.4,0,1));}
        else{const v=(u-T0)/(1-T0),v2=v*v,v3=v2*v,m=-(1-T0)/T0;dz=-.5*(2*v3-3*v2+1)+m*(v3-2*v2+v)+.5*(3*v2-2*v3)+m*(v3-v2);up=Math.sin(v*PI);up*=up;got=1-smooth(clamp(v/.6,0,1));}
        foot.z+=dz*stride*w;foot.y+=up*.20*w;foot.x*=1-.10*w;fold+=up*w*(l.front?1.15:.7)+got*.33*w;}
      const gio=l.front&&l.s>0?this.gio:0;if(gio>.001){const vo=Math.pow(Math.max(0,Math.sin(t*5.2)),2);foot.lerp(V(.44,.34+.24*vo,.92+.10*vo),gio);fold=lerp(fold,-.12-.30*vo,gio);}
      const rot=new T.Quaternion().setFromAxisAngle(X,fold),S=l.off.clone().applyMatrix4(M[l.par]);
      let J;const segs=[];
      if(l.front){const wrist=foot.clone().sub(l.last.clone().applyQuaternion(rot));J=wrist;segs.push(l.last.clone().applyQuaternion(rot));}
      else{const ank=foot.clone().sub(l.last);J=ank.clone().sub(l.r[2].clone().applyQuaternion(rot));segs.push(ank.clone().sub(J),l.last.clone());}
      const [a,b]=l.L,d=J.clone().sub(S);let D=d.length();const mx=(a+b)*.995;if(D>mx){foot.addScaledVector(d,mx/D-1);d.multiplyScalar(mx/D);D=mx;}this.chan.push(foot);
      const dir=d.clone().divideScalar(D),pole=V(l.s*(l.front?.12:.35),l.front?-.1:.25,l.front?-1:1);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
      const x=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-x*x));
      const tinh=q=>dir.clone().multiplyScalar(x).addScaledVector(pole.clone().applyAxisAngle(dir,q),h);let E=tinh(0);
      if(S.y+E.y<.20){const huong=tinh(.05).x*l.s>E.x*l.s?1:-1;for(let k=1;k<16&&S.y+E.y<.20;k++)E=tinh(huong*k*.12);}
      const cur=[E,d.clone().sub(E),...segs],rest=[...l.r,l.last];let par=Q(l.par);
      l.k.forEach((n,i)=>{const r=new T.Quaternion().setFromUnitVectors(rest[i].clone().normalize(),cur[i].clone().normalize());B[n].quaternion.copy(par.clone().invert().multiply(r));par=r;});
    });
    /* đuôi: từng đốt theo hướng, không chui xuống sàn (gốc đuôi to nên sàn cao hơn) */
    let par=Q('hong'),pos=B.duoi0.position.clone().applyMatrix4(M.hong);const [lift,curl,side0]=p.d,side=side0*(1+(side0>.15?(this.co.cuon||0):0));let el=lift,yaw=PI-p.bend*.6;const san=-tha*2,vat=(this.vat||[]).map(o=>{const q=this.g.worldToLocal(V(o.x,this.g.position.y,o.z)),k=this.g.scale.x;return {x:q.x,z:q.z,r:o.r/k,cao:(o.cao-this.g.position.y)/k};});
    for(let i=0;i<7;i++){
      const L=this.dr[i].length(),v=this.vay*(1-.6*w),day=san+.13+.30*Math.pow(1-(i+1)/7,1.25);el+=curl*(1-w)+.03*Math.sin(t*1.3-i*.6)*v*(1-side*1.5);yaw+=side*(i?1:.4)+v*(.05+.018*i)*Math.sin(t*(1.2+.9*v)-i*.65)*(side>.2?.5:1);
      let y=Math.sin(el)*L;if(pos.y+y<day)y=clamp(day-pos.y,-L*.92,L*.92);const c=Math.sqrt(Math.max(.02,L*L-y*y));
      /* đuôi gặp hũ xu, tổ trứng thì lượn vòng qua, không xuyên */
      const y0=yaw;for(const o of vat){if(pos.y>o.cao)continue;const R=o.r+.10+.24*Math.pow(1-(i+1)/7,1.2),qx=pos.x+Math.sin(yaw)*c-o.x,qz=pos.z+Math.cos(yaw)*c-o.z,d=Math.hypot(qx,qz);if(d<R){const m=R/Math.max(d,.05);yaw=Math.atan2(o.x+qx*m-pos.x,o.z+qz*m-pos.z);}}
      yaw=y0+e('ne'+i,this['ne'+i]||0,clamp(Math.atan2(Math.sin(yaw-y0),Math.cos(yaw-y0)),-1.5,1.5),6);this['ne'+i]=yaw-y0;
      const cv=V(Math.sin(yaw)*c,y,Math.cos(yaw)*c);
      const r=new T.Quaternion(),ry=new T.Quaternion().setFromAxisAngle(Y,yaw-PI),back=cv.clone().applyQuaternion(ry.clone().invert());r.setFromUnitVectors(this.dr[i].clone().normalize(),back.normalize()).premultiply(ry);
      B['duoi'+i].quaternion.copy(par.clone().invert().multiply(r));par=r;pos.add(cv);
    }
    /* cánh */
    const gapV=clamp(p.canh-this.vo*.75*(1-p.canh*.35),0,1.02)+.015*breath;
    this.canh.forEach((c,i)=>{const s=i?1:-1,v=vs*this.vo;c.dat(clamp(gapV+.10*this.vo*Math.max(0,-Math.cos(vp)),0,1),-.55*Math.cos(vp)*this.vo*(bay?1:.6));
      c.g.rotation.set((bay?.55:.10)*(1-gapV),s*(.10+.16*gapV),s*(v*(bay?.62:.46)+.10*(1-gapV)+.03*breath-.10*n.nuoc));});
    /* vây tai, mắt */
    for(const [i,k,s] of [[0,'TaiT',-1],[1,'TaiP',1]]){if(Math.random()<dt*.16)this.giatTai[i]=1;this.giatTai[i]=Math.max(0,this.giatTai[i]-dt*3.4);const g=Math.sin(this.giatTai[i]*PI*2)*.28*(this.giatTai[i]>0?1:0),b=this.taiV=e('taiV'+i,this['tv'+i]||0,taiB,9),x=this['tx'+i]=e('tx_'+i,this['tx'+i]||0,xoe,8);this['tv'+i]=b;
      this[k].rotation.set(0,s*(.75*b+g*.6+.10),s*(-.62*x+.30*g+.05*Math.sin(t*1.5+i)),'ZYX');}
    if((this.chop-=dt)<0){this.chop=2.5+Math.random()*4;this.nhap=0;}
    if(this.nhap<1){this.nhap+=dt/.24;mo*=1-Math.sin(Math.min(1,this.nhap)*PI);}
    const mt=clamp(mo,0,1.2),nham=mt<.17,cuoiNham=this.tu!=='ngu'&&n.nuoc<.5;
    const px=clamp((ty-this.ly)*.12+this.liec.x*.3,-.04,.04),py=clamp(-(tp-this.lp)*.12+this.liec.y*.3-(eat?.02:0),-.035,.035),to=1+.08*(n.pu-.4);this.dongTu=e('dongTu',this.dongTu??n.pu,n.pu,7);
    this.mat_.forEach((m,i)=>{m.cau.visible=!nham;m.c.visible=nham;m.cau.scale.set(to*(1+.10*(1-Math.min(1,mt))),to*mt,1);m.c.rotation.z=cuoiNham?0:PI;m.c.position.y=cuoiNham?0:-.03;const d=clamp(this.dongTu,0,1);m.dt.scale.x=.128+.036*d;m.dt.scale.y=.160+.040*d;m.long.position.x=m.x0+px*.9;m.long.position.y=py-.008;});
    for(const [k,s] of [['T',-1],['P',1]]){const m=this['May'+k];m.rotation.z=-s*n.doc*.70;m.position.copy(this.may0[k]);m.position.y+=.05*(mt-1)+.03*n.pu-.01-(n.doc<0?.05:0);}
    this.ham=e('ham',this.ham,Math.max(ham*1.7,this.act||eat?0:n.cuoi),24);const o=clamp(this.ham,0,1);
    if(Math.abs(o-this.momV)>.002){this.momV=o;for(const q of this.mom){const p=q.m.geometry.attributes.position;for(let i=0;i<p.array.length;i++)p.array[i]=lerp(q.ng[i],q.mo[i],o);p.needsUpdate=true;q.m.geometry.computeVertexNormals();}}
    this.MomMo.visible=o>.04;this.LuoiMo.visible=o>.16;
    this.leT=n.nuoc>.6?this.leT+dt:0;const lt=this.leT%2.6,m1=this.mat_[1],lv=this.leT>.8&&lt<1.7;this.le_.visible=lv;if(lv){const k=lt/1.7,q=smooth(Math.min(1,k*2.2));this.le_.position.copy(m1.p0).add(V(.06+.05*k,-.22-.30*k*k,.05-.01*k));this.le_.scale.set(.036*q,.050*q,.030*q);}
    /* bờm trễ theo đầu: lò xo mềm trong hệ của đầu */
    {const h=B.dau,w=h.getWorldPosition(V(0,0,0)),qn=h.getWorldQuaternion(new T.Quaternion()).invert(),tip=h.localToWorld(V(0,1.2,-.2));this.bv??=V(0,0,0);this.bx??=V(0,0,0);if(this.tipC){const v=tip.clone().sub(this.tipC).divideScalar(Math.max(dt,.001));if(v.length()<30){const dich=v.applyQuaternion(qn).multiplyScalar(-.055).clampLength(0,.22);this.bv.addScaledVector(dich.sub(this.bx),dt*95).multiplyScalar(Math.exp(-dt*7));this.bx.addScaledVector(this.bv,dt).clampLength(0,.28);}}this.tipC=tip;this.u.uLac.value.copy(this.bx);this.u.uT.value=t;}
    if((this.liecT-=dt)<0){this.liecT=.5+Math.random()*1.8;this.liec.set((Math.random()-.5)*.10,(Math.random()-.5)*.06,0);}
  }
  sang(v){this.u.uSang.value=v;}
  dauTG(){return this.F.localToWorld(V(0,.72,.34));}
  momTG(){return this.F.localToWorld(this.mom0.clone());}
  huongMom(){return V(0,-.10,1).applyQuaternion(this.B.dau.getWorldQuaternion(new T.Quaternion())).normalize();}
}
