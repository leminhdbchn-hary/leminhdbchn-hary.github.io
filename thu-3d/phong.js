/* Căn phòng nuôi mèo: đồ vật, hũ xu, bát ăn và "bộ não" của mèo (bản thử). */
import * as T from './three-lite.js';
import {MEO,HU,XU} from './mo-hinh.js';
import {Meo,V,clamp,lerp,smooth} from './meo.js';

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

const BAT=V(3.05,0,1.0),HUV=V(-3.15,0,-.5),NEM=V(.5,0,-2.75);

export async function phong(canvas,dem){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});r.toneMapping=T.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  let dpr=Math.min(devicePixelRatio||1,2);r.setPixelRatio(dpr);
  const s=new T.Scene(),pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose();
  const cam=new T.PerspectiveCamera(28,1,.5,60);
  /* ánh sáng */
  const sun=new T.DirectionalLight('#fff',1);sun.position.set(-5,8.5,6);sun.target.position.set(0,0,-.5);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:6.5,bottom:-5,near:1,far:22});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;sun.shadow.radius=5;s.add(sun,sun.target);
  const lamp=new T.PointLight('#ffb765',0,14,1.4);lamp.position.set(4.6,4.6,-1.6);s.add(lamp);
  /* phòng */
  const wall=M('#fff',.95),san=canvasTex(1024,1024,(g,w,h)=>{const n=8;for(let i=0;i<n;i++){let y=-((i*377)%500);while(y<h){const L=420+((i*97+y*3+900)%260),k=((i*53+y)%7+7)%7;g.fillStyle=`hsl(${27+k%3} ${38+k}% ${56+k*1.5}%)`;g.fillRect(i*w/n,y,w/n,L);g.strokeStyle='rgba(90,50,20,.35)';g.lineWidth=2;g.strokeRect(i*w/n,y,w/n,L);
    g.strokeStyle='rgba(110,65,30,.13)';for(let j=0;j<9;j++){const x=i*w/n+8+j*14;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+7,y+L*.3,x-7,y+L*.6,x+3,y+L);g.stroke();}y+=L;}}});
  san.wrapS=san.wrapT=T.RepeatWrapping;san.repeat.set(3,3);san.rotation=PI/2;
  const floor=mesh(new T.PlaneGeometry(40,24),M('#fff',.55,{map:san}),0,0,6,false);floor.rotation.x=-PI/2;s.add(floor);
  s.add(mesh(new T.PlaneGeometry(40,14),wall,0,7,-4.6,false),mesh(new T.BoxGeometry(40,.62,.14),M('#f7f1e6',.6),0,.31,-4.54,false));
  const rug=canvasTex(512,512,(g,w)=>{[['#e9dcc3',1],['#c96f4a',.94],['#e9dcc3',.86],['#5f8a80',.62],['#e9dcc3',.55]].forEach(([c,k])=>{g.fillStyle=c;g.beginPath();g.arc(w/2,w/2,w/2*k,0,7);g.fill();});
    g.globalAlpha=.10;g.strokeStyle='#3a2a1c';for(let i=4;i<256;i+=5){g.beginPath();g.arc(256,256,i,0,7);g.stroke();}});
  const tham=mesh(new T.CylinderGeometry(3.9,3.95,.07,72),[M('#d8c7a8',1),M('#fff',1,{map:rug}),M('#d8c7a8',1)],0,.0,-.1);s.add(tham);
  /* cửa sổ */
  const sky=canvasTex(256,256,(g,w,h)=>{const d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,dem?'#0e1a3a':'#8cc4ee');d.addColorStop(1,dem?'#2b3c6b':'#e9f5fb');g.fillStyle=d;g.fillRect(0,0,w,h);
    if(dem){g.fillStyle='#fff';for(let i=0;i<40;i++)g.fillRect((i*83)%w,(i*47)%170,1.6,1.6);g.fillStyle='#fbf0cf';g.beginPath();g.arc(180,66,24,0,7);g.fill();}
    else{g.fillStyle='rgba(255,255,255,.9)';[[70,80,26],[100,70,34],[134,82,24],[190,140,18],[212,134,22]].forEach(c=>{g.beginPath();g.arc(...c,0,7);g.fill();});}
    g.fillStyle=dem?'#14231f':'#7fae72';g.beginPath();g.ellipse(60,h+20,140,70,0,0,7);g.ellipse(220,h+26,130,62,0,0,7);g.fill();});
  const cs=new T.Group(),go=M('#fbf6ec',.5);cs.add(mesh(new T.PlaneGeometry(3.3,3.3),new T.MeshBasicMaterial({map:sky,toneMapped:false}),0,0,0,false));
  for(const [w,h,x,y] of [[3.7,.2,0,1.72],[3.9,.26,0,-1.74],[.2,3.6,-1.75,0],[.2,3.6,1.75,0],[.11,3.3,0,0],[3.3,.11,0,.35]])cs.add(mesh(new T.BoxGeometry(w,h,.22),go,x,y,.06,false));
  cs.position.set(-2.3,4.9,-4.5);s.add(cs);
  /* tranh dấu chân mèo */
  const tr=canvasTex(256,320,(g,w,h)=>{g.fillStyle='#f6ecd9';g.fillRect(0,0,w,h);g.fillStyle='#c96f4a';g.beginPath();g.ellipse(128,196,50,42,0,0,7);g.fill();for(const [x,y] of [[66,140],[106,108],[150,108],[190,140]]){g.beginPath();g.ellipse(x,y,19,25,(x-128)*.004,0,7);g.fill();}});
  s.add(mesh(new T.BoxGeometry(1.5,1.86,.1),M('#6b4a30',.6),2.6,4.7,-4.52,false),mesh(new T.PlaneGeometry(1.3,1.66),M('#fff',.9,{map:tr}),2.6,4.7,-4.46,false));
  /* chậu cây */
  const cay=new T.Group(),la=M('#4f8a56',.6,{side:T.DoubleSide});cay.add(mesh(new T.CylinderGeometry(.62,.46,1.0,28),M('#d8794f',.8),0,.5,0),mesh(new T.CylinderGeometry(.56,.56,.04,28),M('#4a3423',1),0,.98,0));
  const lg=new T.SphereGeometry(1,14,10);lg.scale(.24,.92,.05);lg.translate(0,.9,0);for(let i=0;i<13;i++){const l=mesh(lg,la,0,.95,0);l.rotation.set(.32+.42*(i%3)/2,i*2.4,0,'YXZ');l.scale.setScalar(.95+.35*((i*7)%5)/4);cay.add(l);}
  cay.position.set(4.5,0,-3.3);s.add(cay);
  /* nệm */
  const nem=new T.Group(),nm=M('#5f8a80',.95),vien=new T.TorusGeometry(1.75,.26,18,56);vien.rotateX(PI/2);vien.scale(1,.85,.80);const lot=new T.SphereGeometry(1.75,36,14);lot.scale(1,.13,.82);nem.add(mesh(vien,nm,0,.22,0),mesh(lot,M('#efe3cf',1),0,.16,0));nem.position.copy(NEM);s.add(nem);
  /* bát ăn */
  const bat=new T.Group(),pr=[[.0,.0],[.62,.0],[.66,.05],[.60,.34],[.56,.36],[.50,.32],[.46,.12],[0,.10]].map(p=>new T.Vector2(...p));bat.add(mesh(new T.LatheGeometry(pr,48),M('#e8eef0',.25)),mesh(new T.CylinderGeometry(.655,.665,.07,48,1,true),M('#c96f4a',.5),0,.10,0));
  const hat=new T.InstancedMesh(new T.SphereGeometry(.062,8,6),M('#a0643a',.9),70);hat.castShadow=true;bat.add(hat);bat.position.copy(BAT);s.add(bat);
  const ho=new T.Object3D(),hats=[...Array(70)].map((_,i)=>{const a=i*2.4,q=.43*Math.sqrt((i+.5)/70);return {x:Math.cos(a)*q,z:Math.sin(a)*q,y:.17+.10*(1-q/.43)+.03*(i%3),h:0};});
  /* cuộn len */
  const len=new T.Group(),lm=M('#d9566b',.9);len.add(mesh(new T.SphereGeometry(.34,24,18),lm));for(let i=0;i<9;i++){const t=mesh(new T.TorusGeometry(.335,.022,6,36),lm);t.rotation.set(i*.9,i*1.7,i);len.add(t);}len.position.set(-1.5,.34,2.3);s.add(len);
  /* hũ xu và mèo */
  const [hg,mg]=await Promise.all([load(HU),load(MEO)]);
  const hu=new Hu(hg);hu.g.position.copy(HUV);hu.g.scale.setScalar(1.75);s.add(hu.g);
  const meo=new Meo(mg);meo.g.position.set(-.1,0,0);meo.g.rotation.y=.35;s.add(meo.g);
  /* tim bay */
  const timT=canvasTex(64,64,g=>{g.fillStyle='#ef5b6c';g.beginPath();g.moveTo(32,56);g.bezierCurveTo(-8,28,12,2,32,20);g.bezierCurveTo(52,2,72,28,32,56);g.fill();});
  const tims=[...Array(8)].map(()=>{const k=new T.Sprite(new T.SpriteMaterial({map:timT,transparent:true,depthWrite:false}));k.visible=false;k.t=9;s.add(k);return k;});
  const tim=()=>{const k=tims.find(k=>k.t>1.5);if(k){k.t=0;k.p=meo.dauTG().add(V((Math.random()-.5)*.9,.7,.4));}};

  s.background=new T.Color();
  function sang(d){dem=d;wall.color.set(d?'#4a5f73':'#a9c4b6');s.background.set(d?'#24303c':'#a9c4b6');sun.color.set(d?'#a9bfff':'#ffeccd');sun.intensity=d?.9:2.7;s.environmentIntensity=d?.26:.55;lamp.intensity=d?55:0;}
  sang(dem);

  /* ---------- Bộ não: hàng đợi việc; rảnh thì tự chọn việc theo no/vui ---------- */
  const S={no:62,vui:70,tien:0,tt:'',onTT:null};let viec=[],cur=null,ranh=1.2,nhanRoi=0,vuot=0,look=null;
  const noi=t=>{if(t!==S.tt){S.tt=t;S.onTT?.(t);}};
  const mat=(mo,tai,pu)=>{meo.moTo=mo;meo.taiTo=tai;meo.pupilTo=pu;};
  const di=(x,z,yaw,nhanh)=>({dau(){this.g=0;mat(1,0,.6);meo.tuThe(nhanh?'vui':'dung');},chay(dt){
    this.g+=dt;if(this.g<.35)return;const p=meo.g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),a=meo.g.rotation,near=d<.12||this.toi;if(near)this.toi=true;
    let w=(near?yaw:Math.atan2(dx,dz))-a.y;w=Math.atan2(Math.sin(w),Math.cos(w));const turn=clamp(w*5,-3.4,3.4);a.y+=turn*dt;
    const v=near?0:(nhanh?3.6:2.35)*clamp(1.15-Math.abs(w)*.8,.12,1)*clamp(d/.5,.35,1);this.v=lerp(this.v||0,v,1-Math.exp(-dt*7));p.x+=Math.sin(a.y)*this.v*dt;p.z+=Math.cos(a.y)*this.v*dt;
    if(!near&&d<.9&&Math.abs(w)>.5){p.x+=dx/d*dt*.9;p.z+=dz/d*dt*.9;}
    meo.diTo=clamp(Math.max(this.v/2,Math.abs(turn)*.22),0,1);meo.nhip=Math.max(.9,this.v/1.29);look=null;
    if((near&&Math.abs(w)<.06)||this.g>9){meo.diTo=0;return true;}}});
  const lam=(tu,giay,o={})=>({cao:o.cao,dau(){this.t=0;meo.diTo=0;meo.tuThe(tu);mat(o.mo??1,o.tai??0,o.pu);meo.vay=o.vay??1;look=o.nhin??null;o.dau?.();},chay(dt){this.t+=dt;o.chay?.(this.t,dt);if(this.t>=giay){meo.gioTo=0;meo.nhay=0;o.cuoi?.();return true;}}});
  let cao=0;
  const giao=(...v)=>{if(cur){meo.diTo=0;meo.gioTo=0;meo.nhay=0;}viec=v;cur=null;nhanRoi=0;};
  const camV=()=>cam.position.clone();
  const nhay=n=>(t)=>{meo.nhay=calm?0:.62*Math.max(0,Math.sin(t*7.5))*(t<n*.8378?1:0);};
  const denBat=()=>di(BAT.x-2.06,BAT.z-1.25,1.03),denHu=n=>di(HUV.x+(n?2.75:3.7),HUV.z-(n?.45:.3),n?-1.15:-1.0,n),huNhin=()=>HUV.clone().setY(1.9);
  function tuChon(){
    nhanRoi++;const x=Math.random();
    if(S.no<25)return [denBat(),lam('ngoi',5,{nhin:camV,vay:1.3,dau:()=>noi('đói rồi, ngồi chờ bên bát'),chay:t=>{meo.gioTo=t>1.2&&t<3.6?1:0;}})];
    if(S.vui<28)return [lam('buon',7,{tai:.8,mo:.6,vay:.3,nhin:camV,dau:()=>noi('nằm bẹp, đang buồn')})];
    if(nhanRoi>3&&x<.6)return [di(NEM.x+.2,NEM.z,-.45),lam('ngu',16,{mo:0,vay:.25,cao:.2,dau:()=>noi('ngủ trên nệm')})];
    if(x<.35)return [lam('ngoi',6,{nhin:camV,dau:()=>noi('ngồi nhìn bạn')})];
    if(x<.6)return [di(-.6+Math.random()*1.6,-.2+Math.random()*1.2,-.7+Math.random()*1.4),lam('nam',7,{mo:.8,nhin:camV,dau:()=>noi('nằm nghỉ')})];
    return [di(.7,.5,-.8),lam('ngoi',4.5,{nhin:()=>len.position.clone(),pu:.95,vay:1.6,dau:()=>noi('rình cuộn len'),chay:t=>{meo.gioTo=t>1.4&&t<3.4?1:0;len.rotation.z=.25*Math.sin(t*9)*(meo.gioTo);}})];
  }
  const them=(no,vui)=>{S.no=clamp(S.no+no,0,100);S.vui=clamp(S.vui+vui,0,100);};
  let rot=0,an=0;
  const api={S,hu,meo,sang,r,cam,scene:s,
    ghi(){them(18,4);rot=1;giao(Object.assign(denBat(),{}),lam('an',5.2,{vay:.7,dau:()=>{noi('đang ăn hạt');},chay:(t,dt)=>{an=t>1?1:0;},cuoi:()=>{an=0;}}),lam('ngoi',3,{mo:.35,nhin:camV,dau:()=>{noi('ăn xong, liếm mép');tim();}}));noi('nghe tiếng hạt, chạy lại bát');},
    luong(){them(0,22);giao(lam('vui',2.6,{pu:.95,vay:2,nhin:camV,dau:()=>noi('dựng đuôi mừng'),chay:nhay(3)}),di(1.0,1.0,.2,true),lam('vui',2.4,{mo:.8,vay:1.6,nhin:camV,dau:()=>{noi('quấn quýt đòi vuốt ve');tim();}}));},
    chiLon(){them(-4,-34);giao(lam('dung',1.1,{pu:1,tai:.4,nhin:camV,vay:.4,dau:()=>noi('giật mình')}),di(.2,.5,.55),lam('buon',8,{tai:1,mo:.55,vay:.25,nhin:camV,dau:()=>noi('cụp tai, nằm bẹp xuống')}));},
    hu_(p,vao,to){
      noi(vao?'chạy lại hũ xu':'lò dò lại hũ xu');if(vao){them(0,to?20:11);giao(denHu(true),lam('ngoi',.5,{pu:.95,nhin:huNhin}),lam('ngoi',to?4.2:3.4,{pu:.98,vay:1.8,nhin:()=>huNhin().setY(2.4+1.1*Math.sin(performance.now()/260)),dau:()=>{hu.set(p);noi('nhìn xu rơi vào hũ');},chay:t=>{meo.gioTo=t>1&&t<3?1:0;}}),lam('vui',2.2,{vay:2,mo:.85,nhin:camV,dau:()=>{noi(p>=1?'mừng rỡ vì hũ đầy':'khoái chí bên hũ xu');tim();},chay:nhay(p>=1?2.4:1)}));}
      else{them(0,to?-30:-12);giao(denHu(false),lam('ngoi',to?2.6:2,{pu:1,tai:.35,nhin:()=>huNhin().setY(3.2),dau:()=>{hu.set(p);noi('ngơ ngác nhìn xu bay đi');}}),lam('buon',to?7:4,{tai:to?1:.6,mo:.55,vay:.25,nhin:huNhin,dau:()=>noi('buồn xo bên hũ vơi')}));}
      },
    ngu(){giao(di(NEM.x+.2,NEM.z,-.45),lam('ngu',16,{mo:0,vay:.25,cao:.2,dau:()=>noi('ngủ trên nệm')}));},
    hu0(p){hu.set(p,true);},
    ngay(){them(-32,-16);giao();noi(S.no<25?'đói meo':'chờ bạn ghi sổ');ranh=.3;},
    step(dt){
      hu.update(dt);
      if(!cur&&viec.length){cur=viec.shift();cur.dau();}
      if(vuot>0){vuot-=dt;meo.moTo=.08;meo.nghiengTo=.24*Math.sin(meo.t*2.1);meo.taiTo=.12;meo.lp-=dt*.4;if(cur?.la)cur=null;}
      else{meo.nghiengTo=0;if(cur&&meo.moTo===.08)meo.moTo=1;
        if(cur){if(cur.chay(dt)){cur=null;ranh=viec.length?0:.8+Math.random()*1.5;}}else if((ranh-=dt)<0){viec=tuChon();}}
      cao=lerp(cao,cur?.cao||0,1-Math.exp(-dt*5));meo.g.position.y=cao;const n=typeof look==='function'?look():look;meo.nhin=n;meo.update(dt);
      /* hạt rơi vào bát, vơi dần khi ăn */
      if(rot>0)rot-=dt*.9;let chg=rot>0||an>0;hats.forEach((h,i)=>{if(rot>0&&h.h<1)h.h=Math.min(1,h.h+dt*(1.6+i%5*.35));if(an>0&&h.h>0&&i%70>=0)h.h=Math.max(0,h.h-dt*.24*(i%4?1:1.7));});
      if(chg||!hat.ok){hat.ok=true;hats.forEach((h,i)=>{ho.position.set(h.x,rot>0?h.y+3*(1-h.h)*(1-h.h):h.y-.10*(1-h.h),h.z);ho.scale.setScalar(h.h>.02?(rot>0?1:Math.min(1,h.h*2)):.0001);ho.rotation.set(i,i*2,0);ho.updateMatrix();hat.setMatrixAt(i,ho.matrix);});hat.instanceMatrix.needsUpdate=true;}
      tims.forEach(k=>{k.t+=dt;k.visible=k.t<1.5;if(k.visible){const e=k.t/1.5;k.position.copy(k.p).add(V(.18*Math.sin(k.t*5),e*1.5,0));k.scale.setScalar(.42*Math.min(1,k.t*5));k.material.opacity=1-e*e;}});
      const tx=clamp(meo.g.position.x*.75,-W.x,W.x);cx=lerp(cx,tx,1-Math.exp(-dt*1.6));if(!held)yaw=lerp(yaw,0,1-Math.exp(-dt*.7));
    },
    draw(){cam.position.set(cx+Math.sin(yaw)*W.d,2.0+W.d*.17,Math.cos(yaw)*W.d);cam.lookAt(cx,1.62,-.2);r.render(s,cam);},
  };
  /* khung hình: máy ngang thấy cả phòng, điện thoại thì đi theo mèo */
  const W={d:18,x:0};let cx=0,yaw=0,held=false;
  const size=()=>{const b=canvas.parentElement,w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const f=Math.tan(cam.fov*PI/360);W.d=clamp(Math.max(6.6/2/f,7.2/2/f/cam.aspect),11,19);const vis=W.d*f*cam.aspect;W.x=Math.max(0,4.6-vis);};
  new ResizeObserver(()=>{size();api.draw();}).observe(canvas.parentElement);size();
  /* vuốt mèo = vuốt ve; kéo chỗ khác = nhìn quanh phòng */
  const gan=e=>{const b=canvas.getBoundingClientRect(),q=[meo.dauTG(),meo.g.position.clone().setY(1.2)].map(v=>v.project(cam)),u=(e.clientX-b.left)/b.width*2-1,v=1-(e.clientY-b.top)/b.height*2;return q.some((k,i)=>Math.hypot((k.x-u)*cam.aspect,k.y-v)<(i?.42:.34));};
  let id=null,px=0,tre=0;const ve=()=>{if(vuot<=0){noi('được vuốt ve, gừ gừ');if(cur&&meo.tu==='buon')giao(lam('nam',4,{mo:.5}));}vuot=1.6;const n=performance.now();if(n-tre>420){tre=n;them(0,1.5);S.onDoi?.();tim();}};
  canvas.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;px=e.clientX;held=true;try{canvas.setPointerCapture(id);}catch{}if(gan(e)){api.dangVe=true;ve();}});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(api.dangVe){if(gan(e))ve();}else{yaw=clamp(yaw-(e.clientX-px)*.004,-.5,.5);}px=e.clientX;});
  const tha=e=>{if(e.pointerId===id){id=null;held=api.dangVe=false;}};canvas.addEventListener('pointerup',tha);canvas.addEventListener('pointercancel',tha);
  canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ve();}});
  api.vuotVe=ve;
  let seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting;}).observe(canvas);
  /* vẽ khi đang nhìn thấy; máy yếu thì tự giảm độ nét, bớt lớp lông */
  api.chay=()=>{let last=0,tb=16,dem_=0;const L=meo.fur.geometry.instanceCount;const f=now=>{requestAnimationFrame(f);const dt=now-last;if(dt<15)return;last=now;if(document.hidden||!seen)return;
    if(dt<200){tb=lerp(tb,dt,.04);if(++dem_>50&&tb>30){dem_=0;if(dpr>1){dpr=Math.max(1,dpr-.35);r.setPixelRatio(dpr);size();}else if(meo.fur.geometry.instanceCount>10){const n=meo.fur.geometry.instanceCount-=4;meo.fur.material.userData.n=n;}}}
    api.step(Math.min(dt,50)/1000);api.draw();};requestAnimationFrame(f);};
  hu.update(0);meo.update(0);noi('ngồi nhìn bạn');viec=[lam('ngoi',4,{nhin:camV})];
  return api;
}
