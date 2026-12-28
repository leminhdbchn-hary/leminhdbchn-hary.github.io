/* Cảnh 3D Mèo Xu và heo đất (bản thử). Mô hình dựng bằng Blender: tools/3d/. */
import * as T from './three-lite.js';
import {MEO,HEO,XU} from './mo-hinh.js';

const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=T.MathUtils.lerp;
const smooth=t=>t*t*(3-2*t),backOut=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

function load(b64){
  const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  return new Promise((ok,err)=>new T.GLTFLoader().parse(u.buffer,'',g=>ok(g.scene),err));
}

/* Sân khấu chung: máy quay, đèn, bóng đất, xoay bằng ngón tay, hoạt cảnh */
class Stage{
  constructor(canvas,o){
    this.c=canvas;this.o=o;this.t=0;this.tw=[];this.yaw=this.yaw0=o.yaw;this.pitch=this.pitch0=o.pitch;this.vy=0;this.seen=true;
    const r=this.r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=o.exp||1;
    const s=this.s=new T.Scene(),pm=new T.PMREMGenerator(r);
    s.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;s.environmentIntensity=.62;pm.dispose();
    s.add(new T.HemisphereLight('#fff8ee',o.bounce,.75));
    const k=new T.DirectionalLight('#fff1dc',1.75);k.position.set(-3,5,5);s.add(k);
    const b=new T.DirectionalLight(o.rim,1.3);b.position.set(4,3,-4);s.add(b);
    this.cam=new T.PerspectiveCamera(28,1,.1,60);this.root=new T.Group();s.add(this.root);
    this.root.add(this.shadow());this.burstInit();this.drag();
    new ResizeObserver(()=>{this.size();this.draw();}).observe(canvas.parentElement);
    new IntersectionObserver(e=>{this.seen=e[0].isIntersecting;}).observe(canvas);
    this.size();
  }
  size(){
    const w=this.c.parentElement.clientWidth,h=this.c.parentElement.clientHeight;if(!w||!h)return;
    this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
    const f=Math.tan(this.cam.fov*Math.PI/360);this.dist=Math.max(this.o.h/2/f,this.o.w/2/f/this.cam.aspect);
  }
  shadow(){
    const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createRadialGradient(64,64,8,64,64,64);
    d.addColorStop(0,'rgba(20,12,8,.42)');d.addColorStop(.55,'rgba(20,12,8,.18)');d.addColorStop(1,'rgba(20,12,8,0)');g.fillStyle=d;g.fillRect(0,0,128,128);
    const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.y=.005;m.scale.set(...this.o.shadow,1);m.renderOrder=-1;return m;
  }
  drag(){
    const c=this.c;let id=null,x,y,moved;
    c.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;x=e.clientX;y=e.clientY;moved=0;this.vy=0;this.held=true;try{c.setPointerCapture(id);}catch{}});
    c.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const dx=e.clientX-x,dy=e.clientY-y;x=e.clientX;y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
      this.yaw+=dx*.011;this.vy=dx*.011*60;if(e.pointerType==='mouse')this.pitch=clamp(this.pitch+dy*.006,-.05,.9);});
    const up=e=>{if(e.pointerId!==id)return;id=null;this.held=false;this.rest=0;if(e.type==='pointerup'&&moved<8)this.tap?.();};
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    c.addEventListener('keydown',e=>{const k={ArrowLeft:-.25,ArrowRight:.25}[e.key];if(k){this.yaw+=k;this.rest=0;e.preventDefault();}if(e.key==='Enter'||e.key===' '){this.tap?.();e.preventDefault();}});
  }
  /* chạy fn(0..1) trong d giây; trùng tên thì thay hoạt cảnh cũ */
  play(name,d,fn,end,delay=0){this.tw=this.tw.filter(a=>a.name!==name||!name);this.tw.push({name,d,fn,end,t:-delay});}
  busy(name){return this.tw.some(a=>a.name===name);}
  burstInit(){
    const n=26,m=this.bm=new T.InstancedMesh(new T.OctahedronGeometry(.055),new T.MeshStandardMaterial({color:'#ffc53d',emissive:'#c97a00',emissiveIntensity:.45,roughness:.35}),n);
    m.frustumCulled=false;m.visible=false;this.root.add(m);this.bp=[...Array(n)].map((_,i)=>{const a=i*2.4;return V(Math.cos(a),.5+(i%5)*.28,Math.sin(a)).multiplyScalar(.85+(i%3)*.3);});
  }
  burst(p,power=1){
    const o=new T.Object3D();this.bm.visible=true;
    this.play('burst',1.1,t=>{this.bp.forEach((d,i)=>{o.position.copy(p).addScaledVector(d,power*(1-(1-t)**3));o.position.y-=1.1*t*t*power;o.rotation.set(t*6+i,t*5,0);o.scale.setScalar(Math.max(.001,1-t*t)*(1+(i%3)*.4));o.updateMatrix();this.bm.setMatrixAt(i,o.matrix);});this.bm.instanceMatrix.needsUpdate=true;},()=>{this.bm.visible=false;});
  }
  step(dt){
    this.t+=dt;
    if(!this.held){
      this.yaw+=this.vy*dt;this.vy*=Math.exp(-3.2*dt);this.rest=(this.rest||0)+dt;
      if(this.rest>3){const k=1-Math.exp(-1.6*dt),y=this.yaw0+Math.round((this.yaw-this.yaw0)/(2*Math.PI))*2*Math.PI;this.yaw=lerp(this.yaw,y,k);this.pitch=lerp(this.pitch,this.pitch0,k);}
    }
    for(const a of [...this.tw]){a.t+=dt;if(a.t<0)continue;a.fn(clamp(a.t/a.d,0,1));if(a.t>=a.d){this.tw.splice(this.tw.indexOf(a),1);a.end?.();}}
    this.update?.(dt);
  }
  draw(){
    if(!this.dist)return;const p=this.pitch,d=this.dist;
    this.root.rotation.y=this.yaw;this.cam.position.set(0,this.o.cy+Math.sin(p)*d,Math.cos(p)*d);this.cam.lookAt(0,this.o.cy,0);this.r.render(this.s,this.cam);
  }
}

