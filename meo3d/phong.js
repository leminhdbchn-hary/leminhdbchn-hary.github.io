/* Căn phòng nuôi mèo: đồ vật, hũ xu, bát ăn và "bộ não" của mèo (màn Nuôi Mèo Xu, gọi từ nuoimeo.js). */
import * as T from './three-lite.js';
import {MEO,HU,XU,ANH_SANG} from './mo-hinh.js';
import {Meo,SANG,V,clamp,lerp,smooth} from './meo.js';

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

const BAT=V(3.05,.12,1.0),HUV=V(-3.25,.12,-.4),NEM=V(.6,0,-3.1);
/* máy quay phải khớp tools/3d/phong_that.py để mèo đứng đúng trên nền đã render */
const FOV=22,TL=2000/1050,MAY=V(0,4.9,19),NHIN=V(0,1.75,0);

/* mặt thảm trong ảnh nền (ngọn sợi len) và độ cao đặt mèo để bàn chân ấn nhẹ vào sợi */
const THAM=.14,CHAN=.095;
/* mức nét: [độ phân giải tối đa, tỉ lệ lớp lông] – tự hạ khi máy vẽ không kịp 50 hình/giây */
const MUC=[[2,1],[1.6,.85],[1.35,.7],[1.15,.55],[1,.42]];

