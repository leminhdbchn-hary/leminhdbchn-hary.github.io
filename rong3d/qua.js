/* Quà trang trí phòng: mỗi chuỗi 7 ngày ghi sổ được một món, thứ tự khớp với QUA trong nuoirong.js.
   0 dây cờ · 1 đèn lồng · 2 chậu hoa · 3 bóng bay · 4 dây đèn sao · 5 trăng khuyết.
   Đồ treo ở trên cao, đồ đặt ở sau lưng bầy rồng nên không vướng lối đi. */
import * as T from './three-lite.js';
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z);
export function taoQua(s,THAM){
  const vl=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.55,...o});
  const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o;};
  const day=(ds,r,m)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ds),40,r,6),m);
  const vong=(x0,x1,y,vo,z)=>u=>V(x0+(x1-x0)*u,y-vo*4*u*(1-u),z);
  const lay=(f,n)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const choi=vl('#7a5a3c'),MAU5=['#f6564a','#ffc94d','#4bb7e8','#5cc98c','#ff8fb3'];
  const saoHinh=(R,r)=>{const h=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,q=i%2?r:R;h[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}h.closePath();return h;};
  const khoi=(h,d,b)=>new T.ExtrudeGeometry(h,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:24});
  const lam=[
    g=>{const f=vong(-3.6,3.6,4.05,.55,-1.9);g.add(day(lay(f,16),.018,choi));
      const h=new T.Shape();h.moveTo(-.19,0);h.lineTo(.19,0);h.lineTo(0,-.44);h.closePath();const k=khoi(h,.012,.012);
      return lay(f,12).slice(1,12).map((p,i)=>{const o=mesh(k,vl(MAU5[i%5],{roughness:.8}),p.x,p.y,p.z);g.add(o);return t=>{o.rotation.x=.12*Math.sin(t*1.3+i*.7);};});},
    g=>[[-2.15,3.0,-1.5,1],[-1.45,3.42,-1.7,.78]].map(([x,y,z,k],i)=>{const q=new T.Group();q.position.set(x,y+1.6,z);g.add(q);
      const than=mesh(new T.SphereGeometry(.36*k,24,18),vl('#e8382c',{emissive:'#c4200f',emissiveIntensity:.45,roughness:.6}),0,-1.6,0);than.scale.y=.84;
      const vang=vl('#e8b23c',{roughness:.35,metalness:.4});q.add(than,mesh(new T.CylinderGeometry(.15*k,.15*k,.07*k,20),vang,0,-1.6+.30*k,0),mesh(new T.CylinderGeometry(.15*k,.15*k,.07*k,20),vang,0,-1.6-.30*k,0),
        mesh(new T.CylinderGeometry(.01,.01,1.3,6),choi,0,-.65,0),mesh(new T.CylinderGeometry(.045*k,.02*k,.36*k,10),vang,0,-1.6-.52*k,0));
      return t=>{q.rotation.z=.045*Math.sin(t*.9+i*2);};}),
    g=>{const q=new T.Group();q.position.set(2.35,THAM,-1.15);g.add(q);
      q.add(mesh(new T.CylinderGeometry(.36,.26,.46,28),vl('#d9784c',{roughness:.7}),0,.23,0),mesh(new T.CylinderGeometry(.40,.40,.10,28),vl('#e58a5c',{roughness:.7}),0,.46,0),mesh(new T.CylinderGeometry(.34,.34,.04,24),vl('#5a3b28',{roughness:1}),0,.50,0));
      const la=vl('#4fa55c'),canh=new T.SphereGeometry(1,14,10),nhuy=vl('#ffd257');
      return [[-.17,.62,.06,'#ff8fb3'],[.15,.80,-.04,'#fff1e0'],[.02,.98,.02,'#ffb04a'],[.25,.52,.12,'#bb9dff'],[-.24,.86,-.08,'#ff6f61']].map(([x,h,z,c],i)=>{const b=new T.Group();b.position.set(x*.5,.5,z);b.rotation.z=-x*.9;q.add(b);
        b.add(day([V(0,0,0),V(.02,h*.5,0),V(0,h,0)],.018,la));const l=mesh(canh,la,.10,h*.42,0);l.scale.set(.12,.03,.055);l.rotation.z=.5;b.add(l);
        const m=vl(c);for(let j=0;j<6;j++){const a=j*PI/3,p=mesh(canh,m,Math.cos(a)*.10,h+Math.sin(a)*.10,.02);p.scale.set(.075,.055,.03);p.rotation.z=a;b.add(p);}const n=mesh(canh,nhuy,0,h,.05);n.scale.setScalar(.05);b.add(n);
        const g0=b.rotation.z;return t=>{b.rotation.z=g0+.035*Math.sin(t*1.1+i);};});},
    g=>{const goc=V(-1.12,THAM,-1.2);g.add(mesh(new T.CylinderGeometry(.13,.16,.14,18),vl('#c29a5c'),goc.x,goc.y+.07,goc.z));
      return [[-.40,2.35,0,'#ff6f61'],[.12,2.75,-.15,'#4bb7e8'],[.55,2.22,.05,'#ffc94d']].map(([x,y,z,c],i)=>{const q=new T.Group();q.position.copy(goc);g.add(q);
        q.add(day([V(0,.1,0),V(x*.3,y*.5,z),V(x,y-.36,z)],.009,choi));const b=mesh(new T.SphereGeometry(.31,26,20),vl(c,{roughness:.18,clearcoat:1,clearcoatRoughness:.12}),x,y,z);b.scale.y=1.18;const nut=mesh(new T.CylinderGeometry(.01,.05,.07,10),b.material,x,y-.38,z);q.add(b,nut);
        return t=>{q.rotation.z=.03*Math.sin(t*.8+i*1.7);q.rotation.x=.02*Math.sin(t*.6+i);};});},
    g=>{const f=vong(-3.6,3.6,3.55,.42,-2.3);g.add(day(lay(f,16),.013,choi));const k=khoi(saoHinh(.15,.07),.03,.018);
      return lay(f,14).slice(1,14).map((p,i)=>{const m=vl('#ffe08a',{emissive:'#ffc23c',emissiveIntensity:.8}),o=mesh(k,m,p.x,p.y-.17,p.z);g.add(o);return t=>{m.emissiveIntensity=.65+.45*Math.sin(t*1.6+i*1.9);o.rotation.z=.10*Math.sin(t+i);};});},
    g=>{const q=new T.Group();q.position.set(1.85,4.55,-1.5);q.scale.setScalar(.8);g.add(q);const h=new T.Shape();h.absarc(0,0,.52,PI*.36,PI*1.64,false);h.absarc(.30,0,.47,PI*1.53,PI*.47,true);
      const m=vl('#ffe9a8',{emissive:'#ffcf5a',emissiveIntensity:.55,roughness:.4}),o=mesh(khoi(h,.10,.05),m,0,-1.35,0);o.rotation.z=-.25;q.add(o,mesh(new T.CylinderGeometry(.01,.01,.9,6),choi,-.12,-.42,0));
      const n=mesh(khoi(saoHinh(.15,.07),.03,.018),m,.22,-1.32,.04);q.add(n);return [t=>{q.rotation.z=.04*Math.sin(t*.7);n.rotation.z=.2*Math.sin(t*1.2);}];},
  ];
  const co=lam.map(()=>null);let t=0;
  return {
    so:lam.length,
    /* ds: các món đang bày; hien: món mới thì phồng lên từ từ */
    bay(ds,hien){lam.forEach((f,i)=>{const c=ds.includes(i);let o=co[i];if(c&&!o){const g=new T.Group();o=co[i]={g,ds:f(g),k:hien?0:1};s.add(g);}if(o){if(c&&!o.g.visible)o.k=hien?0:1;o.g.visible=c;}});},
    dang:()=>co.map((o,i)=>o&&o.g.visible?i:-1).filter(i=>i>=0),
    update(dt){t+=dt;for(const o of co)if(o&&o.g.visible){for(const f of o.ds)f(t);if(o.k<1)o.k=Math.min(1,o.k+dt*1.1);const e=o.k,q=e<1?1-Math.pow(1-e,3)*Math.cos(e*7):1;o.g.scale.set(1,Math.max(.01,q),1);}},
  };
}