/* ===== Mèo Xu: mood(0 vui · 1 lo · 2 buồn), wave() vẫy tay, toss() tung xu ===== */
export async function meoXu(canvas){
  const S=new Stage(canvas,{yaw:.12,pitch:.10,w:3.15,h:3.95,cy:1.52,shadow:[3,2.5],bounce:'#9fb48c',rim:'#fff0c8'});
  const g=await load(MEO);S.root.add(g);const n=k=>g.getObjectByName(k);
  const head=n('Dau'),armL=n('TayT'),armR=n('TayP'),coin=n('Xu'),tail=n('Duoi'),mam=n('Mam'),laT=n('LaT'),laP=n('LaP'),earL=n('TaiT'),earR=n('TaiP'),scarf=n('KhanDuoi'),drop=n('MoHoi'),toes=n('TayT_ngon'),palm=n('TayT_dem');
  const eyes=[n('MatT'),n('MatP')],smile=[n('MatT_cuoi'),n('MatP_cuoi')],brow=[n('MayT'),n('MayP')],mouth=[n('MiengVui'),n('MiengLo'),n('MiengBuon')];
  const coin0=coin.position.clone(),drop0=drop.position.clone(),head0=head.position.y,brow0=brow.map(b=>b.position.y);
  const qRest=new T.Quaternion(),qUp=new T.Quaternion().setFromUnitVectors(V(.12,-.14,.75).normalize(),V(-.80,.52,.42).normalize()),qSw=new T.Quaternion(),Z=V(0,0,1);
  let mood=0,w=0,up=0,sway=0,air=0,spin=0,laugh=0,shown=-1,blink=2.2,hop=0;
  const face=()=>{const m=laugh>0?0:mood;if(m!==shown){shown=m;mouth.forEach((o,i)=>o.visible=i===m);S.play('mieng',.28,t=>mouth[m].scale.setScalar(lerp(.6,1,backOut(t))));}};
  const lid=v=>eyes.forEach(e=>e.scale.y=v);
  S.update=dt=>{
    const t=S.t,idle=calm?0:1,k=1-Math.exp(-6*dt);
    w=lerp(w,laugh>0?0:mood/2,k);face();
    g.scale.set(1+.006*Math.sin(t*2)*idle-hop*.05,1-.008*Math.sin(t*2)*idle+hop*.07,1);g.position.y=Math.max(0,hop)*.16;
    head.rotation.set(.13*w-.16*air,.05*Math.sin(t*.7)*idle,(.045*Math.sin(t*1.1)*idle)*(1-w)-.07*w+up*.09);head.position.y=head0-.03*w;
    earL.rotation.z=.50*w+.04*Math.sin(t*3)*idle;earR.rotation.z=-.50*w-.04*Math.sin(t*3+1)*idle;
    mam.rotation.set(.45*w,0,.09*Math.sin(t*1.7)*idle);laT.rotation.z=.75*w+.08*Math.sin(t*2.2)*idle;laP.rotation.z=-.75*w-.08*Math.sin(t*2.2)*idle;
    tail.rotation.set(0,(.13*Math.sin(t*1.9)*(1-w*.8)+up*.12*Math.sin(t*9))*idle,-.32*w);
    scarf.rotation.x=.05*Math.sin(t*1.5)*idle-.2*hop;
    brow.forEach((b,i)=>{b.rotation.z=(i?-1:1)*.8*w;b.position.y=brow0[i]+.03*w+.05*laugh;});
    armL.quaternion.copy(qRest).slerp(qUp,up);if(up>0)armL.quaternion.premultiply(qSw.setFromAxisAngle(Z,sway*up));armL.scale.setScalar(1+.18*Math.max(0,up));
    toes.visible=up<.05;palm.visible=up>.3;
    armR.rotation.set(-.28*air,0,.14*air);if(!up)armL.rotation.set(-.28*air,0,-.14*air);
    coin.position.set(coin0.x,coin0.y+1.6*air,coin0.z+.62*Math.min(1,air*3));coin.rotation.x=spin;coin.rotation.z=up*-.12;
    drop.visible=w>.3;const d=calm?.2:(t*.55)%1;drop.position.y=drop0.y-.34*d*d;drop.scale.setScalar(Math.max(.001,smooth(clamp(w*2.4-.6,0,1))*Math.min(1,d*6)*(1-smooth(clamp((d-.75)*4,0,1)))));
    const s=laugh>.5;eyes.forEach(e=>e.visible=!s);smile.forEach(e=>e.visible=s);
    if(!S.busy('mat')&&(blink-=dt)<0){blink=2+Math.random()*3;if(idle)S.play('mat',.17,t=>lid(1-.92*Math.sin(Math.PI*t)));}
  };
  S.wave=()=>{if(S.busy('tay')||S.busy('tung'))return;
    S.play('tay',2.3,t=>{up=t<.18?backOut(t/.18):t>.84?smooth((1-t)/.16):1;sway=.27*Math.sin(t*Math.PI*9);laugh=t>.08&&t<.88?1:0;hop=t<.2?Math.sin(t*5*Math.PI):0;},()=>{up=sway=laugh=hop=0;});};
  S.toss=()=>{if(S.busy('tay')||S.busy('tung'))return;
    S.play('tung',1.35,t=>{const h=clamp((t-.1)/.8,0,1);air=4*h*(1-h);spin=-Math.PI*6*h;hop=t<.1?-Math.sin(t*10*Math.PI)*.8:t>.9?-Math.sin((t-.9)*10*Math.PI)*.7:0;laugh=t>.86?1:0;},()=>{air=spin=hop=0;S.play('cuoi',.9,()=>{laugh=1;},()=>{laugh=0;});S.burst(V(coin0.x,coin0.y+.1,coin0.z+.3),.9);});};
  let turn=0;S.tap=()=>{(turn++%2?S.toss:S.wave)();};
  S.mood=m=>{mood=m;};S.update(0);return S;
}

