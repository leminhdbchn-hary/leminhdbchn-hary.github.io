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
/* số lớp lông đang vẽ: máy yếu thì giảm, khoảng cách lớp tự giãn ra nên lông không bị cụt */
export const LOP={value:26};
export const SANG={value:1};
function furMaterial(layers,shell,tex){
  const m=new T.MeshStandardMaterial({roughness:1,envMapIntensity:1});
  m.onBeforeCompile=s=>{
    s.uniforms.uNoise={value:tex};s.uniforms.uXu=XU;s.uniforms.uSang=SANG;s.uniforms.uLop=LOP;
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec3 coat;attribute float furL;attribute vec3 flow;varying vec3 vCoat,vBase,vFlow,vStrand;varying float vH,vLen;uniform float uXu,uLop;`)
      .replace('#include <begin_vertex>',`vec3 transformed=position;vCoat=coat;vBase=position;vFlow=flow;vLen=furL;
      vH=${shell?'float(gl_InstanceID+1)/uLop':'0.'};
      /* sợi lông dựng ở gốc rồi ngả dần theo hướng lông; từng túm lệch nhau một chút */
      vec3 jit=vec3(sin(position.y*23.+position.z*17.),sin(position.z*21.+position.x*19.),sin(position.x*25.+position.y*15.))*.16;
      vec3 fd=normalize(normalize(normal)*(1.05-.62*vH)+(flow+jit)*(.30+.95*vH)+vec3(0.,-.16*vH,0.));float xu=uXu*(1.25*smoothstep(-1.2,-1.5,position.z)+.5*smoothstep(1.2,1.6,position.y)*smoothstep(.4,.0,position.z));
      fd=normalize(mix(fd,normalize(normal),min(.6,xu*.5)));transformed+=fd*furL*(1.+xu)*vH;`)
      .replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>
      #ifdef USE_SKINNING
        vStrand=normalize(normalMatrix*(skinMatrix*vec4(normalize(flow+normalize(normal)*.35),0.)).xyz);
      #else
        vStrand=vec3(0.);
      #endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      precision highp sampler3D;uniform sampler3D uNoise;uniform float uSang;varying vec3 vCoat,vBase,vFlow,vStrand;varying float vH,vLen;float gStrand;`)
      .replace('#include <color_fragment>',`
      /* sợi chạy dọc hướng lông: thân = về đuôi; chân, ngực, tai = dọc thẳng; mặt = toả từ mũi */
      vec3 fl=normalize(vFlow),A1=vec3(0.,-.243,-.970),A2=vec3(0.,-.993,-.119),pm=vBase-vec3(0.,1.95,1.9);
      float er=smoothstep(2.75,2.9,vBase.y)*smoothstep(.40,.5,abs(vBase.x));
      float hd=smoothstep(.1,.3,vBase.z)*smoothstep(1.45,1.62,vBase.y)*(1.-er),dn=max(er,smoothstep(.50,.72,-fl.y));
      vec3 q=mix(vBase-A1*dot(vBase,A1)*.92,fl*.85+pm*.09,step(.5,hd)),q2=vBase-A2*dot(vBase,A2)*.92;
      float g=dn*(1.-hd),k=2.35,s1=mix(texture(uNoise,q*k).r,texture(uNoise,q2*k).r,g),s2=mix(texture(uNoise,q*.55+.37).r,texture(uNoise,q2*.55+.37).r,g),s4=texture(uNoise,vBase*2.6+.2).r;
      s1=.5+(s1-.5)*(1.+.8*g*(1.-g));
      float st=s1*.70+s2*.16+s4*.14;gStrand=st;
      ${shell?`float th=mix(.30,.70,pow(vH,.75));if(vLen<.010||st<th)discard;`:''}
      float s3=texture(uNoise,vBase*.16).r,tip=mix(1.,mix(.86,1.05,pow(vH,.8)),smoothstep(.0,.06,vLen));
      diffuseColor.rgb=vCoat*tip*(.90+.20*st)*(.96+.08*s3);`)
      /* ánh lông: vệt sáng chạy ngang sợi (Kajiya-Kay), và lông mỏng ở viền bắt sáng */
      .replace('#include <opaque_fragment>',`vec3 V0=normalize(vViewPosition),Tn=normalize(vStrand);
      #if NUM_DIR_LIGHTS>0
        vec3 Ld=directionalLights[0].direction,Hh=normalize(Ld+V0);float th2=dot(Tn,Hh),sp=pow(max(0.,1.-th2*th2),22.)*smoothstep(-.2,.5,dot(normal,Ld));
        outgoingLight+=diffuseColor.rgb*directionalLights[0].color*sp*.09*vH*(.4+st);
        float rimf=pow(1.-max(0.,dot(normal,V0)),3.);outgoingLight+=diffuseColor.rgb*vec3(.115,.088,.070)*uSang;outgoingLight+=diffuseColor.rgb*vec3(1.05,.95,.82)*directionalLights[0].color*rimf*.26*vH*smoothstep(-.7,.4,dot(normal,Ld));
      #endif
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'long'+shell+layers;return m;
}

/* ---------- Mắt như mắt mèo thật: tròng vàng hổ phách ngả xanh lá, có thớ, viền tròng sẫm; đồng tử là khối riêng để co giãn ---------- */
function matTex(){
  const n=512,k=document.createElement('canvas');k.width=k.height=n;const g=k.getContext('2d'),im=g.createImageData(n,n),d=im.data;
  const bam=i=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x);},nh=(u,m)=>{const i=Math.floor(u),f=u-i,w=f*f*(3-2*f);return bam((i%m+m)%m+m*7)*(1-w)+bam(((i+1)%m+m)%m+m*7)*w;};
  const moc=[[0,[196,118,22]],[.45,[244,186,46]],[.62,[190,188,62]],[.77,[108,158,74]],[.90,[52,112,70]],[1,[24,62,44]]];
  const mau=q=>{let i=1;while(i<moc.length-1&&q>moc[i][0])i++;const [a,A]=moc[i-1],[b,B]=moc[i],t=clamp((q-a)/(b-a),0,1);return A.map((v,j)=>v+(B[j]-v)*t);};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x-255.5)/256,v=(y-255.5)/256,q=Math.hypot(u,v),a=Math.atan2(v,u)/(2*Math.PI)+.5,o=(y*n+x)*4;
    const tho=nh(a*90+nh(q*7,64)*1.6,90)*.6+nh(a*260+q*9,260)*.4;let c=mau(clamp(q/.93+(nh(a*40,40)-.5)*.12,0,1));
    let sang=1+(tho-.5)*.85*clamp((q-.18)*3,0,1)*clamp((.93-q)*6,0,1);
    sang*=1+.55*Math.max(0,v)*Math.exp(-Math.pow((q-.6)/.24,2));   /* đáy mắt hắt sáng */
    sang*=1-.62*Math.pow(clamp((-v+.05)/.9,0,1),1.5);             /* mi trên đổ bóng */
    const vien=clamp((q-.89)/.07,0,1);
    for(let j=0;j<3;j++)d[o+j]=clamp(c[j]*sang*(1-vien)+[16,30,22][j]*vien,0,255);d[o+3]=255;}
  g.putImageData(im,0,0);
  const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
/* dáng hạnh nhân: đuôi mắt hơi xếch lên, hai khoé thon lại (x, y theo nửa bề rộng/cao; phia = bên ngoài) */
const hanhNhan=(x,y,phia)=>y*(1-.16*x*x)+.11*x*phia+.05*x*x;
function nhanMat(eg,phia){const g=eg.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hanhNhan(p.getX(i),p.getY(i),phia));g.computeVertexNormals();return g;}
/* khăn len: gân dọc, hai sọc kem ở đuôi khăn */
function lenKhan(m,duoi){
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vK;').replace('#include <color_fragment>',duoi?`float rb=sin(vK.x*150.),hg=sin(vK.y*120.+1.2*abs(rb));diffuseColor.rgb*=.86+.10*rb+.07*hg;float so=step(abs(vK.y+.36),.022)+step(abs(vK.y+.43),.022);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.84,.66)*(.92+.08*rb),min(1.,so));`:
      `float an=atan(vK.x,vK.z-.5),rb=sin(an*95.),hg=sin(vK.y*120.+1.2*abs(rb));diffuseColor.rgb*=.86+.10*rb+.07*hg;`);};
  m.customProgramCacheKey=()=>'khan'+duoi;return m;
}
function xuDeo(){
  const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d');g.fillStyle='#f3b63a';g.fillRect(0,0,128,128);g.strokeStyle='#c98516';g.lineWidth=7;g.beginPath();g.arc(64,64,50,0,7);g.stroke();g.fillStyle='#a8660c';g.font='bold 74px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('đ',64,60);
  const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;const v=new T.MeshStandardMaterial({color:'#f0b03a',metalness:.7,roughness:.3}),m=new T.Mesh(new T.CylinderGeometry(.115,.115,.032,40),[v,new T.MeshStandardMaterial({map:t,metalness:.45,roughness:.32}),v]);m.geometry.rotateY(PI/2);m.geometry.rotateX(PI/2);m.geometry.translate(0,-.12,0);m.castShadow=true;return m;
}
function cungMat(){ /* mắt nhắm: một nét cong */
  const c=new T.CatmullRomCurve3([-1,-.6,0,.6,1].map(x=>V(x*.165,.085*(1-x*x)-.03,-.035*x*x)));return new T.TubeGeometry(c,24,.0165,8);
}
/* lưỡi: dải mềm uốn theo đường cong, tính lại đỉnh mỗi khung hình */
const LN=16,LM=8;
function luoi(){
  const g=new T.BufferGeometry(),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array((LN+1)*(LM+1)*3),3));
  for(let i=0;i<LN;i++)for(let j=0;j<LM;j++){const a=i*(LM+1)+j,b=a+LM+1;ix.push(a,b,a+1,b,b+1,a+1);}g.setIndex(ix);
  const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:'#f27f84',roughness:.42,clearcoat:.4,clearcoatRoughness:.4,side:T.DoubleSide}));m.frustumCulled=false;return m;
}
function uonLuoi(m,o,dai,cong,ngang){
  const a=m.geometry.attributes.position,L=.26+.30*dai,ds=L/LN;let y=0,z=0,x=0,g=-.02;
  for(let i=0;i<=LN;i++){const u=i/LN,s=u*L,w=.085*Math.sqrt(Math.max(0,1-Math.pow(u,5)))*(.85+.25*u);
    for(let j=0;j<=LM;j++){const v=j/LM*2-1,q=Math.PI*v/2;a.setXYZ(i*(LM+1)+j,o.x+x+Math.sin(q)*w,o.y+y-.010*Math.cos(q*2)*(1-u*.4)+(v*v)*.010,o.z+z);}
    if(s>.30)g+=cong*ds*13;else if(s>.22)g+=(-.6+cong*.3)*ds*3*dai;g=clamp(g,-1,2.0);y+=Math.sin(g)*ds;z+=Math.cos(g)*ds;if(s>.26)x+=ngang*ds;}
  a.needsUpdate=true;m.geometry.computeVertexNormals();
}

const TU={ // tư thế: cao hông, trước/sau hông, độ nghiêng (thế giới) hông-lưng-ngực-cổ-đầu, chân trước/sau [x,z,gập], đuôi [nâng, cong, xòe ngang]
  dung:{hy:1.17,hz:-.80,p:[0,0,0,0,0],ft:[.38,.54,0],fs:[.42,-.62,0],d:[.55,.16,.0],bend:0},
  vui: {hy:1.15,hz:-.80,p:[0,0,-.05,-.10,-.04],ft:[.38,.54,0],fs:[.42,-.62,0],d:[1.25,.05,.0],bend:0},
  ngoi:{hy:.625,hz:-.62,p:[-.55,-.47,-.36,-.10,.02],ft:[.27,.40,0],fs:[.60,.12,-1.0],d:[.0,.05,.34],bend:0},
  tam: {hy:.625,hz:-.62,p:[-.55,-.47,-.36,-.10,.02],ft:[.27,.40,0],fs:[.60,.12,-1.0],d:[1.15,.07,.0],bend:0},
  nam: {hy:.66,hz:-.80,p:[.02,-.04,-.08,-.04,.02],ft:[.40,.98,-.97],fs:[.62,-.10,-1.0],d:[.0,.05,.30],bend:.04},
  buon:{hy:.64,hz:-.80,p:[.03,.05,.12,.24,.16],ft:[.44,.98,-.97],fs:[.62,-.10,-1.0],d:[-.1,.0,.30],bend:.04},
  ngu: {hy:.64,hz:-.70,p:[.04,.06,.10,.22,.10],ft:[.36,.70,-.97],fs:[.60,-.05,-1.0],d:[-.1,.0,.50],bend:.16},
  an:  {hy:1.02,hz:-.80,p:[.02,.10,.30,.70,.93],ft:[.44,.62,0],fs:[.44,-.62,0],d:[.75,.14,.0],bend:0},
  giat:{hy:1.02,hz:-.92,p:[-.05,-.03,-.06,-.12,-.04],ft:[.46,.62,0],fs:[.48,-.70,0],d:[1.05,.10,.0],bend:0},
};
/* nét mặt: mo = mi trên mở, mi = mi dưới nhích lên, doc = mi xếch(-) / rủ(+), tai = cụp ra sau, xoe = ngả ngang, rau = râu chĩa trước(+) / ép sau(-), pu = con ngươi, xu = xù lông */
const NET={
  thuong:{mo:1,mi:0,doc:0,tai:0,xoe:0,rau:0,pu:.40,xu:0,cuoi:.0,nuoc:0},
  chuY:  {mo:1.06,mi:0,doc:.10,tai:-.18,xoe:-.12,rau:.7,pu:.85,xu:0,cuoi:.18,nuoc:0},
  hai:   {mo:1,mi:0,doc:.10,tai:.05,xoe:.10,rau:.25,pu:.55,xu:0,cuoi:.85,nuoc:0},
  an:    {mo:.94,mi:0,doc:.05,tai:.10,xoe:.25,rau:-.2,pu:.45,xu:0,cuoi:0,nuoc:0},
  buon:  {mo:.74,mi:0,doc:.95,tai:.30,xoe:1.0,rau:-.45,pu:.75,xu:0,cuoi:0,nuoc:1},
  so:    {mo:1.16,mi:0,doc:.55,tai:.9,xoe:.5,rau:-.9,pu:.15,xu:1,cuoi:.30,nuoc:0},
  xin:   {mo:1.08,mi:0,doc:.70,tai:-.1,xoe:.1,rau:.3,pu:1,xu:0,cuoi:0,nuoc:0},
  ve:    {mo:0,mi:0,doc:.10,tai:.10,xoe:.28,rau:.35,pu:.4,xu:0,cuoi:.75,nuoc:0},
  ngu:   {mo:0,mi:0,doc:.05,tai:.12,xoe:.20,rau:-.15,pu:.4,xu:0,cuoi:0,nuoc:0},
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
    const sg=new T.InstancedBufferGeometry();sg.index=geo.index;for(const k in geo.attributes)sg.setAttribute(k,geo.attributes[k]);sg.instanceCount=LOP.value=this.lop0=L;
    const fur=new T.SkinnedMesh(sg,furMaterial(L,true,tex));fur.receiveShadow=true;
    for(const m of [skin,fur]){m.frustumCulled=false;g.add(m);m.bind(sk,new T.Matrix4());}
    this.fur=fur;
    /* nét mặt gắn vào đầu, khăn vào ngực, mầm lá trên đỉnh đầu */
    const hd=B.dau,h0=at.dau,lay=(n,k,o)=>{const m=gltf.getObjectByName(n);m.removeFromParent();m.position.sub(o);k.add(m);m.castShadow=m.receiveShadow=true;this[n]=m;return m;};
    for(const n of ['Mui','Mieng','MomMo','MomNgam','LuoiMo','LuoiNgam','MayT','MayP','RauT','RauP','Mam'])lay(n,hd,h0);
    for(const n of ['Khan','DuoiKhan0','DuoiKhan1','NutKhan'])lay(n,B.co,at.co);
    for(const n of ['LaT','LaP']){const m=lay(n,hd,h0);m.position.sub(this.Mam.position);this.Mam.add(m);m.material.side=T.DoubleSide;}
    lenKhan(this.Khan.material,false);const kd=lenKhan(this.Khan.material.clone(),true);this.DuoiKhan0.material=this.DuoiKhan1.material=kd;
    this.xuDeo=xuDeo();this.xuDeo.position.set(.27,1.30,1.215).sub(at.co);B.co.add(this.xuDeo);
    this.may0={T:this.MayT.position.clone(),P:this.MayP.position.clone()};this.mui0=this.Mui.position.clone();
    /* miệng: nội suy giữa khuôn ngậm và khuôn há */
    this.mom=[['MomMo','MomNgam'],['LuoiMo','LuoiNgam']].map(([a,b])=>{const m=this[a],x=m.geometry.attributes.position,y=this[b].geometry.attributes.position;this[b].visible=false;m.castShadow=false;m.material.side=T.DoubleSide;
      if(x.count!==y.count)throw Error('khuôn miệng lệch số điểm');return {m,mo:x.array.slice(),ng:y.array.slice()};});this.momV=-1;
    const mt=matTex(),em=new T.MeshPhysicalMaterial({map:mt,emissive:'#ffffff',emissiveMap:mt,emissiveIntensity:.32,roughness:.12,clearcoat:1,clearcoatRoughness:.05}),tr=new T.MeshBasicMaterial({color:'#ffffff'}),mo_=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,depthWrite:false}),den=new T.MeshBasicMaterial({color:'#07110c'}),nau=new T.MeshStandardMaterial({color:'#3a2117',roughness:.55}),cg=cungMat(),eg=new T.SphereGeometry(1,48,32);
    {const p=eg.attributes.position,uv=eg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+1)/2,(p.getY(i)+1)/2);}
    this.mat_=['T','P'].map((k,i)=>{const a=gltf.getObjectByName('Mat'+k).position,h=gltf.getObjectByName('MatHuong'+k).position.clone().sub(a),g=new T.Group(),cau=new T.Group();g.position.copy(a).sub(h0);g.rotation.order='YXZ';g.rotation.set(-Math.atan2(h.y,Math.hypot(h.x,h.z)),Math.atan2(h.x,h.z),0);
      const sg=i?1:-1,RX=.198,RY=.222,e=new T.Mesh(nhanMat(eg,sg),em);e.scale.set(RX,RY,.078);
      /* đồng tử bầu dục đứng, ôm theo mặt cầu */
      const dt_=new T.Mesh(eg,den);dt_.position.set(0,-.004,.066);dt_.scale.set(.078,.140,.016);
      const s1=new T.Mesh(eg,tr),s2=new T.Mesh(eg,tr),s3=new T.Mesh(eg,mo_);s1.position.set(-.058,.066,.080);s1.scale.set(.042,.046,.012);s2.position.set(.056,-.056,.081);s2.scale.set(.018,.019,.008);s3.position.set(.012,-.138,.062);s3.scale.set(.070,.022,.008);s3.material=mo_.clone();s3.material.opacity=.28;cau.add(e,dt_,s1,s2,s3);
      /* mi trên dày, thuôn hai đầu, vuốt nhẹ ở đuôi mắt; mi dưới là nét mảnh */
      const diem=(t,z)=>{const x=Math.cos(t);return V(x*RX*1.012,hanhNhan(x,Math.sin(t),sg)*RY*1.012,z);},net=(ds,day,mau)=>{const c=new T.CatmullRomCurve3(ds),N=40,R=8,g_=new T.TubeGeometry(c,N,1,R),p=g_.attributes.position;
        for(let j=0;j<=N;j++){const u=j/N,o=c.getPointAt(u),k_=day(u);for(let m=0;m<=R;m++){const q=j*(R+1)+m;p.setXYZ(q,o.x+(p.getX(q)-o.x)*k_,o.y+(p.getY(q)-o.y)*k_,o.z+(p.getZ(q)-o.z)*k_);}}return new T.Mesh(g_,mau);};
      const tren=[...Array(11)].map((_,j)=>diem(sg>0?PI*(.95-.91*j/10):PI*(.05+.91*j/10),.024)),cuoi=tren[tren.length-1];
      tren.push(V(cuoi.x+sg*.040,cuoi.y+.024,.008));
      cau.add(net(tren,u=>.0045+.0165*Math.pow(Math.sin(PI*clamp(u*.86+.07,0,1)),.8)*(u>.9?(1-u)*10:1),nau));
      cau.add(net([...Array(11)].map((_,j)=>diem(PI*(1.08+.84*j/10),.014)),u=>.002+.0055*Math.sin(PI*u),nau));
      const c=new T.Mesh(cg,nau);c.position.z=.022;g.add(cau,c);hd.add(g);return {g,cau,c,dt:dt_,s1,s2,p0:g.position.clone()};});
    this.le_=new T.Mesh(eg,new T.MeshPhysicalMaterial({color:'#a9dcff',roughness:.05,clearcoat:1,transparent:true,opacity:.85}));hd.add(this.le_);this.leT=0;
    this.luoiG=luoi();hd.add(this.luoiG);this.luoiO=V(0,1.80,1.60).sub(h0);
    /* tham số đang chạy */
    this.p=JSON.parse(JSON.stringify(TU.ngoi));this.to=TU.ngoi;this.tu='ngoi';this.mo=1;this.moTo=1;this.tai=0;this.taiTo=0;this.nhin=null;this.ly=0;this.lp=0;this.vay=1;this.t=0;this.chop=2;this.buoc=0;this.di=0;this.nhay=0;this.gio=0;this.gioTo=0;this.nghieng=0;this.nghiengTo=0;this.pupil=.4;
    this.n={...NET.thuong};this.nTo=NET.thuong;this.act=null;this.ham=0;this.anT=0;this.ngang=1;this.gat=0;this.dop=false;this.rua=0;this.ruaTo=0;this.ruaT=0;this.giatTai=[0,0];this.liec=V();this.liecT=0;this.tyG=this.tpG=0;this.nhanh=0;this.vt={};this.nhipTu=4;this.lac=0;this.nhac=[0,0,0,0];
    this.legs=['T','P'].flatMap((k,i)=>[{k:['ct1'+k,'ct2'+k,'ct3'+k],par:'nguc',s:i?1:-1,front:true,ph:i?.75:.25},{k:['cs1'+k,'cs2'+k,'cs3'+k,'cs4'+k],par:'hong',s:i?1:-1,front:false,ph:i?.5:0}]);
    for(const l of this.legs){const q=l.k.map(n=>at[n]);l.off=q[0].clone().sub(at[l.par]);l.r=q.slice(1).map((v,i)=>v.clone().sub(q[i]));l.L=l.r.map(v=>v.length());
      const tip=l.front?V(l.s*.38,.12,.52):V(l.s*.42,.12,-.62);l.last=tip.clone().sub(q[q.length-1]);l.tip=tip;}
    this.dr=[...Array(7)].map((_,i)=>i<6?at['duoi'+(i+1)].clone().sub(at['duoi'+i]):V(0,.0,-.27));
  }
  tuThe(n,nhanh=0){if(n==='an'&&this.tu!=='an'){this.anT=0;this.ngang=1;}this.tu=n;this.to=TU[n];this.nhanh=nhanh;}
  bieuCam(n){this.nTo=NET[n];}
  /* cử chỉ một lần: keu (kêu), ngap (ngáp), liem (liếm mép), cham (chớp mắt chậm) */
  cuChi(ten,giay){this.act={ten,t:0,T:giay??{keu:.95,ngap:3,liem:1.9,cham:1.9}[ten]};}
  /* lò xo tắt dần tới hạn: khởi động êm, dừng êm, không giật khi đổi đích giữa chừng */
  lx(ten,x,dich,toc,dt){const w=toc*2.1,v=this.vt[ten]||0,d=x-dich,m=(v+w*d)*dt,ex=Math.exp(-w*dt);this.vt[ten]=(v-w*m)*ex;return dich+(d+m)*ex;}
  update(dt){
    this.t+=dt;const t=this.t,p=this.p,q=this.to,k=this.lx('nhip',this.nhipTu,this.nhanh||(this.tu==='ngu'?2.2:4),6,dt),B=this.B,cu=this.legs.map(l=>l.front?[p.ft[0],p.ft[1]]:[p.fs[0],p.fs[1]]);this.nhipTu=k;
    for(const n of ['hy','hz','bend'])p[n]=this.lx(n,p[n],q[n],k,dt);for(const n of ['p','ft','fs','d'])for(let i=0;i<p[n].length;i++)p[n][i]=this.lx(n+i,p[n][i],q[n][i],k*(n==='p'?1.12-.05*i:1),dt);
    const e=(ten,a,b,r)=>this.lx(ten,a,b,r,dt);
    this.di=e('di',this.di,this.diTo||0,6);this.tai=e('tai',this.tai,this.taiTo,8);this.gio=e('gio',this.gio,this.gioTo,9);this.nghieng=e('nghieng',this.nghieng,this.nghiengTo,5);
    this.buoc+=dt*(this.nhip||1.15);
    const w=this.di,ph=this.buoc*PI*2,breath=Math.sin(t*(this.tu==='ngu'?1.5:2.4))*(1-w);
    /* thân */
    const eat=this.tu==='an'?1:0,n=this.n;for(const a in n)n[a]=e('n'+a,n[a],this.nTo[a],a==='mo'?9:a==='pu'?4:6);
    let ham=0,le=0,lc=0,ly=0,mo=n.mo,mi=n.mi,taiB=n.tai,xoe=n.xoe,rau=n.rau,gat=0,cui=0,roll=0;this.dop=false;
    /* ăn: cúi đớp vài hạt, nhấc đầu lên một chút, nghiêng đầu nhai, thỉnh thoảng ngẩng nhìn */
    if(eat){this.anT+=dt;const cy=2.5,c=this.anT%cy,v=Math.floor(this.anT/cy),ben=v%2?1:-1,ngo=v%3===1;
      if(c<.95){const k=c-.30;this.ngangTo=c<.30?.0:.10*(.5-.5*Math.cos(k*22));if(c>.22){ham=.34*(.5-.5*Math.cos(k*22+1.2));this.dop=true;le=.25*(.5-.5*Math.cos(k*22));}}
      else{this.ngangTo=ngo&&c<2.2?2.5:1;const m=(c-1.05)*2*PI*3.3;if(c>1.05&&c<2.35){ham=.15*(.5-.5*Math.cos(m))+.02;roll=ben*(.13+.04*Math.sin(m*.5));gat+=.018*Math.sin(m);rau+=.18*Math.sin(m);mo*=.86+.05*Math.sin(m);}}
      this.ngang=e('ngang',this.ngang,this.ngangTo,c<.95?13:7);cui=-this.ngang;}
    cui=this.cuiV=e('cui',this.cuiV||0,cui,11);
    /* cử chỉ */
    if(this.act){const a=this.act;a.t+=dt;const x=a.t/a.T;if(x>=1)this.act=null;else if(a.ten==='keu'){const o=smooth(clamp(x/.22,0,1))*smooth(clamp((1-x)/.45,0,1));ham=.46*o;gat-=.16*o;mo*=1-.30*o;le=.12*o;rau+=.3*o;}
      else if(a.ten==='ngap'){const o=smooth(clamp(x/.42,0,1))*smooth(clamp((1-x)/.28,0,1));ham=.74*o;gat-=.34*o;mo*=1-clamp(o*1.3,0,1);mi+=.3*o;taiB+=.65*o;xoe+=.25*o;rau+=.9*o;le=.42*o;lc=.25*o;}
      else if(a.ten==='liem'){const m=a.t/.62,q=m%1,b=Math.sin(PI*q);ham=.17*b;le=b;lc=lerp(-.25,1,smooth(q));ly=(Math.floor(m)%3-1)*.75*b;gat-=.05*b;mo*=1-.35*b;rau+=.25*b;}
      else if(a.ten==='cham'){const o=smooth(clamp(x/.38,0,1))*smooth(clamp((1-x)/.42,0,1));mo*=1-o;mi+=.25*o;gat+=.04*o;}}
    /* rửa mặt: liếm bàn chân rồi quẹt từ tai xuống mõm */
    this.rua=e('rua',this.rua,this.ruaTo,6);let quet=0;if(this.rua>.02){this.ruaT+=dt;const c=this.ruaT%3.1;if(c<1.45){const m=(c*2.6)%1;le=Math.sin(PI*m)*.62*this.rua;lc=lerp(-.35,.45,m);ham=Math.max(ham,.16*Math.sin(PI*m)*this.rua);gat+=.09*Math.sin(2*PI*m)*this.rua;mo*=.72;}
      else{quet=.5-.5*Math.cos((c-1.45)/1.65*2*PI*2);mo*=1-.85*this.rua;roll-=.26*this.rua*quet;gat+=.20*quet*this.rua;taiB+=.25*quet;}this.quet=e('quet',this.quet||0,c<1.45?0:1,9);}else this.ruaT=0;
    this.gat=e('gat',this.gat,gat,22);this.roll=e('roll',this.roll||0,roll,8);const chew=0;
    const bob=w*.045*Math.sin(ph*2)+.012*breath;const nga=(1-w)*(this.tu==='ngu'?0:.022*Math.sin(t*.62));B.hong.position.set(w*.05*Math.sin(ph)+nga,p.hy-w*.05+bob+this.nhay,p.hz);
    const wp=[...p.p];wp[1]-=.012*breath;wp[2]+=.012*breath+w*.02*Math.sin(ph*2+1);wp[3]+=w*.05*Math.sin(ph*2+.6)+cui*.12;wp[4]+=this.gat+cui*.12+this.rua*.12;
    /* nhìn theo mục tiêu (toạ độ thế giới) */
    let ty=0,tp=0;if(this.nhin){const h=B.dau.getWorldPosition(V()),d=this.nhin.clone().sub(h);d.applyQuaternion(this.g.quaternion.clone().invert());ty=clamp(Math.atan2(d.x,d.z)-p.bend*3,-1.25,1.25);tp=clamp(-Math.atan2(d.y,Math.hypot(d.x,d.z)),-.75,.6);}
    /* mèo quay đầu bằng cú xoay nhanh rồi dừng, không trôi đều */
    if((this.xoayT=(this.xoayT||0)-dt)<0||Math.hypot(ty-(this.tyG||0),tp-(this.tpG||0))>.45){this.tyG=ty;this.tpG=tp;this.xoayT=.9+Math.random()*1.4;}
    this.ly=e('ly',this.ly,this.tyG,5);this.lp=e('lp',this.lp,this.tpG,5);
    const follow=this.theo=e('theo',this.theo??1,this.tu==='ngu'?0:eat?clamp((this.ngang-1)/1.5,0,1)*.6:this.tu==='buon'?.45:1-this.rua*.8,5);wp[3]+=this.lp*.35*follow;wp[4]+=this.lp*.75*follow;
    const sway=w*.07*Math.sin(ph),names=['hong','lung','nguc','co','dau'];
    names.forEach((n,i)=>{B[n].rotation.set(wp[i]-(i?wp[i-1]:0),i===0?sway-p.bend*.6:i<3?p.bend-sway*.7:p.bend*.75+this.ly*follow*(i===3?.45:.5),(i===4?this.nghieng+this.roll:i===0?-nga*.8:i===2?nga*.9:0)+this.lac*(i?.10:.13)*Math.sin(t*34-i*.75),'YXZ');});
    /* biến đổi của hông và ngực trong không gian của mèo */
    const M={};let acc=new T.Matrix4();for(const n of names){B[n].updateMatrix();acc=acc.clone().multiply(B[n].matrix);M[n]=acc;}
    const Q=n=>new T.Quaternion().setFromRotationMatrix(M[n]);
    /* chân: đặt bàn chân trước, rồi tính ngược khớp gối / khuỷu */
    const T0=.62,stride=.46;this.chan=[];
    this.legs.forEach((l,li)=>{
      const f=l.front?p.ft:p.fs,tr=Math.hypot(f[0]-cu[li][0],f[1]-cu[li][1])/Math.max(dt,.001);this.nhac[li]=this.lx('nh'+li,this.nhac[li],Math.min(.13,Math.max(0,tr-.05)*.12)*(1-w),9,dt);let foot=V(l.s*f[0],.12,f[1]),fold=f[2];
      foot.y+=Math.max(0,this.nhac[li])+(l.front?.12*clamp(-f[2],0,1):0);if(this.nhay>0)foot.y+=this.nhay*.85;
      if(w>.01){const u=((this.buoc+l.ph)%1);let dz,up=0,got=0;if(u<T0){dz=lerp(.5,-.5,u/T0);got=smooth(clamp((-dz-.1)/.4,0,1));}
        /* chân đưa tới: nối liền vận tốc với lúc đạp đất, nhấc và đặt đều êm */
        else{const v=(u-T0)/(1-T0),v2=v*v,v3=v2*v,m=-(1-T0)/T0;dz=-.5*(2*v3-3*v2+1)+m*(v3-2*v2+v)+.5*(3*v2-2*v3)+m*(v3-v2);up=Math.sin(v*PI);up*=up;got=1-smooth(clamp(v/.6,0,1));}
        foot.z+=dz*stride*w;foot.y+=up*.20*w;foot.x*=1-.10*w;fold+=up*w*(l.front?1.15:.7)+got*.33*w;}
      const gio=l.front&&l.s>0?this.gio:0;if(gio>.001){const vo=Math.pow(Math.max(0,Math.sin(t*5.2)),2);/* khều khẽ: chân chỉ nhấc thấp, giơ cao thì khớp vai gập nhăn */foot.lerp(V(.44,.34+.24*vo,.92+.10*vo),gio);fold=lerp(fold,-.12-.30*vo,gio);}
      if(l.front&&l.s>0&&this.rua>.01){const mm=V(0,1.84,1.84).sub(this.at.dau).applyMatrix4(M.dau),qt=this.quet||0,a=mm.clone().add(V(.10,-.20,.10)),b=mm.clone().add(V(.52,lerp(.40,-.02,quet),lerp(-.18,.02,quet)));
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
      if(S.y+E.y<.20){const huong=tinh(.05).x*l.s>E.x*l.s?1:-1;for(let k=1;k<16&&S.y+E.y<.20;k++)E=tinh(huong*k*.12);}
      const cur=[E,d.clone().sub(E),...segs],rest=[...l.r,l.last];let par=Q(l.par);
      l.k.forEach((n,i)=>{const r=new T.Quaternion().setFromUnitVectors(rest[i].clone().normalize(),cur[i].clone().normalize());B[n].quaternion.copy(par.clone().invert().multiply(r));par=r;});
    });
    /* đuôi: từng đốt theo hướng, không chui xuống sàn */
    let par=Q('hong'),pos=B.duoi0.position.clone().applyMatrix4(M.hong);const [lift,curl,side]=p.d;let el=lift,yaw=PI-p.bend*.6;
    for(let i=0;i<7;i++){
      const L=this.dr[i].length(),v=this.vay*(1-.6*w);el+=curl*(1-w)+ .04*Math.sin(t*1.3-i*.6)*v*(1-side*1.5);yaw+=side*(i?1:.4)+v*(.07+.02*i)*Math.sin(t*(1.2+.9*v)-i*.65)*(side>.2?.5:1);
      let y=Math.sin(el)*L;if(pos.y+y<.22)y=Math.max(-L*.92,.22-pos.y);const c=Math.sqrt(Math.max(.02,L*L-y*y)),cv=V(Math.sin(yaw)*c,y,Math.cos(yaw)*c);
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
    this.mo=mo;const mt=clamp(mo,0,1.2),nham=mt<.17,cuoiNham=this.tu!=='ngu'&&n.nuoc<.5;
    /* mắt: hạt tròn co giãn, nhắm thì thành nét cong (cười ^ hoặc ngủ ‿) */
    const px=clamp((ty-this.ly)*.10+this.liec.x*.25,-.035,.035),py=clamp(-(tp-this.lp)*.10+this.liec.y*.25-(eat?.02:0),-.03,.03),to=1+.13*(n.pu-.4);
    this.mat_.forEach((m,i)=>{const s=i?1:-1;m.cau.visible=!nham;m.c.visible=nham;m.cau.scale.set(to*(1+.10*(1-Math.min(1,mt))),to*mt,1);m.cau.position.set(px,py,0);m.c.rotation.z=cuoiNham?0:PI;m.c.position.y=cuoiNham?0:-.02;this.dongTu=e('dongTu',this.dongTu??n.pu,n.pu,7);m.dt.scale.x=.064+.062*clamp(this.dongTu,0,1);m.dt.scale.y=.134+.016*clamp(this.dongTu,0,1);});
    /* mày, má, miệng */
    for(const [k,s] of [['T',-1],['P',1]]){const m=this['May'+k];m.rotation.z=-s*n.doc*.75;m.position.copy(this.may0[k]);m.position.y+=.045*(mt-1)+.03*n.pu-.01;}
    this.ham=e('ham',this.ham,Math.max(ham*1.7,this.act||eat?0:n.cuoi),24);const o=clamp(this.ham,0,1);
    if(Math.abs(o-this.momV)>.002){this.momV=o;for(const q of this.mom){const p=q.m.geometry.attributes.position;for(let i=0;i<p.array.length;i++)p.array[i]=lerp(q.ng[i],q.mo[i],o);p.needsUpdate=true;q.m.geometry.computeVertexNormals();}}
    this.MomMo.visible=o>.04;this.LuoiMo.visible=o>.16;this.luoiG.visible=le>.25;if(this.luoiG.visible)uonLuoi(this.luoiG,this.luoiO,le,lc,ly);
    const hit=Math.max(0,Math.sin(t*.55+1))*Math.sin(t*17)*.0045;this.Mui.position.copy(this.mui0);this.Mui.position.y+=hit;
    this.rauV=e('rauV',this.rauV||0,rau,10);for(const [k,s] of [['RauT',-1],['RauP',1]])this[k].rotation.set(0,-s*this.rauV*.25,s*(.05*Math.sin(t*2.1+s)+.14*this.rauV+hit*8));
    /* giọt nước mắt lăn khi buồn */
    this.leT=n.nuoc>.6?this.leT+dt:0;const lt=this.leT%2.6,m1=this.mat_[1],lv=this.leT>.8&&lt<1.7;this.le_.visible=lv;if(lv){const k=lt/1.7,q=smooth(Math.min(1,k*2.2));this.le_.position.copy(m1.p0).add(V(.05+.05*k,-.17-.30*k*k,.035-.01*k));this.le_.scale.set(.032*q,.044*q,.026*q);}
    /* mầm lá, khăn đung đưa trễ theo đầu */
    const dx=this.ly-(this.lyC||0);this.lyC=this.ly;this.mamV=((this.mamV||0)+(-dx*6-(this.mamX||0)*90*dt))*Math.exp(-dt*3.2);this.mamX=(this.mamX||0)+this.mamV*dt;this.Mam.rotation.set(.05*Math.sin(t*1.7)-this.gat*1.4+w*.10*Math.sin(ph*2),0,clamp(this.mamX*3,-.5,.5)+.05*Math.sin(t*1.3));this.LaT.rotation.z=.08*Math.sin(t*2.3);this.LaP.rotation.z=-.08*Math.sin(t*2.3+.6);
    this.xuDeo.rotation.set(-.12-Math.max(0,wp[4]-.1)*.7,0,clamp(this.mamX*2,-.5,.5)+w*.18*Math.sin(ph*2));
    this.DuoiKhan0.rotation.x=-.10-w*.16*(1+Math.sin(ph*2))-Math.max(0,wp[4]-.2)*.8;this.DuoiKhan1.rotation.x=this.DuoiKhan0.rotation.x*.8+.03*Math.sin(t*1.9);
    XU.value=n.xu;
    /* mắt đảo nhẹ từng cú nhỏ */
    if((this.liecT-=dt)<0){this.liecT=.5+Math.random()*1.8;this.liec.set((Math.random()-.5)*.09,(Math.random()-.5)*.05,0);}
  }
  /* đổi số lớp lông (0..1 của mức đầy đủ) */
  lop(k){LOP.value=this.fur.geometry.instanceCount=Math.max(8,Math.round(this.lop0*k));}
  dauTG(){return this.B.dau.getWorldPosition(V()).add(V(0,.55,.55).applyQuaternion(this.g.quaternion));}
}
