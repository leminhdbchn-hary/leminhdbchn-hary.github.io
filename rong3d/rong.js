/* Con rồng: da tô theo bảng màu, cánh, mắt, xương và các tư thế. Mô hình: tools/3d/rong.py.
   Hệ trục: rồng nhìn về +Z, Y hướng lên, 1 đơn vị = 10 cm. */
import * as T from './three-lite.js';
import {sungHinh,ngocTran,CanhPhien,hoaVan,taoHat,layDang,nanDiem,layPk} from './phukien.js';

export const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=T.MathUtils.lerp,smooth=t=>t*t*(3-2*t);
const X=V(1,0,0),Y=V(0,1,0),PI=Math.PI;

/* màu: than = thân, sang = đầu, bung = bụng, lua = bờm lửa/gai (gốc), ngon = ngọn lửa, kem = bờm má, sung = sừng, mat = tròng mắt (sáng → tối) */
export const MAU=[
  {ten:'Cam',than:'#ff8f1f',sang:'#ffab30',bung:'#ffe9c8',lua:'#f23a1a',ngon:'#ff9430',kem:'#ffecd2',sung:'#ffb62b',mat:['#c9742a','#6a3212','#241009']},
  {ten:'Đào',than:'#ff7fa8',sang:'#ffa6bd',bung:'#fff0ea',lua:'#e02d7c',ngon:'#ff93bd',kem:'#fff2f1',sung:'#ffcf7a',mat:['#b85a86','#6d2350','#250a20']},
  {ten:'Tím',than:'#9b78f0',sang:'#bb9dff',bung:'#f8eeff',lua:'#5a2fd0',ngon:'#c06bf5',kem:'#f7f0ff',sung:'#ffd06a',mat:['#9a6ae0','#4a2596','#170a38']},
  {ten:'Đỏ',than:'#ec3a2c',sang:'#ff6440',bung:'#ffe9c4',lua:'#ff9d12',ngon:'#ffd552',kem:'#fff0d4',sung:'#ffc02e',mat:['#c98a2a','#6e3a10','#261005']},
  {ten:'Ngọc',than:'#28bd93',sang:'#5fdcab',bung:'#f6fbdc',lua:'#0b8a83',ngon:'#58d6c4',kem:'#f4ffef',sung:'#ffcb4d',mat:['#3f9f7c','#14584a','#04201c']},
  {ten:'Biển',than:'#3d9cf5',sang:'#77c3ff',bung:'#f0f9ff',lua:'#1c4fd4',ngon:'#5fb4ff',kem:'#f1f9ff',sung:'#ffd267',mat:['#4589d8','#1c3f8c','#081530']},
  {ten:'Tuyết',than:'#dfe8f8',sang:'#f3f7ff',bung:'#ffffff',lua:'#8aa6f2',ngon:'#c5d8ff',kem:'#ffffff',sung:'#f6cf7e',mat:['#7f9be0','#3a4f9c','#121a3e']},
];
const mau3=c=>new T.Color(c);

/* mặt rồng (mắt, mày, mũi, miệng), dùng chung với quái (quai.js) */
export const MAT_MIENG=`float elip(vec2 p,vec2 r){float f=length(p/r),g=length(p/(r*r));return f*(f-1.)/max(g,.001);}
      float phu(float d,float a){return 1.-smoothstep(-a,a,d);}
      /* mắt, mày, mũi, miệng vẽ thẳng trên da theo toạ độ mặt chuẩn: nét ở mọi cỡ, không tốn thêm vật thể */
      void mat_mieng(inout vec3 c,vec2 f,float a){
        float s=f.x<0.?-1.:1.;vec2 e0=vec2(abs(f.x)-.47,f.y-2.30);e0.y-=e0.x*.05;vec3 net=vec3(.045,.012,.010);
        if(uMo>.16){float mo=uMo;vec2 e=e0+vec2(0.,(1.-min(mo,1.))*.07),R=vec2(.246,.330*mo);float d=elip(e,R),w=phu(d,a),ny=e.y/R.y;
          vec2 i=e0-vec2(-.030+uLiec.x*s,uLiec.y-.012);float q=elip(i,vec2(.212,.290)),h=i.y/.290;
          vec3 mt=mix(uM0*1.25,uM1,smoothstep(-.95,-.05,h));mt=mix(mt,uM2,smoothstep(-.15,.75,h));mt=mix(mt,uM2*.6,smoothstep(-.040,-.004,q));
          mt=mix(mt,uM2*.45,phu(elip(i-vec2(0.,.012),vec2(.128,.172)*(.88+.26*uPu)),a+.010));
          mt+=uM0*.55*phu(elip(i+vec2(0.,.190),vec2(.110,.045)),.035);
          vec3 tr=mix(vec3(1.,.985,.96),vec3(.80,.72,.74),smoothstep(.35,1.05,ny));vec3 m=mix(tr,mt,phu(q,a));
          vec2 k=vec2(i.x*s,i.y);float hl=max(phu(elip(k-vec2(.075,.115),vec2(.060,.072)),a),phu(length(k+vec2(.085,.110))-.026,a));m=mix(m,vec3(1.),hl);
          c=mix(c,m,w);gMat=w;gHl=hl*w;
          float day=.006+.024*smoothstep(-.10,.80,ny)+.006*smoothstep(.45,.95,e.x/R.x)*smoothstep(-.1,.3,ny);
          {float v=phu(abs(d-day*.42)-day*.62,a)*smoothstep(-.35,.05,ny);c=mix(c,net,v);gMat=max(gMat,v);}
          c=mix(c,c*vec3(.60,.34,.28),phu(abs(d)-.006,a+.004)*(1.-smoothstep(-.35,.05,ny))*.8);
          }
        else{float k=mix(1.,-1.,uNham),x=e0.x/.235,y=e0.y+.02-k*(.125*(1.-x*x)-.05),d=abs(y)/sqrt(1.+pow(1.06*x,2.)),v=phu(d-.034*(1.-.5*x*x),a)*step(abs(x),1.);c=mix(c,net,v);gMat=v;}
        /* mày */
        {float x=e0.x+.045,y=f.y-(2.800+.03*uPu+.03*(min(uMo,1.)-1.)-.05*max(0.,-uDoc))+x*uDoc*.85-(.030-1.7*x*x);float u=clamp(abs(x)/.165,0.,1.);c=mix(c,mix(uGai,uGai*uGai,.25),phu(abs(y)-.050*sqrt(1.-u*u*.96),a+.004)*step(abs(x),.165));}
        /* lỗ mũi */
        {vec2 p=vec2(abs(f.x)-.135,f.y-2.075);p=mat2(.88,.47,-.47,.88)*p;c=mix(c,vec3(.42,.14,.07),phu(elip(p,vec2(.034,.019)),a+.003)*.9);}
        /* miệng: đường môi lượn như môi mèo, há ra thành nụ cười chữ D, lưỡi hồng, hai răng sữa */
        {float x=f.x,W=mix(.37,.27,uBuon),u=abs(x)/W,b=uBuon,cong=mix(.105,-.170,b),y0=1.835+mix(0.,.06,b),m=y0+cong*u*u-.022*cos(min(1.,abs(x)/.20)*3.1416)*(1.-b*.6);
          float H=.46*uHa,yb=y0+cong*.86-H*pow(max(0.,1.-u*u*1.06),.52),d=max(f.y-m,yb-f.y);d=max(d,(u-.96)*W);
          if(uHa>.03){float w=phu(d,a);vec3 t=mix(vec3(.60,.09,.10),vec3(.33,.03,.06),smoothstep(y0-.22,y0+.06,f.y));float L=elip(vec2(x,f.y-(y0-H*.80+.03)),vec2(.225,.185*(.4+.6*uHa)));t=mix(t,mix(vec3(1.,.24,.22),vec3(1.,.40,.35),smoothstep(-.02,-.09,L)),phu(L,a+.004));
            float r=abs(abs(x)-.200)-.032*sqrt(clamp((f.y-(m-.068))/.068,0.,1.));r=max(r,m-.068-f.y);t=mix(t,vec3(1.,.98,.94),phu(r,a)*smoothstep(.15,.4,uHa));c=mix(c,t,w);gMat=max(gMat,w*.6);}
          float n=(f.y-m)/sqrt(1.+pow(2.*cong*u/W,2.));c=mix(c,vec3(.33,.10,.07),phu(abs(n)-.0135*(1.-.5*u*u),a)*(1.-smoothstep(1.02,1.10,u)));}
      }`;