/* ===== Heo đất: set(0..1) đầy tới đâu, tự thả hoặc rút từng đồng xu ===== */
export async function heoDat(canvas,onCoin){
  const S=new Stage(canvas,{yaw:-.62,pitch:.24,w:2.95,h:3.3,cy:1.2,shadow:[2.7,3],bounce:'#ffb3c0',rim:'#ffe1d6'});
  const g=await load(HEO);S.root.add(g);const n=k=>g.getObjectByName(k);
  const head=n('HeoDau'),belly=n('Bung'),tail=n('HeoDuoi'),ears=[n('HeoTaiT'),n('HeoTaiP')],eyes=[n('HeoMatT'),n('HeoMatP')],smile=[n('HeoMatT_cuoi'),n('HeoMatP_cuoi')];
  /* bụng kính: trong ở giữa, đậm dần ở viền – nhẹ hơn nhiều so với kính khúc xạ thật */
  const glass=(side,a,b)=>{const m=new T.MeshPhysicalMaterial({color:'#ff9db0',roughness:.08,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.3,transparent:true,depthWrite:false,side});
    m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);diffuseColor.a=clamp(mix(${a.toFixed(2)},${b.toFixed(2)},fr)+.55*max(0.,dot(reflectedLight.directSpecular+clearcoatSpecularDirect,vec3(.33))),0.,1.);
      #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'kinh'+a;return m;};
  belly.material=glass(T.FrontSide,.13,.86);belly.renderOrder=3;
  const back=new T.Mesh(belly.geometry,glass(T.BackSide,.30,.75));back.renderOrder=1;belly.add(back);
  /* xu: hai lưới vẽ chung nhiều bản (thân + chữ đ) */
  const N=XU.length,src=n('XuHeo'),txt=n('XuHeoChu');src.removeFromParent();
  const im=[src,txt].map(m=>{const i=new T.InstancedMesh(m.geometry,m.material,N);i.frustumCulled=false;i.count=0;S.root.add(i);return i;});
  const rest=XU.map(c=>({p:V(c[0],c[1],c[2]),q:new T.Quaternion(c[3],c[4],c[5],c[6])}));
  const qSlot=new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI/2),o=new T.Object3D(),q=new T.Quaternion(),X=V(1,0,0);
  const slotY=2.03,slotZ=-.12,put=i=>{o.updateMatrix();im.forEach(m=>{m.setMatrixAt(i,o.matrix);m.instanceMatrix.needsUpdate=true;});};
  let have=0,want=0,wait=0,squash=0,happy=0,hop=0,wig=0,blink=2;const fly=new Map();
  const lay=i=>{o.position.copy(rest[i].p);o.quaternion.copy(rest[i].q);o.scale.setScalar(1);put(i);};
  const count=()=>im.forEach(m=>m.count=have);
  /* đường bay của một đồng xu: rơi từ trên xuống khe rồi lăn vào chỗ nằm */
  const path=(i,t)=>{const r=rest[i];
    if(t<.5){const k=t/.5;o.position.set(0,lerp(slotY+1.55,slotY,k*k),slotZ);o.quaternion.copy(qSlot).premultiply(q.setFromAxisAngle(X,(1-k)*5));}
    else{const k=(t-.5)/.5;o.position.set(lerp(0,r.p.x,smooth(k)),k<.8?lerp(slotY,r.p.y,(k/.8)**2):r.p.y+.05*Math.sin((k-.8)/.2*Math.PI),lerp(slotZ,r.p.z,smooth(k)));o.quaternion.copy(qSlot).slerp(r.q,smooth(k));}
    o.scale.setScalar(Math.min(1,t*8+.01));put(i);};
  S.update=dt=>{
    const t=S.t,idle=calm?0:1;wait-=dt;
    if(wait<=0&&have!==want){
      const many=Math.abs(want-have);wait=clamp(1.6/many,.055,.16);
      if(have<want){const i=have++;count();fly.set(i,{t:0,dir:1});path(i,0);}
      else if(have>want){const i=have-1,f=fly.get(i);if(!f)fly.set(i,{t:1,dir:-1});else f.dir=-1;have--;im.forEach(m=>m.count=Math.max(have,...[...fly.keys()].map(x=>x+1)));}
    }
    for(const [i,f] of fly){const was=f.t;f.t+=f.dir*dt/(f.dir>0?1.05:.7);
      if(f.dir>0&&i>=have)f.dir=-1;else if(f.dir<0&&i<have)f.dir=1;
      if(was<.5&&f.t>=.5&&f.dir>0){S.play('nhun',.32,k=>squash=Math.sin(k*Math.PI)*(1-k),()=>squash=0);onCoin?.(i);}
      if(f.t>=1){fly.delete(i);lay(i);}else if(f.t<=0){fly.delete(i);o.scale.setScalar(0);put(i);}else path(i,f.t);}
    im.forEach(m=>m.count=Math.max(have,...[...fly.keys()].map(x=>x+1)));
    if(S.full&&have===N&&!fly.size){S.full=false;S.cheer();}
    g.scale.set(1+.05*squash,1-.06*squash,1+.05*squash);im.forEach(m=>{m.scale.copy(g.scale);m.position.y=hop;});g.position.y=hop;
    head.rotation.set(.03*Math.sin(t*1.6)*idle-.1*happy,0,.035*Math.sin(t*.9)*idle+wig*.12);
    ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(.07*Math.sin(t*2.3+i)*idle+.22*squash+.2*Math.abs(wig)));tail.rotation.z=(.18*Math.sin(t*5)+wig)*idle;
    const s=happy>.5;eyes.forEach(e=>e.visible=!s);smile.forEach(e=>e.visible=s);
    if((blink-=dt)<0){blink=2+Math.random()*3;if(idle)S.play('mat',.17,t=>eyes.forEach(e=>e.scale.y=1-.92*Math.sin(Math.PI*t)));}
  };
  S.cheer=()=>{S.play('mung',2.1,t=>{happy=1;hop=.42*Math.abs(Math.sin(t*Math.PI*3))*(1-t*.6);wig=Math.sin(t*Math.PI*8)*(1-t);},()=>{happy=hop=wig=0;});S.burst(V(0,2.1,0),1.5);};
  S.tap=()=>{if(!S.busy('mung')&&!S.busy('cu'))S.play('cu',.9,t=>{happy=1;wig=Math.sin(t*Math.PI*6)*(1-t);hop=.12*Math.abs(Math.sin(t*Math.PI*2))*(1-t);},()=>{happy=wig=hop=0;});};
  S.set=(p,now)=>{const v=p>0?clamp(Math.round(p*N),1,p<1?N-1:N):0;S.full=v===N&&want<N&&!now;want=v;
    if(now){fly.clear();have=v;for(let i=0;i<v;i++)lay(i);count();}else if(v<=have)S.full=false;};
  S.update(0);return S;
}

/* Vòng vẽ chung: chỉ vẽ cảnh đang nhìn thấy, tối đa ~60 hình/giây, dừng khi ẩn trang */
export function run(stages){
  let last=0;const f=now=>{requestAnimationFrame(f);const dt=now-last;if(dt<15)return;last=now;if(document.hidden)return;
    for(const s of stages)if(s.seen){s.step(Math.min(dt,50)/1000);s.draw();}};
  requestAnimationFrame(f);
}
