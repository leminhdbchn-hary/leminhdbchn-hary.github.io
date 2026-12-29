/* Trứng rồng: vỏ đốm, vết nứt răng cưa chia vỏ làm nắp và đáy; nắp vỡ thành mũ của rồng sơ sinh. */
import * as T from './three-lite.js';
import {V,clamp,lerp,smooth,MAU} from './rong.js';
const PI=Math.PI,NU=72,NV=26;
export const CAO=1.36;             /* chiều cao trứng cỡ 1, đáy ở y = 0 */
const hinh=v=>{const a=v*PI,y=-Math.cos(a),r=Math.sin(a)*(1-.17*y)*.5;return [r,(y+1)/2*CAO];};   /* v: 0 đáy → 1 đỉnh */
const rang=u=>{const n=11,x=u*n,i=Math.floor(x),f=x-i,h=i=>.60+.055*(((i%n+n)%n)%2?1:-1)*(.65+.55*Math.abs(Math.sin(((i%n+n)%n)*2.7)));return lerp(h(i),h(i+1),f);};
function vo(tren){          /* hai lớp trong/ngoài để thấy độ dày của vỏ */
  const p=[],ix=[],uv=[];for(const lop of [1,.94])for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU,c=rang(u),v=tren?lerp(c,1,j/NV):lerp(0,c,j/NV),[r,y]=hinh(v),a=u*2*PI;p.push(Math.cos(a)*r*lop,CAO/2+(y-CAO/2)*lop,Math.sin(a)*r*lop);uv.push(lop>.97?1:0,v);}
  const m=(NU+1)*(NV+1);for(const o of [0,m])for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=o+j*(NU+1)+i,b=a+NU+1;o?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1);}
  const e=tren?0:NV*(NU+1);for(let i=0;i<NU;i++){const a=e+i;tren?ix.push(a,a+1,a+m,a+1,a+m+1,a+m):ix.push(a,a+m,a+1,a+1,a+m,a+m+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  /* pháp tuyến theo dáng trứng, để đường nứt chưa vỡ thì không lộ mép */
  const n=g.attributes.normal;for(let k=0;k<n.count;k++){const l=Math.floor(k/m),j=Math.floor((k%m)/(NU+1)),u=(k%(NU+1))/NU,c=rang(u),v=clamp(tren?lerp(c,1,j/NV):lerp(0,c,j/NV),.002,.998),[r0,y0]=hinh(v-.002),[r1,y1]=hinh(v+.002),q=Math.hypot(y1-y0,r1-r0)||1,a=u*2*PI,d=l?-1:1;n.setXYZ(k,d*Math.cos(a)*(y1-y0)/q,-d*(r1-r0)/q,d*Math.sin(a)*(y1-y0)/q);}
  return g;
}
let G=null;
function voMat(mm,so){
  const m=new T.MeshPhysicalMaterial({roughness:.34,clearcoat:.55,clearcoatRoughness:.25,side:T.DoubleSide}),nut={value:0};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uA:{value:new T.Color(mm.than)},uB:{value:new T.Color(mm.sang)},uKem:{value:new T.Color(mm.kem)},uSo:{value:so}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP_;varying vec2 vU_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP_=position;vU_=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vP_;varying vec2 vU_;uniform vec3 uA,uB,uKem;uniform float uSo;float gCao;
      float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uSo)*43758.5453);}`)
      .replace('#include <color_fragment>',`/* vảy rồng xếp lớp quanh vỏ, vài mảng lộ vỏ kem */
      float an=atan(vP_.z,vP_.x)/6.2831853+.5,N=9.,l=9.;vec2 p=vec2(an*N,(1.-vU_.y)*8.4),id=vec2(0.);float best=9.,hh=floor(p.y);
      for(int i=0;i<3;i++){float y=hh+1.-float(i),o=mod(y,2.)*.5,cx=floor(p.x-o+.5)+o;vec2 d=(p-vec2(cx,y+.10))/vec2(.60,1.12);float q=length(d);if(q<1.&&best>8.){best=float(i);l=q;id=vec2(mod(cx,N),y);}}
      if(best>8.)l=1.;float net=smoothstep(.80,.96,l),r=h1(id);gCao=(1.-net)*smoothstep(1.,.2,l);
      vec3 c=mix(uA,uB,.25+.6*r+.25*smoothstep(.1,.9,vU_.y));c=mix(c,uKem,step(.93,r)*.45);c*=1.+.12*(1.-l);c=mix(c,c*c*vec3(.95,.72,.62),net*.8);
      c=mix(uKem,c,step(.5,vU_.x));diffuseColor.rgb=c;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {float k=gCao*.020*step(.5,vU_.x);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),R1=cross(dy,normal),R2=cross(normal,dx);float de=dot(dx,R1);float kx=dFdx(k),ky=dFdy(k),nh=step(abs(kx)+abs(ky),.0045);vec3 gr=nh*sign(de)*(kx*R1+ky*R2);normal=normalize(abs(de)*normal-gr);}`);};
  m.customProgramCacheKey=()=>'trung';m.nut=nut;return m;
}
/* đường nứt: ống mảnh sẫm chạy theo mép răng cưa, hiện dần */
function nutGeo(){const ds=[];for(let i=0;i<=NU*2;i++){const u=i/(NU*2),[r,y]=hinh(rang(u)),a=u*2*PI;ds.push(V(Math.cos(a)*r*1.003,y,Math.sin(a)*r*1.003));}
  return new T.TubeGeometry(new T.CatmullRomCurve3(ds,false,'centripetal'),NU*3,.0085,5,false);}
export class Trung{
  constructor(i){G??={tren:vo(true),duoi:vo(false),nut:nutGeo()};
    const mm=MAU[i],m=this.m=voMat(mm,i);this.i=i;this.g=new T.Group();this.xoay=new T.Group();this.g.add(this.xoay);
    this.nap=new T.Mesh(G.tren,m);this.day=new T.Mesh(G.duoi,m);this.nut=new T.Mesh(G.nut.clone(),new T.MeshBasicMaterial({color:'#4a2f2a'}));this.nut.geometry.setDrawRange(0,0);
    for(const o of [this.nap,this.day]){o.castShadow=o.receiveShadow=true;}this.xoay.add(this.nap,this.day,this.nut);this.t=Math.random()*9;
    /* vết nứt bắt đầu ở mặt trước */
    this.xoay.children.forEach(o=>o.rotation.y=-PI/2-.5);
  }
  nutDen(k){const n=this.nut.geometry.index.count;this.nut.geometry.setDrawRange(0,Math.floor(n*clamp(k,0,1)/3)*3);}
}