export async function phong(canvas,dem,mucDau=0){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=1.25;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  let muc=clamp(mucDau,0,MUC.length-1);const dpr=()=>Math.min(devicePixelRatio||1,MUC[muc][0]);r.setPixelRatio(dpr());
  const s=new T.Scene(),cam=new T.PerspectiveCamera(FOV,TL,1,60);cam.position.copy(MAY);cam.lookAt(NHIN);
  /* nền: ảnh phòng render bằng Cycles; ánh sáng quanh phòng cũng lấy từ đó nên mèo ăn khớp với phòng */
  const pm=new T.PMREMGenerator(r),NEN={};
  async function nen(k){
    if(NEN[k])return NEN[k];const load=await new T.TextureLoader().loadAsync(new URL('phong-'+k+'.jpg',import.meta.url).href);load.colorSpace=T.SRGBColorSpace;load.generateMipmaps=false;load.minFilter=T.LinearFilter;
    const u=Uint8Array.from(atob(ANH_SANG[k]),c=>c.charCodeAt(0)),e=new T.DataTexture(new Uint16Array(u.buffer),128,64,T.RGBAFormat,T.HalfFloatType);e.mapping=T.EquirectangularReflectionMapping;e.magFilter=e.minFilter=T.LinearFilter;e.needsUpdate=true;
    return NEN[k]={anh:load,env:pm.fromEquirectangular(e).texture};
  }
  const nenM=new T.MeshBasicMaterial({toneMapped:false,depthWrite:false,depthTest:false}),nenV=new T.Mesh(new T.PlaneGeometry(1,1),nenM);
  {const d=40,h=2*d*Math.tan(FOV*PI/360);nenV.scale.set(h*TL,h,1);nenV.position.copy(MAY).add(NHIN.clone().sub(MAY).setLength(d));nenV.quaternion.copy(cam.quaternion);nenV.renderOrder=-10;nenV.frustumCulled=false;s.add(nenV);}
  /* nắng từ cửa sổ bên trái, trùng hướng với nền */
  const sun=new T.DirectionalLight('#fff',1);sun.position.set(-8,7.4,2.6);sun.target.position.set(0,0,-.2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:6,bottom:-5,near:1,far:24});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.05;sun.shadow.radius=6;s.add(sun,sun.target);
  const bong=new T.Mesh(new T.PlaneGeometry(30,20),new T.ShadowMaterial({color:'#1a0f08',opacity:.34,depthWrite:false}));bong.rotation.x=-PI/2;bong.position.y=THAM;bong.receiveShadow=true;s.add(bong);
  /* bóng tiếp xúc mềm dưới bụng, bàn chân và đồ vật */
  const mem=canvasTex(128,128,g=>{const d=g.createRadialGradient(64,64,4,64,64,64);d.addColorStop(0,'rgba(18,10,5,1)');d.addColorStop(.45,'rgba(18,10,5,.5)');d.addColorStop(1,'rgba(18,10,5,0)');g.fillStyle=d;g.fillRect(0,0,128,128);});
  const dom=(x,z,w,h,o)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mem,transparent:true,opacity:o,depthWrite:false,toneMapped:false}));m.rotation.x=-PI/2;m.position.set(x,THAM+.004,z);m.scale.set(w,h,1);m.renderOrder=-5;s.add(m);return m;};
  dom(BAT.x,BAT.z,2.0,1.7,.55);dom(HUV.x,HUV.z,3.3,2.6,.6);const bMeo=dom(0,0,2,4,.5),bChan=[0,1,2,3].map(()=>dom(0,0,.62,.62,.55));
  /* nệm nằm sẵn trong ảnh nền: dựng khối vô hình đúng chỗ để che chân mèo và hứng bóng */
  {const g1=new T.TorusGeometry(1.95,.36,16,64);g1.rotateX(PI/2);const g2=new T.SphereGeometry(1.85,40,20);
    for(const [g,y,k] of [[g1,.34,[1.05,.9,.84]],[g2,.20,[1.02,.13,.82]]])for(const m of [new T.MeshBasicMaterial({colorWrite:false}),new T.ShadowMaterial({color:'#1a0f08',opacity:.34,depthWrite:false})]){
      const o=new T.Mesh(g,m);o.position.set(.6,y,-3.3);o.scale.set(...k);o.renderOrder=m.colorWrite?-6:-9;o.receiveShadow=m.colorWrite;s.add(o);}}
  /* bát ăn */
  /* đĩa nông: mõm mèo cúi xuống ăn không chạm vành */
  const bat=new T.Group(),pr=[[.0,.0],[.64,.0],[.74,.05],[.78,.11],[.74,.125],[.66,.075],[0,.06]].map(p=>new T.Vector2(...p));bat.add(mesh(new T.LatheGeometry(pr,64),M('#d9d6cf',.22,{side:T.DoubleSide})),mesh(new T.TorusGeometry(.765,.022,10,64),M('#8a5a3f',.45),0,.112,0));bat.children[1].rotation.x=PI/2;
  bat.position.copy(BAT);s.add(bat);
  /* đĩa cá: cá rơi vào bát, mèo đớp ngắn dần, còn lại bộ xương */
  const ca=new T.Group(),thit=new T.Group(),xuong=new T.Group();{
    const than=M('#6fa8cf',.34,{metalness:.25}),bung=M('#dceaf2',.3),vay=M('#4d86ad',.4,{side:T.DoubleSide}),den=M('#10202c',.2),trang=M('#f4ecdc',.6),cot=M('#b8955c',.6);
    const bau=(m,sx,sy,sz,x=0,y=0,z=0)=>{const o=mesh(new T.SphereGeometry(1,28,18),m,x,y,z);o.scale.set(sx,sy,sz);return o;};
    const duoi=new T.Shape();duoi.moveTo(0,0);duoi.lineTo(-.20,.15);duoi.quadraticCurveTo(-.13,0,-.20,-.15);duoi.lineTo(0,0);
    const vd=new T.ExtrudeGeometry(duoi,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});vd.rotateX(PI/2);
    thit.add(bau(than,.27,.075,.14),bau(bung,.24,.065,.11,.015,-.018,0),mesh(vd,vay,-.23,.01,0),bau(vay,.09,.02,.045,-.02,.072,0),bau(trang,.032,.022,.032,.17,.062,.045),bau(den,.017,.015,.017,.176,.08,.047));
    const que=(x,l,ry)=>{const o=mesh(new T.CylinderGeometry(.012,.012,l,6),cot,x,0,0);o.rotation.set(PI/2,0,0);o.rotateZ(ry);return o;};
    const song=mesh(new T.CylinderGeometry(.015,.015,.40,8),cot);song.rotation.z=PI/2;xuong.add(song,que(-.09,.14,0),que(0,.17,0),que(.09,.13,0),bau(cot,.07,.028,.06,.22,0,0),mesh(vd,cot,-.19,0,0));
    ca.add(thit,xuong);ca.position.copy(BAT).add(V(0,.15,0));ca.scale.setScalar(1.55);ca.rotation.y=-.55;ca.visible=false;s.add(ca);}
  /* hũ xu và mèo */
  const [hg,mg]=await Promise.all([load(HU),load(MEO)]);
  const hu=new Hu(hg);hu.g.position.copy(HUV);hu.g.scale.setScalar(1.75);s.add(hu.g);
  const meo=new Meo(mg);meo.g.position.set(-.1,0,0);meo.g.rotation.y=.35;s.add(meo.g);
  /* tim bay */
  const timT=canvasTex(64,64,g=>{g.fillStyle='#ef5b6c';g.beginPath();g.moveTo(32,56);g.bezierCurveTo(-8,28,12,2,32,20);g.bezierCurveTo(52,2,72,28,32,56);g.fill();});
  const tims=[...Array(8)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map:timT,transparent:true,depthWrite:false}));k.visible=false;k.t=9;s.add(k);return k;});
  const tim=()=>{const k=tims.find(k=>k.t>1.5);if(k){k.t=0;k.p=meo.dauTG().add(V((Math.random()-.5)*.9,.7,.4));}};

  /* sao vàng bung ra khi có tiền */
  const saoT=canvasTex(64,64,g=>{g.translate(32,32);g.fillStyle='#ffd45a';g.beginPath();for(let i=0;i<8;i++){const q=i%2?9:29,a=i*PI/4;g.lineTo(Math.sin(a)*q,-Math.cos(a)*q);}g.fill();g.fillStyle='#fff6d0';g.beginPath();g.arc(0,0,7,0,7);g.fill();});
  const saos=[...Array(16)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map:saoT,transparent:true,depthWrite:false,toneMapped:false}));k.visible=false;k.t=9;s.add(k);return k;});
  const sao=(p,n=12)=>{let i=0;for(const k of saos){if(i>=n)break;const a=i/n*PI*2+Math.random()*.4,v=1.5+Math.random()*1.3;k.t=-i*.02;k.p=p.clone();k.v=V(Math.cos(a)*v,1.2+Math.sin(a)*v,.4);k.c=.20+Math.random()*.22;i++;}};
  /* bụi li ti bay trong nắng */
  const bn=46,bui=new T.InstancedMesh(new T.CircleGeometry(.013,8),new T.MeshBasicMaterial({color:'#fff1cf',transparent:true,opacity:.55,depthWrite:false,toneMapped:false}),bn);bui.frustumCulled=false;s.add(bui);const bd=[...Array(bn)].map(()=>[Math.random()*11-5.5,Math.random()*4.6+.3,Math.random()*5-2.5,Math.random()*9,.5+Math.random()]),bo=new T.Object3D();bo.quaternion.copy(cam.quaternion);
  /* chậu tắm: hiện ra khi bấm Tắm; bọt xà phòng, bong bóng, giọt nước */
  const chau={g:new T.Group(),k:0,to:0},CH=V(.15,THAM,.55);chau.g.name='chau';{
    const vien=[[0,.02],[1.24,.02],[1.34,.07],[1.50,.62],[1.58,.68],[1.60,.74],[1.55,.79],[1.47,.76],[1.42,.68],[1.30,.14],[0,.12]].map(p=>new T.Vector2(...p));
    chau.g.add(mesh(new T.LatheGeometry(vien,72),M('#8fc7bd',.32,{side:T.DoubleSide})),mesh(new T.CylinderGeometry(1.43,1.43,.02,64),M('#f2f8f7',.35),0,.55,0,false));
    const bb=new T.InstancedMesh(new T.SphereGeometry(1,14,10),M('#ffffff',.55),84),o=new T.Object3D();bb.receiveShadow=true;
    for(let i=0;i<84;i++){const a=i*2.4,q=.40+.76*Math.sqrt((i+.5)/84),k=.10+.13*Math.abs(Math.sin(i*5.1));o.position.set(Math.cos(a)*q,.56+.05*Math.sin(i*3.3),Math.sin(a)*q);o.scale.set(k,k*.8,k);o.updateMatrix();bb.setMatrixAt(i,o.matrix);}
    chau.g.add(bb);chau.g.position.copy(CH);chau.g.visible=false;s.add(chau.g);chau.bong=dom(CH.x,CH.z,4.1,3.7,0);}
  const botDau=new T.Group();for(const [x,y,z,k] of [[.02,.05,.10,.19],[-.20,-.01,.10,.15],[.22,0,.08,.16],[.10,.20,.04,.13],[-.10,.17,.05,.12]]){const m=mesh(new T.SphereGeometry(k,18,14),M('#ffffff',.55),x,y,z,false);m.position.add(meo.Mam.position);botDau.add(m);}botDau.visible=false;meo.B.dau.add(botDau);
  const bbT=canvasTex(96,96,g=>{const d=g.createRadialGradient(48,48,22,48,48,45);d.addColorStop(0,'rgba(255,255,255,.04)');d.addColorStop(.8,'rgba(190,232,255,.28)');d.addColorStop(.95,'rgba(255,214,240,.75)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,96,96);g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(34,30,8,5,-.7,0,7);g.fill();});
  const giotT=canvasTex(32,32,g=>{const d=g.createRadialGradient(13,12,1,16,16,14);d.addColorStop(0,'#ffffff');d.addColorStop(.5,'rgba(176,224,250,.95)');d.addColorStop(1,'rgba(120,190,235,0)');g.fillStyle=d;g.fillRect(0,0,32,32);});
  const zT=canvasTex(64,64,g=>{g.font='bold 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='rgba(60,45,80,.55)';g.strokeText('z',32,30);g.fillStyle='#fff';g.fillText('z',32,30);});
  const dan=(map,n)=>[...Array(n)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));k.visible=false;k.t=9;k.T=1;s.add(k);return k;}),bbs=dan(bbT,16),giots=dan(giotT,28),zs=dan(zT,4);zs.forEach(k=>k.material.depthTest=false);
  const tha1=(ds,p,v,T_,c)=>{const k=ds.find(k=>k.t>=k.T);if(k){k.t=0;k.T=T_;k.p=p;k.v=v;k.c=c;}};
  const te=(n,y,m)=>{for(let i=0;i<n;i++){const a=Math.random()*PI*2,q=m*(.6+Math.random()*.7);tha1(giots,meo.g.position.clone().add(V(Math.cos(a)*.7,y+Math.random()*.6,Math.sin(a)*.7)),V(Math.cos(a)*q,1.6+Math.random()*1.9,Math.sin(a)*q),.75,.07+Math.random()*.09);}};
  let bot=0,phun=0,henZ=0;
  async function sang(d){dem=d;const k=d?'dem':'ngay',n=await nen(k);if(d!==dem)return;nenM.map=n.anh;nenM.needsUpdate=true;s.environment=n.env;s.environmentIntensity=d?1.05:1.0;
    sun.color.set(d?'#ffc890':'#ffdcb4');sun.intensity=d?1.5:2.55;SANG.value=d?.8:1;sun.position.set(...(d?[5,9.5,5]:[-8,7.4,2.6]));bong.material.opacity=d?.30:.36;}
  await sang(dem);

  /* ---------- Bộ não: hàng đợi việc; rảnh thì tự chọn việc theo no/vui ---------- */
  const S={no:62,vui:70,tien:0,tt:'',onTT:null};let dangVuot=false,viec=[],cur=null,ranh=1.2,nhanRoi=0,vuot=0,look=null;
  const noi=t=>{if(t!==S.tt){S.tt=t;S.onTT?.(t);}};
  const di=(x,z,yaw,nhanh)=>({la:'di',dau(){this.g=0;meo.bieuCam(nhanh?'chuY':'thuong');meo.tuThe(nhanh?'vui':'dung');},chay(dt){
    this.g+=dt;if(this.g<.35)return;const p=meo.g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),a=meo.g.rotation,near=d<.12||this.toi;if(near)this.toi=true;
    let w=(near?yaw:Math.atan2(dx,dz))-a.y;w=Math.atan2(Math.sin(w),Math.cos(w));this.w=lerp(this.w||0,clamp(w*5,-3.2,3.2),1-Math.exp(-dt*9));const turn=this.w;a.y+=turn*dt;
    const v=near?0:(nhanh?2.5:1.6)*clamp(1.15-Math.abs(w)*.8,.12,1)*clamp(d/.5,.35,1);this.v=lerp(this.v||0,v,1-Math.exp(-dt*7));p.x+=Math.sin(a.y)*this.v*dt;p.z+=Math.cos(a.y)*this.v*dt;
    if(!near&&d<.9&&Math.abs(w)>.5){p.x+=dx/d*dt*.9;p.z+=dz/d*dt*.9;}
    p.z=Math.max(p.z,-.2);   /* mép trước nệm: đi bộ không lấn vào, muốn lên thì nhảy */
    meo.diTo=clamp(Math.max(this.v/1.35,Math.abs(turn)*.22),0,1);meo.nhip=Math.max(.9,this.v/.74);look=null;
    if((near&&Math.abs(w)<.06&&Math.abs(turn)<.5)||this.g>9){meo.diTo=0;return true;}}});
  const lam=(tu,giay,o={})=>({giu:o.giu,bc:o.bc||'thuong',dau(){this.t=0;this.moc=0;meo.diTo=0;meo.tuThe(tu,o.nhanh);meo.bieuCam(this.bc);meo.vay=o.vay??1;look=o.nhin??null;o.dau?.();},chay(dt){this.t+=dt;
    /* cử chỉ theo mốc giây: [[1.2,'keu'],...] */
    const c=o.cu?.[this.moc];if(c&&this.t>=c[0]){this.moc++;if(c[1]==='rua')meo.ruaTo=1;else if(c[1]==='thoi')meo.ruaTo=0;else if(c[1][0]==='='){this.bc=c[1].slice(1);meo.bieuCam(this.bc);}else meo.cuChi(...c.slice(1));}
    o.chay?.(this.t,dt);if(this.t>=giay){meo.gioTo=0;meo.nhayBat=false;meo.ruaTo=0;meo.lac=0;o.cuoi?.();return true;}}});
  let cao=0;
  const giao=(...v)=>{api.ban=true;meo.diTo=0;meo.gioTo=0;meo.nhayBat=false;meo.ruaTo=0;meo.lac=0;meo.act=null;an=0;chau.to=0;bot=0;api.dangNgu=false;viec=v;if(!cur?.nhayNem)cur=null;nhanRoi=0;};
  const camV=()=>cam.position.clone();
  /* n cú nhún: lấy đà dưới đất rồi bay theo đường parabol */
  const bay=u=>{const v=(u-.28)/.72;return v>0&&v<1?4*v*(1-v):0;};
  const nhun=(tu,n)=>t=>{const x=(t-tu)/.6,c=!calm&&x>0&&x<n;meo.nhayBat=c;if(c)meo.nhay=.40*bay(x%1);};
  /* nệm: CUA = chỗ đứng trước nệm, NAM = chỗ nằm, CAO = mặt nệm. Vành nệm cao hơn chân mèo nên chỉ lên xuống bằng cú nhảy */
  const CUA={x:NEM.x+.1,z:-.05},NAM={x:NEM.x+.35,z:-3.25,a:-1.3},CAO=.30;let trenNem=false;
  const gocGan=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const nhayNem=len=>({giu:true,nhayNem:true,bc:'chuY',dau(){this.t=0;const p=meo.g.position;this.x=p.x;this.z=p.z;this.a=meo.g.rotation.y;this.c0=cao;this.cao=cao;const d=len?NAM:CUA;this.d=d;this.huong=Math.atan2(d.x-p.x,d.z-p.z);this.cuoi=len?NAM.a:this.huong;meo.diTo=0;meo.tuThe('dung');meo.bieuCam('chuY');look=null;},
    chay(dt){this.t+=dt;const u=clamp(this.t/1.15,0,1),v=clamp((u-.28)/.72,0,1),p=meo.g.position,d=this.d;
      meo.g.rotation.y=u<.28?this.a+gocGan(this.a,this.huong)*smooth(u/.28):this.huong+gocGan(this.huong,this.cuoi)*smooth(v);
      p.x=lerp(this.x,d.x,v);p.z=lerp(this.z,d.z,v);this.cao=lerp(this.c0,len?CAO:0,smooth(v));
      meo.nhayBat=v>0&&v<1;if(meo.nhayBat)meo.nhay=1.25*4*v*(1-v);
      if(u>=1){trenNem=len;meo.nhayBat=false;return true;}}});
  const leNem=()=>trenNem?[]:[di(CUA.x,CUA.z,PI),nhayNem(true)];
  const denBat=()=>di(BAT.x-1.62,BAT.z-.98,1.03),denHu=n=>di(HUV.x+(n?3.3:3.9),HUV.z+.65,n?-.62:-1.0,n),huNhin=()=>HUV.clone().setY(1.9);
  function tuChon(){
    nhanRoi++;const x=Math.random();
    const ngu=[...leNem(),lam('nam',3.6,{bc:'hai',dau:()=>noi('buồn ngủ, ngáp dài'),cu:[[.4,'ngap']]}),lam('ngu',15,{bc:'ngu',vay:.25,dau:()=>noi('ngủ trên nệm')})];
    if(S.no<25)return [denBat(),lam('ngoi',6,{bc:'xin',nhin:camV,vay:1.3,dau:()=>noi('đói rồi, ngồi kêu bên bát'),cu:[[.8,'keu'],[2.6,'keu',1.2],[4.6,'liem',1.25]]})];
    if(S.vui<28)return [lam('buon',7,{bc:'buon',vay:.3,nhin:camV,dau:()=>noi('nằm bẹp, đang buồn'),cu:[[3,'cham']]})];
    if(nhanRoi>3&&x<.6)return ngu;
    if(x<.25)return [lam('ngoi',7,{nhin:camV,dau:()=>noi('ngồi nhìn bạn'),cu:[[1.5,'cham'],[4.6,'cham']]})];
    if(x<.45)return [lam('ngoi',7.4,{bc:'hai',vay:.6,dau:()=>noi('liếm chân rửa mặt'),cu:[[.3,'rua'],[6.6,'thoi']]})];
    if(x<.68)return [di(-.2+Math.random()*1.2,.35+Math.random()*.8,-.7+Math.random()*1.4),lam('nam',8,{bc:'hai',nhin:camV,dau:()=>noi('nằm nghỉ'),cu:[[2,'cham'],[4.6,'ngap']]})];
    return [di(.7,.5,-.8),lam('ngoi',4.5,{bc:'chuY',nhin:()=>V(2.5*Math.sin(meo.t*1.1),3.2+1.2*Math.sin(meo.t*2.3),3),vay:1.6,dau:()=>noi('ngó theo con bướm ngoài cửa sổ')})];
  }
  const them=(no,vui)=>{S.no=clamp(S.no+no,0,100);S.vui=clamp(S.vui+vui,0,100);};
  let roi=0,an=0,daAn=0,doi=1;
  const api={ban:false,S,hu,meo,sang,r,cam,scene:s,
    ghi(){them(18,4);giao(lam('ngoi',.55,{bc:'chuY',nhin:()=>BAT.clone().setY(.6)}),denBat(),lam('an',7.6,{bc:'an',vay:.5,nhin:camV,dau:()=>{noi('đang ăn cá');an=1;},cuoi:()=>{an=0;}}),lam('ngoi',9,{bc:'hai',nhin:camV,dau:()=>noi('ăn xong, liếm mép rồi rửa mặt'),cu:[[.3,'liem',1.9],[2.5,'rua'],[7.6,'thoi'],[7.9,'cham',1]]}));roi=0;daAn=0;doi=1;ca.visible=true;thit.visible=true;xuong.visible=false;thit.scale.set(1,1,1);thit.position.set(0,0,0);noi('ngửi thấy mùi cá, chạy lại bát');},
    luong(){them(0,22);giao(lam('dung',.9,{bc:'chuY',vay:.3,nhin:camV,nhanh:12,dau:()=>noi('vểnh tai nghe ngóng')}),lam('vui',2.0,{bc:'hai',vay:2.2,nhin:camV,dau:()=>{noi('nhảy cẫng lên vì có tiền về');sao(meo.dauTG(),14);},cu:[[.1,'keu',1.4]],chay:nhun(.2,3)}),di(1.0,1.0,.2,true),lam('vui',4.2,{bc:'hai',vay:1.7,nhin:camV,dau:()=>{noi('quấn quýt đòi vuốt ve');tim();},cu:[[.5,'cham',1.6],[2.6,'keu',.7]],chay:t=>{meo.nghiengTo=.22*Math.sin(t*1.9);}}));},
    chiLon(){them(-4,-34);giao(lam('giat',1.5,{bc:'so',nhin:camV,vay:.15,nhanh:20,dau:()=>noi('giật mình, xù lông')}),di(.2,.5,.55),lam('buon',9,{bc:'buon',vay:.2,nhin:camV,dau:()=>noi('cụp tai, nằm bẹp xuống'),cu:[[2.6,'cham',2.4],[6,'keu',.6]]}));},
    hu_(p,vao,to){
      noi(vao?'chạy lại hũ xu':'lò dò lại hũ xu');if(vao){them(0,to?20:11);giao(denHu(true),lam('ngoi',.5,{bc:'chuY',nhin:huNhin}),lam('ngoi',to?4.2:3.4,{bc:'chuY',vay:1.8,nhin:()=>huNhin().setY(2.4+1.1*Math.sin(performance.now()/260)).lerp(cam.position,.34),dau:()=>{hu.set(p);noi('nhìn xu rơi vào hũ');},chay:t=>{meo.gioTo=t>1&&t<3?1:0;}}),lam('vui',3.4,{bc:'hai',vay:2,nhin:camV,chay:nhun(.2,p>=1?4:2),dau:()=>{noi(p>=1?'mừng rỡ vì hũ đầy':'khoái chí bên hũ xu');tim();sao(HUV.clone().setY(2.5),p>=1?16:10);},cu:[[.2,'keu',.8],[1.5,'cham',1.5]]}));}
      else{them(0,to?-30:-12);giao(denHu(false),lam('ngoi',to?2.6:2,{bc:'so',nhin:()=>huNhin().setY(3.2),dau:()=>{hu.set(p);noi('ngơ ngác nhìn xu bay đi');},cu:[[1,'=xin']]}),lam('buon',to?7:4.5,{bc:'buon',vay:.2,nhin:huNhin,dau:()=>noi('buồn xo bên hũ vơi'),cu:[[1.8,'cham',2.2]]}));}
      },
    /* Tắm: chậu hiện ra khi mèo nhảy lên, ngồi trong bọt, nhảy ra rồi giũ lông */
    tam(){them(0,8);let roi=false,ra=false;const nhay=(t,v)=>{const x=t/.95;meo.nhayBat=x<1;if(x<1)meo.nhay=v*bay(x);};
      giao(di(CH.x,CH.z-.1,.12),lam('dung',.6,{bc:'chuY',nhin:camV,dau:()=>noi('nghe tiếng nước'),cu:[[.1,'keu',.7]]}),
        lam('tam',1.3,{giu:true,bc:'chuY',nhin:camV,dau:()=>noi('nhảy vào chậu tắm'),chay:t=>{nhay(t,.95);if(t>.36)chau.to=1;if(t>.86&&!roi){roi=true;bot=1;te(18,.5,1.7);}}}),
        lam('tam',8.5,{bc:'ve',vay:.5,nhin:camV,dau:()=>{bot=1;noi('ngâm mình trong bọt xà phòng');},cu:[[2.6,'=hai'],[2.9,'keu',.9],[4.4,'=ve'],[7,'=hai']],chay:t=>{meo.nghiengTo=.13*Math.sin(t*1.7);}}),
        lam('dung',1.2,{giu:true,bc:'chuY',nhin:camV,dau:()=>noi('nhảy ra khỏi chậu'),chay:t=>{nhay(t,.95);if(t>.34){chau.to=0;bot=0;}if(t>.3&&!ra){ra=true;te(12,.6,1.5);}}}),
        lam('dung',1.7,{giu:true,bc:'ve',vay:2,dau:()=>noi('giũ lông cho khô'),chay:(t,dt)=>{meo.lac=smooth(clamp(t/.3,0,1))*smooth(clamp((1.6-t)/.5,0,1));if(meo.lac>.5&&(phun-=dt)<0){phun=.09;te(3,1.1,2.1);}}}),
        lam('vui',3.4,{bc:'hai',vay:1.8,nhin:camV,dau:()=>{noi('thơm tho, sạch bong');sao(meo.dauTG(),12);tim();},cu:[[.4,'cham',1.5],[2.2,'keu',.7]]}));},
    ngu(){giao(...leNem(),lam('nam',3.6,{bc:'hai',dau:()=>noi('buồn ngủ, ngáp dài'),cu:[[.4,'ngap']]}),lam('ngu',120,{bc:'ngu',vay:.25,dau:()=>noi('ngủ ngon trên nệm'),cuoi:()=>{api.dangNgu=false;S.onDoi2?.();}}));api.dangNgu=true;},
    day(){giao(lam('nam',3.2,{bc:'hai',dau:()=>noi('thức dậy, ngáp một cái'),cu:[[.2,'ngap']]}),di(.1,.2,.2),lam('ngoi',5,{bc:'hai',nhin:camV,dau:()=>noi('tỉnh táo, ngồi nhìn bạn'),cu:[[1,'cham']]}));},
    lam(tu,giay,o){giao(lam(tu,giay,o));},
    hu0(p){hu.set(p,true);},
    ngay(){them(-32,-16);giao();noi(S.no<25?'đói meo':'chờ bạn ghi sổ');ranh=.3;},
    step(dt){
      hu.update(dt);
      if(!cur&&viec.length){cur=viec.shift();if(cur.la==='di'&&trenNem){viec.unshift(cur);cur=nhayNem(false);}cur.dau();}
      if(vuot>0&&!cur?.giu){vuot-=dt;dangVuot=true;meo.bieuCam('ve');meo.nghiengTo=.24*Math.sin(meo.t*2.1);meo.gat-=dt*.7;}
      else{meo.nghiengTo=0;if(dangVuot){dangVuot=false;meo.bieuCam(cur?.bc||'hai');}
        if(cur){if(cur.chay(dt)){cur=null;ranh=viec.length?0:.8+Math.random()*1.5;if(!viec.length)api.ban=false;}}else if((ranh-=dt)<0){api.ban=false;viec=tuChon();}}
      if(!meo.nhayBat)meo.nhay=Math.max(0,meo.nhay-dt*3);
      /* chậu, bọt, bong bóng, giọt nước, chữ z */
      chau.k=lerp(chau.k,chau.to,1-Math.exp(-dt*(chau.to?11:8)));chau.g.visible=chau.k>.02;if(chau.g.visible)chau.g.scale.set(chau.k,chau.k,chau.k*.96);chau.bong.material.opacity=.6*chau.k;
      const bk=lerp(botDau.scale.x,bot?1:.001,1-Math.exp(-dt*6));botDau.scale.setScalar(bk);botDau.visible=bk>.02;botDau.position.y=meo.Mam.position.y*(1-bk);
      if(bot&&Math.random()<dt*5)tha1(bbs,CH.clone().add(V((Math.random()-.5)*2.4,.8,(Math.random()-.2)*1.4)),V((Math.random()-.5)*.3,.55+Math.random()*.4,.1),2.4,.16+Math.random()*.26);
      if(meo.tu==='ngu'&&!cur?.giu&&(henZ-=dt)<0){henZ=1.3;tha1(zs,meo.dauTG().add(V(.35,.25,.2)),V(.22,.5,0),2.8,.6);}
      bbs.forEach(k=>{k.t+=dt;k.visible=k.t<k.T;if(k.visible){const e=k.t/k.T;k.position.copy(k.p).addScaledVector(k.v,k.t);k.position.x+=.12*Math.sin(k.t*2.6+k.c*30);k.scale.setScalar(k.c*Math.min(1,k.t*3)*(e>.95?1.25:1));k.material.opacity=e>.95?.4:.95;}});
      giots.forEach(k=>{k.t+=dt;k.visible=k.t<k.T;if(k.visible){k.position.copy(k.p).addScaledVector(k.v,k.t);k.position.y=Math.max(THAM,k.position.y-4.6*k.t*k.t);k.scale.setScalar(k.c);k.material.opacity=1-Math.pow(k.t/k.T,3);}});
      zs.forEach(k=>{k.t+=dt;k.visible=k.t<k.T;if(k.visible){const e=k.t/k.T;k.position.copy(k.p).addScaledVector(k.v,k.t);k.position.x+=.10*Math.sin(k.t*2.4);k.scale.setScalar(k.c*(.45+.55*e));k.material.opacity=Math.sin(PI*Math.min(1,e*1.02))*.95;}});
      cao=cur?.nhayNem?cur.cao:lerp(cao,trenNem?CAO:0,1-Math.exp(-dt*5));meo.g.position.y=CHAN+cao;const n=typeof look==='function'?look():look;meo.nhin=n;meo.update(dt);
      /* cá rơi vào bát, nảy một cái; bị đớp từng miếng ngắn dần rồi còn xương */
      if(ca.visible){if(roi<1){roi=Math.min(1,roi+dt*1.3);const h=roi<.7?2.2*(1-Math.pow(roi/.7,2)):.16*Math.sin(PI*(roi-.7)/.3);ca.position.y=BAT.y+.15+h;ca.rotation.z=(1-roi)*2.5;}
        if(an>0&&meo.dop)daAn+=dt*.42;const bite=Math.min(3,Math.floor(daAn*3.4)),dai=[1,.72,.46,0][bite];doi=lerp(doi,dai,1-Math.exp(-dt*12));
        if(bite<3){thit.scale.x=doi;thit.position.x=-.20*(1-doi);}else{thit.visible=false;xuong.visible=true;}}
      tims.forEach(k=>{k.t+=dt;k.visible=k.t<1.5;if(k.visible){const e=k.t/1.5;k.position.copy(k.p).add(V(.18*Math.sin(k.t*5),e*1.5,0));k.scale.setScalar(.42*Math.min(1,k.t*5));k.material.opacity=1-e*e;}});
      saos.forEach(k=>{k.t+=dt;k.visible=k.t>0&&k.t<1.1;if(k.visible){const q=k.t;k.position.copy(k.p).addScaledVector(k.v,q*(1-.35*q));k.position.y-=1.1*q*q;k.scale.setScalar(k.c*Math.sin(PI*Math.min(1,q/1.1)));k.material.rotation=q*2;}});
      if(!calm||!bui.ok){bui.ok=true;const t=meo.t;bd.forEach((b,i)=>{bo.position.set(b[0]+.35*Math.sin(t*.21*b[4]+b[3]),b[1]+.30*Math.sin(t*.17*b[4]+b[3]*2),b[2]);bo.scale.setScalar((.6+.6*b[4])*(.55+.45*Math.sin(t*.8+b[3]*3)));bo.updateMatrix();bui.setMatrixAt(i,bo.matrix);});bui.instanceMatrix.needsUpdate=true;}
      /* nhún: bẹp khi chạm đất, dài ra khi bật lên */
      {const v=(meo.nhay-(meo.nhayC||0))/Math.max(dt,.001);meo.nhayC=meo.nhay;const k=meo.nhayBat?(meo.nhay<.06?-.09:clamp(Math.abs(v)*.035,0,.08)):0;meo.nen=lerp(meo.nen||0,k,1-Math.exp(-dt*16));meo.g.scale.set(1-.5*meo.nen,1+meo.nen,1-.5*meo.nen);}
      /* bóng tiếp xúc đi theo mèo */
      const G=meo.g,tr=meo.tu,thap=clamp((1.17-meo.p.hy)/.5,0,1),mid=V(0,0,lerp(-.05,.05,thap)).applyQuaternion(G.quaternion).add(G.position);bMeo.position.x=mid.x;bMeo.position.z=mid.z;bMeo.rotation.z=G.rotation.y;bMeo.scale.set(lerp(2.1,2.5,thap),lerp(2.9,2.9,thap),1);bMeo.material.opacity=lerp(.30,.62,thap)*(1-clamp(meo.nhay,0,.6));
      G.updateMatrixWorld();bMeo.position.y=G.position.y+THAM-CHAN+.006+(cao>.05?.1:0);meo.chan.forEach((c,i)=>{const q=c.clone().applyMatrix4(G.matrixWorld),h=Math.max(0,q.y-G.position.y-.12);bChan[i].position.y=G.position.y+THAM-CHAN+.008;bChan[i].position.x=q.x;bChan[i].position.z=q.z+.02;bChan[i].material.opacity=.62*clamp(1-h*5,0,1);});
      if(!held){const tx=clamp(G.position.x*.8,-W.x,W.x);cx=lerp(cx,tx,1-Math.exp(-dt*1.5));}
    },
    draw(){const c=clamp(cx,-W.x,W.x);cam.setViewOffset(W.fw,W.fh,(W.fw-W.w)/2+c*W.u,(W.fh-W.h)*.50,W.w,W.h);r.render(s,cam);},
  };
  /* khung hình: cắt một phần của nền rộng; điện thoại thì khung trượt theo mèo, kéo để nhìn sang hai bên */
  const W={x:0,w:1,h:1,fw:1,fh:1,u:1};let cx=0,held=false;
  const size=()=>{const b=canvas.parentElement,w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;r.setSize(w,h,false);W.w=w;W.h=h;W.fh=Math.max(h,w/TL)*1.24;W.fw=W.fh*TL;W.u=W.fh/(2*MAY.distanceTo(NHIN)*Math.tan(FOV*PI/360));W.x=(W.fw-w)/2/W.u;};
  const ro=new ResizeObserver(()=>{if(!api.het){size();api.draw();}});ro.observe(canvas.parentElement);size();
  /* vuốt mèo = vuốt ve; kéo chỗ khác = nhìn quanh phòng */
  const gan=e=>{const b=canvas.getBoundingClientRect(),q=[meo.dauTG(),meo.g.position.clone().setY(1.2)].map(v=>v.project(cam)),u=(e.clientX-b.left)/b.width*2-1,v=1-(e.clientY-b.top)/b.height*2;return q.some((k,i)=>Math.hypot((k.x-u)*W.w/W.h,k.y-v)<(i?.42:.34));};
  let id=null,px=0,tre=0;const ve=()=>{if(vuot<=0){if(!api.dangNgu)noi('được vuốt ve, gừ gừ');if(cur&&meo.tu==='buon')giao(lam('nam',4,{bc:'hai'}));}vuot=1.6;const n=performance.now();if(n-tre>420){tre=n;them(0,1.5);S.onDoi?.();tim();}};
  canvas.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;px=e.clientX;held=true;try{canvas.setPointerCapture(id);}catch{}if(gan(e)){api.dangVe=true;ve();}});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(api.dangVe){if(gan(e))ve();}else{cx=clamp(cx-(e.clientX-px)/W.u,-W.x,W.x);}px=e.clientX;});
  const tha=e=>{if(e.pointerId===id){id=null;held=api.dangVe=false;}};canvas.addEventListener('pointerup',tha);canvas.addEventListener('pointercancel',tha);
  canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ve();}});
  api.vuotVe=ve;
  let seen=true;const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;});io.observe(canvas);
  /* trả lại bộ nhớ đồ hoạ khi rời màn lâu hoặc tắt tính năng */
  api.huy=()=>{if(api.het)return;api.het=true;ro.disconnect();io.disconnect();s.traverse(o=>{o.geometry?.dispose();[].concat(o.material||[]).forEach(m=>{for(const k in m)if(m[k]?.isTexture)m[k].dispose();m.dispose();});});Object.values(NEN).forEach(n=>{n.anh.dispose();n.env.dispose();});pm.dispose();r.dispose();r.forceContextLoss();};
  /* vẽ khi đang nhìn thấy; đo nhịp vẽ, chậm hơn 50 hình/giây thì hạ mức nét. Hạ 2 mức mà không nhanh hơn
     (máy đang ở chế độ tiết kiệm pin, khoá 30 hình/giây) thì trả lại mức cũ và thôi đo. */
  const datMuc=m=>{muc=m;r.setPixelRatio(dpr());meo.lop(MUC[m][1]);size();};
  api.chay=()=>{let last=0,muot=16.7,n=-30,tong=0,goc=0,mucGoc=muc,xong=false;if(muc)datMuc(muc);
    const f=now=>{if(api.het)return;requestAnimationFrame(f);const dt=now-last;if(dt<12)return;last=now;if(document.hidden||!seen){n=-10;tong=0;return;}
      if(dt<200){muot=lerp(muot,Math.min(dt,50),.3);
        if(!xong&&++n>0){tong+=dt;if(n>=45){const tb=tong/n;n=-8;tong=0;
          if(goc&&muc-mucGoc>=2&&tb>goc*.9){datMuc(mucGoc);xong=true;api.onMuc?.(muc);}
          else if(tb>20.5&&muc<MUC.length-1){if(!goc){goc=tb;mucGoc=muc;}datMuc(muc+1);api.onMuc?.(muc);}
          else if(tb<=20.5)goc=0;}}}
      api.step(muot/1000);api.draw();};requestAnimationFrame(f);};
  hu.update(0);meo.update(0);noi('ngồi nhìn bạn');viec=[lam('ngoi',4,{nhin:camV})];
  /* vẽ thử một lần với mọi vật đang ẩn, để máy dựng sẵn hiệu ứng, sau này không khựng */
  {const an_=[];s.traverse(o=>{if(!o.visible){an_.push(o);o.visible=true;}});api.draw();an_.forEach(o=>o.visible=false);}
  return api;
}
