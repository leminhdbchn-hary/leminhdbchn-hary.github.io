/* Căn phòng nuôi cả bầy rồng: đồ vật, hũ xu, đĩa cá, tổ trứng, "bộ não" của từng bé và các trò chơi chung. */
import * as T from './three-lite.js';
import {HU,XU,ANH_SANG,GD} from './mo-hinh.js';
import {Rong,MAU,V,clamp,lerp,smooth} from './rong.js';
import {Trung} from './trung.js';
import {taoQua} from './qua.js';
import {taoTai} from './tai.js';
import {TAI} from './giong.js';
import {Quai,taiHinh,hinhMau} from './quai.js';

const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,PI=Math.PI;
const load=b64=>{const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));return new Promise((ok,err)=>new T.GLTFLoader().parse(u.buffer,'',g=>ok(g.scene),err));};
const M=(color,rough=.8,o={})=>new T.MeshStandardMaterial({color,roughness:rough,...o});
const mesh=(geo,m,x=0,y=0,z=0,cast=true)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;return o;};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};

/* ---------- Hũ kính: thả / rút từng đồng xu, chỗ nằm lấy từ mô phỏng vật lý trong Blender ---------- */
class Hu{
  constructor(gltf){
    const g=this.g=new T.Group(),jar=gltf.getObjectByName('Hu'),src=gltf.getObjectByName('XuHu'),txt=gltf.getObjectByName('XuHuChu');src.removeFromParent();g.add(gltf);
    gltf.traverse(o=>{if(o.isMesh&&o!==jar)o.castShadow=true;});
    for(const [n,c] of [['HuNo','#b39a72'],['HuDem','#c0796b'],['HuVien','#dfe6e2']]){const o=gltf.getObjectByName(n);o.material=o.material.clone();o.material.color.set(c);}
    Object.assign(src.material,{metalness:.85,roughness:.34});src.material.color.set('#e0a63c');Object.assign(txt.material,{metalness:.85,roughness:.28});txt.material.color.set('#f0c766');
    const glass=(side,a,b)=>{const m=new T.MeshPhysicalMaterial({color:'#e4f4f0',roughness:.05,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.2,transparent:true,depthWrite:false,side});
      m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4);diffuseColor.a=clamp(mix(${a.toFixed(2)},${b.toFixed(2)},fr)+.6*max(0.,dot(reflectedLight.directSpecular+clearcoatSpecularDirect,vec3(.33))),0.,1.);
        #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'kinh'+a;return m;};
    jar.material=glass(T.FrontSide,.08,.75);jar.renderOrder=3;const back=new T.Mesh(jar.geometry,glass(T.BackSide,.14,.5));back.renderOrder=1;jar.add(back);
    this.N=XU.length;this.im=[src,txt].map((m,i)=>{const k=new T.InstancedMesh(m.geometry,m.material,this.N);k.frustumCulled=false;k.count=0;g.add(k);return k;});
    this.rest=XU.map(c=>({p:V(c[0],c[1],c[2]),q:new T.Quaternion(c[3],c[4],c[5],c[6])}));this.o=new T.Object3D();this.ax=V(.8,.25,.55).normalize();this.q=new T.Quaternion();
    this.have=this.want=0;this.wait=0;this.fly=new Map();
  }
  put(i){const o=this.o;o.updateMatrix();this.im.forEach(m=>{m.setMatrixAt(i,o.matrix);m.instanceMatrix.needsUpdate=true;});}
  lay(i){const o=this.o;o.position.copy(this.rest[i].p);o.quaternion.copy(this.rest[i].q);o.scale.setScalar(1);this.put(i);}
  path(i,t){const o=this.o,r=this.rest[i],jx=.12*Math.sin(i*2.4),jz=.12*Math.cos(i*2.4),top=1.16;
    if(t<.55){const k=t/.55;o.position.set(jx*(2-k),lerp(top+2.2,top,k*k),jz);o.quaternion.setFromAxisAngle(this.ax,(1-k)*8+i);}
    else{const k=(t-.55)/.45,e=smooth(k);o.position.set(lerp(jx,r.p.x,e),lerp(top,r.p.y,k*k),lerp(jz,r.p.z,e));o.quaternion.copy(this.q.setFromAxisAngle(this.ax,i)).slerp(r.q,e);}
    o.scale.setScalar(Math.min(1,t*8+.01));this.put(i);}
  set(p,now){this.want=p>0?clamp(Math.round(p*this.N),1,p<1?this.N-1:this.N):0;if(now){this.fly.clear();this.have=this.want;for(let i=0;i<this.have;i++)this.lay(i);this.count();}}
  count(){const n=Math.max(this.have,0,...[...this.fly.keys()].map(x=>x+1));this.im.forEach(m=>m.count=n);}
  get ban(){return this.fly.size>0||this.have!==this.want;}
  update(dt){
    if((this.wait-=dt)<=0&&this.have!==this.want){this.wait=clamp(1.6/Math.abs(this.want-this.have),.05,.16);
      if(this.have<this.want){const i=this.have++,f=this.fly.get(i);if(f)f.dir=1;else{this.fly.set(i,{t:0,dir:1});this.path(i,0);}}
      else{const i=--this.have,f=this.fly.get(i);if(f)f.dir=-1;else this.fly.set(i,{t:1,dir:-1});}}
    if(!this.fly.size)return;
    for(const [i,f] of this.fly){f.t+=f.dir*dt/(f.dir>0?.95:.75);if(f.t>=1&&f.dir>0){this.fly.delete(i);this.lay(i);}else if(f.t<=0&&f.dir<0){this.fly.delete(i);this.o.scale.setScalar(.0001);this.put(i);}else this.path(i,clamp(f.t,0,1));}
    this.count();
  }
}

/* AgX của Three.js nhạt hơn bản Blender dùng cho nền: thêm tương phản cho khớp */
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('color = agxDefaultContrastApprox( color );','color = agxDefaultContrastApprox( color );color=pow(max(color,vec3(0.)),vec3(1.28));{float l=dot(color,vec3(.2126,.7152,.0722));color=max(vec3(0.),mix(vec3(l),color,1.12));}');

const HUV=V(-3.25,.12,-.4),TO=V(.6,.24,-3.3);
/* vật rắn (tròn) mà rồng phải tránh */
const VAT=[{x:HUV.x,z:HUV.z,r:1.12,cao:2.1},{x:.6,z:-3.35,r:2.05,cao:1.5}];
/* 5 tuổi: rất nhỏ, nhỏ, nhỡ, thiếu niên, trưởng thành. mo = khuôn hình (gd1..3.js; ba tuổi đầu chung khuôn, nắn dáng bằng layDang), k = cỡ người (đầu → cuối tuổi),
   canh = cỡ cánh của bé gốc (0 = không có), canhL = cỡ cánh của rồng lai, sung = cỡ sừng, guc = gục cổ khi nằm, cuon = đuôi cuộn thêm */
const T0={mo:0,canh:0,canhL:1.28,sung:.98,guc:0};
export const CO=[{...T0,k:[.36,.40]},{...T0,k:[.43,.48]},{...T0,k:[.50,.57]},{mo:1,k:[.60,.65],canh:.82,canhL:1.22,sung:1.10,guc:.75,cuon:.1},{mo:2,k:[.64,.70],canh:0,canhL:1.30,sung:1.30,guc:1.12,cuon:.25}];
const kho={},taiMau=i=>kho[i]??=import('./gd'+(i+1)+'.js').then(m=>m.default).catch(e=>{delete kho[i];throw e;});
/* máy quay phải khớp tools/3d/phong_that.py để mèo đứng đúng trên nền đã render */
const FOV=22,TL=2000/1050,MAY=V(0,4.9,19),NHIN=V(0,1.75,0);

/* mặt thảm trong ảnh nền (ngọn sợi len) và độ cao đặt mèo để bàn chân ấn nhẹ vào sợi */
const THAM=.14,CHAN=.095;
/* mức nét (độ phân giải tối đa) – tự hạ khi máy vẽ không kịp 50 hình/giây */
const MUC=[2,1.6,1.35,1.15,1];

