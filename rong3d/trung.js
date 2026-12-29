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
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNen:{value:new T.Color(mm.than).lerp(new T.Color('#ffffff'),.42)},uDom:{value:new T.Color(mm.than).lerp(new T.Color(mm.gai),.30)},uSo:{value:so},uNut:nut});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP_;varying vec2 vU_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP_=position;vU_=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vP_;varying vec2 vU_;uniform vec3 uNen,uDom;uniform float uSo,uNut;
      vec3 bam3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973)+uSo*.017);p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}`)
      .replace('#include <color_fragment>',`vec3 q=vP_*vec3(3.1,2.7,3.1)+uSo*3.7,c0=floor(q);float dm=0.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 o=c0+vec3(i,j,k),h=bam3(o);float r=.20+.34*h.x*h.y*1.6;dm=max(dm,smoothstep(r,r-.05,length(q-o-.2-.6*h)));}
      float ngoai=step(.5,vU_.x);vec3 c=mix(uNen,uDom,dm*.85)*mix(.86,1.05,smoothstep(0.,.8,vU_.y));
      /* vết nứt lan dần quanh răng cưa */
      float an=atan(vP_.z,vP_.x)/6.2831853+.5;
      c=mix(vec3(1.,.95,.86),c,ngoai);diffuseColor.rgb=c;`);};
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
export function muTrung(i){G??={tren:vo(true),duoi:vo(false),nut:nutGeo()};const m=new T.Mesh(G.tren,voMat(MAU[i],i));m.castShadow=m.receiveShadow=true;return m;}
