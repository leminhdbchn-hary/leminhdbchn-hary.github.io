/* Con mèo: lông nhiều lớp, mắt, xương và các tư thế. Mô hình: tools/3d/meo_that.py.
   Hệ trục: mèo nhìn về +Z, Y hướng lên, 1 đơn vị = 10 cm. */
import * as T from './three-lite.js';

export const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=T.MathUtils.lerp,smooth=t=>t*t*(3-2*t);
const X=V(1,0,0),Y=V(0,1,0),PI=Math.PI;

/* ---------- Lông: vẽ da nhiều lớp nở dần ra ngoài, mỗi lớp giữ lại phần ngọn của từng sợi ---------- */
function noise3(){
  const n=96,a=new Uint8Array(n*n*n);let s=7;const r=()=>((s=(s*16807)%2147483647)/2147483647);
  for(let i=0;i<a.length;i++)a[i]=r()*255;
  const t=new T.Data3DTexture(a,n,n,n);t.format=T.RedFormat;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.needsUpdate=true;return t;
}
const XU={value:0};
function furMaterial(layers,shell,tex){
  const m=new T.MeshStandardMaterial({roughness:1,envMapIntensity:1});
  m.onBeforeCompile=s=>{
    s.uniforms.uNoise={value:tex};s.uniforms.uXu=XU;
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec3 coat;attribute float furL;attribute vec3 flow;varying vec3 vCoat,vBase,vFlow,vStrand;varying float vH,vLen;uniform float uXu;`)
      .replace('#include <begin_vertex>',`vec3 transformed=position;vCoat=coat;vBase=position;vFlow=flow;vLen=furL;
      vH=${shell?`float(gl_InstanceID+1)/${layers.toFixed(1)}`:'0.'};
      /* sợi lông dựng ở gốc rồi ngả dần theo hướng lông; từng túm lệch nhau một chút */
      vec3 jit=vec3(sin(position.y*23.+position.z*17.),sin(position.z*21.+position.x*19.),sin(position.x*25.+position.y*15.))*.16;
      vec3 fd=normalize(normalize(normal)*(1.05-.62*vH)+(flow+jit)*(.30+.95*vH)+vec3(0.,-.16*vH,0.));float xu=uXu*(1.25*smoothstep(-1.9,-2.3,position.z)+.45*smoothstep(1.9,2.3,position.y)*smoothstep(1.2,.6,position.z));
      fd=normalize(mix(fd,normalize(normal),min(.6,xu*.5)));transformed+=fd*furL*(1.+xu)*vH;`)
      .replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>
      #ifdef USE_SKINNING
        vStrand=normalize(normalMatrix*(skinMatrix*vec4(normalize(flow+normalize(normal)*.35),0.)).xyz);
      #else
        vStrand=vec3(0.);
      #endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      precision highp sampler3D;uniform sampler3D uNoise;varying vec3 vCoat,vBase,vFlow,vStrand;varying float vH,vLen;float gStrand;`)
      .replace('#include <color_fragment>',`
      /* sợi chạy dọc hướng lông: thân = về đuôi; chân, ngực, tai = dọc thẳng; mặt = toả từ mũi */
      vec3 fl=normalize(vFlow),A1=vec3(0.,-.243,-.970),A2=vec3(0.,-.993,-.119),pm=vBase-vec3(0.,2.85,2.45);
      float er=smoothstep(3.30,3.40,vBase.y)*smoothstep(.10,.16,abs(vBase.x));
      float hd=smoothstep(1.45,1.62,vBase.z)*smoothstep(2.35,2.5,vBase.y)*(1.-er),dn=max(er,smoothstep(.50,.72,-fl.y));
      vec3 q=mix(vBase-A1*dot(vBase,A1)*.92,fl*.85+pm*.09,step(.5,hd)),q2=vBase-A2*dot(vBase,A2)*.92;
      float g=dn*(1.-hd),k=2.35,s1=mix(texture(uNoise,q*k).r,texture(uNoise,q2*k).r,g),s2=mix(texture(uNoise,q*.55+.37).r,texture(uNoise,q2*.55+.37).r,g),s4=texture(uNoise,vBase*2.6+.2).r;
      s1=.5+(s1-.5)*(1.+.8*g*(1.-g));float s3=texture(uNoise,vBase*.16).r;
      float st=s1*.70+s2*.16+s4*.14;gStrand=st;
      ${shell?`float th=mix(.30,.70,pow(vH,.75));if(vLen<.010||st<th)discard;`:''}
      float tip=mix(1.,mix(.62,1.10,pow(vH,.8)),smoothstep(.0,.06,vLen));
      diffuseColor.rgb=vCoat*tip*(.76+.48*st)*(.90+.20*s3);`)
      /* ánh lông: vệt sáng chạy ngang sợi (Kajiya-Kay), và lông mỏng ở viền bắt sáng */
      .replace('#include <opaque_fragment>',`vec3 V0=normalize(vViewPosition),Tn=normalize(vStrand);
      #if NUM_DIR_LIGHTS>0
        vec3 Ld=directionalLights[0].direction,Hh=normalize(Ld+V0);float th2=dot(Tn,Hh),sp=pow(max(0.,1.-th2*th2),22.)*smoothstep(-.2,.5,dot(normal,Ld));
        outgoingLight+=diffuseColor.rgb*directionalLights[0].color*sp*.09*vH*(.4+st);
        float rimf=pow(1.-max(0.,dot(normal,V0)),3.);outgoingLight+=diffuseColor.rgb*directionalLights[0].color*rimf*.16*vH*smoothstep(-.7,.4,dot(normal,Ld));
      #endif
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'long'+shell+layers;return m;
}

/* ---------- Mắt: mống mắt vàng lục, con ngươi khe dọc co giãn ---------- */
function eyeMaterial(u){
  const m=new T.MeshPhysicalMaterial({roughness:.12,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.15});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=normalize(position);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;uniform float uPupil;uniform vec2 uGaze;').replace('#include <color_fragment>',`
      vec2 e=vP.xy-uGaze;float r=length(e),a=atan(e.y,e.x);
      float pw=mix(.07,.64,uPupil),ph=mix(.52,.58,uPupil);float pd=length(vec2(e.x/pw,e.y/ph));
      vec3 c=mix(vec3(.30,.31,.10),vec3(.50,.33,.08),smoothstep(.66,.22,r));c*=.86+.10*sin(a*57.+sin(a*19.)*3.+r*9.)*smoothstep(.2,.5,r)+.08*sin(a*131.+r*22.);
      c=mix(c,vec3(.035,.025,.01),smoothstep(.62,.80,r));c*=mix(.28,1.,smoothstep(.62,-.05,vP.y));c=mix(vec3(.006),c,smoothstep(.90,1.06,pd));
      diffuseColor.rgb=vP.z<0.?vec3(.02):c;`);};
  return m;
}

/* mi mắt phủ lông ngắn, mép sẫm */
function miTex(c){
  const w=1024,h=128,k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d');g.fillStyle=`rgb(${c})`;g.fillRect(0,0,w,h);let s=11;const r=()=>((s=(s*16807)%2147483647)/2147483647);
  for(let i=0;i<9000;i++){const x=r()*w,y=r()*h,l=.72+r()*.42;g.strokeStyle=`rgba(${c.map(v=>Math.min(255,v*l)|0)},.55)`;g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*7,y+12+r()*12);g.stroke();}
  const q=g.createLinearGradient(0,h*.86,0,h);q.addColorStop(0,'rgba(40,22,14,0)');q.addColorStop(1,'rgba(40,22,14,.55)');g.fillStyle=q;g.fillRect(0,0,w,h);
  const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return t;
}
/* lưỡi: dải mềm uốn theo đường cong, tính lại đỉnh mỗi khung hình */
const LN=16,LM=8;
function luoi(){
  const g=new T.BufferGeometry(),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array((LN+1)*(LM+1)*3),3));
  for(let i=0;i<LN;i++)for(let j=0;j<LM;j++){const a=i*(LM+1)+j,b=a+LM+1;ix.push(a,b,a+1,b,b+1,a+1);}g.setIndex(ix);
  const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:'#d3737a',roughness:.42,clearcoat:.4,clearcoatRoughness:.4,side:T.DoubleSide}));m.frustumCulled=false;return m;
}
function uonLuoi(m,o,dai,cong,ngang){
  const a=m.geometry.attributes.position,L=.26+.30*dai,ds=L/LN;let y=0,z=0,x=0,g=-.02;
  for(let i=0;i<=LN;i++){const u=i/LN,s=u*L,w=.062*Math.sqrt(Math.max(0,1-Math.pow(u,5)))*(.85+.25*u);
    for(let j=0;j<=LM;j++){const v=j/LM*2-1,q=Math.PI*v/2;a.setXYZ(i*(LM+1)+j,o.x+x+Math.sin(q)*w,o.y+y-.010*Math.cos(q*2)*(1-u*.4)+(v*v)*.010,o.z+z);}
    if(s>.30)g+=cong*ds*13;else if(s>.22)g+=(-.6+cong*.3)*ds*3*dai;g=clamp(g,-1,2.0);y+=Math.sin(g)*ds;z+=Math.cos(g)*ds;if(s>.26)x+=ngang*ds;}
  a.needsUpdate=true;m.geometry.computeVertexNormals();
}

const TU={ // tư thế: cao hông, trước/sau hông, độ nghiêng (thế giới) hông-lưng-ngực-cổ-đầu, chân trước/sau [x,z,gập], đuôi [nâng, cong, xòe ngang]
  dung:{hy:2.18,hz:-1.45,p:[0,0,0,0,0],ft:[.36,.98,0],fs:[.38,-1.24,0],d:[-.15,.10,.0],bend:0},
  vui: {hy:2.20,hz:-1.45,p:[0,0,-.04,-.22,-.05],ft:[.34,.98,0],fs:[.38,-1.24,0],d:[1.45,-.03,.0],bend:0},
  ngoi:{hy:.70,hz:-.95,p:[-.88,-.80,-.52,-.14,.02],ft:[.24,.86,0],fs:[.60,.05,-1.07],d:[-.1,.0,.42],bend:0},
  nam: {hy:.72,hz:-1.30,p:[.02,-.10,-.16,-.12,.02],ft:[.34,1.78,-.97],fs:[.66,-.42,-1.07],d:[-.2,.0,.34],bend:.05},
  buon:{hy:.70,hz:-1.30,p:[.03,.02,.10,.62,.10],ft:[.36,1.85,-.97],fs:[.66,-.42,-1.07],d:[-.2,.0,.40],bend:.05},
  ngu: {hy:.66,hz:-.95,p:[.04,.03,.06,.62,-.05],ft:[.30,1.05,-.97],fs:[.58,-.20,-1.07],d:[-.2,.0,.52],bend:.40},
  an:  {hy:1.32,hz:-1.25,p:[.0,.03,.17,.83,.98],ft:[.36,1.16,0],fs:[.52,-.50,-1.07],d:[-.3,.0,.42],bend:0},
  giat:{hy:1.62,hz:-1.62,p:[-.02,.02,.02,-.10,.05],ft:[.42,.86,0],fs:[.46,-1.10,-.2],d:[.35,.12,.0],bend:0},
};
/* nét mặt: mo = mi trên mở, mi = mi dưới nhích lên, doc = mi xếch(-) / rủ(+), tai = cụp ra sau, xoe = ngả ngang, rau = râu chĩa trước(+) / ép sau(-), pu = con ngươi, xu = xù lông */
const NET={
  thuong:{mo:1.0,mi:.04,doc:.16,tai:0,xoe:0,rau:0,pu:.38,xu:0},
  chuY:  {mo:1.0,mi:0,doc:0,tai:-.18,xoe:-.12,rau:.7,pu:.82,xu:0},
  hai:   {mo:.62,mi:.55,doc:.34,tai:.05,xoe:.10,rau:.15,pu:.28,xu:0},
  an:    {mo:.52,mi:.20,doc:.08,tai:.12,xoe:.32,rau:-.35,pu:.35,xu:0},
  buon:  {mo:.68,mi:.02,doc:.60,tai:.30,xoe:.72,rau:-.45,pu:.62,xu:0},
  so:    {mo:1.12,mi:-.1,doc:.15,tai:.95,xoe:.45,rau:-.9,pu:1,xu:1},
  xin:   {mo:1.04,mi:0,doc:.22,tai:-.1,xoe:0,rau:.3,pu:.92,xu:0},
  ve:    {mo:.10,mi:.50,doc:.0,tai:.10,xoe:.22,rau:.35,pu:.28,xu:0},
  ngu:   {mo:0,mi:.35,doc:-.05,tai:.12,xoe:.15,rau:-.15,pu:.2,xu:0},
};

export class Meo{
  constructor(gltf){
    const g=this.g=new T.Group(),src=gltf.getObjectByProperty('isSkinnedMesh',true);gltf.updateMatrixWorld(true);
    /* dựng lại xương không xoay sẵn để tính tư thế bằng toạ độ cho gọn */
    const old=src.skeleton.bones,at={},B=this.B={};old.forEach(b=>at[b.name]=b.getWorldPosition(V(0,0,0)));
    old.forEach(b=>{const n=B[b.name]=new T.Bone();n.name=b.name;});
    old.forEach(b=>{const p=B[b.parent?.name],n=B[b.name];n.position.copy(at[b.name]);if(p){n.position.sub(at[b.parent.name]);p.add(n);}else g.add(n);});
    this.at=at;g.updateMatrixWorld(true);
    const sk=new T.Skeleton(old.map(b=>B[b.name])),geo=src.geometry,col=geo.attributes.color,N=col.count,coat=new Float32Array(N*3),len=new Float32Array(N);
    for(let i=0;i<N;i++){coat[i*3]=col.getX(i);coat[i*3+1]=col.getY(i);coat[i*3+2]=col.getZ(i);len[i]=col.getW(i)*.4;}
    geo.setAttribute('coat',new T.BufferAttribute(coat,3));geo.setAttribute('furL',new T.BufferAttribute(len,1));geo.setAttribute('flow',geo.attributes._flow||geo.attributes._FLOW);geo.deleteAttribute('color');
    const L=innerWidth<700?26:38,tex=noise3(),skin=new T.SkinnedMesh(geo,furMaterial(L,false,tex));skin.castShadow=skin.receiveShadow=true;
    const sg=new T.InstancedBufferGeometry();sg.index=geo.index;for(const k in geo.attributes)sg.setAttribute(k,geo.attributes[k]);sg.instanceCount=L;
    const fur=new T.SkinnedMesh(sg,furMaterial(L,true,tex));fur.receiveShadow=true;
    for(const m of [skin,fur]){m.frustumCulled=false;g.add(m);m.bind(sk,new T.Matrix4());}
    this.fur=fur;
    /* mũi, miệng, râu, mắt gắn vào đầu */
    const hd=B.dau,h0=at.dau;for(const n of ['Mui','LoMuiT','LoMuiP','Mieng','Hong','Nanh','RauT','RauP','RauMay']){const m=gltf.getObjectByName(n);m.removeFromParent();m.position.sub(h0);hd.add(m);this[n]=m;}
    this.Hong.material=new T.MeshBasicMaterial({color:'#2e1413'});
    this.mui0=this.Mui.position.clone();this.luoiG=luoi();B.ham.add(this.luoiG);this.luoiO=V(0,2.690,2.08).sub(at.ham);
    this.eu={uPupil:{value:.45},uGaze:{value:new T.Vector2()}};const em=eyeMaterial(this.eu),lidM=new T.MeshStandardMaterial({map:miTex([196,146,96]),roughness:.95,side:T.DoubleSide}),lidM2=new T.MeshStandardMaterial({map:miTex([222,205,182]),roughness:.95,side:T.DoubleSide});
    const vienG=new T.TorusGeometry(.1535,.0062,6,32,PI),vienM=new T.MeshStandardMaterial({color:'#1d120e',roughness:.7});vienG.rotateX(PI/2);
    const tm=gltf.getObjectByName('TamMat').position;
    this.lids=[-1,1].map(s=>{const e=new T.Group();e.position.set(s*tm.x,tm.y,tm.z).sub(h0);e.rotation.set(-.06,s*.36,s*.20);
      e.add(new T.Mesh(new T.SphereGeometry(.150,36,26),em));const G=new T.SphereGeometry(.1535,32,12,0,PI*2,0,PI/2),u=new T.Mesh(G,lidM),d=new T.Mesh(G,lidM2);d.rotation.z=PI;u.rotation.order='ZXY';for(const k of [u,d]){const v=new T.Mesh(vienG,vienM);k.add(v);}e.add(u,d);hd.add(e);return [u,d];});
    /* tham số đang chạy */
    this.p=JSON.parse(JSON.stringify(TU.ngoi));this.to=TU.ngoi;this.tu='ngoi';this.mo=1;this.moTo=1;this.tai=0;this.taiTo=0;this.nhin=null;this.ly=0;this.lp=0;this.vay=1;this.t=0;this.chop=2;this.buoc=0;this.di=0;this.nhay=0;this.gio=0;this.gioTo=0;this.nghieng=0;this.nghiengTo=0;this.pupil=.4;
    this.n={...NET.thuong};this.nTo=NET.thuong;this.act=null;this.ham=0;this.anT=0;this.ngang=1;this.gat=0;this.dop=false;this.rua=0;this.ruaTo=0;this.ruaT=0;this.giatTai=[0,0];this.liec=V();this.liecT=0;this.tyG=this.tpG=0;this.nhanh=0;
    this.legs=['T','P'].flatMap((k,i)=>[{k:['ct1'+k,'ct2'+k,'ct3'+k],par:'nguc',s:i?1:-1,front:true,ph:i?.75:.25},{k:['cs1'+k,'cs2'+k,'cs3'+k,'cs4'+k],par:'hong',s:i?1:-1,front:false,ph:i?.5:0}]);
    for(const l of this.legs){const q=l.k.map(n=>at[n]);l.off=q[0].clone().sub(at[l.par]);l.r=q.slice(1).map((v,i)=>v.clone().sub(q[i]));l.L=l.r.map(v=>v.length());
      const tip=l.front?V(l.s*.40,.10,.98):V(l.s*.40,.10,1.24*-1);l.last=tip.clone().sub(q[q.length-1]);l.tip=tip;}
    this.dr=[...Array(7)].map((_,i)=>i<6?at['duoi'+(i+1)].clone().sub(at['duoi'+i]):V(0,.06,-.34));
  }
  tuThe(n,nhanh=0){if(n==='an'&&this.tu!=='an'){this.anT=0;this.ngang=1;}this.tu=n;this.to=TU[n];this.nhanh=nhanh;}
  bieuCam(n){this.nTo=NET[n];}
  /* cử chỉ một lần: keu (kêu), ngap (ngáp), liem (liếm mép), cham (chớp mắt chậm) */
  cuChi(ten,giay){this.act={ten,t:0,T:giay??{keu:.95,ngap:3,liem:1.9,cham:1.9}[ten]};}
  update(dt){
    this.t+=dt;const t=this.t,p=this.p,q=this.to,k=1-Math.exp(-dt*(this.nhanh||(this.tu==='ngu'?2.6:4.6))),B=this.B;
    for(const n of ['hy','hz','bend'])p[n]=lerp(p[n],q[n],k);for(const n of ['p','ft','fs','d'])for(let i=0;i<p[n].length;i++)p[n][i]=lerp(p[n][i],q[n][i],k);
    const e=(a,b,r)=>lerp(a,b,1-Math.exp(-dt*r));
    this.di=e(this.di,this.diTo||0,6);this.tai=e(this.tai,this.taiTo,8);this.gio=e(this.gio,this.gioTo,9);this.nghieng=e(this.nghieng,this.nghiengTo,5);
    this.buoc+=dt*(this.nhip||1.15);
    const w=this.di,ph=this.buoc*PI*2,breath=Math.sin(t*(this.tu==='ngu'?1.5:2.4))*(1-w);
    /* thân */
    const eat=this.tu==='an'?1:0,n=this.n;for(const a in n)n[a]=e(n[a],this.nTo[a],a==='mo'?9:a==='pu'?4:6);
    let ham=0,le=0,lc=0,ly=0,mo=n.mo,mi=n.mi,taiB=n.tai,xoe=n.xoe,rau=n.rau,gat=0,cui=0,roll=0;this.dop=false;
    /* ăn: cúi đớp vài hạt, nhấc đầu lên một chút, nghiêng đầu nhai, thỉnh thoảng ngẩng nhìn */
    if(eat){this.anT+=dt;const cy=2.5,c=this.anT%cy,v=Math.floor(this.anT/cy),ben=v%2?1:-1,ngo=v%3===1;
      if(c<.95){const k=c-.30;this.ngangTo=c<.30?.0:.10*Math.abs(Math.sin(k*11));if(c>.22){ham=.34*Math.abs(Math.sin(k*11+.6));this.dop=true;le=.25*Math.abs(Math.sin(k*11));}}
      else{this.ngangTo=ngo&&c<2.2?2.5:1;const m=(c-1.05)*2*PI*3.3;if(c>1.05&&c<2.35){ham=.15*(.5-.5*Math.cos(m))+.02;roll=ben*(.13+.04*Math.sin(m*.5));gat+=.018*Math.sin(m);rau+=.18*Math.sin(m);mo*=.86+.05*Math.sin(m);}}
      this.ngang=e(this.ngang,this.ngangTo,c<.95?13:7);cui=-this.ngang;}
    /* cử chỉ */
    if(this.act){const a=this.act;a.t+=dt;const x=a.t/a.T;if(x>=1)this.act=null;else if(a.ten==='keu'){const o=smooth(clamp(x/.22,0,1))*smooth(clamp((1-x)/.45,0,1));ham=.46*o;gat-=.16*o;mo*=1-.30*o;le=.12*o;rau+=.3*o;}
      else if(a.ten==='ngap'){const o=smooth(clamp(x/.42,0,1))*smooth(clamp((1-x)/.28,0,1));ham=.74*o;gat-=.34*o;mo*=1-clamp(o*1.3,0,1);mi+=.3*o;taiB+=.65*o;xoe+=.25*o;rau+=.9*o;le=.42*o;lc=.25*o;}
      else if(a.ten==='liem'){const m=a.t/.62,q=m%1,b=Math.sin(PI*q);ham=.17*b;le=b;lc=lerp(-.25,1,smooth(q));ly=(Math.floor(m)%3-1)*.75*b;gat-=.05*b;mo*=1-.35*b;rau+=.25*b;}
      else if(a.ten==='cham'){const o=smooth(clamp(x/.38,0,1))*smooth(clamp((1-x)/.42,0,1));mo*=1-o;mi+=.25*o;gat+=.04*o;}}
    /* rửa mặt: liếm bàn chân rồi quẹt từ tai xuống mõm */
    this.rua=e(this.rua,this.ruaTo,6);let quet=0;if(this.rua>.02){this.ruaT+=dt;const c=this.ruaT%3.1;if(c<1.45){const m=(c*2.6)%1;le=Math.sin(PI*m)*.62*this.rua;lc=lerp(-.35,.45,m);ham=Math.max(ham,.16*Math.sin(PI*m)*this.rua);gat+=.09*Math.sin(2*PI*m)*this.rua;mo*=.72;}
      else{quet=.5-.5*Math.cos((c-1.45)/1.65*2*PI*2);mo*=1-.85*this.rua;roll-=.26*this.rua*quet;gat+=.20*quet*this.rua;taiB+=.25*quet;}this.quet=e(this.quet||0,c<1.45?0:1,9);}else this.ruaT=0;
    this.gat=e(this.gat,gat,22);this.roll=e(this.roll||0,roll,8);const chew=0;
    const bob=w*.045*Math.sin(ph*2)+.012*breath;B.hong.position.set(w*.05*Math.sin(ph),p.hy-w*.13+bob+this.nhay,p.hz);
    const wp=[...p.p];wp[1]-=.012*breath;wp[2]+=.012*breath+w*.02*Math.sin(ph*2+1);wp[3]+=w*.05*Math.sin(ph*2+.6)+cui*.17;wp[4]+=this.gat+cui*.13+this.rua*.34;
    /* nhìn theo mục tiêu (toạ độ thế giới) */
    let ty=0,tp=0;if(this.nhin){const h=B.dau.getWorldPosition(V()),d=this.nhin.clone().sub(h);d.applyQuaternion(this.g.quaternion.clone().invert());ty=clamp(Math.atan2(d.x,d.z)-p.bend*3,-1.25,1.25);tp=clamp(-Math.atan2(d.y,Math.hypot(d.x,d.z)),-.75,.6);}
    /* mèo quay đầu bằng cú xoay nhanh rồi dừng, không trôi đều */
    if((this.xoayT=(this.xoayT||0)-dt)<0||Math.hypot(ty-(this.tyG||0),tp-(this.tpG||0))>.22){this.tyG=ty;this.tpG=tp;this.xoayT=.5+Math.random()*.9;}
    this.ly=e(this.ly,this.tyG,8);this.lp=e(this.lp,this.tpG,8);
    const follow=this.tu==='ngu'?0:eat?clamp((this.ngang-1)/1.5,0,1)*.6:this.tu==='buon'?.45:1-this.rua*.8;wp[3]+=this.lp*.35*follow;wp[4]+=this.lp*.75*follow;
    const sway=w*.07*Math.sin(ph),names=['hong','lung','nguc','co','dau'];
    names.forEach((n,i)=>{B[n].rotation.set(wp[i]-(i?wp[i-1]:0),i===0?sway-p.bend*.6:i<3?p.bend-sway*.7:p.bend*.75+this.ly*follow*(i===3?.45:.5),i===4?this.nghieng+this.roll:0,'YXZ');});
    /* biến đổi của hông và ngực trong không gian của mèo */
    const M={};let acc=new T.Matrix4();for(const n of names){B[n].updateMatrix();acc=acc.clone().multiply(B[n].matrix);M[n]=acc;}
    const Q=n=>new T.Quaternion().setFromRotationMatrix(M[n]);
    /* chân: đặt bàn chân trước, rồi tính ngược khớp gối / khuỷu */
    const T0=.62,stride=.80;this.chan=[];
    for(const l of this.legs){
      const f=l.front?p.ft:p.fs;let foot=V(l.s*f[0],.10,f[1]),fold=f[2];
      if(this.nhay>0)foot.y+=this.nhay*.85;
      if(w>.01){const u=((this.buoc+l.ph)%1);let dz,up=0;if(u<T0)dz=lerp(.5,-.5,u/T0);else{const v=(u-T0)/(1-T0);dz=-.5*Math.cos(v*PI);up=Math.sin(v*PI);}
        foot.z+=dz*stride*w;foot.y+=up*.34*w;foot.x*=1-.25*w;fold+=up*w*(l.front?1.15:.7)+(dz<-.2&&u<T0?(-dz-.2)*1.1*w:0);}
      const gio=l.front&&l.s>0?this.gio:0;if(gio>.001){foot.lerp(V(.34,1.75+.22*Math.sin(t*9),1.55),gio);fold=lerp(fold,-.5+.5*Math.sin(t*9),gio);}
      if(l.front&&l.s>0&&this.rua>.01){const mm=V(0,2.66,2.50).sub(this.at.dau).applyMatrix4(M.dau),qt=this.quet||0,a=mm.clone().add(V(.05,-.16,.13)),b=mm.clone().add(V(.36,lerp(.42,-.02,quet),lerp(-.22,.06,quet)));
        foot.lerp(a.lerp(b,qt),this.rua);fold=lerp(fold,lerp(-.75,-1.5,qt),this.rua);}
      const rot=new T.Quaternion().setFromAxisAngle(X,fold),S=l.off.clone().applyMatrix4(M[l.par]);
      let J;const segs=[];
      if(l.front){const wrist=foot.clone().sub(l.last.clone().applyQuaternion(rot));J=wrist;segs.push(l.last.clone().applyQuaternion(rot));}
      else{const ank=foot.clone().sub(l.last);J=ank.clone().sub(l.r[2].clone().applyQuaternion(rot));segs.push(ank.clone().sub(J),l.last.clone());}
      const [a,b]=l.L,d=J.clone().sub(S);let D=d.length();const mx=(a+b)*.995;this.hut=Math.max(this.hut||0,D-mx);if(D>mx){foot.addScaledVector(d,mx/D-1);d.multiplyScalar(mx/D);D=mx;}this.chan.push(foot);
      const dir=d.clone().divideScalar(D),pole=V(l.s*(l.front?.12:.35),l.front?-.1:.25,l.front?-1:1);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
      const x=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-x*x));
      /* khuỷu / gối không được chui xuống sàn: xoay quanh trục chân, ngả ra phía ngoài */
      const tinh=q=>dir.clone().multiplyScalar(x).addScaledVector(pole.clone().applyAxisAngle(dir,q),h);let E=tinh(0);
      if(S.y+E.y<.17){const huong=tinh(.05).x*l.s>E.x*l.s?1:-1;for(let k=1;k<16&&S.y+E.y<.17;k++)E=tinh(huong*k*.12);}
      const cur=[E,d.clone().sub(E),...segs],rest=[...l.r,l.last];let par=Q(l.par);
      l.k.forEach((n,i)=>{const r=new T.Quaternion().setFromUnitVectors(rest[i].clone().normalize(),cur[i].clone().normalize());B[n].quaternion.copy(par.clone().invert().multiply(r));par=r;});
    }
    /* đuôi: từng đốt theo hướng, không chui xuống sàn */
    let par=Q('hong'),pos=B.duoi0.position.clone().applyMatrix4(M.hong);const [lift,curl,side]=p.d;let el=lift,yaw=PI-p.bend*.6;
    for(let i=0;i<7;i++){
      const L=this.dr[i].length(),v=this.vay*(1-.6*w);el+=curl*(1-w)+ .04*Math.sin(t*1.3-i*.6)*v*(1-side*1.5);yaw+=side*(i?1:.4)+v*(.07+.02*i)*Math.sin(t*(1.2+.9*v)-i*.65)*(side>.2?.5:1);
      let y=Math.sin(el)*L;if(pos.y+y<.16)y=Math.max(-L*.92,.16-pos.y);const c=Math.sqrt(Math.max(.02,L*L-y*y)),cv=V(Math.sin(yaw)*c,y,Math.cos(yaw)*c);
      const r=new T.Quaternion().setFromUnitVectors(this.dr[i].clone().normalize(),cv.clone().normalize());
      /* xoay gần 180 độ sẽ bị vặn: quay quanh Y trước */
      const ry=new T.Quaternion().setFromAxisAngle(Y,yaw-PI),back=cv.clone().applyQuaternion(ry.clone().invert());r.setFromUnitVectors(this.dr[i].clone().normalize(),back.normalize()).premultiply(ry);
      B['duoi'+i].quaternion.copy(par.clone().invert().multiply(r));par=r;pos.add(cv);
    }
    /* tai, mắt */
    const tw=Math.max(0,Math.sin(t*1.7)*Math.sin(t*.61)-.8)*2;
    for(const [i,k,s] of [[0,'taiT',-1],[1,'taiP',1]]){if(Math.random()<dt*.16)this.giatTai[i]=1;this.giatTai[i]=Math.max(0,this.giatTai[i]-dt*3.4);const g=Math.sin(this.giatTai[i]*PI*2)*.32*(this.giatTai[i]>0?1:0),b=taiB+this.tai,x=xoe;
      B[k].rotation.set(-.62*Math.max(0,b)+.35*Math.max(0,-b)-.10*x,s*(-.95*Math.max(0,b)*-1+.55*x+g*.8),-s*(.42*Math.max(0,b)+.50*x+.25*g),'ZYX');}
    if((this.chop-=dt)<0){this.chop=2.5+Math.random()*4;this.nhap=0;}
    if(this.nhap<1){this.nhap+=dt/.24;mo*=1-Math.sin(Math.min(1,this.nhap)*PI);}
    this.mo=mo;
    this.lids.forEach(([u,d],i)=>{const s=i?1:-1;u.rotation.x=lerp(.40,-.60,mo);u.rotation.z=-s*n.doc*.34*Math.min(1,mo*1.6);d.rotation.x=lerp(.37,.70,clamp(mo,0,1))-mi*.36*clamp(mo*1.5,0,1);});
    /* hàm, lưỡi, râu, mũi hít */
    this.ham=e(this.ham,ham,26);B.ham.rotation.set(this.ham,this.roll*.18,0);this.luoiG.visible=this.ham>.03||le>.02;if(this.luoiG.visible)uonLuoi(this.luoiG,this.luoiO,le,lc,ly);
    const hit=Math.max(0,Math.sin(t*.55+1))*Math.sin(t*17)*.0035;this.Mui.position.copy(this.mui0);this.Mui.position.y+=hit;
    this.rauV=e(this.rauV||0,rau,10);for(const [k,s] of [['RauT',-1],['RauP',1]])this[k].rotation.set(0,-s*this.rauV*.42,s*(.05*Math.sin(t*2.1+s)-.10*Math.min(0,this.rauV)*-1+hit*8));
    XU.value=n.xu;
    /* mắt đảo nhẹ từng cú nhỏ */
    if((this.liecT-=dt)<0){this.liecT=.35+Math.random()*1.5;this.liec.set((Math.random()-.5)*.09,(Math.random()-.5)*.05,0);}
    this.eu.uPupil.value=clamp(n.pu+.02*Math.sin(t*3.1),0,1);this.eu.uGaze.value.set(clamp((ty-this.ly)*.3+this.liec.x,-.22,.22),clamp(-(tp-this.lp)*.3+this.liec.y-(eat?.10*clamp(1.6-this.ngang,0,1):0),-.16,.16));
  }
  dauTG(){return this.B.dau.getWorldPosition(V()).add(V(0,.3,.3).applyQuaternion(this.g.quaternion));}
}