/* ---------- Da: mặt nạ trong đỉnh + bảng màu; vảy cá chìm, nếp bụng chữ V, viền sáng ---------- */
function daRong(u,hoa=0){const hv=hoaVan(hoa);
  const m=new T.MeshPhysicalMaterial({roughness:.52,clearcoat:.18,clearcoatRoughness:.5,envMapIntensity:1});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 matna;attribute vec3 flow;varying vec4 vN_;varying vec3 vF_,vP_,vG_;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvN_=matna;vF_=flow;vP_=position;vG_=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec4 vN_;varying vec3 vF_,vP_,vG_;uniform vec3 uThan,uSangD,uBung,uGai,uNgon,uVuot,uN,uM0,uM1,uM2;uniform float uSang,uHs,uMo,uNham,uDoc,uPu,uHa,uBuon;uniform vec2 uLiec;float gBung,gNep,gMat=0.,gHl=0.;${hoa?'uniform float uT;vec3 gPhat=vec3(0.);':''}${hv.chung}
      ${MAT_MIENG}
      /* vảy cá: hàng so le, trả về (nét viền, độ sáng trong vảy) */
      vec2 vay(vec2 p){vec2 r=vec2(0.);float best=9.;p*=5.2;float h=floor(p.y)-1.;for(int i=0;i<3;i++){float y=h+float(i),o=mod(y,2.)*.5,cx=floor(p.x-o+.5)+o;vec2 d=(p-vec2(cx,y+.25))/vec2(.56,1.02);float l=length(d);if(l<1.&&float(i)<best){best=float(i);r=vec2(smoothstep(.80,.97,l),1.-l);}}return r;}`)
      .replace('#include <color_fragment>',`
      gBung=smoothstep(.44,.56,vN_.r);float x=fract(vF_.x*4.0+abs(vP_.x)*.55*step(-3.,vF_.x)),d=min(x,1.-x);gNep=vF_.x<-3.?0.:gBung*smoothstep(.11,.0,d);
      vec3 w=abs(normalize(vG_));w=pow(w,vec3(4.));w/=w.x+w.y+w.z;vec2 v=vay(vP_.zy*vec2(1.,1.))*w.x+vay(vP_.xy)*w.z+vay(vP_.xz)*w.y;
      float co=smoothstep(.35,.75,.5+.5*sin(vP_.z*3.1+vP_.y*2.3+1.)*cos(vP_.y*2.9-vP_.z*1.7))*.65+.35;co*=1.-.75*vF_.z;co*=smoothstep(.10,.45,vP_.y);
      vec3 da=mix(uThan,uSangD,clamp(vF_.z+.22*smoothstep(.5,1.6,vP_.y),0.,1.));da*=mix(vec3(1.),vec3(1.,.86,.80),smoothstep(1.,.1,vP_.y)*.5);
      da=mix(da,da*da*vec3(1.,.80,.74),v.x*.50*co)*(1.+.10*v.y*co);
      vec3 c=mix(da,uBung,gBung);c=mix(c,c*vec3(.93,.76,.60),gNep*.75);
      c=mix(c,mix(uGai,uNgon,.18),vN_.g);c=mix(c,uVuot,vN_.a);c=mix(c,vec3(1.,.34,.26),smoothstep(0.,.9,vF_.y)*.62);
      float hx=.70+(vP_.z-uN.z)/uHs;vec2 mf=vec2(vP_.x/uHs,1.48+(vP_.y-uN.y)/uHs);float ma=clamp(length(vec2(length(dFdx(mf)),length(dFdy(mf))))*.55,.0015,.03);
      ${hv.ma}float ao=vN_.b;c*=mix(vec3(.62,.38,.32),vec3(1.),ao);if(hx>.98&&mf.y>1.2&&vN_.g<.5&&vN_.a<.5)mat_mieng(c,mf,ma);diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.40,gMat);')
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-gMat;material.specularColor*=1.-.9*gMat;')
      .replace('#include <opaque_fragment>',SANGDA.replace('#include','outgoingLight+=diffuseColor.rgb*gMat*.22+vec3(gHl*.9)'+(hoa?'+gPhat*(1.-gMat)':'')+';\n  #include')).replace('#include <tonemapping_fragment>',TONG);
  };
  m.customProgramCacheKey=()=>'rong3'+(hoa||'');if(hoa===7){m.metalness=.62;m.roughness=.34;m.envMapIntensity=1.5;}return m;
}
/* viền sáng ấm quanh mép, giữ màu tươi như tranh (tông màu của phòng làm nhạt đi) */
export const SANGDA=`vec3 V0=normalize(vViewPosition);float vien=pow(1.-max(0.,dot(normal,V0)),2.4);
  float lu=dot(outgoingLight,vec3(.2126,.7152,.0722));outgoingLight=max(vec3(0.),mix(vec3(lu),outgoingLight,1.06));
  outgoingLight+=diffuseColor.rgb*vec3(.34,.27,.21)*uSang+mix(diffuseColor.rgb,vec3(1.,.93,.80),.30)*vien*.26*uSang;
  #include <opaque_fragment>`;