/* dau: {be:[{id,mau,gd,tien (0..1 trong giai đoạn)}], chon: id, trung:[các màu trứng còn trong tổ]} */
export async function phong(canvas,dem,mucDau,dau){
  /* dau.nam5: gd truyền vào là tuổi 0..4; không có thì gd 0..2 như màn Nuôi bầy rồng trong app */
  const TU=dau.nam5?0:2;
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=1.25;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  let muc=clamp(mucDau,0,MUC.length-1);const dpr=()=>Math.min(devicePixelRatio||1,MUC[muc]);r.setPixelRatio(dpr());
  const s=new T.Scene(),cam=new T.PerspectiveCamera(FOV,TL,1,60);cam.position.copy(MAY);cam.lookAt(NHIN);
  /* nền: ảnh phòng render bằng Cycles; ánh sáng quanh phòng cũng lấy từ đó nên mèo ăn khớp với phòng */
  const pm=new T.PMREMGenerator(r),NEN={};
  let canhG=dau.canh||'nha';
  async function nen(k){
    if(NEN[k])return NEN[k];const nha=k==='ngay'||k==='dem',AS=nha?ANH_SANG:(await import('./canh-sang.js')).default,load=await new T.TextureLoader().loadAsync(new URL((nha?'phong-':'canh-')+k+'.jpg',import.meta.url).href);load.colorSpace=T.SRGBColorSpace;load.generateMipmaps=false;load.minFilter=T.LinearFilter;
    const u=Uint8Array.from(atob(AS[k]),c=>c.charCodeAt(0));let a=new Uint16Array(u.buffer);
    /* ánh sáng cảnh ngoài trời lưu cỡ 64×32: phóng lên cỡ của phòng, vì khác cỡ thì máy phải dựng lại mọi hiệu ứng và khựng lúc đổi cảnh */
    if(!nha){const b=new Uint16Array(128*64*4);for(let y=0;y<64;y++)for(let x=0;x<128;x++){const i=((y>>1)*64+(x>>1))*4;b.set(a.subarray(i,i+4),(y*128+x)*4);}a=b;}
    const e=new T.DataTexture(a,128,64,T.RGBAFormat,T.HalfFloatType);e.mapping=T.EquirectangularReflectionMapping;e.magFilter=e.minFilter=T.LinearFilter;e.needsUpdate=true;
    return NEN[k]={anh:load,env:pm.fromEquirectangular(e).texture};
  }
  const nenM=new T.MeshBasicMaterial({toneMapped:false,depthWrite:false,depthTest:false}),nenV=new T.Mesh(new T.PlaneGeometry(1,1),nenM);
  {const d=40,h=2*d*Math.tan(FOV*PI/360);nenV.scale.set(h*TL,h,1);nenV.position.copy(MAY).add(NHIN.clone().sub(MAY).setLength(d));nenV.quaternion.copy(cam.quaternion);nenV.renderOrder=-10;nenV.frustumCulled=false;s.add(nenV);}
  /* nắng từ cửa sổ bên trái, trùng hướng với nền */
  const sun=new T.DirectionalLight('#fff',1);sun.position.set(-8,7.4,2.6);sun.target.position.set(0,0,-.2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:6,bottom:-5,near:1,far:24});sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.05;sun.shadow.radius=6;s.add(sun,sun.target);
  const bong=new T.Mesh(new T.PlaneGeometry(30,20),new T.ShadowMaterial({color:'#1a0f08',opacity:.34,depthWrite:false}));bong.rotation.x=-PI/2;bong.position.y=THAM;bong.receiveShadow=true;s.add(bong);
  /* bóng tiếp xúc mềm dưới bụng, bàn chân và đồ vật */
  const mem=canvasTex(128,128,g=>{const d=g.createRadialGradient(64,64,4,64,64,64);d.addColorStop(0,'rgba(18,10,5,1)');d.addColorStop(.45,'rgba(18,10,5,.5)');d.addColorStop(1,'rgba(18,10,5,0)');g.fillStyle=d;g.fillRect(0,0,128,128);});
  const dom=(x,z,w,h,o)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mem,transparent:true,opacity:o,depthWrite:false,toneMapped:false}));m.rotation.x=-PI/2;m.position.set(x,THAM+.004,z);m.scale.set(w,h,1);m.renderOrder=-5;s.add(m);return m;};
  dom(HUV.x,HUV.z,3.3,2.6,.6);
  /* nệm nằm sẵn trong ảnh nền: dựng khối vô hình đúng chỗ để che đuôi rồng và hứng bóng */
  {const g1=new T.TorusGeometry(1.95,.36,16,64);g1.rotateX(PI/2);const g2=new T.SphereGeometry(1.85,40,20);
    for(const [g,y,k] of [[g1,.34,[1.05,.9,.84]],[g2,.20,[1.02,.13,.82]]])for(const m of [new T.MeshBasicMaterial({colorWrite:false}),new T.ShadowMaterial({color:'#1a0f08',opacity:.34,depthWrite:false})]){
      const o=new T.Mesh(g,m);o.position.set(.6,y,-3.3);o.scale.set(...k);o.renderOrder=m.colorWrite?-6:-9;o.receiveShadow=m.colorWrite;s.add(o);}}
  const hg=await load(HU);
  const hu=new Hu(hg);hu.g.position.copy(HUV);hu.g.scale.setScalar(1.75);s.add(hu.g);
  /* tổ trứng: nằm trên nệm tròn, thỉnh thoảng một quả cựa mình */
  const oTrung=(n,i)=>{const hang=n<3?0:1;return {p:TO.clone().add(V((n%3-1)*(hang?1.02:.98),hang?0:.05,hang?.42:-.55)),x:hang?.05:-.04,y:i*1.3,z:(n%3-1)*-.09,k:hang?.88:.98};};
  const trungs=[],oTrong=i=>{const co=n=>trungs.some(t=>t.o===n);if(i>=1&&i<=6&&!co(i-1))return i-1;for(let n=0;n<6;n++)if(!co(n))return n;return -1;};
  const datTrung=i=>{const n=oTrong(i);if(n<0)return false;const t=new Trung(i),q=oTrung(n,i);t.o=n;t.g.position.copy(q.p);t.xoay.rotation.set(q.x,q.y,q.z);t.goc=t.xoay.rotation.clone();t.hen=2+Math.random()*9;t.g.scale.setScalar(q.k);s.add(t.g);trungs.push(t);return true;};dau.trung.forEach(datTrung);
  /* tim bay */
  const timT=canvasTex(64,64,g=>{g.fillStyle='#ef5b6c';g.beginPath();g.moveTo(32,56);g.bezierCurveTo(-8,28,12,2,32,20);g.bezierCurveTo(52,2,72,28,32,56);g.fill();});
  const tims=[...Array(14)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map:timT,transparent:true,depthWrite:false}));k.visible=false;k.t=9;s.add(k);return k;});
  const tim=b=>{const k=tims.find(k=>k.t>1.5);if(k){k.t=0;k.p=b.d.dauTG().add(V((Math.random()-.5)*.5,.40,.3));}};

  /* sao vàng bung ra khi có tiền */
  const saoT=canvasTex(64,64,g=>{g.translate(32,32);g.fillStyle='#ffd45a';g.beginPath();for(let i=0;i<8;i++){const q=i%2?9:29,a=i*PI/4;g.lineTo(Math.sin(a)*q,-Math.cos(a)*q);}g.fill();g.fillStyle='#fff6d0';g.beginPath();g.arc(0,0,7,0,7);g.fill();});
  const saos=[...Array(36)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map:saoT,transparent:true,depthWrite:false,toneMapped:false}));k.visible=false;k.t=9;s.add(k);return k;});
  const sao=(p,n=12)=>{let i=0;for(const k of saos){if(i>=n)break;if(k.t<1.1)continue;const a=i/n*PI*2+Math.random()*.4,v=1.5+Math.random()*1.3;k.t=-i*.02;k.p=p.clone();k.v=V(Math.cos(a)*v*.8,1.1+Math.sin(a)*v*.8,.4);k.c=.15+Math.random()*.17;i++;}};
  /* bụi li ti bay trong nắng */
  const bn=46,bui=new T.InstancedMesh(new T.CircleGeometry(.013,8),new T.MeshBasicMaterial({color:'#fff1cf',transparent:true,opacity:.55,depthWrite:false,toneMapped:false}),bn);bui.frustumCulled=false;s.add(bui);const bd=[...Array(bn)].map(()=>[Math.random()*11-5.5,Math.random()*4.6+.3,Math.random()*5-2.5,Math.random()*9,.5+Math.random()]),bo=new T.Object3D();bo.quaternion.copy(cam.quaternion);
  /* chậu tắm: hiện ra khi bấm Tắm; bọt xà phòng, bong bóng, giọt nước */
  const chau={g:new T.Group(),k:0,to:0},CH=V(.1,THAM,1.25);chau.g.name='chau';{
    const vien=[[0,.02],[1.24,.02],[1.34,.07],[1.50,.62],[1.58,.68],[1.60,.74],[1.55,.79],[1.47,.76],[1.42,.68],[1.30,.14],[0,.12]].map(p=>new T.Vector2(...p));
    chau.g.add(mesh(new T.LatheGeometry(vien,72),M('#8fc7bd',.32,{side:T.DoubleSide})),mesh(new T.CylinderGeometry(1.43,1.43,.02,64),M('#f2f8f7',.35),0,.55,0,false));
    const bb=new T.InstancedMesh(new T.SphereGeometry(1,14,10),M('#ffffff',.55),84),o=new T.Object3D();bb.receiveShadow=true;
    for(let i=0;i<84;i++){const a=i*2.4,q=.40+.76*Math.sqrt((i+.5)/84),k=.10+.13*Math.abs(Math.sin(i*5.1));o.position.set(Math.cos(a)*q,.56+.05*Math.sin(i*3.3),Math.sin(a)*q);o.scale.set(k,k*.8,k);o.updateMatrix();bb.setMatrixAt(i,o.matrix);}
    chau.g.add(bb);chau.g.position.copy(CH);chau.g.visible=false;s.add(chau.g);chau.bong=dom(CH.x,CH.z,4.1,3.7,0);}
  /* mây cuộn cho rồng trưởng thành cưỡi */
  const may={g:new T.Group(),k:0,to:0,b:null};{const m=new T.MeshPhysicalMaterial({color:'#fff8f0',roughness:.75,emissive:'#ffe9d8',emissiveIntensity:.16});
    for(const [x,y,z,q] of [[0,0,0,.95],[.75,-.04,.35,.62],[-.75,-.04,.35,.66],[.95,-.08,-.35,.66],[-.95,-.08,-.35,.62],[.35,-.02,.85,.60],[-.38,-.04,.88,.55],[.45,-.04,-.95,.62],[-.45,-.04,-.95,.62],[0,-.08,-1.5,.50],[1.45,-.14,.02,.40],[-1.45,-.14,.05,.42]]){const o=mesh(new T.SphereGeometry(q,28,20),m,x,y-.30*q,z);o.scale.y=.58;may.g.add(o);}
    for(const [x,z,a,q] of [[.52,1.30,.25,.21],[-.62,1.26,-.35,.19],[1.42,.38,1.0,.16],[-1.44,.42,-1.0,.17]]){const c=new T.CatmullRomCurve3([...Array(26)].map((_,i)=>{const t=i/25*PI*3.4,l=q*(1-i/29);return V(Math.cos(t)*l,Math.sin(t)*l,0);})),o=mesh(new T.TubeGeometry(c,60,.030,8),m,x,-.26,z,false);o.rotation.y=a;may.g.add(o);}
    may.g.visible=false;s.add(may.g);}
  const botDau=new T.Group();for(const [x,y,z,k] of [[.02,.05,.10,.19],[-.20,-.01,.10,.15],[.22,0,.08,.16],[.10,.20,.04,.13],[-.10,.17,.05,.12]]){const m=mesh(new T.SphereGeometry(k,18,14),M('#ffffff',.55),x,y,z,false);m.position.add(V(0,1.5,.30));botDau.add(m);}botDau.visible=false;
  const bbT=canvasTex(96,96,g=>{const d=g.createRadialGradient(48,48,22,48,48,45);d.addColorStop(0,'rgba(255,255,255,.04)');d.addColorStop(.8,'rgba(190,232,255,.28)');d.addColorStop(.95,'rgba(255,214,240,.75)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,96,96);g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(34,30,8,5,-.7,0,7);g.fill();});
  const giotT=canvasTex(32,32,g=>{const d=g.createRadialGradient(13,12,1,16,16,14);d.addColorStop(0,'#ffffff');d.addColorStop(.5,'rgba(176,224,250,.95)');d.addColorStop(1,'rgba(120,190,235,0)');g.fillStyle=d;g.fillRect(0,0,32,32);});
  const zT=canvasTex(64,64,g=>{g.font='bold 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='rgba(60,45,80,.55)';g.strokeText('z',32,30);g.fillStyle='#fff';g.fillText('z',32,30);});
  const dan=(map,n)=>[...Array(n)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));k.visible=false;k.t=9;k.T=1;s.add(k);return k;}),bbs=dan(bbT,16),giots=dan(giotT,28),zs=dan(zT,10);zs.forEach(k=>k.material.depthTest=false);
  const tha1=(ds,p,v,T_,c)=>{const k=ds.find(k=>k.t>=k.T);if(k){k.t=0;k.T=T_;k.p=p;k.v=v;k.c=c;}};
  const te=(b,n,y,m)=>{for(let i=0;i<n;i++){const a=Math.random()*PI*2,q=m*(.6+Math.random()*.7);tha1(giots,b.d.g.position.clone().add(V(Math.cos(a)*.5,y+Math.random()*.4,Math.sin(a)*.5)),V(Math.cos(a)*q,1.6+Math.random()*1.9,Math.sin(a)*q),.75,.05+Math.random()*.07);}};
  const luaT=canvasTex(64,64,g=>{const d=g.createRadialGradient(32,32,2,32,32,31);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.35,'rgba(255,255,255,.75)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,64,64);});
  const luas=[...Array(70)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map:luaT,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));k.visible=false;k.t=9;k.T=1;s.add(k);return k;}),khois=dan(luaT,18);khois.forEach(k=>{k.material.color.set('#e9e4e2');});
  const LUA=['#fff6cf','#ffc23d','#ff7a1f','#c4270c'].map(c=>new T.Color(c));
  const khoi=(b,n,m)=>{const h=b.d.huongMom(),p=b.d.momTG();for(let i=0;i<n;i++)tha1(khois,p.clone(),h.clone().multiplyScalar((.7+Math.random()*1.1)*m).add(V((Math.random()-.5)*.6,.35+Math.random()*.4,(Math.random()-.5)*.6)),1.1+Math.random()*.6,.20+Math.random()*.22);};
  const lua=(b,m)=>{const h=b.d.huongMom(),p=b.d.momTG().addScaledVector(h,.06);tha1(luas,p,h.clone().multiplyScalar((3.4+Math.random()*1.0)*m).add(V((Math.random()-.5)*.7,(Math.random()-.5)*.7,(Math.random()-.5)*.7)),.42+Math.random()*.22,(.50+Math.random()*.35)*m);};
  const manhs=[...Array(14)].map((_,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.10,-.07,0,.11,-.05,.02,.0,.12,.01],3));g.computeVertexNormals();const k=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.4,side:T.DoubleSide}));k.visible=false;k.t=9;k.castShadow=true;s.add(k);return k;});
  const loe=new T.Sprite(new T.SpriteMaterial({map:luaT,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,color:'#fff3c4'}));loe.visible=false;s.add(loe);
  let bot=0,phun=0;
  async function sang(d){dem=d;const c=canhG,b_=d?'dem':'ngay',k=c==='nha'?b_:c+'-'+b_,n=await nen(k);if(d!==dem||c!==canhG)return;
    /* chỉ giữ cảnh đang xem trong bộ nhớ đồ hoạ */
    for(const q in NEN)if(q!==k&&!(c==='nha'&&(q==='ngay'||q==='dem'))){NEN[q].anh.dispose();NEN[q].env.dispose();delete NEN[q];}
    nenM.map=n.anh;nenM.needsUpdate=true;s.environment=n.env;s.environmentIntensity=c==='nha'?(d?1.05:1.0):d?1.5:.95;
    sun.color.set(d?'#ffc890':'#ffdcb4');sun.intensity=d?1.5:2.55;be.forEach(b=>b.d.sang(d?.8:1));sun.position.set(...(d?[5,9.5,5]:[-8,7.4,2.6]));bong.material.opacity=c==='may'?.15:c==='nha'?(d?.30:.36):.26;}
  /* ---------- Đĩa cá: mỗi bé một đĩa, vẽ gộp (3 lượt vẽ cho cả bầy) ---------- */
  const gop=ds=>{const P=[],N=[],C=[];for(const o of ds){o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);const c=o.material.color;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g;};
  const nhieu=(ds,n,o={})=>{const m=new T.InstancedMesh(gop(ds),new T.MeshStandardMaterial({vertexColors:true,roughness:.36,side:T.DoubleSide,...o}),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;s.add(m);return m;};
  const SO=7;let diaI,thitI,xuongI;{
    const pr=[[.0,.0],[.64,.0],[.74,.05],[.78,.11],[.74,.125],[.66,.075],[0,.06]].map(p=>new T.Vector2(...p)),vanh=mesh(new T.TorusGeometry(.765,.022,8,48),M('#8a5a3f'),0,.112,0);vanh.rotation.x=PI/2;
    diaI=nhieu([mesh(new T.LatheGeometry(pr,48),M('#d9d6cf')),vanh],SO,{roughness:.25});
    const than=M('#6fa8cf'),bung=M('#dceaf2'),vay=M('#4d86ad'),den=M('#10202c'),trang=M('#f4ecdc'),cot=M('#b8955c');
    const bau=(m,sx,sy,sz,x=0,y=0,z=0)=>{const o=mesh(new T.SphereGeometry(1,20,14),m,x,y,z);o.scale.set(sx,sy,sz);return o;};
    const duoi=new T.Shape();duoi.moveTo(0,0);duoi.lineTo(-.20,.15);duoi.quadraticCurveTo(-.13,0,-.20,-.15);duoi.lineTo(0,0);
    const vd=new T.ExtrudeGeometry(duoi,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});vd.rotateX(PI/2);
    thitI=nhieu([bau(than,.27,.075,.14),bau(bung,.24,.065,.11,.015,-.018,0),mesh(vd,vay,-.23,.01,0),bau(vay,.09,.02,.045,-.02,.072,0),bau(trang,.032,.022,.032,.17,.062,.045),bau(den,.017,.015,.017,.176,.08,.047)],SO);
    const que=(x,l)=>{const o=mesh(new T.CylinderGeometry(.012,.012,l,6),cot,x,0,0);o.rotation.set(PI/2,0,0);return o;},song=mesh(new T.CylinderGeometry(.015,.015,.40,8),cot);song.rotation.z=PI/2;
    xuongI=nhieu([song,que(-.09,.14),que(0,.17),que(.09,.13),bau(cot,.07,.028,.06,.22,0,0),mesh(vd,cot,-.19,0,0)],SO,{roughness:.6});}
  const dias=[];   /* {p,k,a,to,hien,roi,an,doi,b} */
  const oo=new T.Object3D();
  function veDia(dt){
    for(let i=dias.length-1;i>=0;i--){const d=dias[i];d.hien=lerp(d.hien,d.to,1-Math.exp(-dt*8));if(!d.to&&d.hien<.02)dias.splice(i,1);}
    let nt=0,nx=0;dias.slice(0,SO).forEach((d,i)=>{const S_=d.k*1.25*Math.max(.001,d.hien);oo.position.copy(d.p);oo.rotation.set(0,0,0);oo.scale.setScalar(S_);oo.updateMatrix();diaI.setMatrixAt(i,oo.matrix);
      if((d.cho-=dt)>0)return;if(d.roi<1)d.roi=Math.min(1,d.roi+dt*1.3);const q=d.roi,h=q<.7?2.2*(1-Math.pow(q/.7,2)):.16*Math.sin(PI*(q-.7)/.3);
      if(d.b.d.dop&&d.b.dangAn===d)d.an+=dt*.46;const mieng=Math.min(3,Math.floor(d.an*3.4));d.doi=lerp(d.doi,[1,.72,.46,.3][mieng],1-Math.exp(-dt*12));
      oo.position.y+=.16*S_+h;oo.rotation.set(0,d.a,(1-q)*2.5);oo.scale.setScalar(S_*1.5);
      if(mieng<3){oo.updateMatrix();oo.matrix.multiply(mt4.makeScale(d.doi,1,1).setPosition(-.20*(1-d.doi),0,0));thitI.setMatrixAt(nt++,oo.matrix);}else{oo.updateMatrix();xuongI.setMatrixAt(nx++,oo.matrix);}});
    diaI.count=Math.min(SO,dias.length);thitI.count=nt;xuongI.count=nx;for(const m of [diaI,thitI,xuongI])m.instanceMatrix.needsUpdate=true;
  }
  const mt4=new T.Matrix4();
  /* quả bóng để cả bầy chuyền nhau */
  const bongT=canvasTex(256,128,(g,w,h)=>{['#f6564a','#ffd257','#4bb7e8','#fff4e2','#5cc98c','#ffb04a'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*w/6,0,w/6+1,h);});g.fillStyle='#fff8ec';g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);});
  const qua=mesh(new T.SphereGeometry(.23,32,22),new T.MeshPhysicalMaterial({map:bongT,roughness:.35,clearcoat:.6,clearcoatRoughness:.2}));qua.visible=false;s.add(qua);

  /* ---------- Cả bầy ---------- */
  const khoGd={};
  const mau3d=gd=>khoGd[gd]??=taiMau(gd).then(load).catch(e=>{delete khoGd[gd];throw e;});
  const doAn={};   /* tư thế cúi ăn của từng giai đoạn, đo một lần ở cỡ 1 */
  /* bầy càng đông, càng lớn thì mỗi bé càng thu nhỏ, để luôn đủ chỗ đứng tách nhau */
  /* thu nhỏ theo SỐ bé; tuổi chỉ tính một phần nên bé lớn vẫn thấy to hơn hẳn bé nhỏ dù bầy đông */
  const heSo=()=>Math.min(1.02,1.28/Math.pow(be.reduce((q,b)=>q+.535*.65+b.d.goc0*.35,0)||.5,.74));
  async function taoRong(mau,gd,tien,pk){
    const tuoi=gd+TU,c=CO[tuoi],goc=await mau3d(c.mo),d=new Rong(goc.clone(true),GD[c.mo],MAU[mau],{k:lerp(...c.k,clamp(tien,0,1)),gd:c.mo,tuoi,canh:MAU[mau].canhL?c.canhL:c.canh,sung:c.sung,kieu:mau,cuiCo:0,cuiDau:0,guc:c.guc,cuon:c.cuon});d.mau=mau;d.gd=gd;d.tuoi=tuoi;const kd=tuoi+(MAU[mau].dang||'');d.vat=VAT;d.goc0=d.k;
    if(!doAn[kd]){d.g.scale.setScalar(1);d.vat=[];d.tuThe('an');let m;for(let i=0;i<150;i++){d.anT=.45;d.update(1/30);if(i>50){d.g.updateMatrixWorld(true);m=d.momTG();if(m.y>.34)d.co.cuiCo+=.012;else if(m.y<.24)d.co.cuiDau-=.012;}}doAn[kd]={cuiCo:d.co.cuiCo,cuiDau:d.co.cuiDau,z:m.z};d.vat=VAT;d.anT=0;}
    d.co.cuiCo=doAn[kd].cuiCo;d.co.cuiDau=doAn[kd].cuiDau;d.tamAn=doAn[kd].z;
    d.tuThe('ngoi');d.act=null;for(let i=0;i<50;i++)d.update(1/30);d.F.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});d.sang(dem?.8:1);if(pk)d.matDo(pk);
    /* dựng hiệu ứng của da mới trước khi cho ra sân, để không khựng đúng lúc bé hiện ra */
    if(s.environment&&r.compileAsync)try{await Promise.race([r.compileAsync(d.g,cam,s),new Promise(ok=>setTimeout(ok,2500))]);}catch(e){console.warn(e);}
    return d;}
  const be=[];let chon=null,tro=null,henTro=5,api;
  const S={no:62,vui:70,tt:'',onTT:null};
  const cap=()=>{const h=heSo();be.forEach(b=>b.kTo=b.d.goc0*h*(b.phong||1));};
  function themBe(d,id,x,z,yaw){const b={d,id,viec:[],cur:null,ranh:Math.random()*2,look:null,vuot:0,cao:0,caoTo:0,v:0,w:0,an:null,hich:0,gu:Math.random()*9};d.g.position.set(x,CHAN,z);d.g.rotation.y=yaw;s.add(d.g);d.nhip=1.2;d.t=Math.random()*20;d.buoc=Math.random();be.push(b);cap();b.k=b.kTo;d.g.scale.setScalar(b.k);return b;}
  const ten=b=>b.ten||MAU[b.d.mau].ten;   /* tên bạn đặt, chưa đặt thì gọi theo màu */
  const hien=t=>{if(t!==S.tt){S.tt=t;S.onTT?.(t);}};
  const noi=(b,t)=>{if(b===chon&&!tro)hien('Bé '+ten(b)+' '+t);},noiBay=t=>hien(be.length>1?'Cả bầy '+t:'Bé '+ten(be[0])+' '+t);
  const camV=()=>cam.position.clone(),mat=b=>b.d.dauTG();
  /* chỗ ngồi quen: hai hàng so le, hàng sau nhìn qua khe hàng trước */
  /* so le hai hàng, |x| ≤ 1,95: điện thoại chỉ thấy tới khoảng 2,5 mỗi bên */
  const CHO=[[0,2.75],[-.70,.40],[.70,.40],[-1.38,2.45],[1.38,2.45],[-1.95,.80],[1.95,.60]];
  /* bé nhỏ ngồi trước, bé lớn ngồi giữa hàng sau để ai cũng thấy mặt (đừng xếp bé lớn cạnh hũ xu: hũ đẩy cả hàng lệch) */
  const hang=b=>[...be].sort((x,y)=>x.d.goc0-y.d.goc0||x.id-y.id).indexOf(b);
  const THU=[[0],[0,1],[0,1,2],[3,4,1,2],[0,3,4,1,2],[0,3,4,6,1,2],[0,3,4,5,6,1,2]];
  const choNgoi=b=>{const n=be.length,i=n<3?hang(b):THU[n-1][hang(b)];return n===1?[0,1.0]:n===2?[[-1.05,1.4],[1.05,1.4]][i]:CHO[i%7];};

  /* đi tới (tx,tz): lượn tránh bạn, hũ xu; ôm cua mềm. Trả về khoảng cách còn lại */
  function buocDi(b,tx,tz,dt,vMax,o={}){
    const p=b.d.g.position,rot=b.d.g.rotation,dx=tx-p.x,dz=tz-p.z,q=Math.hypot(dx,dz),gan=o.gan??(.06+.16*b.k);let ux=dx/(q||1),uz=dz/(q||1);const ux0=ux,uz0=uz;
    const ne=(ox,oz,R)=>{const ex=p.x-ox,ez=p.z-oz,l=Math.hypot(ex,ez)||.01,w=clamp((R*1.4-l)/(R*.7),0,1.7)*clamp(q/(1.6*b.k+.3),.15,1);if(!w||ex*ux0+ez*uz0>.2*l)return;const ph=ux0*ez-uz0*ex>0?1:-1;ux+=(ex/l*.55-uz0*ph*.9)*w;uz+=(ez/l*.55+ux0*ph*.9)*w;};
    if(q>gan*2){for(const c of be)if(c!==b&&!o.qua?.includes(c)&&c.cao<.3)ne(c.d.g.position.x,c.d.g.position.z,1.20*(b.k+c.k));ne(VAT[0].x,VAT[0].z,VAT[0].r+.8*b.k);}
    if(b.d.kieuI===4&&q>1.2*b.k&&!o.deu){const g=.42*Math.sin(b.d.t*1.9)*clamp(q-1.2*b.k,0,1),x0=ux;ux=ux*Math.cos(g)+uz*Math.sin(g);uz=uz*Math.cos(g)-x0*Math.sin(g);}   /* Ngọc đi lượn chữ S */
    let w=(q<gan&&o.yaw!==undefined?o.yaw:Math.atan2(ux,uz))-rot.y;w=Math.atan2(Math.sin(w),Math.cos(w));const toi=q<gan;
    b.w=lerp(b.w,clamp(w*3.4,-2.5,2.5),1-Math.exp(-dt*5));rot.y+=b.w*dt;
    const K=b.d.kieu;if(!o.deu){vMax*=K.toc;if(b.d.kieuI===2&&q>1.5*b.k)vMax*=.62+.68*smooth(clamp(.5+.9*Math.sin(b.d.t*1.7),0,1));}   /* Tím đi vài bước lại khựng nghe ngóng */
    const v=toi?0:vMax*clamp(1.15-Math.abs(w)*.62,.22,1)*(o.deu?1:clamp(q/(.55*b.k+.2),.25,1));b.v=lerp(b.v,v,1-Math.exp(-dt*(v>b.v?4.5:6)));
    p.x+=Math.sin(rot.y)*b.v*dt;p.z+=Math.cos(rot.y)*b.v*dt;
    b.d.diTo=clamp(Math.max(b.v/(1.1*b.k),Math.abs(b.w)*.20),0,1);b.d.chayTo=clamp((b.v/b.k-1.7)/.9,0,1);b.diChuyen=true;
    return toi&&Math.abs(w)<.09&&Math.abs(b.w)<.5?0:Math.max(q,.02);}
  const DI=1.6,CHAY=2.75;
  const di=(x,z,yaw,nhanh,o={})=>({dau(b){this.g=0;b.d.bieuCam(o.bc||(nhanh?'hai':'thuong'));b.d.tuThe(nhanh?'vui':'dung');b.look=o.nhin??(()=>{const [a,c]=typeof x==='function'?x():[x,z],p=PP(b);return Math.hypot(a-p.x,c-p.z)>.5?V(a,.75*b.k*2,c):cam.position;});},chay(b,dt){this.g+=dt;if(this.g<(o.tre??.15))return;const X=typeof x==='function'?x():[x,z];if(!buocDi(b,X[0],X[1],dt,(nhanh?CHAY:DI)*b.k,{yaw})||this.g>11){b.d.diTo=0;return true;}}});
  const lam=(tu,giay,o={})=>({giu:o.giu,neo:o.neo,bc:o.bc||'thuong',dau(b){this.t=0;this.moc=0;b.d.diTo=0;b.d.tuThe(tu,o.nhanh);b.d.bieuCam(this.bc);b.d.vay=o.vay??1;b.look=o.nhin??null;o.dau?.(b);},chay(b,dt){this.t+=dt;
    /* cử chỉ theo mốc giây: [[1.2,'keu'],...] */
    const c=o.cu?.[this.moc];if(c&&this.t>=c[0]){this.moc++;if(c[1][0]==='='){this.bc=c[1].slice(1);b.d.bieuCam(this.bc);}else b.d.cuChi(...c.slice(1));}
    o.chay?.(this.t,dt,b);if(this.t>=(typeof giay==='function'?giay():giay)){nghi(b);o.cuoi?.(b);return true;}}});
  const cho=(giay)=>lam('ngoi',giay,{nhin:camV});
  const nghi=b=>{const m=b.d;m.gioTo=0;m.nhayBat=false;m.lac=0;m.voTo=0;m.phunTo=0;b.caoTo=0;if(may.b===b)may.to=0;};
  function giao(b,...v){nghi(b);b.d.diTo=0;b.d.act=null;if(b.an){b.an.to=0;b.an=null;}b.dangAn=null;b.viec=v.filter(Boolean);b.cur=null;}
  /* lệnh của người chơi: bỏ trò đang chơi, cả bầy nghe theo */
  function lenh(f,giay=12){if(no_||lai_||doi_||dau_)return false;ketTro();chau.to=0;bot=0;api.dangNgu=false;henTro=giay;be.forEach((b,i)=>giao(b,...f(b,i)));return true;}
  /* n cú nhún: lấy đà dưới đất rồi bay theo đường parabol */
  const bay=u=>{const v=(u-.28)/.72;return v>0&&v<1?4*v*(1-v):0;};
  const nhun=(tu,n,cao=.40)=>(t,dt,b)=>{const K=b.d.kieu,x=(t-tu)/(.62/Math.sqrt(K.tho)*Math.sqrt(K.bat)),c=!calm&&x>0&&x<n;b.d.nhayBat=c;b.d.voTo=c?1:0;if(c)b.d.nhay=cao*K.bat*bay(x%1);};
  const quay=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z),PP=b=>b.d.g.position;
  const denHu=(b,n)=>di(HUV.x+1.12+1.35*b.k,HUV.z+.95,n?-.62:-1.0,n),huNhin=()=>HUV.clone().setY(1.7);
  const vong=(i,n,x,z,R,tu=-1.9,den=1.9)=>{const a=n===1?.95:lerp(tu,den,i/(n-1));return [clamp(x+Math.sin(a)*R*1.18,-1.95,1.95),z-Math.cos(a)*R*.95,a];};

  /* ---------- Trò chơi chung: đuổi bắt, rồng rắn, chuyền bóng, nhảy vòng tròn, thủ thỉ ---------- */
  /* trong(g): bé nào nhận việc này thì để trò điều khiển, đến khi g.xong */
  const trong=(g,tu='dung',bc='hai')=>({tro:true,dau(b){b.d.tuThe(tu);b.d.bieuCam(bc);b.d.diTo=0;b.d.vay=1.5;b.look=null;b.v=0;b.w=0;b.sanSang=true;},chay(b,dt){if(g.xong){nghi(b);b.d.diTo=0;return true;}g.lai?.(b,dt);}});
  function ketTro(){if(!tro)return;tro.xong=true;tro.ai.forEach(b=>{b.sanSang=false;b.hich=0;});tro=null;qua.an=true;}
  const du=g=>g.ai.every(b=>b.sanSang)||(g.tuT+=1/60)>9;
  const mung=(b,t=2.4)=>lam('vui',t,{bc:'hai',vay:1.8,nhin:camV,chay:nhun(.1+Math.random()*.4,2,.32),cu:[[.2,'keu',.7]]});
  const TRO={
    duoi:{it:2,nhieu:3,tao(ai){const g={ten:'duoi',t:0,tuT:0,noi:ai.map(ten).join(ai.length>2?', ':' và ')+' đang chơi đuổi bắt',a0:Math.random()*6.28,chieu:Math.random()<.5?1:-1};
      const cho_=a=>[.1+1.75*Math.sin(a),2.05+.85*Math.cos(a)];
      g.viec=(b,i)=>{const a=g.a0-g.chieu*i*.95,[x,z]=cho_(a);return [di(x,z,a+g.chieu*PI/2,true),trong(g,'vui')];};
      g.chay=dt=>{g.t+=dt;const ds=g.ai;if(g.t>10.5){const [a,...r]=ds;ketTro();const p=PP(a);giao(a,lam('vui',2.6,{bc:'ve',vay:2,nhin:()=>mat(r[0]),cu:[[.1,'keu',.8]],chay:nhun(.5,2,.3)}));r.forEach(b=>giao(b,lam('vui',3,{bc:'hai',vay:2,nhin:()=>mat(a),chay:nhun(0,3,.36),cu:[[.3,'keu',.8]],dau:()=>tim(b)})));sao(mat(a),8);hien('Bé '+ten(r[0])+' bắt được '+ten(a)+' rồi');}};
      /* bé chạy trước lượn theo vòng bầu dục, đổi nhịp nhanh chậm; bé sau nhắm vào đuôi bé trước */
      g.lai=(b,dt)=>{const i=g.ai.indexOf(b),p=PP(b);if(!g.san)return;b.d.bieuCam(i?'hai':'ve');if(i===0){const a=Math.atan2((p.x-.1)/1.75,(p.z-2.05)/.85)+g.chieu*.62,[x,z]=cho_(a),v=(2.65+.40*Math.sin(g.t*1.3)-(g.t>8.8?.9:0))*b.k;buocDi(b,x,z,dt,v,{deu:1,qua:g.ai});b.look=()=>mat(g.ai[1]);}
        else{const t=g.ai[i-1],q=PP(t),r=t.d.g.rotation.y,x=q.x-Math.sin(r)*(1.75*t.k+.75*b.k),z=q.z-Math.cos(r)*(1.75*t.k+.75*b.k),l=Math.hypot(x-p.x,z-p.z);buocDi(b,x,z,dt,clamp(l*1.6+1.2*b.k,0,3.2*b.k),{deu:1,qua:g.ai});b.look=()=>mat(t);}};return g;}},
    ran:{it:3,nhieu:7,tao(ai){const g={ten:'ran',t:0,tuT:0,s:0,noi:'Cả bầy nối đuôi nhau chơi rồng rắn lên mây',vet:[]};ai.sort((a,b)=>b.k-a.k);
      const duong=a=>[.1+2.0*Math.sin(a),1.65+1.4*Math.cos(a)+.2*Math.sin(2*a)];g.a=-1.2;
      const L=[];{let l=0,c=duong(0);for(let i=0;i<=200;i++){const p=duong(i/200*2*PI);l+=Math.hypot(p[0]-c[0],p[1]-c[1]);L.push(l);c=p;}}const T_=L[200],o=[0];for(let i=1;i<ai.length;i++)o.push(o[i-1]+(2.2*ai[i-1].k+1.55*ai[i].k)*Math.min(1,(T_-.6)/(ai.reduce((s,b)=>s+3.75*b.k,0))));
      const tai=l=>{l=((l%T_)+T_)%T_;let i=L.findIndex(x=>x>=l);i=Math.max(1,i);const u=(l-L[i-1])/((L[i]-L[i-1])||1);return duong((i-1+u)/200*2*PI);};
      const v0=1.55*ai.reduce((s,b)=>s+b.k,0)/ai.length;
      g.viec=(b,i)=>{const p=tai(-o[i]),q=tai(-o[i]+.1);return [di(p[0],p[1],Math.atan2(q[0]-p[0],q[1]-p[1]),true,{qua:ai}),trong(g,'dung')];};
      g.chay=dt=>{g.t+=dt;g.s+=v0*smooth(clamp(g.t/1.2,0,1))*dt;if(g.t>15){const d=g.ai;ketTro();d.forEach(b=>giao(b,mung(b)));noiBay('cười khúc khích');}};
      g.lai=(b,dt)=>{if(!g.san)return;const i=g.ai.indexOf(b),l=g.s-o[i],p=tai(l+.30*b.k+.12),q=tai(l),c=PP(b),lech=Math.hypot(q[0]-c.x,q[1]-c.z);buocDi(b,p[0],p[1],dt,v0*smooth(clamp(g.t/1.2,0,1))*(1+clamp(lech*1.1*((p[0]-c.x)*(q[0]-c.x)+(p[1]-c.z)*(q[1]-c.z)>0?1:-1),-.6,.7)),{deu:1,gan:.02,qua:g.ai});b.d.nghiengTo=.13*Math.sin(g.t*4.2-i*.7);b.look=i?()=>mat(g.ai[i-1]):camV;};return g;}},
    bong:{it:2,nhieu:4,tao(ai){const n=ai.length,g={ten:'bong',t:0,tuT:0,lan:0,tu:0,den:1,u:-1.0,noi:ai.map(ten).join(', ').replace(/, ([^,]*)$/,' và $1')+' chuyền bóng cho nhau'},c=[.05,2.25];
      const cho_=i=>{const a=n===2?(i?1.25:-1.25):lerp(-1.62,1.62,i/(n-1));return [c[0]+Math.sin(a)*1.55,c[1]-Math.cos(a)*1.35];};
      g.viec=(b,i)=>{const [x,z]=cho_(i);return [di(x,z,Math.atan2(c[0]-x,c[1]-z),true),trong(g,'dung','chuY')];};
      const truoc=b=>{const r=b.d.g.rotation.y,p=PP(b);return V(p.x+Math.sin(r)*1.42*b.k,THAM+.23,p.z+Math.cos(r)*1.42*b.k);};
      g.chay=dt=>{g.t+=dt;qua.an=false;const A=g.ai[g.tu],B=g.ai[g.den];g.u+=dt/1.05;if(!qua.visible){qua.visible=true;qua.scale.setScalar(.01);}
        const a=truoc(A),b=truoc(B);if(g.u<0){qua.position.copy(a);qua.position.y+=1.1*Math.max(0,-g.u-.45)**2*4;if(g.u>-.24&&!g.h){g.h=1;A.hich=1;}}
        else{const u=Math.min(1,g.u);qua.position.lerpVectors(a,b,u);const hop=Math.abs(Math.sin(u*PI*(g.cao?1:2)))*(g.cao?.95:.34*(1-u*.4));qua.position.y+=hop;const d=b.clone().sub(a).normalize();qua.rotateOnWorldAxis(V(d.z,0,-d.x),dt*a.distanceTo(b)/1.05/.23);
          if(g.u>=1){g.lan++;g.h=0;g.cao=Math.random()<.45;const cu=g.tu;g.tu=g.den;do g.den=Math.floor(Math.random()*n);while(g.den===g.tu||(n>2&&g.den===cu&&Math.random()<.6));g.u=-.52;g.ai[g.tu].d.cuChi('keu',.5);
            if(g.lan>=9){const d=g.ai;ketTro();d.forEach(b=>giao(b,mung(b)));sao(mat(d[g.tu%n]),8);}}}};
      g.lai=(b,dt)=>{b.look=()=>qua.position;const i=g.ai.indexOf(b);b.d.bieuCam(i===g.den||i===g.tu?'chuY':'hai');const p=PP(b),w=Math.atan2(Math.sin(quay(qua.position,p)-b.d.g.rotation.y),Math.cos(quay(qua.position,p)-b.d.g.rotation.y)),[x,z]=cho_(i),yaw=Math.atan2(c[0]-x,c[1]-z);
        const to=qua.visible&&g.san&&g.u>.1?clamp(Math.atan2(Math.sin(quay(qua.position,p)-yaw),Math.cos(quay(qua.position,p)-yaw)),-.35,.35):0;b.w=lerp(b.w,clamp((Math.atan2(Math.sin(yaw+to-b.d.g.rotation.y),Math.cos(yaw+to-b.d.g.rotation.y)))*3,-2,2),1-Math.exp(-dt*6));b.d.g.rotation.y+=b.w*dt;b.d.diTo=clamp(Math.abs(b.w)*.35-.05,0,.6);b.d.nhip=1.5;};return g;}},
    mua:{it:3,nhieu:7,tao(ai){const n=ai.length,g={ten:'mua',t:0,tuT:0,noi:(n===be.length?'Cả bầy':ai.map(ten).join(', '))+' nhún nhảy theo nhịp'};const cho_=i=>{const a=lerp(-1.45,1.45,i/(n-1));return [.05+a*(n>4?1.42:1.0),2.35-((n>4?i%2:0)*1.35+.25*Math.cos(a)),a*.35];};
      g.viec=(b,i)=>{const [x,z,a]=cho_(i);return [di(x,z,-a,true),trong(g,'vui','ve')];};
      g.chay=dt=>{g.t+=dt;if(g.t>9){const d=g.ai;ketTro();d.forEach(b=>giao(b,lam('ngoi',3,{bc:'hai',nhin:camV,cu:[[.3,'keu',.7]],dau:b=>tim(b)})));}};
      g.lai=(b,dt)=>{if(!g.san)return;const i=g.ai.indexOf(b),t=g.t,yaw=-cho_(i)[2];
        /* nhún theo sóng, rồi cả bầy cùng xoay một vòng */
        const x=((t-i*.16)/.66),xoay=t>4.2&&t<6.0?smooth(clamp((t-4.2)/1.7,0,1))*2*PI:0,b0=x>0&&t<8.4;b.d.nhayBat=b0&&!calm;if(b.d.nhayBat)b.d.nhay=.24*bay(x%1);b.d.nghiengTo=.18*Math.sin(t*4.76-i*.9);b.d.voTo=t>4&&t<6.2?1:0;b.w=0;const q=yaw+xoay-b.d.g.rotation.y;b.d.g.rotation.y+=Math.atan2(Math.sin(q),Math.cos(q))*(1-Math.exp(-dt*9));b.d.diTo=xoay>0&&t<6?.45:0;b.d.nhip=1.8;b.look=camV;};return g;}},
    thuthi:{it:2,nhieu:2,tao(ai){const g={ten:'thuthi',t:0,tuT:0,noi:ten(ai[0])+' và '+ten(ai[1])+' chụm đầu thủ thỉ'},[a,b]=ai,L=1.92*(a.k+b.k)/2;
      g.viec=(c,i)=>[di(.1+(i?1:-1)*L,2.2,(i?-1:1)*(PI/2-.55)),trong(g,'ngoi','hai')];
      g.chay=dt=>{const t0=g.t;g.t+=dt;const qua_=m=>t0<m&&g.t>=m;[[.6,a],[2.0,b],[3.2,a],[4.9,b]].forEach(([m,c])=>{if(qua_(m)){c.d.cuChi('keu',.7);}});if(qua_(6.2)){a.d.bieuCam('ve');b.d.bieuCam('ve');tim(a);tim(b);}if(qua_(7))tim(a);if(g.t>8.6){ketTro();ai.forEach(c=>giao(c,lam('ngoi',2.5,{bc:'hai',nhin:camV})));}};
      g.lai=c=>{const o=c===a?b:a;c.look=()=>mat(o);c.d.nghiengTo=.12*Math.sin(g.t*1.6+(c===a?0:2));};return g;}},
  };
  let truocDo='';
  function choi(tenTro,ds){const f=TRO[tenTro];let r=ds||be.filter(b=>!b.vuot&&!b.cur?.giu);if(r.length<f.it)return false;ketTro();
    if(!ds)r=r.sort(()=>Math.random()-.5);const n=tenTro==='ran'||tenTro==='mua'?Math.min(f.nhieu,r.length):Math.min(f.nhieu,Math.max(f.it,Math.min(r.length,2+Math.floor(Math.random()*(f.nhieu-1)))));r=r.slice(0,n);
    /* hai bé gần cỡ nhau chơi với nhau thì cân đối hơn */
    /* xếp chỗ từ trái sang phải để không phải chen qua nhau */
    if(tenTro!=='ran'&&tenTro!=='duoi')r.sort((a,b)=>PP(a).x-PP(b).x);be.forEach(b=>b.sanSang=false);const g=f.tao(r);g.ai=r;g.ai.forEach((b,i)=>giao(b,...g.viec(b,i)));tro=g;truocDo=tenTro;hien(g.noi);
    /* các bé còn lại dạt ra hai bên ngồi xem */
    const kh=be.filter(b=>!r.includes(b)),GH=[[-1.95,.60],[1.95,.40],[0,-.2],[-1.05,-.1],[1.05,-.1]].slice(0,kh.length).sort((a,b)=>a[0]-b[0]);kh.sort((a,b)=>PP(a).x-PP(b).x);kh.forEach((b,i)=>{const [x,z]=GH[i];const p=PP(b),toi=Math.hypot(p.x-x,p.z-z)<.4;giao(b,!toi&&di(x,z,Math.atan2(-x,1.1-z+.8),true),lam('ngoi',()=>tro===g?1e9:0,{bc:'hai',vay:1.3,nhin:()=>g.ten==='bong'&&qua.visible?qua.position:mat(r[0]),cu:[[2+Math.random()*3,'keu',.6],[7+Math.random()*2,'cham']]}));});
    return true;}
  function tuChoi(){const n=be.length,ds=n<2?[]:n<3?['duoi','bong','thuthi','duoi','bong']:['duoi','ran','bong','mua','duoi','bong','thuthi','ran'];const r=ds.filter(x=>x!==truocDo);return r.length?choi(r[Math.floor(Math.random()*r.length)]):false;}

  /* ---------- Việc riêng của từng bé khi rảnh ---------- */
  function tuChon(b){
    const x=Math.random(),[cx_,cz]=choNgoi(b),p=PP(b),ve_=Math.hypot(p.x-cx_,p.z-cz)>.5?di(cx_+(Math.random()-.5)*.3,cz+(Math.random()-.5)*.2,(Math.random()-.5)*.9):null;
    if(S.vui<28)return [ve_,lam('buon',7,{bc:'buon',vay:.3,nhin:camV,dau:b=>noi(b,'nằm bẹp, đang buồn'),cu:[[3,'cham']]})];
    if(S.no<25)return [ve_,lam('ngoi',6,{bc:'xin',nhin:camV,vay:1.3,dau:b=>noi(b,'đói rồi, ngồi xin ăn'),cu:[[.8,'keu'],[2.6,'keu',1.2]]})];
    if(x<.12)return [di(cx_*.8+(Math.random()-.5)*1.2,1.5+(Math.random()-.5)*1.4,(Math.random()-.5)*2),lam('dung',1.2,{bc:'chuY',nhin:camV,dau:b=>noi(b,'đi dạo một vòng')}),di(cx_,cz,-cx_*.15),lam('ngoi',3,{bc:'hai',nhin:camV})];
    if(x<.30)return [ve_,lam('ngoi',5+Math.random()*3,{nhin:camV,dau:b=>noi(b,'ngồi nhìn bạn'),cu:[[1.5,'cham'],[4.6,'cham']]})];
    if(x<.52&&be.length>1){const o=be.filter(c=>c!==b)[Math.floor(Math.random()*(be.length-1))];return [ve_,lam('ngoi',5,{bc:'hai',vay:1.3,nhin:()=>mat(o),dau:b=>noi(b,'ngó sang bé '+ten(o)),cu:[[1.2,'keu',.7],[3.6,'cham']]})];}
    if(x<.72)return [ve_,lam('nam',7,{bc:'hai',nhin:camV,dau:b=>noi(b,'nằm nghỉ'),cu:[[2,'cham'],[4.2,'ngap']]})];
    if(x<.82)return [ve_,lam('ngoc',7,{bc:'hai',nhin:camV,dau:b=>noi(b,'ôm viên ngọc quý'),cu:[[2,'cham'],[5,'keu',.6]]})];
    if(x<.90&&b.d.tuoi<3)return taiNang(b,false);
    return [ve_,lam('ngoi',4.5,{bc:'chuY',nhin:()=>V(2.5*Math.sin(b.d.t*1.1),3.2+1.2*Math.sin(b.d.t*2.3),3),vay:1.6,dau:b=>noi(b,'ngó theo con bướm')})];
  }
  /* tài lẻ theo giai đoạn: hắt hơi ra khói → bay lượn → cưỡi mây, phun lửa */
  let luotTai=0;const phep=taoTai(s,cam,THAM);
  /* tài riêng của rồng lai, tuổi nào cũng làm được */
  function taiRieng(b,khoe,ve){const A=TAI[MAU[b.d.mau].tai],m=b.d,x_=khoe?0:PP(b).x,z_=khoe?1.1:PP(b).z;let a0=0;
    const tung=()=>{phep.don();phep.tung(A.ds,{goc:PP(b),k:b.k,mieng:()=>m.momTG(),huong:()=>m.huongMom()},A.anh);sao(mat(b),8);};
    const chay={phun:t=>{},vui:nhun(.3,5,.26),dung:t=>{},nhay:nhun(.15,3,.85),
      bay:t=>{b.caoTo=t<3.7?.70+.10*Math.sin(t*2):0;m.nghiengTo=.10*Math.sin(t*1.7);},
      xoay:t=>{const e=smooth(clamp(t/2.9,0,1));b.caoTo=t<3.1?.55:0;m.g.rotation.y=a0+e*6*PI;}}[A.tu];
    return [di(x_,z_,A.tu==='phun'?.5:.15),lam('dung',.55,{bc:'gang',vay:.5,nhin:camV,dau:()=>noi(b,'lấy đà')}),
      lam({phun:'phun',vui:'vui',dung:'dung',nhay:'vui',bay:'bay',xoay:'cuon'}[A.tu],4.3,{neo:true,bc:A.tu==='phun'?'gang':'hai',vay:1.6,nhin:A.tu==='xoay'?null:camV,dau:()=>{a0=m.g.rotation.y;tung();hien('Bé '+ten(b)+' tung tài: '+A.ten);},cu:[[.15,'keu',1.6],[2.4,'keu',.9]],chay}),ve];}
  function taiNang(b,khoe){
    const m=b.d,x_=khoe?0:PP(b).x,z_=khoe?1.5:PP(b).z,ve=lam('vui',2.6,{bc:'hai',vay:1.8,nhin:camV,dau:()=>{noi(b,'khoái chí khoe tài');if(khoe){sao(mat(b),10);tim(b);}},chay:nhun(.2,2),cu:[[.2,'keu',.7]]});
    if(MAU[m.mau].tai!==undefined)return taiRieng(b,khoe,ve);
    if(m.tuoi<3)return [di(x_,z_,.30),lam('ngoi',3.2,{bc:'chuY',nhin:camV,dau:()=>noi(b,'ngứa mũi, sắp hắt hơi'),cu:[[.7,'hat']],chay:()=>{if(m.hatBat){khoi(b,9,1);noi(b,'hắt hơi ra khói');m.tuThe('giat',16);}}}),lam('ngoi',2.4,{bc:'chuY',nhin:()=>m.momTG().add(V(.4,.8,1)),dau:()=>noi(b,'ngơ ngác nhìn đám khói')}),khoe&&ve];
    if(m.tuoi===3)return [di(x_,z_,.2),lam('vui',.7,{bc:'chuY',nhin:camV,dau:()=>noi(b,'xoè cánh lấy đà')}),(()=>{let x0=0,a0=0;return lam('bay',7.4,{neo:true,bc:'hai',vay:1.2,nhin:camV,dau:()=>{x0=PP(b).x;a0=m.g.rotation.y;noi(b,'bay lượn quanh phòng');},chay:t=>{const e=smooth(clamp(t/1.6,0,1))*smooth(clamp((7.2-t)/1.8,0,1)),w=(t-.4)*1.0;b.caoTo=t<5.8?.95+.12*Math.sin(t*1.7):0;PP(b).x=x0+1.5*Math.sin(w)*e;m.g.rotation.y=a0+.55*Math.cos(w)*e;m.nghiengTo=-.16*Math.cos(w)*e;}});})(),lam('dung',.8,{bc:'hai',nhin:camV,dau:()=>noi(b,'đáp xuống nhẹ nhàng')}),ve];
    if(luotTai++%2===0&&may.k<.05){let x0=0,a0=0;return [di(x_,z_,.4),lam('phun',.8,{bc:'chuY',nhin:camV,dau:()=>noi(b,'gọi mây tới')}),
      lam('nam',8.6,{neo:true,bc:'hai',vay:1.6,nhin:camV,dau:()=>{x0=PP(b).x;a0=m.g.rotation.y;may.b=b;may.to=1;noi(b,'cưỡi mây lướt quanh phòng');},cu:[[2,'cham',1.6],[5,'keu',.9]],chay:t=>{const e=smooth(clamp((t-.8)/1.4,0,1))*smooth(clamp((8.0-t)/1.4,0,1)),w=(t-.8)*.95;b.caoTo=t<7.2?.62+.07*Math.sin(t*1.6):0;PP(b).x=x0+1.1*Math.sin(w)*e;m.g.rotation.y=a0+.35*Math.cos(w)*e;m.nghiengTo=-.12*Math.cos(w)*e;if(t>7.9)may.to=0;}}),lam('dung',.8,{bc:'hai',nhin:camV,dau:()=>noi(b,'nhảy xuống khỏi mây')}),ve];}
    return [di(x_,z_,.62),lam('dung',.9,{bc:'gang',vay:.4,dau:()=>noi(b,'hít một hơi thật sâu'),chay:t=>{m.gat-=.012*smooth(clamp(t/.8,0,1));}}),
      lam('phun',2.7,{bc:'gang',vay:.6,dau:()=>noi(b,'phun lửa phừng phừng'),chay:t=>{m.phunTo=t>.15&&t<2.3?1:0;}}),lam('dung',1.0,{bc:'thuong',nhin:camV,dau:()=>{khoi(b,6,.7);noi(b,'nhả nốt làn khói');}}),ve];
  }
  /* các bé khác ngồi thành vòng cung phía sau để xem một bé */
  const xem=(b,ai,x,z,giay,o={})=>{const r=be.filter(c=>c!==ai).sort((a,b)=>PP(a).x-PP(b).x),i=r.indexOf(b),n=r.length,[cx_,cz,a]=vong(i,n,x,z,o.R??1.7,n<3?-1.35:-1.75,n<3?1.35:1.75);return [di(cx_,Math.max(cz,-.12),clamp(Math.atan2(x-cx_,z+1.1-cz),-1.35,1.35),true),lam('ngoi',giay,{bc:'hai',vay:1.4,nhin:()=>o.nhin?o.nhin():mat(ai),cu:[[1.5+i*.5,'keu',.6],[5+i*.4,'cham']]})];};
  const them=(no,vui)=>{S.no=clamp(S.no+no,0,100);S.vui=clamp(S.vui+vui,0,100);};

  /* ---------- Nở trứng, lớn lên, lửa khói ---------- */
  const qua3=taoQua(s,THAM);
  let no_=null,doi_=false,dau_=null;const TAM=V(.05,THAM-.02,1.9);
  function vo(mm){sao(TAM.clone().setY(1.1),16);manhs.forEach((k,i)=>{const a=i/14*PI*2+Math.random()*.4,q=1.0+Math.random()*1.0;k.t=0;k.material.color.set(i%3?mm.than:mm.sang);k.p=TAM.clone().add(V(Math.cos(a)*.3,.6,Math.sin(a)*.3));k.v=V(Math.cos(a)*q,1.6+Math.random()*1.6,Math.sin(a)*q);k.w=V(Math.random()*9,Math.random()*9,Math.random()*9);});}
  const CT=.60;   /* cỡ quả trứng khi ra giữa thảm */
  function canh_(dt){
    trungs.forEach(t=>{if(no_?.t===t)return;t.t+=dt;if((t.hen-=dt)<0){t.hen=5+Math.random()*10;t.lac=1;}t.lac=Math.max(0,(t.lac||0)-dt*.9);const w=Math.sin(t.lac*PI)*Math.sin(t.t*19)*.085;t.xoay.rotation.z=t.goc.z+w;t.xoay.rotation.x=t.goc.x+w*.4;});
    if(no_){const n=no_,t=n.t;n.x+=dt;const x=n.x;
      if(x<1.3){const e=smooth(x/1.3);t.g.position.lerpVectors(n.p0,TAM,e);t.g.position.y+=1.9*4*e*(1-e);t.g.scale.setScalar(lerp(n.k0,CT,e));t.xoay.rotation.set(0,lerp(n.r0,0,e),0);}
      else if(x<n.no){const u=(x-1.3)/(n.no-1.3),d=[[.08,.26,.05,.30],[.36,.60,.09,.68],[.70,.98,.15,1]];let g=0,nut=0;for(const [a,b,m,k] of d){if(u>a&&u<b)g=m*Math.sin((u-a)/(b-a)*PI);if(u>a)nut=lerp(nut,k,clamp((u-a)/(b-a),0,1));}
        const r=g*Math.sin(x*27);t.xoay.rotation.z=r;t.xoay.rotation.x=r*.35;t.g.position.set(TAM.x,TAM.y+Math.abs(Math.sin(x*27))*g*.35,TAM.z);t.nutDen(nut);if(u>.08&&n.b!==1&&n.b!==2){n.b=1;hien('Quả trứng cựa quậy, cả nhà ngó vào');}if(u>.36&&n.b===1){n.b=2;hien('Vỏ trứng nứt ra rồi');}}
      else if(!n.xong){if(n.moi){n.xong=true;t.nap.visible=t.nut.visible=false;const b=n.be=themBe(n.moi,t.i,TAM.x,TAM.z,.12);chon=b;b.k=b.kTo*.62;b.cao=.24;vo(MAU[t.i]);
          giao(b,lam('ngoi',2.6,{giu:true,neo:true,bc:'chuY',nhin:camV,dau:()=>hien('Bé '+ten(b)+' vừa nở, tròn xoe mắt nhìn bạn'),cu:[[.9,'cham',.9],[1.7,'keu',.8]]}),lam('vui',2.6,{bc:'hai',vay:2,nhin:camV,dau:()=>{hien('Bé '+ten(b)+' mừng rỡ chào cả nhà');tim(b);sao(mat(b),12);},cu:[[.2,'keu',.9]],chay:nhun(.2,3)}));b.d.nhay=.4;
          be.forEach((c,i)=>{if(c!==b)giao(c,lam('ngoi',.4+i*.12,{bc:'chuY',nhin:()=>mat(b)}),lam('vui',2.6,{bc:'hai',vay:2,nhin:()=>mat(b),chay:nhun(.2+i*.1,3,.3),cu:[[.3,'keu',.7]]}));});n.x=n.no;S.onNo?.(t.i);}}
      else{const b=n.be,u=x-n.no;const k=1-smooth(clamp((u-1.9)/.45,0,1));b.d.B.duoi0.scale.setScalar(lerp(1,.3,k));if(u<2.0)b.cao=.24;else b.lonCham=true;t.day.scale.set(1+.30*(1-k),Math.max(.001,k),1+.30*(1-k));if(k<=.001&&u>3){s.remove(t.g);trungs.splice(trungs.indexOf(t),1);b.lonCham=false;no_=null;henTro=5;}}}
    for(const b of be){const l=b.lon;if(!l)continue;l.x+=dt;b.loe.visible=true;b.loe.position.copy(PP(b)).add(V(0,1.5*b.k+b.cao,.9));const e=l.x<.9?smooth(l.x/.9):1-smooth(clamp((l.x-1.0)/.9,0,1));b.loe.scale.setScalar((.5+6.5*e)*b.k*1.3);b.loe.material.opacity=Math.min(1,e*1.15);
      if(l.x>=.9&&!l.doi){if(!l.moi)l.x=.9;else{l.doi=true;const d=l.moi,c=b.d;d.g.position.copy(c.g.position);d.g.rotation.copy(c.g.rotation);d.t=c.t;boRong(c);b.d=d;s.add(d.g);cap();b.k=b.kTo*.9;sao(mat(b),14);giao(b,lam('vui',3.4,{bc:'hai',vay:2,nhin:camV,dau:()=>{hien('Bé '+ten(b)+' đã lớn thêm một bậc');tim(b);},cu:[[.2,'keu',1.1]],chay:nhun(.3,3)}));l.xong?.(true);}}
      if(l.x>1.95){b.loe.visible=false;b.lon=null;}}
    may.k=lerp(may.k,may.to,1-Math.exp(-dt*5));may.g.visible=may.k>.02&&!!may.b;if(may.g.visible){const b=may.b;may.g.scale.setScalar(may.k*b.k*1.02);may.g.position.set(PP(b).x,CHAN+b.cao-.02+(1-may.k)*-.5,PP(b).z);may.g.rotation.y=b.d.g.rotation.y;}
    for(const b of be){if(b.d.phun>.35){b.henLua=(b.henLua||0)-dt;while(b.henLua<0){b.henLua+=.016;lua(b,b.k*1.25);}}}
    luas.forEach(k=>{k.t+=dt;k.visible=k.t<k.T;if(k.visible){const e=k.t/k.T,q=Math.min(2.999,e*3),i=Math.floor(q);k.position.copy(k.p).addScaledVector(k.v,k.t*(1-.32*e));k.position.y+=.9*k.t*k.t;k.scale.setScalar(k.c*(.35+1.25*e));k.material.color.copy(LUA[i]).lerp(LUA[i+1],q-i);k.material.opacity=.36*(1-e*e);}});
    khois.forEach(k=>{k.t+=dt;k.visible=k.t<k.T;if(k.visible){const e=k.t/k.T;k.position.copy(k.p).addScaledVector(k.v,k.t*(1-.45*e));k.scale.setScalar(k.c*(.5+1.7*e));k.material.opacity=.55*(1-e)*Math.min(1,k.t*9);}});
    manhs.forEach(k=>{k.t+=dt;k.visible=k.t<2.6;if(k.visible){k.position.copy(k.p).addScaledVector(k.v,k.t);k.position.y-=5.2*k.t*k.t;if(k.position.y<THAM+.03){k.position.y=THAM+.03;k.v.multiplyScalar(Math.exp(-dt*6));k.rotation.set(-PI/2,0,k.w.z);}else k.rotation.set(k.w.x*k.t,k.w.y*k.t,k.w.z);k.scale.setScalar(.9*clamp((2.6-k.t)*3,0,1));}});
  }
  /* lai giống: hai bé bay lên, lượn vòng cuộn vào nhau, hai dải sáng màu của bố mẹ quấn theo, càng cao càng sát; sáng loé một cái rồi hoá thành quả trứng, trứng nhảy về tổ */
  const XOAN=4.4,CAO=2.35;let lai_=null;const vet=[...Array(56)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map:luaT,transparent:true,depthWrite:false,toneMapped:false}));k.visible=false;s.add(k);return k;}),GIUA=V(0,CAO,1.35);
  function laiBuoc(dt){const l=lai_;if(!l)return;
    if(!l.t0){l.cho+=dt;if((l.a.sanSang&&l.b.sanSang)||l.cho>7){l.t0=1;l.x=0;l.R0=(Math.abs(PP(l.a).x)+Math.abs(PP(l.b).x))/2;hien('Hai bé '+ten(l.a)+' và '+ten(l.b)+' bay lên, cuộn vào nhau');tim(l.a);tim(l.b);}return;}
    const x=l.x+=dt,n=vet.length/2;
    /* quỹ đạo: góc tăng dần đều rồi nhanh, bán kính khép lại, lúc xong thì toả ra hai bên và đáp xuống */
    const goc=t=>{const q=clamp(t-.55,0,XOAN+1.4);return .75*q+.92*q*q*(q<2.6?1:0)+(q>=2.6?.92*6.76+4.784*(q-2.6):0);},kb=(l.a.k+l.b.k)/2;
    if(x<XOAN+1.5){const len=smooth(clamp((x-.15)/3.0,0,1)),ve_=smooth(clamp((x-XOAN)/1.4,0,1)),Rg=lerp(l.R0,1.02*kb,smooth(clamp((x-.3)/2.6,0,1)));
      [l.a,l.b].forEach((b,i)=>{const sg=i?0:PI,th=sg+goc(x),p=PP(b);
        if(!l.thaDa){b.cao=b.caoTo=Math.max(0,CAO*.70*len*(1-ve_)+.10*Math.sin(x*2.6+i*PI)*len*(1-ve_));
          const R=lerp(Rg,l.R0*1.25,ve_),tx=Math.cos(th)*R,tz=GIUA.z+Math.sin(th)*R*.82,dx=(i?1:-1)*l.R0*1.15;
          p.x=lerp(tx,dx,ve_);p.z=lerp(tz,1.5,ve_);
          /* mũi hướng theo chiều bay, lúc đáp thì quay ra trước */
          const yaw=-th+.22,q=smooth(clamp((x-.45)/.7,0,1)),g=b.d.g.rotation;let w=(ve_>0?0:yaw)-g.y;w=Math.atan2(Math.sin(w),Math.cos(w));g.y+=w*(ve_>0?1-Math.exp(-dt*5):q>=1?1:q*(1-Math.exp(-dt*14)));
          b.d.nghiengTo=ve_?0:-.34*len;g.x=-.20*Math.sin(PI*clamp(x/3.4,0,1));
          if(x>.25&&b.d.tu!=='cuon'&&x<XOAN)b.d.tuThe('cuon');if(x>XOAN+.2&&b.d.tu==='cuon')b.d.tuThe('vui');}});
      if(x<XOAN){vet.forEach((k,i)=>{const h=i%2,j=(i>>1)/n,t=x-j*1.25,th=(h?0:PI)+goc(t)-.9,L_=smooth(clamp((t-.15)/3.0,0,1)),R=lerp(l.R0,1.02*kb,smooth(clamp((t-.3)/2.6,0,1)))*1.55;k.visible=t>.6;if(!k.visible)return;
          k.position.set(Math.cos(th)*R,THAM+CAO*.70*L_+(2.2-2.3*j*L_)*kb+.05*Math.sin(t*5+h*PI),GIUA.z+Math.sin(th)*R*.82);k.material.color.copy(h?l.mb:l.ma);k.material.opacity=.58*(1-j)*Math.min(1,(x-.6)*2);k.scale.setScalar(.38*(1-.6*j)*(.7+kb));});
        loe.visible=x>XOAN-1.5;loe.position.copy(GIUA).setZ(2.2);const g=smooth(clamp((x-XOAN+1.5)/1.45,0,1));loe.scale.setScalar(.2+5.6*g*g+.12*Math.sin(x*22));loe.material.opacity=.95*g;}}
    if(x>=XOAN+1.45&&!l.thaDa){l.thaDa=true;[l.a,l.b].forEach((b,i)=>{b.d.g.rotation.x=0;b.cao=b.caoTo=0;b.sanSang=false;giao(b,lam('vui',2.2,{bc:'hai',vay:2,nhin:()=>l.nhin(),chay:nhun(.1+i*.15,3,.3),cu:[[.2,'keu',.8]]}),lam('ngoi',2.0,{bc:'hai',nhin:()=>l.nhin()}));});}
    if(x>=XOAN){const u=x-XOAN;if(!l.t){vet.forEach(k=>k.visible=false);const t=l.t=new Trung(l.id);t.o=oTrong(l.id);t.g.position.copy(GIUA).add(V(0,-.35,0));s.add(t.g);t.hen=9;t.goc=new T.Euler();sao(GIUA.clone(),20);hien('Một quả trứng mới!');l.nhin=()=>t.g.position.clone().add(V(0,.5,0));S.onTrungMoi?.(l.id);}
      const t=l.t,k=CT*1.15;loe.scale.setScalar(5.5*(1-smooth(clamp(u/.7,0,1)))+.01);loe.material.opacity=1-clamp(u/.7,0,1);loe.visible=u<.7;
      if(u<2.4){const r=clamp((u-.5)/.55,0,1),y=lerp(GIUA.y-.35,THAM-.02,r*r)+(r>=1?.22*Math.abs(Math.sin((u-1.05)*6.2))*Math.exp(-(u-1.05)*3.4):0);t.g.position.set(0,y,1.9);t.g.scale.setScalar(k*smooth(clamp(u/.3,.05,1)));t.xoay.rotation.set(0,u*2.2*(1-clamp(u/2.4,0,1))+t.g.id,.12*Math.sin(u*9)*clamp(2.2-u,0,1));t.r0=t.xoay.rotation.y;}
      else if(u<3.9){const q=oTrung(Math.max(0,t.o),l.id),e=smooth((u-2.4)/1.5);t.g.position.lerpVectors(V(0,THAM-.02,1.9),q.p,e);t.g.position.y+=2.1*4*e*(1-e)*.9;t.g.scale.setScalar(lerp(k,q.k,e));t.xoay.rotation.set(q.x*e,lerp(t.r0,q.y,e),q.z*e);}
      else{const q=oTrung(Math.max(0,t.o),l.id);t.g.position.copy(q.p);t.xoay.rotation.set(q.x,q.y,q.z);t.goc=t.xoay.rotation.clone();t.hen=3;trungs.push(t);lai_=null;henTro=6;hien('Trứng nằm trong tổ, chờ ấp');}}}
  /* ---------- Trận đấu mỗi ngày: bé ra trận đứng trái, quái đứng phải, cả bầy ngồi sau cổ vũ ----------
     Luật ở dau.js, nút bấm ở tran.js; ở đây chỉ diễn. Mỗi đòn là một "màn" chạy theo giây của cảnh, xong thì gọi ok. */
  const CHO_BE=[-1.28,1.55],CHO_QUAI=V(1.42,THAM-.01,1.35);
  const DON=[[['lua','phun',{v:4.4,n:20,T:1.0,g:.3}]],[['la','phun',{v:4.4,n:22,T:1.0,g:.3}]],[['nuoc','phun',{v:4.6,n:30,T:1.0,g:.8}]],[['trang','phun',{v:4.2,n:12,T:1.1,g:.2}],['sao','phun',{v:4.6,n:12,T:1.0,g:.2}]]],MAU_HE=['#ff8a3a','#a8e05a','#6ac8ff','#d0b4ff'];
  const DAN=[['lua'],['xu'],['bong'],['xu'],['khoi'],['la'],['set']];
  /* bé gốc chưa có tài riêng: đại chiêu theo hệ */
  const DAI=[[['lua','xoan',{n:26}],['da','mua',{n:14,g:5}]],[['la','xoan',{n:34}],['hoa','mua',{n:26,g:.6}]],[['nuoc','xoan',{n:44,R:.9}],['song','vong',{n:8}]],[['trang','bay',{n:9}],['sao','xoan',{n:24}]]];
  const huongDen=(a,b)=>b.clone().sub(a).normalize();
  const man=(T_,moc)=>{const d=dau_;return new Promise(ok_=>{d.man={t:0,T:T_,moc,i:0,ok:ok_};});};
  function dauBuoc(dt){const d=dau_;if(!d)return;d.q.update(dt);d.bongQ.scale.set(2.6*d.q.co*d.q.k,1.7*d.q.co*d.q.k,1);
    if(d.vao){d.cho+=dt;if(d.b.sanSang||d.cho>7){const ok=d.vao;d.vao=null;d.b.sanSang=true;s.add(d.q.g);d.q.vao=0;sao(CHO_QUAI.clone().setY(1.1),12);ok(true);}return;}
    const m=d.man;if(!m)return;m.t+=dt;while(m.i<m.moc.length&&m.t>=m.moc[m.i][0])m.moc[m.i++][1]();if(m.t>=m.T){d.man=null;m.ok(true);}}
  function dungTran(b){return {giu:true,neo:true,dau(){this.g=0;b.d.diTo=0;b.d.tuThe('dung');b.d.bieuCam('gang');b.look=()=>dau_?dau_.q.dau():cam.position;b.sanSang=true;},chay(){return !dau_;}};}
  const tu_=(b,tu,bc)=>{b.d.tuThe(tu,8);b.d.bieuCam(bc);};
  const bi=(b,m)=>{b.hich=1;tu_(b,'dung','so');b.d.cuChi('keu',.6);sao(mat(b),m?12:6);};
  /* ---------- Bay về hang nghỉ, bay từ hang ra ----------
     Hang nằm sẵn trong ảnh nền (tools/3d/hang.py: CX, CY, CO_). Bé về hang rời khỏi bầy ngay, tự bay trong veHang rồi mới bỏ;
     bé ra sân thì đã thuộc bầy, bay bằng một việc có neo nên không ai xô được. */
  const BAY=3.0,VAO=.55,veHang=[],quangHang=loe.clone();quangHang.material=loe.material.clone();quangHang.visible=false;s.add(quangHang);let sangHang=0;
  const cuaHang=()=>V(1.25,canhG==='may'?.78:.22,-9.9);
  const v0=V(0,0,0),v1=V(0,0,0);
  function duong(p,u,to){const c=cuaHang(),a=1-u,k=[a*a*a,3*a*a*u,3*a*u*u,u*u*u],q1=[p.x*1.25-.3,2.2,p.z+.5],q2=[-1.0,3.0,-6];
    return to.set(k[0]*p.x+k[1]*q1[0]+k[2]*q2[0]+k[3]*c.x,k[1]*q1[1]+k[2]*q2[1]+k[3]*c.y,k[0]*p.z+k[1]*q1[2]+k[2]*q2[2]+k[3]*c.z);}
  /* đặt một bé vào đúng chỗ trên đường bay: t = 0 ở sân, BAY = cửa hang, BAY+VAO = khuất trong hang; chieu 1 = về hang, -1 = ra sân */
  function datBay(b,goc,t,chieu,dt){const g=b.d.g,trong=clamp((t-BAY)/VAO,0,1),u=smooth(clamp(t/BAY,0,1));
    duong(goc,u,v0);duong(goc,clamp(u+.02*(u>.98?-1:1),0,1),v1).sub(v0).multiplyScalar((u>.98?-1:1)*chieu);
    if(trong>0){v0.z-=1.7*trong;v1.set(0,0,-chieu);}
    g.position.x=v0.x;g.position.z=v0.z;b.cao=b.caoTo=v0.y+.07*Math.sin(t*5)*Math.sin(PI*u);
    const l=Math.hypot(v1.x,v1.z)||1,yaw=Math.atan2(v1.x,v1.z),gan=chieu<0?smooth(clamp((t-.05)/.7,0,1)):1;let w=(gan<.5?0:yaw)-g.rotation.y;w=Math.atan2(Math.sin(w),Math.cos(w));g.rotation.y+=w*(1-Math.exp(-dt*6));
    g.rotation.x=-clamp(v1.y/l,-.8,.8)*.45*Math.sin(PI*clamp(t/BAY,0,1));
    b.k=b.k1*lerp(1,.78,u)*(1-smooth(trong)*.9);const toi=lerp(1,.35,smooth(clamp((t-BAY+.35)/.7,0,1)));if(Math.abs(toi-(b.toi??1))>.02||toi===1&&b.toi!==1){b.toi=toi;b.d.sang((dem?.8:1)*toi);}
    if(t>BAY-.7)sangHang=1;}
  function bayVe(b,tre){b.viec=[];b.cur=null;b.look=null;b.vuot=0;if(b.an){b.an.to=0;b.an=null;}b.dangAn=null;b.k1=b.k;b.d.act=null;b.d.nhayBat=false;b.d.nhay=0;b.d.lac=0;b.d.nghiengTo=0;b.d.diTo=0;b.d.chayTo=0;
    veHang.push({b,tre,x:0,goc:PP(b).clone()});b.d.tuThe('dung',10);b.d.bieuCam('hai');b.d.vay=1.8;}
  function boBay(f){const i=veHang.indexOf(f);if(i>=0)veHang.splice(i,1);if(f.b.loe)s.remove(f.b.loe);boRong(f.b.d);}
  function hangBuoc(dt){
    for(const f of [...veHang]){const b=f.b,m=b.d;if((f.tre-=dt)<=0){if(!f.x){m.tuThe('bay');sao(PP(b).clone().setY(.4),5);}f.x+=dt;datBay(b,f.goc,f.x,1,dt);if(f.x>=BAY+VAO){const c=cuaHang();sao(V(c.x,c.y+1,c.z+.4),8);boBay(f);continue;}}
      m.di=lerp(m.di,0,1-Math.exp(-dt*8));m.k=b.k;m.caoG=b.cao;m.g.position.y=CHAN+b.cao;m.nhin=f.x>0?null:cam.position;m.update(dt);m.g.scale.setScalar(b.k);}
    sangHang=Math.max(0,sangHang-dt*.9);quangHang.visible=sangHang>.01;if(quangHang.visible){const c=cuaHang();quangHang.position.set(c.x,c.y+.85,c.z-.2);quangHang.scale.setScalar(3.1+.25*Math.sin(performance.now()/130));quangHang.material.opacity=.36*smooth(Math.min(1,sangHang));}}
  /* việc "bay từ hang ra chỗ (x,z)"; xong thì gọi ket */
  const bayRa=(x,z,tre,ket)=>({neo:true,giu:true,bc:'hai',dau(b){this.t=BAY+VAO+tre;this.goc=V(x,0,z);b.k1=b.kTo;b.d.tuThe('bay',30);b.d.bieuCam('hai');b.d.vay=1.6;b.look=null;b.d.g.rotation.y=0;datBay(b,this.goc,BAY+VAO,-1,1);b.d.g.visible=false;},
    chay(b,dt){this.t-=dt;if(this.t<BAY+VAO)b.d.g.visible=true;datBay(b,this.goc,clamp(this.t,0,BAY+VAO),-1,dt);if(this.t<.45&&b.d.tu==='bay')b.d.tuThe('vui',10);if(this.t>0)return false;this.xong(b);return true;},
    xong(b){PP(b).set(x,CHAN,z);b.cao=b.caoTo=0;b.k=b.kTo;b.d.g.rotation.x=0;b.d.g.visible=true;b.toi=1;b.d.sang(dem?.8:1);ket();}});
  /* khuôn hình dùng chung cho cả bầy nên chỉ bỏ phần riêng của từng bé */
  function boRong(d){s.remove(d.g);if(botDau.parent===d.F)botDau.removeFromParent();const m=new Set();d.g.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(x=>m.add(x));});m.forEach(x=>x.dispose());d.canh.forEach(c=>{c.mang.geometry.dispose();c.xuong.geometry.dispose();});}

  /* một nhịp của một bé: việc đang làm → vuốt ve → tự chọn */
  function nhip(b,dt){
    const m=b.d;b.diChuyen=false;
    if(!b.cur&&b.viec.length){b.cur=b.viec.shift();b.cur.dau(b);}
    if(b.vuot>0&&!b.cur?.giu&&!b.cur?.neo){b.vuot-=dt;b.dangVuot=true;m.diTo=0;m.bieuCam('ve');m.nghiengTo=.24*Math.sin(m.t*2.1);m.gat-=dt*.7;}
    else{if(!b.cur?.tro&&!b.cur?.neo)m.nghiengTo=0;if(b.dangVuot){b.dangVuot=false;m.bieuCam(b.cur?.bc||'hai');}
      if(b.cur){if(b.cur.chay(b,dt)){b.cur=null;b.ranh=b.viec.length?0:.5+Math.random()*1.8;}}
      else if((b.ranh-=dt)<0&&!no_&&!lai_)b.viec=tuChon(b).filter(Boolean);}
    if(!b.diChuyen){b.v*=Math.exp(-dt*8);if(!b.cur?.tro)b.w*=Math.exp(-dt*8);m.chayTo=0;}
    if(!m.nhayBat)m.nhay=Math.max(0,m.nhay-dt*3);
    if(b.hich>0){b.hich=Math.max(0,b.hich-dt/.45);const u=1-b.hich;m.gat+=(u<.4?-.9:1.5)*dt*3*(u<.8?1:0);m.nhay=Math.max(m.nhay,.16*Math.sin(PI*u));}
    if(!b.lon)b.k=lerp(b.k,b.kTo,1-Math.exp(-dt*(b.lonCham?4:no_?.be===b?0:2.2)));m.k=b.k;
    b.cao=lerp(b.cao,b.caoTo,1-Math.exp(-dt*(b.caoTo>b.cao?2.6:3.0)));m.caoG=b.cao;m.g.position.y=CHAN+b.cao;
    m.nhin=typeof b.look==='function'?b.look():b.look;m.update(dt);
    /* nhún: bẹp khi chạm đất, dài ra khi bật lên */
    const v=(m.nhay-(b.nhayC||0))/Math.max(dt,.001);b.nhayC=m.nhay;b.nen=m.no_('nen',b.nen||0,m.nhayBat?(m.nhay<.05?-.10:clamp(Math.abs(v)*.035,0,.08)):m.di*m.kieu.nhun*.35*Math.sin(m.buoc*4*PI),3.2,.42,dt);m.g.scale.set(1-.5*b.nen,1+b.nen,1-.5*b.nen).multiplyScalar(b.k);
  }
  /* giữ khoảng cách: mỗi bé là ba vòng tròn (đầu + bờm, hông, đuôi); chạm nhau thì đẩy ra từ từ, bé đang đi nhường nhiều hơn */
  const VONG=[[.45,1.12],[-.75,.85],[-2.15,.58]];
  const cham=(a,b)=>{const p=PP(a),q=PP(b),sa=Math.sin(a.d.g.rotation.y),ca=Math.cos(a.d.g.rotation.y),sb=Math.sin(b.d.g.rotation.y),cb=Math.cos(b.d.g.rotation.y);let m=0,nx=0,nz=0;
    for(const [u,r1] of VONG)for(const [v,r2] of VONG){const dx=q.x+sb*v*b.k-p.x-sa*u*a.k,dz=q.z+cb*v*b.k-p.z-ca*u*a.k,l=Math.hypot(dx,dz)||.01,o=r1*a.k+r2*b.k-l;if(o>m){m=o;nx=dx/l;nz=dz/l;}}return [m,nx,nz];};
  const DUNG_=new Set(['dung','vui']);
  function tach(dt){for(let i=0;i<be.length;i++){const a=be[i],p=PP(a);for(let j=i+1;j<be.length;j++){const b=be[j],q=PP(b);if(Math.abs(a.cao-b.cao)>.35)continue;const [m,nx,nz]=cham(a,b);if(m<=0)continue;
        const f=Math.min(m*(1-Math.exp(-dt*9)),dt*1.5),wa=a.cur?.neo?0:a.diChuyen?1:DUNG_.has(a.d.tu)?.35:.05,wb=b.cur?.neo?0:b.diChuyen?1:DUNG_.has(b.d.tu)?.35:.05,t=wa+wb||1;p.x-=nx*f*wa/t;p.z-=nz*f*wa/t;q.x+=nx*f*wb/t;q.z+=nz*f*wb/t;}
      if(!a.cur?.neo){const ex=p.x-HUV.x,ez=p.z-HUV.z,l=Math.hypot(ex,ez),R=VAT[0].r+.75*a.k;if(l<R){p.x+=ex/l*(R-l)*Math.min(1,dt*6);p.z+=ez/l*(R-l)*Math.min(1,dt*6);}p.z=clamp(p.z,-.25,3.5);p.x=clamp(p.x,-3.0,3.4);}}}
  const bThan=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mem,transparent:true,opacity:.44,depthWrite:false,toneMapped:false}),SO*5);bThan.renderOrder=-5;bThan.frustumCulled=false;s.add(bThan);
  function bongDat(){let i=0;const q=new T.Quaternion();for(const b of be.concat(veHang.map(f=>f.b)).slice(0,SO)){const G=b.d.g,K=b.k,p=b.d.p,thap=clamp((1.17-p.hy)/.5,0,1),bl=b.cao+b.d.nhay*K,f=clamp(1-bl*.55,.25,1);oo.rotation.set(-PI/2,0,G.rotation.y);oo.position.set(G.position.x,THAM+.004,G.position.z);oo.scale.set(lerp(2.0,2.5,thap)*K*f,2.8*K*f,1);oo.updateMatrix();bThan.setMatrixAt(i++,oo.matrix);
      G.updateMatrixWorld();b.d.chan.forEach(c=>{const w=c.clone().applyMatrix4(G.matrixWorld),h=Math.max(0,w.y-CHAN-.12*K),z=.66*K*clamp(1-h*4,.01,1);oo.position.set(w.x,THAM+.005,w.z+.02);oo.rotation.set(-PI/2,0,0);oo.scale.set(z,z,1);oo.updateMatrix();bThan.setMatrixAt(i++,oo.matrix);});}
    bThan.count=i;bThan.instanceMatrix.needsUpdate=true;}

  api={S,hu,be,cham,get chon(){return chon;},sang,r,cam,scene:s,trungs,get tro(){return tro?.ten||'';},
    get meo(){return chon.d;},
    chonBe(id){const b=be.find(b=>b.id===id);if(!b)return;chon=b;if(!no_&&!lai_&&!tro&&!dau_)giao(b,lam('vui',2.2,{bc:'hai',vay:1.8,nhin:camV,dau:()=>{hien('Bé '+ten(b)+' nghe gọi, vẫy đuôi');tim(b);},cu:[[.1,'keu',.7]],chay:nhun(.2,2,.3)}));else{tim(b);hien('Bé '+ten(b)+' nghe gọi, ngoái lại nhìn');}},
    choi(t){if(no_||lai_||dau_)return false;const k=t?choi(t):tuChoi();if(k){them(0,8);api.dangNgu=false;chau.to=0;bot=0;}return k;},
    /* đi dạo: cả bầy ngồi phía sau, từng bé lần lượt đi ngang phía trước theo dáng của mình */
    dao(){them(0,6);const xep=[...be].sort((a,b)=>PP(a).x-PP(b).x),n=xep.length;let luot=0;
      lenh(b=>{const i=xep.indexOf(b),x=n===1?0:lerp(-2.0,2.0,i/(n-1)),z=n>1&&i%2?-.05:.75;
        return [di(x,z,-x*.12,true),lam('ngoi',()=>luot===i?.4:1e9,{bc:'hai',vay:1.3,nhin:()=>luot<n&&xep[luot]!==b?mat(xep[luot]):camV()}),
          di(-1.75,2.45,1.2,true),{dau(){hien('Bé '+ten(b)+' đi dáng '+b.d.kieu.ten);},chay:()=>true},di(1.75,2.65,.5,false),{dau(){luot++;},chay:()=>true},
          di(x,z,-x*.12,true),lam('ngoi',()=>luot<n?1e9:2,{bc:'hai',vay:1.3,nhin:()=>luot<n?mat(xep[luot]):camV()})];},n*15);noiBay('xếp hàng, lần lượt đi dạo');},
    omNgoc(){them(0,8);const c=chon;lenh(b=>b===c?[di(0,1.5,.2),lam('ngoc',9,{bc:'hai',nhin:camV,dau:()=>noi(c,'ôm viên ngọc quý'),cu:[[1.5,'keu',.7],[4.5,'cham']]})]:xem(b,c,0,1.5,8));hien('Bé '+ten(c)+' đi lấy viên ngọc quý');},
    taiNang(){them(0,6);const c=chon,g=c.d.tuoi>2;lenh(b=>b===c?taiNang(c,true):xem(b,c,0,1.5,MAU[c.d.mau].tai!==undefined?7.5:g?11:7,{R:1.8}),14);hien('Bé '+ten(c)+' bước ra giữa thảm');},
    ghi(){them(18,4);lenh((b,i)=>{const [x,z]=choNgoi(b),a=-x*.12+(i%2?.12:-.12),d=b.d.tamAn*b.kTo,dia={p:V(x+Math.sin(a)*d*.55,THAM-.01,z+Math.cos(a)*d*.55),k:b.kTo,a:-.55+i,to:1,hien:0,roi:0,cho:.3+i*.13,an:0,doi:1,b};
      return [lam('ngoi',.25+i*.09,{bc:'chuY',nhin:()=>dia.p.clone().setY(.8),dau:b=>{dias.push(dia);b.an=dia;}}),di(x-Math.sin(a)*d*.45,z-Math.cos(a)*d*.45,a,true),lam('an',7.4,{neo:true,bc:'an',vay:.6,nhin:camV,dau:b=>{b.dangAn=dia;},cuoi:b=>{b.dangAn=null;dia.to=0;b.an=null;}}),lam('ngoi',5,{bc:'hai',nhin:camV,cu:[[.6+i*.3,'cham',1.2],[2.4+i*.4,i%3===0?'hat':'keu',i%3===0?1.5:.6]],dau:b=>noi(b,'ăn no nê'),chay:(t,dt,b)=>{if(b.d.hatBat)khoi(b,5,.6);}})];},18);noiBay('ùa ra ăn cá');},
    luong(){them(0,22);lenh((b,i)=>[lam('dung',.7,{bc:'chuY',vay:.3,nhin:camV,nhanh:12}),lam('vui',2.4,{bc:'hai',vay:2.2,nhin:camV,dau:b=>{sao(mat(b),be.length>3?5:12);},cu:[[.1,'keu',1.4]],chay:nhun(.05+i*.08,3)}),lam('vui',3.6,{bc:'hai',vay:1.7,nhin:camV,dau:tim,cu:[[.5,'cham',1.6],[2.6,'keu',.7]],chay:(t,dt,b)=>{b.d.nghiengTo=.20*Math.sin(t*1.9+i);}})],8);noiBay('nhảy cẫng lên vì có tiền về');},
    chiLon(){them(-4,-34);lenh((b,i)=>{const [x,z]=choNgoi(b);return [lam('giat',1.3+i*.06,{bc:'so',nhin:camV,vay:.15,nhanh:18}),di(x,z,-x*.14),lam('buon',9,{bc:'buon',vay:.2,nhin:camV,cu:[[2.6+i*.3,'cham',2.4],[5+i*.5,'keu',.6]]})];},14);noiBay('cụp tai, buồn xo vì chi nhiều');},
    hu_(p,vao,to){const c=chon;
      if(vao){them(0,to?20:11);lenh(b=>b===c?[denHu(c,true),lam('ngoi',.5,{bc:'chuY',nhin:huNhin}),lam('ngoi',to?4.2:3.4,{bc:'chuY',vay:1.8,nhin:()=>huNhin().setY(2.2+.9*Math.sin(performance.now()/260)).lerp(cam.position,.34),dau:()=>{hu.set(p);noi(c,'nhìn xu rơi vào hũ');},chay:t=>{c.d.gioTo=t>1&&t<3?1:0;}}),lam('vui',3.2,{bc:'hai',vay:2,nhin:camV,chay:nhun(.2,p>=1?4:2),dau:()=>{noi(c,p>=1?'mừng rỡ vì hũ đầy':'khoái chí bên hũ xu');tim(c);sao(HUV.clone().setY(2.2),p>=1?16:10);},cu:[[.2,'keu',.8],[1.5,'cham',1.5]]})]
        :[lam('ngoi',7,{bc:'chuY',vay:1.3,nhin:huNhin}),lam('vui',2.6,{bc:'hai',nhin:huNhin,chay:nhun(.3,2,.3)})]);noi(c,'chạy lại hũ xu');}
      else{them(0,to?-30:-12);lenh(b=>b===c?[denHu(c,false),lam('ngoi',to?2.6:2,{bc:'so',nhin:()=>huNhin().setY(2.8),dau:()=>{hu.set(p);noi(c,'ngơ ngác nhìn xu bay đi');},cu:[[1,'=xin']]}),lam('buon',to?7:4.5,{bc:'buon',vay:.2,nhin:huNhin,dau:()=>noi(c,'buồn xo bên hũ vơi'),cu:[[1.8,'cham',2.2]]})]:[lam('ngoi',6,{bc:'xin',vay:.5,nhin:huNhin})]);noi(c,'lò dò lại hũ xu');}
      },
    /* Tắm: chậu hiện ra khi bé được chọn nhảy lên, ngồi trong bọt, nhảy ra rồi rũ nước; các bé khác vây quanh xem */
    tam(){them(0,8);const c=chon,m=c.d;let roi=false,ra=false;const nhay=(t,v)=>{const x=t/.95;m.nhayBat=x<1;if(x<1)m.nhay=v*bay(x);};
      lenh(b=>b!==c?xem(b,c,CH.x,CH.z,17,{R:1.85}):[di(CH.x,CH.z-.05,.12,true),lam('dung',.6,{neo:true,bc:'chuY',nhin:camV,dau:()=>noi(c,'nghe tiếng nước'),cu:[[.1,'keu',.7]]}),
        lam('tam',1.3,{neo:true,giu:true,bc:'chuY',nhin:camV,dau:()=>noi(c,'nhảy vào chậu tắm'),chay:t=>{nhay(t,.95);if(t>.36){chau.k0=c.k;chau.to=1;}if(t>.86&&!roi){roi=true;bot=1;te(c,18,.4,1.4);}}}),
        lam('tam',8.5,{neo:true,bc:'ve',vay:.5,nhin:camV,dau:()=>{bot=1;noi(c,'ngâm mình trong bọt xà phòng');},cu:[[2.6,'=hai'],[2.9,'keu',.9],[4.4,'=ve'],[7,'=hai']],chay:t=>{m.nghiengTo=.13*Math.sin(t*1.7);}}),
        lam('dung',1.2,{neo:true,giu:true,bc:'chuY',nhin:camV,dau:()=>noi(c,'nhảy ra khỏi chậu'),chay:t=>{nhay(t,.95);if(t>.34){chau.to=0;bot=0;}if(t>.3&&!ra){ra=true;te(c,12,.5,1.3);}}}),
        lam('dung',1.7,{giu:true,bc:'ve',vay:2,dau:()=>noi(c,'rũ nước cho khô'),chay:(t,dt)=>{m.lac=smooth(clamp(t/.3,0,1))*smooth(clamp((1.6-t)/.5,0,1));if(m.lac>.5&&(phun-=dt)<0){phun=.09;te(c,3,.8,1.8);}}}),
        lam('vui',3.4,{bc:'hai',vay:1.8,nhin:camV,dau:()=>{noi(c,'thơm tho, vảy sáng bóng');sao(mat(c),12);tim(c);},cu:[[.4,'cham',1.5],[2.2,'keu',.7]]})],24);hien('Bé '+ten(c)+' đi tắm, cả bầy theo xem');},
    /* khuya: cả bầy ngủ luôn tới khi được gọi; san = mở màn thấy ngủ sẵn */
    nguKhuya(san){const n=be.length;if(!lenh((b,i)=>{const [x,z]=choNgoi(b),a=(x?-Math.sign(x)*.30:.25);if(san){PP(b).set(x,CHAN,z);b.d.g.rotation.y=a;}
        return [san?null:di(x,z,a),san?null:lam('nam',2.2+i*.35,{bc:'hai',cu:[[.4+i*.3,'ngap']]}),lam('ngu',1e9,{bc:'ngu',vay:.25,nhanh:san?60:undefined})];},1e9))return false;api.dangNgu=true;noiBay('đã ngủ say, khẽ thôi nhé');return true;},
    /* sáng: đang ngủ thì dậy, vươn vai rồi chào bạn */
    chao(){if(!api.nguKhuya(true))return false;for(let i=0;i<45;i++)be.forEach(b=>nhip(b,1/30));
      lenh((b,i)=>[lam('ngu',.8+i*.35,{bc:'ngu',vay:.25}),lam('nam',1.8,{bc:'hai',cu:[[.1,'ngap',1.5]]}),lam('vui',3.2,{bc:'hai',vay:2,nhin:camV,dau:()=>{tim(b);if(!i)noiBay('dậy rồi, chào buổi sáng bạn');},cu:[[.2,'keu',.9]],chay:nhun(.2,3)}),lam('ngoi',3,{bc:'hai',vay:1.5,nhin:camV,cu:[[.6,'cham']]})],10);noiBay('đang dụi mắt');return true;},
    datTen(id,t){const b=be.find(b=>b.id===id);if(b){b.ten=t||'';tim(b);hien('Bé '+ten(b)+' thích cái tên này');}},
    /* quà trang trí; moi = món vừa được thì phồng lên và cả bầy mừng */
    bayQua(ds,moi){qua3.bay(ds,moi);if(moi&&!no_&&!dau_&&!api.dangNgu){lenh((b,i)=>[lam('vui',3.4,{bc:'hai',vay:2,nhin:V(0,3.6,-1),dau:()=>{if(!i)sao(V(0,2.8,.5),16);},cu:[[.2+i*.1,'keu',.9]],chay:nhun(.1+i*.08,3)})],7);noiBay('mừng món quà mới trong phòng');}},
    get quaDang(){return qua3.dang();},
    /* ảnh chân dung một bé cho nhật ký: vẽ riêng bé đó rồi vẽ lại cảnh ngay, màn hình không nháy */
    chup(id,co=240){const b=be.find(b=>b.id===id);if(!b||b.lon||no_?.be===b)return null;
      const an=[];s.children.forEach(o=>{if(o!==b.d.g&&!o.isLight&&o.visible){an.push(o);o.visible=false;}});
      try{const d=b.d,g=d.g,a=g.rotation.y,m=mat(b),c=new T.PerspectiveCamera(24,1,.1,40),n=V(lerp(PP(b).x,m.x,.6),lerp(PP(b).y,m.y,.62)+.22*b.k,lerp(PP(b).z,m.z,.6)),L=7.9*b.k/.62;
        c.position.copy(n).add(V(Math.sin(a+.35)*L,.45*b.k,Math.cos(a+.35)*L));c.lookAt(n);c.updateMatrixWorld();
        const w=canvas.width,h=canvas.height,q=Math.min(w,h),pr=r.getPixelRatio(),cu=s.background;s.background=new T.Color(dem?'#4a4468':'#ffeccf');r.setViewport(0,0,q/pr,q/pr);r.render(s,c);
        const o=document.createElement('canvas');o.width=o.height=co;o.getContext('2d').drawImage(canvas,0,h-q,q,q,0,0,co,co);s.background=cu;return o.toDataURL('image/jpeg',.82);}
      finally{an.forEach(o=>o.visible=true);r.setViewport(0,0,W.w,W.h);api.draw();}},
    ngu(){const n=be.length;if(!lenh((b,i)=>{const [x,z]=choNgoi(b),a=(x?-Math.sign(x)*.30:.25);return [di(x,z,a),lam('nam',2.6+i*.35,{bc:'hai',cu:[[.4+i*.3,'ngap']]}),lam('ngu',120,{bc:'ngu',vay:.25,dau:b=>{if(b===be[0])noiBay(n>1?'nằm cạnh nhau ngủ ngon':'ngủ ngon bên tổ trứng');},cuoi:()=>{if(api.dangNgu){api.dangNgu=false;S.onDoi2?.();}}})];},126))return;noiBay('buồn ngủ, ngáp dài');api.dangNgu=true;},
    day(){lenh((b,i)=>[lam('nam',1.6+i*.4,{bc:'hai',cu:[[.1+i*.35,'ngap',2.2]]}),lam('ngoi',4,{bc:'hai',nhin:camV,cu:[[1,'cham']]})],6);noiBay('thức dậy, vươn vai ngáp một cái');},
    /* nở quả trứng màu i: trứng nhảy ra giữa thảm, lắc, nứt, bé rồng chui ra; cả bầy vây quanh xem */
    no(i){if(no_||lai_||doi_||dau_||be.some(b=>b.lon))return false;const t=trungs.find(t=>t.i===i);if(!t)return false;const n={t,x:0,no:6.4,p0:t.g.position.clone(),k0:t.g.scale.x,r0:t.xoay.rotation.y};
      const xep=[...be].sort((a,b)=>PP(a).x-PP(b).x);lenh(b=>{const j=xep.indexOf(b),[x,z]=vong(j,be.length,TAM.x,TAM.z,1.6,-1.8,1.8);return [di(x,Math.max(z,-.12),Math.atan2(TAM.x-x,TAM.z+.9-z),true),lam('ngoi',30,{bc:'chuY',vay:1.5,nhin:()=>TAM.clone().setY(.7),cu:[[1.6+j*.5,'keu',.5]]})];},999);no_=n;hien('Cả nhà háo hức canh trứng');
      taoRong(i,0,0,MAU[i].pk).then(d=>{n.moi=d;},e=>{console.warn(e);no_=null;henTro=4;t.g.position.copy(n.p0);t.g.scale.setScalar(n.k0);t.nutDen(0);be.forEach(b=>giao(b));S.onLoi?.();});return true;},
    get choTrung(){return trungs.length<6;},
    /* bày đúng các quả trong ds (tối đa 6) vào tổ, không diễn gì */
    xepTrung(ds){if(no_||lai_)return false;for(let i=trungs.length-1;i>=0;i--)if(!ds.includes(trungs[i].i)){s.remove(trungs[i].g);trungs.splice(i,1);}ds.forEach(i=>{if(!trungs.some(t=>t.i===i))datTrung(i);});return true;},
    /* vào trận: bé id đấu với quái số loai; lời hứa xong khi hai bên đã đứng đối mặt */
    async dauVao(id,loai){let hinh;try{hinh=await taiHinh(loai);}catch(e){console.warn(e);hien('Chưa tải được quái, kiểm tra mạng rồi thử lại');return false;}if(api.het)return false;const b=be.find(b=>b.id===id);if(!b||no_||lai_||doi_||dau_||be.some(c=>c.lon))return false;const kh=be.filter(c=>c!==b).sort((x,y)=>PP(x).x-PP(y).x);b.sanSang=false;chon=b;b.phong=clamp(.60/b.kTo,1,1.75);cap();   /* bé nhỏ ra trận thì phồng to lên cho xứng với quái */
      lenh(c=>{if(c===b)return [di(...CHO_BE,PI/2-.42,true),dungTran(b)];const i=kh.indexOf(c),n=kh.length,x=n<2?-.1:lerp(-2.1,2.1,i/(n-1)),z=n>2&&i%2?-.95:-.55;return [di(x,z,-x*.12,true),lam('ngoi',1e9,{bc:'chuY',vay:1.5,nhin:()=>dau_?.q.g.parent?dau_.q.dau():mat(b),cu:[[1.5+i*.4,'keu',.6],[6+i,'cham']]})];},1e9);
      const q=new Quai(loai,hinh);q.g.position.copy(CHO_QUAI);q.g.rotation.y=-.62;q.g.scale.setScalar(loai===6?.68:.80);dau_={b,q,cho:0,man:null,vao:null,bongQ:dom(CHO_QUAI.x,CHO_QUAI.z,.01,.01,.5)};hien('Bé '+ten(b)+' bước ra sân đấu');return new Promise(ok=>{dau_.vao=ok;});},
    /* v: một việc do danh() trong dau.js trả về; khi trúng thì gọi trung() để màn đấu trừ thanh máu */
    dauDon(v,trung){const d=dau_;if(!d||d.man||d.vao)return Promise.resolve(false);const b=d.b,m=b.d,q=d.q,mu=V(0,0,0),tung=(ds,anh)=>{phep.don();phep.tung(ds,{goc:PP(b),k:b.k,mieng:()=>m.momTG(),huong:()=>huongDen(m.momTG(),q.dau())},anh);};
      const no=()=>{trung?.();q.trung(v.k==='tai');sao(q.dau(),v.k==='tai'?20:10);},ve=()=>tu_(b,'dung','gang');
      if(v.ai==='be'){
        if(v.k==='hut')return man(.9,[[0,()=>{tu_(b,'dung','xin');q.cuoi=.8;}],[.7,ve]]);   /* trả lời sai: không ra đòn */
        if(v.k==='thu')return man(1.25,[[0,()=>{tu_(b,'ngoi','chuY');phep.don();phep.tung([['khien','khien',{n:18}]],{goc:PP(b),k:b.k,mieng:()=>m.momTG(),huong:()=>m.huongMom()},'#8af0c0');}],[.5,()=>{trung?.();}]]);
        if(v.k==='don')return man(1.75,[[0,()=>{tu_(b,'phun','gang');}],[.22,()=>{tung(DON[v.he],MAU_HE[v.he]);m.cuChi('keu',.9);}],[.92,no],[1.5,ve]]);
        const A=TAI[MAU[m.mau].tai],h=v.he||0;return man(3.1,[[0,()=>{tu_(b,'vui','gang');b.caoTo=calm?0:.45;hien('Bé '+ten(b)+' tung '+(A?A.ten:'đại chiêu'));}],[.35,()=>{tung(A?A.ds:DAI[h],A?A.anh:MAU_HE[h]);m.cuChi('keu',1.4);}],[1.7,()=>{loe.visible=false;no();}],[2.0,()=>{b.caoTo=0;sao(q.dau(),14);q.trung(true);}],[2.6,ve]]);}
      if(v.k==='gong')return man(1.15,[[0,()=>{q.gong=true;b.d.bieuCam('so');}],[.9,ve]]);
      if(v.k==='choang')return man(1.0,[[0,()=>{q.gong=false;q.trung(false);sao(q.dau(),8);}]]);
      if(v.k==='nghi')return man(.9,[[0,()=>{q.cuoi=.8;}]]);
      const manh=v.k==='manh',n=manh?26:14;return man(manh?1.9:1.55,[[0,()=>{q.gong=false;q.danh(manh);}],[.30,()=>{const g=q.g.position;phep.don();phep.tung([[DAN[q.loai][0],'phun',{v:4.6,n,T:1.0,g:.4,c:manh?1.7:1.1}]],{goc:g,k:.8,mieng:()=>q.mieng(),huong:()=>huongDen(q.mieng(),mat(b))},manh?'#ff5a3a':'#ffd0a0');}],[.95,()=>{trung?.();if(v.do){tu_(b,'ngoi','gang');b.hich=.6;}else bi(b,manh);}],[1.4,ve]]);},
    /* hết trận: 1 thắng, -1 thua */
    dauHet(kq){const d=dau_;if(!d||d.man)return Promise.resolve(false);const b=d.b,q=d.q;
      return kq>0?man(2.6,[[0,()=>{q.thua=0;q.trung(true);sao(q.dau(),20);}],[.7,()=>{sao(CHO_QUAI.clone().setY(1.6),16);be.forEach(c=>{c.d.bieuCam('hai');c.d.cuChi('keu',.9);tim(c);});tu_(b,'vui','hai');}],[1.5,()=>{sao(mat(b),16);}]])
        :man(2.2,[[0,()=>{q.cuoi=2;tu_(b,'buon','buon');}],[1.2,()=>{be.forEach(c=>{if(c!==b)c.d.bieuCam('xin');});}]]);},
    dauRa(kq){const d=dau_;if(!d)return;d.man?.ok(false);d.vao?.(false);dau_=null;d.q.huy();s.remove(d.bongQ);d.bongQ.geometry.dispose();d.bongQ.material.dispose();phep.don();d.b.caoTo=0;d.b.phong=1;cap();
      be.forEach((c,i)=>giao(c,kq>0?lam('vui',2.6,{bc:'hai',vay:2,nhin:camV,chay:nhun(.1+i*.08,3,.34),cu:[[.2,'keu',.8]]}):lam('ngoi',2.5,{bc:'hai',nhin:()=>mat(d.b),cu:[[.4+i*.1,'cham']]})));henTro=9;},
    get dangDau(){return !!dau_;},
    /* id: mã (bảng màu trong MAU) của quả trứng sẽ ra */
    lai(ia,ib,id){const a=be.find(b=>b.id===ia),b=be.find(b=>b.id===ib);if(no_||lai_||doi_||dau_||!a||!b||a===b||trungs.length>=6||be.some(b=>b.lon))return false;const [t,p]=PP(a).x<=PP(b).x?[a,b]:[b,a],kh=be.filter(c=>c!==a&&c!==b).sort((x,y)=>PP(x).x-PP(y).x),W_=(t.kTo+p.kTo)*.92;
      const ok=lenh(c=>{if(c===t||c===p){const sg=c===t?-1:1;return [di(sg*W_,1.75-.1,-sg*.62,true),{giu:true,neo:true,dau(b){this.g=0;b.d.diTo=0;b.d.tuThe('dung');b.d.bieuCam('hai');b.look=()=>x_()?GIUA.clone():mat(c===t?p:t);b.sanSang=true;},chay(){return (this.g+=1/60)>30;}}];}
        const i=kh.indexOf(c),xs=[[-1.9],[-1.95,1.95],[-1.95,-1.05,1.95],[-1.95,-1.05,1.05,1.95]][kh.length-1];return [di(xs[i],-.15,-xs[i]*.15,true),lam('ngoi',11,{bc:'chuY',vay:1.4,nhin:()=>GIUA.clone(),cu:[[3+i*.5,'keu',.6]]})];},999);if(!ok)return false;
      const x_=()=>lai_?.x>1;a.sanSang=b.sanSang=false;lai_={a:t,b:p,id,cho:0,x:0,ma:new T.Color(MAU[t.d.mau].than).lerp(new T.Color(MAU[t.d.mau].ngon),.4),mb:new T.Color(MAU[p.d.mau].than).lerp(new T.Color(MAU[p.d.mau].ngon),.4)};hien('Bé '+ten(t)+' và bé '+ten(p)+' lại gần nhau');return true;},
    /* bỏ qua đoạn bay cuộn: nhảy thẳng tới lúc trứng hiện ra */
    boQua(){const l=lai_;if(!l||l.t)return false;if(!l.t0){l.t0=1;l.R0=1;[l.a,l.b].forEach((b,i)=>{PP(b).x=i?1:-1;PP(b).z=1.5;});}l.x=XOAN;[l.a,l.b].forEach(b=>{b.cao=b.caoTo=0;b.d.g.rotation.x=0;b.d.tuThe('vui',12);});l.x=XOAN+1.4;return true;},
    get dangLai(){return !!lai_&&!lai_.t;},
    /* thay phụ kiện ngay trên người */
    mac(id,pk){const b=be.find(b=>b.id===id);if(!b)return;b.d.matDo(pk);if(!no_&&!lai_&&!dau_&&!b.lon){sao(mat(b),9);if(!tro&&!api.dangNgu)giao(b,lam('vui',2,{bc:'hai',vay:1.8,nhin:camV,cu:[[.2,'keu',.7]],chay:nhun(.1,2,.3)}));}},
    /* đổi cảnh chơi: nha, vuon, co, may */
    async canh(k){const cu=canhG;canhG=k;try{await sang(dem);return true;}catch(e){canhG=cu;throw e;}},
    /* đổi các bé đang ở trong phòng: ds như dau.be */
    async doiBay(ds){if(no_||lai_||doi_||dau_)return false;doi_=true;ketTro();
      try{const moi=ds.filter(q=>!be.some(b=>b.id===q.id)),rs=await Promise.all(moi.map(q=>taoRong(q.mau,q.gd,q.tien,q.pk)));
        veHang.filter(f=>moi.some(q=>q.id===f.b.id)).forEach(boBay);
        const ve=[];for(let i=be.length-1;i>=0;i--){const b=be[i];if(ds.some(q=>q.id===b.id))continue;if(b.loe)s.remove(b.loe);be.splice(i,1);if(calm){sao(mat(b),7);boRong(b.d);}else ve.push(b);}
        ve.forEach((b,i)=>bayVe(b,.25+i*.4));
        moi.forEach((q,i)=>{const b=themBe(rs[i],q.id,0,1,0);b.ten=q.ten||'';});if(!be.includes(chon))chon=be[0];cap();
        if(ve.length)hien(ve.length>1?'Các bé '+ve.map(ten).join(', ')+' bay về hang nghỉ':'Bé '+ten(ve[0])+' bay về hang nghỉ');else if(moi.length&&!calm)hien(moi.length>1?'Cả nhóm từ trong hang bay ra':'Bé '+(moi[0].ten||'')+' từ trong hang bay ra');
        const ngu=api.dangNgu,ngo=ve[0]||be.find(b=>moi.some(q=>q.id===b.id)),T_=2.6+.4*Math.max(ve.length,moi.length);
        if(!ngu)be.forEach(b=>{if(!moi.some(q=>q.id===b.id))giao(b,ngo&&!calm?lam('ngoi',T_,{bc:'hai',vay:1.7,nhin:()=>mat(ngo),cu:[[.4+Math.random(),'keu',.7]]}):null);});
        const tiep=b=>giao(b,ngu?lam('ngu',1e9,{bc:'ngu',vay:.25}):lam('vui',2,{bc:'hai',vay:2,nhin:camV,chay:nhun(.1,2,.3),cu:[[.2,'keu',.7]]}));
        if(moi.length){/* đáp xuống chỗ trống nhất, tránh các bé đang đứng */
          const cho=[],ban=be.filter(b=>!moi.some(q=>q.id===b.id)).map(b=>[PP(b).x,PP(b).z]);moi.forEach((q,i)=>{const b=be.find(b=>b.id===q.id);
            const xa=([x,z])=>Math.min(9,...ban.map(p=>Math.hypot(p[0]-x,p[1]-z))),ds_=[choNgoi(b),...CHO,[-.7,1.6],[.75,1.7],[0,1.2],[-1.35,1.3],[1.4,1.3]].filter(c=>Math.abs(c[0])<1.45),[x,z]=ban.length?ds_.reduce((m,c)=>xa(c)>xa(m)+.05?c:m):choNgoi(b);ban.push([x,z]);b.lonCham=false;
            if(calm){PP(b).set(x,CHAN,z);b.d.g.rotation.y=-x*.18;b.k=b.kTo*.5;sao(mat(b),9);tiep(b);return;}
            cho.push(new Promise(ok=>{let roi=false;const v=bayRa(x,z,i*.4+(ve.length?.6:0),()=>{if(!roi){roi=true;ok();}});b.k=.01;giao(b);v.dau(b);b.cur=v;
              /* màn hình bị che thì cảnh ngừng chạy: quá giờ thì cho đáp luôn, không để nút bấm bị khoá */
              const het=()=>{if(roi)return;if(!api.het&&be.includes(b)&&b.cur===v){v.xong(b);b.cur=null;}roi=true;ok();};setTimeout(het,1000*(BAY+VAO+i*.4+5));}).then(()=>{if(!api.het&&be.includes(b))tiep(b);}));});
          await Promise.all(cho);}
        henTro=5;return true;}
      finally{doi_=false;}},
    get dangBay(){return veHang.length;},
    get dangNo(){return !!(no_||lai_||doi_||dau_||be.some(b=>b.lon));},
    /* đổi giai đoạn / tiến độ của một bé */
    doi(id,gd,tien){const b=be.find(b=>b.id===id);if(!b||b.lon||no_||dau_)return Promise.resolve(false);if(gd===b.d.gd){b.d.goc0=lerp(...CO[gd+TU].k,clamp(tien,0,1));cap();return Promise.resolve(false);}
      const l=b.lon={x:0};if(!b.loe){b.loe=loe.clone();b.loe.material=loe.material.clone();s.add(b.loe);}ketTro();giao(b,lam('dung',9,{bc:'ve',nhin:camV,dau:()=>hien('Bé '+ten(b)+' sáng rực lên, sắp lớn')}));
      return taoRong(b.d.mau,gd,tien,b.d.pk).then(d=>{l.moi=d;return true;},e=>{console.warn(e);b.loe.visible=false;b.lon=null;S.onLoi?.();return false;});},
    lam(tu,giay,o,id){giao(id===undefined?chon:be.find(b=>b.id===id),lam(tu,giay,o));},
    diThu(id,x,z,nhanh){const b=be.find(b=>b.id===id);giao(b,di(x,z,1.4,nhanh));},
    hu0(p){hu.set(p,true);},
    step(dt){
      hu.update(dt);qua3.update(dt);
      if(tro){if(!tro.san){if(du(tro)){tro.san=true;tro.ai.forEach(b=>{b.w=b.v=0;});}}else tro.chay(dt);if(!tro)henTro=6+Math.random()*7;}
      else if(!no_&&!lai_&&!doi_&&!dau_&&!api.dangNgu&&S.vui>=28&&S.no>=25&&(henTro-=dt)<0){henTro=5;if(!be.some(b=>b.vuot>0||b.lon||b.cur?.giu))tuChoi();}
      for(const b of be)nhip(b,dt);tach(dt);laiBuoc(dt);hangBuoc(dt);dauBuoc(dt);phep.update(dt);canh_(dt);veDia(dt);
      if(qua.visible){const k=qua.an?0:1;qua.scale.setScalar(lerp(qua.scale.x,k,1-Math.exp(-dt*7)));if(qua.scale.x<.02&&!k)qua.visible=false;}
      /* chậu, bọt, bong bóng, giọt nước, chữ z */
      chau.k=lerp(chau.k,chau.to,1-Math.exp(-dt*(chau.to?11:8)));chau.g.visible=chau.k>.02;const ck=1.14*(chau.k0||.6);if(chau.g.visible)chau.g.scale.set(chau.k,chau.k,chau.k*.96).multiplyScalar(ck);chau.bong.scale.set(4.1*ck,3.7*ck,1);chau.bong.material.opacity=.6*chau.k;
      const bk=lerp(botDau.scale.x,bot?1:.001,1-Math.exp(-dt*6));botDau.scale.setScalar(bk);botDau.visible=bk>.02;if(bot&&botDau.parent!==chon.d.F)chon.d.F.add(botDau);botDau.position.y=1.5*(1-bk);
      if(bot&&Math.random()<dt*5)tha1(bbs,CH.clone().add(V((Math.random()-.5)*1.7,.6,(Math.random()-.2)*1.0)),V((Math.random()-.5)*.3,.55+Math.random()*.4,.1),2.4,.12+Math.random()*.20);
      for(const b of be)if(b.d.tu==='ngu'&&(b.henZ=(b.henZ??Math.random()*2)-dt)<0){b.henZ=2.2+Math.random();tha1(zs,mat(b).add(V(.2,.25,.2)),V(.18,.42,0),2.6,.42);}
      bbs.forEach(k=>{k.t+=dt;k.visible=k.t<k.T;if(k.visible){const e=k.t/k.T;k.position.copy(k.p).addScaledVector(k.v,k.t);k.position.x+=.12*Math.sin(k.t*2.6+k.c*30);k.scale.setScalar(k.c*Math.min(1,k.t*3)*(e>.95?1.25:1));k.material.opacity=e>.95?.4:.95;}});
      giots.forEach(k=>{k.t+=dt;k.visible=k.t<k.T;if(k.visible){k.position.copy(k.p).addScaledVector(k.v,k.t);k.position.y=Math.max(THAM,k.position.y-4.6*k.t*k.t);k.scale.setScalar(k.c);k.material.opacity=1-Math.pow(k.t/k.T,3);}});
      zs.forEach(k=>{k.t+=dt;k.visible=k.t<k.T;if(k.visible){const e=k.t/k.T;k.position.copy(k.p).addScaledVector(k.v,k.t);k.position.x+=.10*Math.sin(k.t*2.4);k.scale.setScalar(k.c*(.45+.55*e));k.material.opacity=Math.sin(PI*Math.min(1,e*1.02))*.95;}});
      tims.forEach(k=>{k.t+=dt;k.visible=k.t<1.5;if(k.visible){const e=k.t/1.5;k.position.copy(k.p).add(V(.18*Math.sin(k.t*5),e*1.2,0));k.scale.setScalar(.32*Math.min(1,k.t*5));k.material.opacity=1-e*e;}});
      saos.forEach(k=>{k.t+=dt;k.visible=k.t>0&&k.t<1.1;if(k.visible){const q=k.t;k.position.copy(k.p).addScaledVector(k.v,q*(1-.35*q));k.position.y-=1.1*q*q;k.scale.setScalar(k.c*Math.sin(PI*Math.min(1,q/1.1)));k.material.rotation=q*2;}});
      if(!calm||!bui.ok){bui.ok=true;const t=chon.d.t;bd.forEach((b,i)=>{bo.position.set(b[0]+.35*Math.sin(t*.21*b[4]+b[3]),b[1]+.30*Math.sin(t*.17*b[4]+b[3]*2),b[2]);bo.scale.setScalar((.6+.6*b[4])*(.55+.45*Math.sin(t*.8+b[3]*3)));bo.updateMatrix();bui.setMatrixAt(i,bo.matrix);});bui.instanceMatrix.needsUpdate=true;}
      bongDat();
      /* khung hình trượt mềm theo cả bầy; khi một bé diễn riêng thì theo bé đó */
      if(!held){const rieng=chau.to||bot||(chon.cur?.neo&&!chon.dangAn)||(viTri(chon)<Math.min(-1.4,choNgoi(chon)[0]-.5)&&!tro);const tb=be.reduce((q,b)=>q+PP(b).x,0)/be.length,tx=no_||lai_||dau_?0:veHang.length||doi_?.8:rieng?PP(chon).x*.9:be.length<3?tb:tb*.5;cx=lerp(cx,clamp(tx,-W.x,W.x),1-Math.exp(-dt*1.3));}
    },
    draw(){const c=clamp(cx,-W.x,W.x);cam.setViewOffset(W.fw,W.fh,(W.fw-W.w)/2+c*W.u,(W.fh-W.h)*.74,W.w,W.h);r.render(s,cam);},
  };
  const viTri=b=>PP(b).x;
  /* khung hình: cắt một phần của nền rộng; điện thoại thì khung trượt theo bầy rồng, kéo để nhìn sang hai bên */
  const W={x:0,w:1,h:1,fw:1,fh:1,u:1};let cx=0,held=false;
  const size=()=>{const b=canvas.parentElement,w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;r.setSize(w,h,false);W.w=w;W.h=h;W.fh=Math.max(h,w/TL)*1.27;W.fw=W.fh*TL;W.u=W.fh/(2*MAY.distanceTo(NHIN)*Math.tan(FOV*PI/360));W.x=(W.fw-w)/2/W.u;};
  const ro=new ResizeObserver(()=>{if(!api.het){size();api.draw();}});ro.observe(canvas.parentElement);
  /* chạm một bé = chọn và vuốt ve bé đó; kéo chỗ khác = nhìn quanh phòng */
  const tim2=(e)=>{const b=canvas.getBoundingClientRect(),u=(e.clientX-b.left)/b.width*2-1,v=1-(e.clientY-b.top)/b.height*2;let g=null,m=1;for(const c of be){const q=[mat(c),PP(c).clone().add(V(0,.75*c.k,0))].map(p=>p.project(cam));q.forEach((k,i)=>{const l=Math.hypot((k.x-u)*W.w/W.h,k.y-v)/((i?.36:.40)*c.k*1.15)-.12*PP(c).z*.3;if(l<m){m=l;g=c;}});}return g;};
  let id=null,px=0,tre=0;const ve=b=>{if(b!==chon){chon=b;S.onChon?.(b.id);}if(b.vuot<=0&&!api.dangNgu&&!dau_){hien('Bé '+ten(b)+' được vuốt ve, lim dim mắt');}if(b.cur&&b.d.tu==='buon')giao(b,lam('nam',4,{bc:'hai'}));b.vuot=1.5;const n=performance.now();if(n-tre>420){tre=n;them(0,1.5);tim(b);S.onDoi?.();}};
  const chamTrung=e=>{const b=canvas.getBoundingClientRect(),u=(e.clientX-b.left)/b.width*2-1,v=1-(e.clientY-b.top)/b.height*2;let g=null,m=.13;for(const t of trungs){const q=t.g.position.clone().add(V(0,.6,0)).project(cam),d=Math.hypot((q.x-u)*W.w/W.h,q.y-v);if(d<m){m=d;g=t;}}return g;};let nhan=null;
  canvas.addEventListener('pointerdown',e=>{if(id!==null)return;nhan={x:e.clientX,y:e.clientY};id=e.pointerId;px=e.clientX;held=true;try{canvas.setPointerCapture(id);}catch{}const b=tim2(e);if(b){api.dangVe=b;ve(b);}});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(api.dangVe){const b=tim2(e);if(b===api.dangVe)ve(b);}else{cx=clamp(cx-(e.clientX-px)/W.u,-W.x,W.x);}px=e.clientX;});
  const tha=e=>{if(e.pointerId===id){if(e.type==='pointerup'&&!api.dangVe&&nhan&&Math.hypot(e.clientX-nhan.x,e.clientY-nhan.y)<8){const t=chamTrung(e);if(t){t.lac=1;S.onTrung?.(t.i);}}id=null;held=false;api.dangVe=null;}};canvas.addEventListener('pointerup',tha);canvas.addEventListener('pointercancel',tha);
  canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ve(chon);}});
  let seen=true;const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;});io.observe(canvas);
  /* trả lại bộ nhớ đồ hoạ khi rời màn lâu hoặc tắt tính năng */
  api.huy=()=>{if(api.het)return;api.het=true;if(dau_){dau_.man?.ok(false);dau_.vao?.(false);}ro.disconnect();io.disconnect();s.traverse(o=>{o.geometry?.dispose();[].concat(o.material||[]).forEach(m=>{for(const k in m)if(m[k]?.isTexture)m[k].dispose();m.dispose();});});Object.values(NEN).forEach(n=>{n.anh.dispose();n.env.dispose();});pm.dispose();r.dispose();r.forceContextLoss();};
  /* vẽ khi đang nhìn thấy; đo nhịp vẽ, chậm hơn 50 hình/giây thì hạ mức nét. Hạ 2 mức mà không nhanh hơn
     (máy đang ở chế độ tiết kiệm pin, khoá 30 hình/giây) thì trả lại mức cũ và thôi đo. */
  /* từ mức 2 bóng đổ nhỏ hơn, từ mức 3 bóng chỉ vẽ lại mỗi hai hình */
  const datMuc=m=>{muc=m;r.setPixelRatio(dpr());size();const c=m>1?1024:1536,b=sun.shadow;if(b.mapSize.x!==c){b.mapSize.set(c,c);b.map?.dispose();b.map=null;}r.shadowMap.autoUpdate=m<3;r.shadowMap.needsUpdate=true;};
  api.chay=()=>{let last=0,muot=16.7,n=-30,tong=0,goc=0,mucGoc=muc,xong=false,chan=false;if(muc)datMuc(muc);
    const f=now=>{if(api.het)return;requestAnimationFrame(f);const dt=now-last;if(dt<10)return;last=now;   /* màn 120Hz vẽ 60 hình, màn 90Hz vẽ đủ 90 */
      if(document.hidden||!seen){n=-10;tong=0;if(!document.hidden&&(api.dangNo||dau_))api.step(Math.min(dt,50)/1000);return;}   /* cuộn đi chỗ khác thì thôi vẽ, nhưng việc đang dở (nở, lai, trận đấu) vẫn chạy tiếp */
      if(dt<200){muot=lerp(muot,Math.min(dt,50),.3);
        if(api.dangNo){n=-20;tong=0;}   /* đang nạp hình, lai, nở: chậm nhất thời, không tính */
        else if(!xong&&++n>0){tong+=dt;if(n>=45){const tb=tong/n;n=-8;tong=0;
          if(goc&&muc-mucGoc>=2&&tb>goc*.9){datMuc(mucGoc);xong=true;api.onMuc?.(muc);}
          else if(tb>20.5&&muc<MUC.length-1){if(!goc){goc=tb;mucGoc=muc;}datMuc(muc+1);api.onMuc?.(muc);}
          else if(tb<=20.5)goc=0;}}}
      if(muc>2&&(chan=!chan))r.shadowMap.needsUpdate=true;api.step(muot/1000);api.draw();};requestAnimationFrame(f);};
  qua3.bay(dau.qua||[]);await sang(dem);const ds=await Promise.all(dau.be.map(b=>taoRong(b.mau,b.gd,b.tien,b.pk)));
  dau.be.forEach((q,i)=>{const b=themBe(ds[i],q.id,0,1,0);b.viec=[lam('ngoi',2+Math.random()*3,{bc:i%2?'hai':'thuong',nhin:camV})];b.ten=q.ten||'';if(q.id===dau.chon)chon=b;});be.forEach(b=>{const [x,z]=choNgoi(b);PP(b).set(x,CHAN,z);b.d.g.rotation.y=-x*.18;});
  chon??=be[0];be.forEach(b=>b.k=b.kTo);henTro=4;size();hu.update(0);api.step(1/60);noiBay('ngồi nhìn bạn');
  /* vẽ thử một lần với mọi vật đang ẩn, để máy dựng sẵn hiệu ứng, sau này không khựng */
  {const an_=[],qt=new Quai(4,hinhMau());s.add(qt.g);   /* kèm một con quái, để vào trận không khựng */
   s.traverse(o=>{if(!o.visible&&!/Ngam$/.test(o.name)){an_.push(o);o.visible=true;}});api.draw();an_.forEach(o=>o.visible=false);qt.huy();}
  return api;
}