/* đường cong sáng riêng của rồng: AgX của phòng làm bạc màu da cam, đỏ; ở đây giữ màu tươi, chỉ gò êm phần quá sáng */
export const TONG=`{vec3 q=gl_FragColor.rgb*toneMappingExposure*.76,z=max(q-.55,0.),k=min(q,vec3(.55))+.45*(1.-exp(-z/.45));float m=max(q.r,max(q.g,q.b)),n=min(m,.55)+.45*(1.-exp(-max(m-.55,0.)/.45));gl_FragColor.rgb=mix(k,q*n/max(m,.001),.62);}`;
/* bờm: r = loại (0 kem, .5 vàng, 1 lửa), g = gốc → ngọn, b = nhịp; ngọn đung đưa theo gió và theo đầu */
function bomMat(u,cv){
  const m=new T.MeshPhysicalMaterial({roughness:.55,clearcoat:.12,clearcoatRoughness:.5});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 matna;varying vec4 vN_;uniform float uT,uMu,uBom;uniform vec3 uLac;'+(cv?'varying float vH_;':''))
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      if(uMu>.5&&position.y>1.32&&abs(position.x)<.62&&position.z>-.95)transformed.y=mix(1.32,transformed.y,.16);else if(position.y>2.85&&abs(position.x)<.62)transformed.y=mix(2.85,transformed.y,uBom);/* đội mũ thì ép mào xuống; bé nhỏ mào thấp */
      ${cv?'vH_=position.x*.35+position.y*.22+position.z*.12;':''}vN_=matna;float q=matna.g*matna.g,h=matna.b*6.283;transformed+=q*(vec3(sin(uT*1.7+h),.6*sin(uT*2.1+h*1.7),.7*cos(uT*1.5+h))*.030+uLac*(.8+.4*sin(h)));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vN_;uniform vec3 uGai,uNgon,uKem,uSung;uniform float uSang;'+(cv?'varying float vH_;':''))
      .replace('#include <color_fragment>',`float t=vN_.g;vec3 kem=mix(uKem*vec3(.98,.78,.60),uKem,smoothstep(0.,.55,t)),vg=mix(uSung,mix(uSung,uKem,.35),t),lua=mix(uGai,uNgon,smoothstep(.35,1.,t)*.85);
      diffuseColor.rgb=vN_.r<.25?kem:vN_.r<.6?vg:vN_.r<.9?mix(uNgon,uSung,t*.6):lua;${cv?'if(vN_.r>.6)diffuseColor.rgb=mix(vec3(1.),.5+.5*cos(6.2832*(vH_+vec3(0.,.67,.33))),.75);':''}`)
      .replace('#include <opaque_fragment>',SANGDA).replace('#include <tonemapping_fragment>',TONG);};
  m.customProgramCacheKey=()=>cv?'bomcv':'bom';return m;
}
/* chất liệu một màu, cùng kiểu sáng với da */
function tron(mau,u,o={}){const m=new T.MeshPhysicalMaterial({color:mau,roughness:.5,clearcoat:.2,clearcoatRoughness:.45,...o});
  m.onBeforeCompile=s=>{s.uniforms.uSang=u.uSang;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSang;').replace('#include <opaque_fragment>',SANGDA).replace('#include <tonemapping_fragment>',TONG);};m.customProgramCacheKey=()=>'tron';return m;}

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

/* Dáng đi của từng bé (theo màu). di/chay: nhịp đặt chân [trước trái, sau trái, trước phải, sau phải] khi đi và khi chạy; tru: phần thời gian chân bám đất;
   sai: sải chân; cad: số chu kỳ mỗi giây [ít nhất, nhiều nhất]; nang: nhấc chân; nhun: nhún người; lac: lắc hông; uon: uốn lưng; chom: chồm trước sau khi chạy;
   ha: hạ thấp người; dau: gật đầu; duoi: đuôi vểnh; toc: nhanh chậm; tho: nhịp điệu các động tác; bat: nhảy cao;
   ve: đuôi [biên độ vẫy, nhịp vẫy lúc nghỉ, độ dày sóng, gợn lên xuống] */
const DI_BO=[.25,0,.75,.5],NUOC_KIEU=[0,.5,.5,0],PHI=[.52,0,.62,.10];
export const KIEU=[
  {ten:'khoan thai',   di:DI_BO,chay:NUOC_KIEU,tru:[.66,.52],sai:[.70,.80],cad:[.60,1.7],nang:.13,nhun:.022,lac:.050,uon:.060,chom:0,ha:.02,dau:.045,duoi:.02,toc:.86,tho:.86,bat:.80,ve:[1,1.7,.62,.05]},
  {ten:'nhảy chân sáo',di:NUOC_KIEU,chay:NUOC_KIEU,tru:[.46,.42],sai:[.44,.56],cad:[1.05,2.1],nang:.25,nhun:.105,lac:.020,uon:.030,chom:0,ha:.02,dau:.030,duoi:.16,toc:1.0,tho:1.12,bat:1.20,ve:[.95,2.7,.70,.10]},
  {ten:'rón rén',      di:DI_BO,chay:NUOC_KIEU,tru:[.72,.54],sai:[.42,.56],cad:[.60,1.9],nang:.21,nhun:.008,lac:.022,uon:.030,chom:0,ha:.12,dau:.010,duoi:-.06,toc:.76,tho:.80,bat:.75,ve:[.75,1.25,.85,.035]},
  {ten:'phi nước đại', di:NUOC_KIEU,chay:PHI,tru:[.54,.38],sai:[.58,.84],cad:[.90,2.0],nang:.19,nhun:.050,lac:.020,uon:.020,chom:.15,ha:.04,dau:.030,duoi:.10,toc:1.22,tho:1.20,bat:1.15,ve:[1.05,2.5,.60,.07]},
  {ten:'uốn lượn',     di:DI_BO,chay:DI_BO,tru:[.64,.56],sai:[.56,.66],cad:[.70,1.8],nang:.12,nhun:.014,lac:.030,uon:.19,chom:0,ha:.06,dau:.020,duoi:.0,toc:.98,tho:.95,bat:.95,ve:[1.45,1.9,.88,.05]},
  {ten:'lạch bạch',    di:[.08,0,.58,.5],chay:[.08,0,.58,.5],tru:[.58,.52],sai:[.34,.42],cad:[1.0,2.2],nang:.13,nhun:.030,lac:.165,uon:.035,chom:0,ha:.03,dau:.020,duoi:.06,toc:.84,tho:1.04,bat:.90,ve:[1.15,2.2,.55,.045]},
  {ten:'lướt êm',      di:DI_BO,chay:NUOC_KIEU,tru:[.62,.50],sai:[.58,.72],cad:[.75,1.8],nang:.16,nhun:.018,lac:.020,uon:.040,chom:0,ha:.0,dau:.015,duoi:.12,toc:1.06,tho:.92,bat:1.0,ve:[1.2,1.45,.72,.09]},
];
const DUNG=new Set(['dung','vui','an','giat','phun']);   /* các tư thế đứng trên bốn chân: bàn chân bám đất thật */
const TU={
  cuon:{hy:1.20,hz:-.76,p:[-.16,-.12,-.10,-.12,.02],ft:[.36,.62,.75],fs:[.40,-.50,.85],d:[.10,-.03,.34],bend:.10,canh:.05},   /* bay cuộn quanh bạn: đuôi quấn vào trong */
  // cao hông, hông trước/sau, độ nghiêng (thế giới) hông-lưng-ngực-cổ-đầu, chân trước/sau [x,z,gập], đuôi [nâng, cong, xoè ngang], cánh khép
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

let LE=null;const khoNan=new Map();
const B_=(r,x)=>r.B[x];
export class Rong{
  /* gltf: mô hình giai đoạn, gd: {hs,n} từ rong.json, mm: bảng màu, co: {canh: cỡ cánh, k: cỡ người} */
  constructor(gltf,gd,mm,co){
    const g=this.g=new T.Group(),src=gltf.getObjectByProperty('isSkinnedMesh',true);gltf.updateMatrixWorld(true);this.k=co.k;this.co=co;
    /* dựng lại xương không xoay sẵn để tính tư thế bằng toạ độ cho gọn */
    const old=src.skeleton.bones,at={},B=this.B={};old.forEach(b=>at[b.name]=b.getWorldPosition(V(0,0,0)));
    /* dáng khác: nắn chỗ đặt xương và khuôn hình bằng cùng một phép nắn */
    const D=this.D=layDang(mm,co.tuoi),n0=[gd.n[0],gd.n[1],gd.n[2]];let hinh=src.geometry;
    if(D){for(const k in at)nanDiem(at[k],D,n0,0,0,0),k==='dau'&&(at[k].y+=D.co);gd={...gd,hs:gd.hs*D.dau,n:[n0[0],n0[1]+D.co,n0[2]]};
      let m=khoNan.get(src.geometry);if(!m)khoNan.set(src.geometry,m={});hinh=m[D.khoa]??=(()=>{const g=src.geometry.clone(),p=g.attributes.position,wi=g.attributes.skinIndex,ww=g.attributes.skinWeight,mn=g.attributes.matna||g.attributes.color,id=old.findIndex(b=>b.name==='dau'),ic=old.findIndex(b=>b.name==='co'),q=V(0,0,0);
        for(let i=0;i<p.count;i++){let d=0,c=0;for(let j=0;j<4;j++){const x=wi.getComponent(i,j),w=ww.getComponent(i,j);if(x===id)d+=w;else if(x===ic)c+=w;}q.fromBufferAttribute(p,i);nanDiem(q,D,n0,d,c,mn.getY(i)>.5);p.setXYZ(i,q.x,q.y,q.z);}
        g.computeBoundingSphere();return g;})();}
    this.gdI=co.gd??0;g.rotation.order='YXZ';
    old.forEach(b=>{const n=B[b.name]=new T.Bone();n.name=b.name;});
    old.forEach(b=>{const p=B[b.parent?.name],n=B[b.name];n.position.copy(at[b.name]);if(p){n.position.sub(at[b.parent.name]);p.add(n);}else g.add(n);});
    this.at=at;g.updateMatrixWorld(true);
    const u=this.u={uThan:{value:mau3(mm.than)},uBung:{value:mau3(mm.bung)},uSangD:{value:mau3(mm.sang)},uGai:{value:mau3(mm.lua)},uNgon:{value:mau3(mm.ngon)},uKem:{value:mau3(mm.kem)},uSung:{value:mau3(mm.sung)},uVuot:{value:mau3('#fff0d0')},uT:{value:0},uLac:{value:V(0,0,0)},uSang:{value:1},uMu:{value:0},uBom:{value:D?.bom??1},
      uN:{value:V(...gd.n)},uHs:{value:gd.hs},uM0:{value:mau3(mm.mat[0])},uM1:{value:mau3(mm.mat[1])},uM2:{value:mau3(mm.mat[2])},uMo:{value:1},uNham:{value:0},uDoc:{value:0},uPu:{value:.5},uHa:{value:0},uBuon:{value:0},uLiec:{value:new T.Vector2()}};
    const sk=new T.Skeleton(old.map(b=>B[b.name])),geo=hinh;if(!geo.attributes.matna){geo.setAttribute('matna',geo.attributes.color);geo.deleteAttribute('color');geo.setAttribute('flow',geo.attributes._flow||geo.attributes._FLOW);}
    const da=this.da=daRong(u,mm.hoa),skin=this.skin=new T.SkinnedMesh(geo,da);skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;g.add(skin);skin.bind(sk,new T.Matrix4());
    const xuongM=tron(mm.lua,u),mang=tron(mm.ngon,u,{side:T.DoubleSide,emissive:mm.ngon,emissiveIntensity:.12}),daT=tron(mau3(mm.sang).lerp(mau3(mm.than),.45),u),bom=this.bomM=bomMat(u,mm.hoa===8);
    /* nét mặt: nhóm F gắn vào xương đầu, toạ độ chuẩn × cỡ đầu */
    const F=this.F=new T.Group(),N0=V(0,1.48,.70);F.scale.setScalar(gd.hs);B.dau.add(F);this.hs=gd.hs;
    for(const n of ['SungT','SungP','TaiT','TaiP','TrongT','TrongP','Bom','Rau']){const m=gltf.getObjectByName(n);m.removeFromParent();m.position.sub(N0);F.add(m);m.castShadow=/Sung|Tai|Bom/.test(n);m.receiveShadow=true;this[n]=m;}
    this.SungT.material=this.SungP.material=tron(mm.sung,u,{roughness:.32,clearcoat:.5,clearcoatRoughness:.25});this.TaiT.material=this.TaiP.material=daT;this.TrongT.material=this.TrongP.material=tron(mau3(mm.lua).lerp(mau3('#ff8d86'),.45),u);
    /* giống lai: sừng riêng, thay hình ngay trên chân sừng cũ */
    if(mm.sungL&&mm.sungL!=='nai'){const cv=mm.sungL,ph=cv==='pha',m=tron('#ffffff',u,{vertexColors:true,roughness:ph?.12:cv==='vuong'?.25:.38,metalness:cv==='vuong'?.55:0,flatShading:ph,clearcoat:.6,clearcoatRoughness:.2,emissive:ph||cv==='set'||cv==='lua'?mm.sung:'#000000',emissiveIntensity:ph?.22:.30});
      for(const [o,sg] of [[this.SungT,-1],[this.SungP,1]]){o.geometry=sungHinh(cv,sg,mm.sung);o.material=m;o.scale.setScalar(co.sung||1);}}
    if(D){this.SungT.scale.multiplyScalar(D.sung);this.SungP.scale.multiplyScalar(D.sung);}
    if(mm.hoa===7){const n=new T.Mesh(ngocTran(),tron('#ffffff',u,{vertexColors:true,flatShading:true,roughness:.08,emissive:'#d01030',emissiveIntensity:.35}));n.position.set(0,1.34,1.02);n.rotation.x=-.35;F.add(n);}
    for(const k of ['T','P']){const a=this['Tai'+k],b=this['Trong'+k];b.position.set(0,0,0);a.add(b);}
    const ld=this.LongDuoi=gltf.getObjectByName('LongDuoi');ld.removeFromParent();if(D)nanDiem(ld.position,D,n0,0,0,0);ld.position.sub(at.duoi6);B.duoi6.add(ld);ld.castShadow=ld.receiveShadow=true;
    if(D?.chop){ld.geometry=D.chop;ld.userData.khac=true;}if(D)ld.scale.multiplyScalar(D.lua);
    for(const [x,g] of D?.lung||[]){const m=new T.Mesh(g,this.pkM_??=tron('#ffffff',u,{vertexColors:true,side:T.DoubleSide,roughness:mm.dang==='tinh'?.14:mm.dang==='may'?.85:.45,flatShading:mm.dang==='tinh',clearcoat:mm.dang==='may'?0:.35}));m.position.copy(at[x]).negate();m.castShadow=m.receiveShadow=true;m.frustumCulled=false;B[x].add(m);}
    if(ld.userData.khac)ld.material=this.pkM_??=tron('#ffffff',u,{vertexColors:true,side:T.DoubleSide,roughness:.5,flatShading:mm.dang==='tinh'});
    for(const m of ld.userData.khac?[this.Bom,this.Rau]:[this.Bom,this.Rau,ld]){if(!m.geometry.attributes.matna){m.geometry.setAttribute('matna',m.geometry.attributes.color);m.geometry.deleteAttribute('color');}m.material=bom;m.frustumCulled=false;}
    this.matP=gltf.getObjectByName('MatP').position.clone().sub(N0);const eg=LE??=new T.SphereGeometry(1,16,12);
    this.le_=new T.Mesh(eg,new T.MeshPhysicalMaterial({color:'#a9dcff',roughness:.05,clearcoat:1,transparent:true,opacity:.85}));F.add(this.le_);this.leT=0;
    this.mom0=V(0,1.74,2.00+gd.mom).sub(N0);
    /* cánh gắn vào ngực */
    const canhM_=mm.canhL&&tron('#ffffff',u,{vertexColors:true,side:T.DoubleSide,roughness:mm.canhL==='pha'?.15:.5,flatShading:mm.canhL==='pha',emissive:mm.canhM[1],emissiveIntensity:mm.canhL==='pha'?.16:.07});if(mm.canhL==='doi'){mang.color.set(mm.canhM[1]);mang.emissive.set(mm.canhM[1]);xuongM.color.set(mm.canhM[0]);}
    if(mm.hat){this.hat=taoHat(mm.hat,1+(gd.n[1]-1.48)*.35);g.add(this.hat.g);}
    this.canh=!co.canh||mm.canhL==='khong'?[]:[-1,1].map(s=>{const c=mm.canhL&&mm.canhL!=='doi'?new CanhPhien(mm.canhL,s,mm.canhM,canhM_):new Canh(s,xuongM,mang);c.g.position.set(s*.30,1.52,mm.canhL?-.12:.02).sub(at.nguc);c.g.scale.setScalar(co.canh);c.g.rotation.order='YXZ';B.nguc.add(c.g);return c;});
    /* ngọc rồng ôm trước ngực */
    this.ngoc=new T.Mesh(new T.SphereGeometry(.30,40,28),new T.MeshPhysicalMaterial({color:'#ffc62e',emissive:'#ff9d12',emissiveIntensity:.30,roughness:.14,clearcoat:1,clearcoatRoughness:.05}));this.ngoc.castShadow=true;this.ngoc.visible=false;g.add(this.ngoc);this.omV=0;
    /* tham số đang chạy */
    this.p=JSON.parse(JSON.stringify(TU.ngoi));this.to=TU.ngoi;this.tu='ngoi';this.nhin=null;this.ly=0;this.lp=0;this.vay=1;this.t=0;this.chop=2;this.buoc=0;this.di=0;this.nhay=0;this.gio=0;this.gioTo=0;this.nghieng=0;this.nghiengTo=0;
    this.n={...NET.thuong};this.nTo=NET.thuong;this.act=null;this.ham=0;this.anT=0;this.ngang=1;this.gat=0;this.dop=false;this.giatTai=[0,0];this.liec=V(0,0,0);this.liecT=0;this.tyG=this.tpG=0;this.nhanh=0;this.vt={};this.nhipTu=4;this.lac=0;this.nhac=[0,0,0,0];this.vo=0;this.voTo=0;this.voT=0;this.phunTo=0;this.phun=0;
    this.canhLai=!!mm.canhL;this.kieuI=mm.kieu??co.kieu??0;this.kieu=KIEU[this.kieuI];this.pha=[...this.kieu.di];this.vel=V(0,0,0);this.quay=0;
    this.legs=['T','P'].flatMap((k,i)=>[{k:['ct1'+k,'ct2'+k,'ct3'+k],par:'nguc',s:i?1:-1,front:true,ph:i?.75:.25},{k:['cs1'+k,'cs2'+k,'cs3'+k,'cs4'+k],par:'hong',s:i?1:-1,front:false,ph:i?.5:0}]);
    for(const l of this.legs){const q=l.k.map(n=>at[n]);l.off=q[0].clone().sub(at[l.par]);l.r=q.slice(1).map((v,i)=>v.clone().sub(q[i]));l.L=l.r.map(v=>v.length());
      const tip=l.front?V(l.s*.38,.12,.52):V(l.s*.42,.12,-.62);l.last=tip.clone().sub(q[q.length-1]);l.tip=tip;}
    this.dr=[...Array(7)].map((_,i)=>i<6?at['duoi'+(i+1)].clone().sub(at['duoi'+i]):at.duoi6.clone().sub(at.duoi5));
  }
  /* mặc phụ kiện: pk = {dau, mat, co, lung} (tên món hoặc bỏ trống) */
  matDo(pk={}){
    this.pkM??=tron('#ffffff',this.u,{vertexColors:true,side:T.DoubleSide,roughness:.42,clearcoat:.35});this.pkO??={};this.pk=pk;
    for(const o of ['dau','mat','co','lung']){const t=pk[o]||'',c=this.pkO[o];if((c?.t||'')===t)continue;if(c){c.m.removeFromParent();delete this.pkO[o];}if(!t)continue;
      const {x,g}=layPk(t,this.gdI),m=new T.Mesh(g,this.pkM);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(x==='dau')this.F.add(m);else{m.position.copy(this.at[x]).negate();if(this.D&&(x==='nguc'||x==='co'))m.position.y+=this.D.co*.35;if(this.D?.ten==='quy'&&x==='lung')m.position.y+=.42;B_(this,x).add(m);}this.pkO[o]={t,m};}
    this.u.uMu.value=pk.dau&&pk.dau!=='vonghoa'?1:0;
  }
  tuThe(n,nhanh=0){if(n==='an'&&this.tu!=='an'){this.anT=0;this.ngang=1;}this.tu=n;this.to=TU[n];this.nhanh=nhanh;}
  bieuCam(n){this.nTo=NET[n];}
  /* cử chỉ một lần: keu, ngap (ngáp), cham (chớp mắt chậm), hat (hắt hơi) */
  cuChi(ten,giay){this.act={ten,t:0,T:giay??{keu:.95,ngap:3,cham:1.9,hat:1.5}[ten]};}
  lx(ten,x,dich,toc,dt){const w=toc*2.1,v=this.vt[ten]||0,d=x-dich,m=(v+w*d)*dt,ex=Math.exp(-w*dt);this.vt[ten]=(v-w*m)*ex;return dich+(d+m)*ex;}
  /* lò xo có nảy: f = số nhịp mỗi giây, z < 1 thì vượt quá rồi mới dừng */
  no_(ten,x,dich,f,z,dt){const w=f*2*PI,n=Math.max(1,Math.ceil(dt*120)),h=dt/n;let v=this.vt[ten]||0;for(let i=0;i<n;i++){v+=(w*w*(dich-x)-2*z*w*v)*h;x+=v*h;}this.vt[ten]=v;return x;}
  update(dt){
    this.hat?.update(this.t);
    this.t+=dt;const t=this.t,p=this.p,q=this.to,k=this.lx('nhip',this.nhipTu,this.nhanh||(this.tu==='ngu'?2.0:3.5*this.kieu.tho),6,dt),B=this.B,cu=this.legs.map(l=>l.front?[p.ft[0],p.ft[1]]:[p.fs[0],p.fs[1]]);this.nhipTu=k;
    for(const n of ['hy','hz','bend','canh'])p[n]=this.lx(n,p[n],q[n],n==='canh'?k*1.3:k,dt);for(const n of ['p','ft','fs','d'])for(let i=0;i<p[n].length;i++)p[n][i]=this.lx(n+i,p[n][i],q[n][i],k*(n==='p'?1.12-.05*i:1),dt);
    const e=(ten,a,b,r)=>this.lx(ten,a,b,r,dt),K=this.kieu;
    /* quán tính: lò xo có nảy cho cú xoay người (re) và cú nhún (nv); đầu và tai lắc theo, đuôi văng trễ */
    {const y=this.g.rotation.y,q=dt>0?Math.atan2(Math.sin(y-(this.yC??y)),Math.cos(y-(this.yC??y)))/dt:0;this.yC=y;this.re=this.no_('re',this.re||0,clamp(q,-3.4,3.4),1.35,.42,dt);
      const h=this.nhay+(this.caoG||0),v=dt>0?(h-(this.hC??h))/dt:0;this.hC=h;this.nv=this.no_('nv',this.nv||0,clamp(v,-3,3),2.1,.38,dt);this.chayV=e('chayV',this.chayV||0,this.chayTo||0,5);}
    const re=this.re,nv=this.nv,cv_=this.chayV;
    this.di=e('di',this.di,this.diTo||0,6);this.gio=e('gio',this.gio,this.gioTo,9);this.nghieng=e('nghieng',this.nghieng,this.nghiengTo,5);
    /* tốc độ thật của thân (đơn vị của bé): nhịp chân suy ra từ quãng đường đi được, nên chân không bao giờ trượt */
    const gp=this.g.position,gy=this.g.rotation.y,cy=Math.cos(gy),sy=Math.sin(gy),gk=this.k||1,run=cv_;
    if(this.gpC&&dt>0){const vx=(gp.x-this.gpC.x)/dt/gk,vz=(gp.z-this.gpC.z)/dt/gk,q=1-Math.exp(-dt*12);this.vel.x+=(vx-this.vel.x)*q;this.vel.z+=(vz-this.vel.z)*q;this.quay+=(clamp(Math.atan2(Math.sin(gy-this.gyC),Math.cos(gy-this.gyC))/dt,-4,4)-this.quay)*q;}
    (this.gpC??=V(0,0,0)).copy(gp);this.gyC=gy;
    const tocL=Math.hypot(this.vel.x,this.vel.z),tru=lerp(K.tru[0],K.tru[1],run),sai=lerp(K.sai[0],K.sai[1],run),dangDi=DUNG.has(this.tu)&&(tocL>.16||Math.abs(this.quay)>.45&&(this.diTo||0)>.05);
    const cad=clamp((tocL+Math.abs(this.quay)*.30)*tru/sai,K.cad[0],K.cad[1]);if(dangDi)this.buoc+=dt*cad;
    for(let i=0;i<4;i++){const h=lerp(K.di[i],K.di[i]+((K.chay[i]-K.di[i]+1.5)%1-.5),run);this.pha[i]=h;}
    const w=this.di,ph=this.buoc*PI*2,breath=Math.sin(this.phT=(this.phT||0)+dt*(this.tu==='ngu'?1.5:2.4))*(1-w),bay=this.tu==='bay'||this.tu==='cuon';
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
    const phi=K.chom*cv_/.15;const bob=w*K.nhun*(1+.5*cv_)*(phi>.02?lerp(Math.cos(ph*2-.6),1.7*Math.sin(ph+2.6),phi):-Math.cos(ph*2-.6))+.012*breath+nang;const nga=(1-w)*(this.tu==='ngu'?0:.022*Math.sin(t*.62));B.hong.position.set(w*K.lac*.55*Math.sin(ph)+nga,p.hy-w*(.10+K.ha+.03*cv_)+bob+this.nhay,p.hz);
    const wp=[...p.p];wp[1]-=.012*breath;wp[2]+=.012*breath+w*.02*Math.sin(ph*2+1);wp[3]+=w*K.dau*Math.sin(ph*2+.6)+cui*.12-nv*.035;wp[4]+=nv*.045-w*K.dau*.8*Math.sin(ph*2-.3);{const c=w*K.chom*cv_;wp[0]+=c*Math.sin(ph+1.0);wp[1]+=c*.7*Math.sin(ph+.5);wp[2]+=c*.35*Math.sin(ph);wp[3]-=c*.2*Math.sin(ph);}wp[4]+=this.gat+cui*.12;
    /* cổ dài thì khi nằm phải gục cổ xuống, không ngóc đầu ngủ */
    this.guc=e('guc',this.guc||0,this.tu==='ngu'?1:this.tu==='buon'?.55:0,3);wp[3]+=this.guc*(this.co.guc||0);
    this.anV=e('anV',this.anV||0,eat,4);wp[3]+=(this.co.cuiCo||0)*this.anV;wp[4]+=(this.co.cuiDau||0)*this.anV;
    /* nhìn theo mục tiêu (toạ độ thế giới) */
    let ty=0,tp=0;if(this.nhin){const h=B.dau.getWorldPosition(V(0,0,0)),d=this.nhin.clone().sub(h);d.applyQuaternion(this.g.quaternion.clone().invert());ty=clamp(Math.atan2(d.x,d.z)-p.bend*3,-1.25,1.25);tp=clamp(-Math.atan2(d.y,Math.hypot(d.x,d.z)),-.75,.6);}
    if((this.xoayT=(this.xoayT||0)-dt)<0||Math.hypot(ty-this.tyG,tp-this.tpG)>.45){this.tyG=ty;this.tpG=tp;this.xoayT=.9+Math.random()*1.4;}
    this.ly=e('ly',this.ly,this.tyG,5);this.lp=e('lp',this.lp,this.tpG,5);
    const follow=this.theo=e('theo',this.theo??1,this.tu==='ngu'?0:eat?clamp((this.ngang-1)/1.5,0,1)*.6:this.tu==='buon'?.45:1,5);wp[3]+=this.lp*.35*follow;wp[4]+=this.lp*.75*follow;
    const sway=w*K.uon*Math.sin(ph),names=['hong','lung','nguc','co','dau'];
    names.forEach((n,i)=>{B[n].rotation.set(wp[i]-(i?wp[i-1]:0),i===0?sway-p.bend*.6:i<3?p.bend-sway*.7:p.bend*.75+this.ly*follow*(i===3?.45:.5)+(i?re*(.030+.014*i):0),(i===4?this.nghieng+this.roll+(1-w)*.035*Math.sin(t*.83+1)-w*K.lac*.45*Math.sin(ph-.5):i===0?-nga*.8+w*K.lac*Math.sin(ph):i===2?nga*.9-w*K.lac*.65*Math.sin(ph-.3):0)-re*(i<3?.012:.018)+this.lac*(i?.10:.13)*Math.sin(t*34-i*.75),'YXZ');});
    const M={};let acc=new T.Matrix4();for(const n of names){B[n].updateMatrix();acc=acc.clone().multiply(B[n].matrix);M[n]=acc;}
    const Q=n=>new T.Quaternion().setFromRotationMatrix(M[n]);
    /* chân: đặt bàn chân trước, rồi tính ngược khớp gối / khuỷu */
    this.omV=e('om',this.omV,this.tu==='ngoc'?1:0,4.5);{const o=this.omV,k=smooth(clamp((o-.55)/.4,0,1));this.ngoc.visible=k>.02;if(k>.02){this.ngoc.scale.setScalar(k);this.ngoc.position.set(0,1.19+.012*Math.sin(t*2.4),1.13);}}
    this.chan=[];const tha=this.tha=e('tha',this.tha||0,bay?1:0,6);
    this.legs.forEach((l,li)=>{
      const f=l.front?p.ft:p.fs,tr=Math.hypot(f[0]-cu[li][0],f[1]-cu[li][1])/Math.max(dt,.001);this.nhac[li]=this.lx('nh'+li,this.nhac[li],Math.min(.13,Math.max(0,tr-.05)*.12)*(1-w),9,dt);let foot=V(l.s*f[0],.12,f[1]),fold=f[2];
      foot.y+=Math.max(0,this.nhac[li])+(l.front?.12*clamp(-f[2],0,1)*(1-this.omV)+this.omV*(.78+.012*Math.sin(t*2.4)):0)+tha*((l.front?.72:.02)+.04*Math.sin(t*2.2+li*1.4));foot.z+=tha*.05*Math.sin(t*1.8+li*2);if(this.nhay>0)foot.y+=this.nhay*.85;
      /* bám đất: bàn chân đứng yên ở chỗ đã đặt trong phòng, thân đi qua; tới lượt thì nhấc lên, đưa tới chỗ sắp đứng */
      if(DUNG.has(this.tu)&&this.nhay<.01&&tha<.05&&!this.nhayBat){
        const W=(x,z)=>({x:gp.x+(x*cy+z*sy)*gk,z:gp.z+(-x*sy+z*cy)*gk}),L=q=>{const a=(q.x-gp.x)/gk,b=(q.z-gp.z)/gk;return [a*cy-b*sy,a*sy+b*cy];};
        const hx=foot.x*(1-.12*w),hz=foot.z,u=(this.buoc+this.pha[li]+1)%1,vx=this.vel.x*cy-this.vel.z*sy,vz=this.vel.x*sy+this.vel.z*cy,r=this.quay;
        l.w??=W(foot.x,foot.z);let [x,z]=L(l.w);
        if(u<tru)l.da=false;
        if(l.sw===undefined){const xa=Math.hypot(x-hx,z-hz);
          if(dangDi?(u>=tru&&!l.da):(xa>.10&&!this.legs.some((o,k)=>k!==li&&o.sw!==undefined&&(k+li)%2===1)&&this.legs.filter(o=>o.sw!==undefined).length<2)){l.sw=0;l.tu={x:l.w.x,z:l.w.z};l.da=true;}}
        if(l.sw!==undefined){
          const T=dangDi?(1-tru)/cad:.30/K.tho;l.sw+=dt/T;const v=Math.min(1,l.sw),c=dangDi?tru/cad*.5:0,m=smooth(clamp(v*1.06,0,1));
          const mx=hx+clamp((vx+r*hz)*c,-.45,.45),mz=hz+clamp((vz-r*hx)*c,-.55,.55),den=W(mx,mz);l.w={x:lerp(l.tu.x,den.x,m),z:lerp(l.tu.z,den.z,m)};[x,z]=L(l.w);
          const xa=Math.min(1,Math.hypot(den.x-l.tu.x,den.z-l.tu.z)/gk/.25),up=Math.sin(PI*Math.pow(v,.85));foot.y+=K.nang*(1+.25*cv_)*up*(.35+.65*xa);fold+=up*(l.front?.75:.55)*xa;if(v>=1)l.sw=undefined;}
        else{const lx=x-hx,lz=z-hz,q=Math.hypot(lx,lz);if(q>.62){x=hx+lx/q*.62;z=hz+lz/q*.62;l.w=W(x,z);}}
        foot.x=x;foot.z=z;fold+=.30*w*smooth(clamp((hz-z-.12)/.4,0,1));
      }else{l.w=undefined;l.sw=undefined;}
      const gio=l.front&&l.s>0?this.gio:0;if(gio>.001){const vo=Math.pow(Math.max(0,Math.sin(t*5.2)),2);foot.lerp(V(.44,.34+.24*vo,.92+.10*vo),gio);fold=lerp(fold,-.12-.30*vo,gio);}
      const rot=new T.Quaternion().setFromAxisAngle(X,fold),S=l.off.clone().applyMatrix4(M[l.par]);
      let J;const segs=[];
      if(l.front){const wrist=foot.clone().sub(l.last.clone().applyQuaternion(rot));J=wrist;segs.push(l.last.clone().applyQuaternion(rot));}
      else{const ank=foot.clone().sub(l.last);J=ank.clone().sub(l.r[2].clone().applyQuaternion(rot));segs.push(ank.clone().sub(J),l.last.clone());}
      const [a,b]=l.L,d=J.clone().sub(S);let D=d.length();/* duỗi mềm: gần thẳng chân thì hãm dần, gối không bật khựng */const L0=a+b,s0=L0*.90,s1=L0*.09;if(D>s0){const mx=s0+s1*(1-Math.exp(-(D-s0)/s1));foot.addScaledVector(d,mx/D-1);d.multiplyScalar(mx/D);D=mx;}this.chan.push(foot);
      const dir=d.clone().divideScalar(D),pole=V(l.s*(l.front?.12:.35),l.front?-.1:.25,l.front?-1:1);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
      const x=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-x*x));
      const tinh=q=>dir.clone().multiplyScalar(x).addScaledVector(pole.clone().applyAxisAngle(dir,q),h);let E=tinh(0);
      {let q=0;if(S.y+E.y<.20){const huong=l.s*(l.front?-1:1)>0?1:-1;const h1=tinh(huong*.05).x*l.s>E.x*l.s?huong:-huong;for(let k=1;k<48&&S.y+E.y<.20;k++)E=tinh(q=h1*k*.04);}q=this['goi'+li]=e('goi'+li,this['goi'+li]||0,q,9);E=tinh(q);}
      const cur=[E,d.clone().sub(E),...segs],rest=[...l.r,l.last];let par=Q(l.par);
      l.k.forEach((n,i)=>{const r=new T.Quaternion().setFromUnitVectors(rest[i].clone().normalize(),cur[i].clone().normalize());const q=par.clone().invert().multiply(r);if(l.co)B[n].quaternion.slerp(q,1-Math.exp(-dt*(l.w?(l.front&&i===2?32:62):26)));else B[n].quaternion.copy(q);par=r;});l.co=true;
    });
    /* đuôi như dải lụa: sóng chạy từ gốc ra chóp, mỗi đốt là một lò xo đuổi theo đốt trước (trong phòng, không phải trong thân),
       càng ra chóp càng mềm nên khi rẽ, dừng, nhún thì đuôi văng trễ rồi mới về; không chui xuống sàn */
    let par=Q('hong'),pos=B.duoi0.position.clone().applyMatrix4(M.hong);const [lift,curl,side0]=p.d,side=side0*(1+(side0>.15?(this.co.cuon||0):0)),vq=this.vayS=e('vayS',this.vayS??this.vay,this.vay,3),[bien,nhipV,day_,gon]=K.ve;
    this.phD=(this.phD||0)+dt*lerp(nhipV*(.62+.38*vq)*(this.tu==='ngu'?.5:1),cad*2*PI*(cad>1.3?.5:1),dangDi?w:0);this.phN=(this.phN||0)+dt;
    const cuonT=smooth(clamp((side-.16)/.25,0,1)),tho=.80+.20*Math.sin(this.phN*.47)+.12*Math.sin(this.phN*.83+1),bd=bien*tho*lerp(Math.min(1.35,.55+.45*vq),.95-.25*cv_,w)*(1-.72*cuonT);
    let el=lift+w*K.duoi,yaw=PI-p.bend*.6+sway*.8;const san=-tha*2,vat=(this.vat||[]).map(o=>{const q=this.g.worldToLocal(V(o.x,this.g.position.y,o.z)),k=this.g.scale.x;return {x:q.x,z:q.z,r:o.r/k,cao:(o.cao-this.g.position.y)/k};});
    this.dY??=[];this.dE??=[];
    for(let i=0;i<7;i++){
      const u=i/6,L=this.dr[i].length(),day=san+.13+.30*Math.pow(1-(i+1)/7,1.25),pw=this.phD-i*day_,f=lerp(4.2,2.0,u),z=lerp(.80,.58,u);
      /* đích của đốt: tiếp hướng đốt trước, cong thêm theo dáng và theo sóng */
      const dy=side*(i?1:.4)+bd*(.17+.20*u)*Math.sin(pw)+bd*.09*u*Math.sin(pw*.5+1.3),de=curl*(1-w*.45)-nv*(.03+.02*i)+gon*2.4*bd*(.4+u)*Math.sin(pw*(w>.5?1:.7)+1.1)+w*cv_*.05*Math.sin(ph*2-1-i*.55);
      const yT=gy+yaw+dy,c0=this.dY[i]===undefined?yT:this.dY[i]+2*PI*Math.round((yT-this.dY[i])/(2*PI));
      let yw=this.no_('dY'+i,c0,yT,f,z,dt);{const m=.50+Math.abs(side),g0=gy+yaw,q=yw-g0;if(Math.abs(q)>m*.6){const s=Math.sign(q),x=(Math.abs(q)-m*.6)/(m*.4);yw=g0+s*m*(.6+.4*Math.tanh(x));}}this.dY[i]=yw;yaw=yw-gy;
      el=this.dE[i]=this.no_('dE'+i,this.dE[i]??el+de,el+de,f,z,dt);if(el>1)el=1+.42*Math.tanh((el-1)/.42);/* không vểnh quá thẳng đứng, kẻo gập ngược */
      let y=Math.sin(el)*L;if(pos.y+y<day)y=clamp(day-pos.y,-L*.92,L*.92);const c=Math.sqrt(Math.max(.02,L*L-y*y));
      /* đuôi gặp hũ xu, tổ trứng thì lượn vòng qua, không xuyên */
      const y0=yaw;for(const o of vat){if(pos.y>o.cao)continue;const R=o.r+.10+.24*Math.pow(1-(i+1)/7,1.2),qx=pos.x+Math.sin(yaw)*c-o.x,qz=pos.z+Math.cos(yaw)*c-o.z,d=Math.hypot(qx,qz);if(d<R){const m=R/Math.max(d,.05);yaw=Math.atan2(o.x+qx*m-pos.x,o.z+qz*m-pos.z);}}
      yaw=y0+e('ne'+i,this['ne'+i]||0,clamp(Math.atan2(Math.sin(yaw-y0),Math.cos(yaw-y0)),-.75,.75),4);this['ne'+i]=yaw-y0;
      const cv=V(Math.sin(yaw)*c,y,Math.cos(yaw)*c);
      const r=new T.Quaternion(),ry=new T.Quaternion().setFromAxisAngle(Y,yaw-PI),back=cv.clone().applyQuaternion(ry.clone().invert());r.setFromUnitVectors(this.dr[i].clone().normalize(),back.normalize()).premultiply(ry);
      B['duoi'+i].quaternion.copy(par.clone().invert().multiply(r));par=r;pos.add(cv);
    }
    /* chùm lửa ở chóp còn đung đưa thêm sau đốt cuối */
    {const v=this.dYc===undefined||!dt?0:clamp((this.dY[6]-this.dYc)/dt,-5,5);this.dYc=this.dY[6];this.lua=this.no_('lua',this.lua||0,-v*.11,1.7,.45,dt);this.LongDuoi.rotation.set(0,0,0);this.LongDuoi.rotation.y=clamp(this.lua,-.5,.5);}
    /* cánh */
    const gapV=(this.canhLai?.52:1)*clamp(p.canh-this.vo*.75*(1-p.canh*.35),0,1.02)+.015*breath;
    this.canh.forEach((c,i)=>{const s=i?1:-1,v=vs*this.vo;c.dat(clamp(gapV+.10*this.vo*Math.max(0,-Math.cos(vp)),0,1),-.55*Math.cos(vp)*this.vo*(bay?1:.6));
      c.g.rotation.set((bay?.55:.10)*(1-gapV),s*(.10+.16*gapV),s*(v*(bay?.62:.46)+.10*(1-gapV)+.03*breath-.10*n.nuoc));});
    /* vây tai, mắt */
    for(const [i,k,s] of [[0,'TaiT',-1],[1,'TaiP',1]]){if(Math.random()<dt*.16)this.giatTai[i]=1;this.giatTai[i]=Math.max(0,this.giatTai[i]-dt*3.4);const g=Math.sin(this.giatTai[i]*PI*2)*.28*(this.giatTai[i]>0?1:0),b=this.taiV=e('taiV'+i,this['tv'+i]||0,taiB,9),x=this['tx'+i]=e('tx_'+i,this['tx'+i]||0,xoe,8);this['tv'+i]=b;
      this[k].rotation.set(0,s*(.75*b+g*.6+.10)-re*.05,-nv*.09*s+s*(-.62*x+.30*g+.05*Math.sin(t*1.5+i)),'ZYX');}
    if((this.chop-=dt)<0){this.chop=2.5+Math.random()*4;this.nhap=0;}
    if(this.nhap<1){this.nhap+=dt/.24;mo*=1-Math.sin(Math.min(1,this.nhap)*PI);}
    const mt=clamp(mo,0,1.2),nham=mt<.17,cuoiNham=this.tu!=='ngu'&&n.nuoc<.5;
    const px=clamp((ty-this.ly)*.12+this.liec.x*.3,-.04,.04),py=clamp(-(tp-this.lp)*.12+this.liec.y*.3-(eat?.02:0),-.035,.035),to=1+.08*(n.pu-.4);this.dongTu=e('dongTu',this.dongTu??n.pu,n.pu,7);
    this.ham=e('ham',this.ham,Math.max(ham*1.7,this.act||eat?0:n.cuoi),24);{const u=this.u;u.uMo.value=nham?0:mt*(to-.02);u.uNham.value=cuoiNham?0:1;u.uDoc.value=n.doc;u.uPu.value=clamp(this.dongTu,0,1);u.uHa.value=clamp(this.ham,0,1);u.uBuon.value=clamp(n.nuoc,0,1);u.uLiec.value.set(px*1.5,py*1.2);}
    this.leT=n.nuoc>.6?this.leT+dt:0;const lt=this.leT%2.6,lv=this.leT>.8&&lt<1.7;this.le_.visible=lv;if(lv){const k=lt/1.7,q=smooth(Math.min(1,k*2.2));this.le_.position.copy(this.matP).add(V(.06+.05*k,-.22-.30*k*k,.05-.01*k));this.le_.scale.set(.036*q,.050*q,.030*q);}
    /* bờm trễ theo đầu: lò xo mềm trong hệ của đầu */
    {const h=B.dau,w=h.getWorldPosition(V(0,0,0)),qn=h.getWorldQuaternion(new T.Quaternion()).invert(),tip=h.localToWorld(V(0,1.2,-.2));this.bv??=V(0,0,0);this.bx??=V(0,0,0);if(this.tipC){const v=tip.clone().sub(this.tipC).divideScalar(Math.max(dt,.001));if(v.length()<30){const dich=v.applyQuaternion(qn).multiplyScalar(-.055).clampLength(0,.22);this.bv.addScaledVector(dich.sub(this.bx),dt*95).multiplyScalar(Math.exp(-dt*7));this.bx.addScaledVector(this.bv,dt).clampLength(0,.28);}}this.tipC=tip;this.u.uLac.value.copy(this.bx);this.u.uT.value=t;}
    if((this.liecT-=dt)<0){this.liecT=.5+Math.random()*1.8;this.liec.set((Math.random()-.5)*.10,(Math.random()-.5)*.06,0);}
  }
  sang(v){this.u.uSang.value=v;}
  dauTG(){return this.F.localToWorld(V(0,.72,.34));}
  momTG(){return this.F.localToWorld(this.mom0.clone());}
  huongMom(){return V(0,-.10,1).applyQuaternion(this.B.dau.getWorldQuaternion(new T.Quaternion())).normalize();}
}
