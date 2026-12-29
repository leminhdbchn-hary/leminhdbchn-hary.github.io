/* Bảy con quái của trận đấu mỗi ngày, dựng bằng khối tròn cho cùng chất đồ chơi với rồng và phòng (không cần tệp mô hình).
   Cỡ gốc cao khoảng 2; mặt nhìn về +z. Thứ tự khớp QUAI trong dau.js. */
import * as T from './three-lite.js';
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=x=>x*x*(3-2*x);
const M=(c,r=.5,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.35,clearcoatRoughness:.4,...o});
const cau=(cha,m,r,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(new T.SphereGeometry(r,32,22),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;cha.add(o);return o;};
const them=(cha,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;cha.add(o);return o;};
const chop=(r,h,cong=0)=>{const ps=[...Array(7)].map((_,i)=>{const t=i/6;return V(cong*t*t,h*t,0);}),c=new T.CatmullRomCurve3(ps),g=new T.TubeGeometry(c,14,1,12),p=g.attributes.position;
  for(let i=0;i<=14;i++){const t=i/14,k=r*Math.pow(1-t,.75)+.004,q=c.getPoint(t);for(let j=0;j<=12;j++){const n=i*13+j;p.setXYZ(n,q.x+(p.getX(n)-q.x)*k,q.y+(p.getY(n)-q.y)*k,q.z+(p.getZ(n)-q.z)*k);}}g.computeVertexNormals();return g;};
const chu=(txt,nen,mau,w=128,h=128,co=70)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=nen;g.fillRect(0,0,w,h);g.fillStyle=mau;g.font='800 '+co+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+4);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
const DEN=M('#1c1420',.22),TRANG=M('#ffffff',.18),VANG=M('#ffc83a',.28,{metalness:.75}),HONG=M('#8c1f35',.6);

export class Quai{
  constructor(loai){
    this.loai=loai;const g=this.g=new T.Group(),F=this.F=new T.Group();g.add(F);this.t=Math.random()*9;this.mats=[];this.k=1;this.trungT=9;this.danhT=9;this.gongV=0;this.gong=false;this.thua=-1;this.vao=0;this.cuoi=0;
    const D=(c,r,o)=>{const m=M(c,r,o);this.mats.push(m);return m;};
    /* mat: tâm mặt và độ rộng, để gắn mắt miệng */
    const mat=(y,z,w,o={})=>{const e=this.mat=new T.Group();e.position.set(0,y,z);F.add(e);this.mi=[];
      for(const s of [-1,1]){const a=new T.Group();a.position.set(s*w,0,0);a.rotation.y=s*.22;e.add(a);cau(a,TRANG,.2,0,0,0,1,1.12,.5);cau(a,D(o.mat||'#e8a21c',.2),.12,-s*.02,-.01,.075,1,1.1,.4);cau(a,DEN,.075,-s*.025,-.01,.115,1,1.25,.35);cau(a,TRANG,.028,-s*.02+.035,.05,.145);
        const l=them(a,new T.CapsuleGeometry(.052,.26,6,12),o.may||DEN,0,.225,.06,0,0,PI/2+s*.42);this.mi.push([l,s]);}
      const mm=this.mm=new T.Group();mm.position.set(0,-.34,.06);e.add(mm);cau(mm,HONG,.21,0,0,0,1.25,.62,.35);cau(mm,M('#ff7f8e',.5),.12,0,-.06,.045,1.2,.5,.3);for(const s of [-1,1])them(mm,new T.ConeGeometry(.05,.12,12),TRANG,s*.13,.075,.075,PI,0,0);};
    const tay=(m,y,x,r=.17)=>{this.tay=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*x,y,.1);F.add(a);cau(a,m,r,s*.12,-.12,.12,1,1.25,1);return a;});};
    const chan=(m,x=.32,r=.2)=>[-1,1].forEach(s=>cau(F,m,r,s*x,.12,.12,1.05,.62,1.3));
    [()=>{/* Quỷ Tiêu Hoang: quỷ đỏ, sừng, hai tay hai túi đồ */
      const m=D('#e8413c'),b=D('#ffb38a');cau(F,m,.78,0,.92,0,1,1.06,.88);cau(F,b,.5,0,.68,.34,1,.95,.75);for(const s of [-1,1])them(F,chop(.17,.52,s*.2),D('#ffe2b0',.35),s*.4,1.56,0,0,0,-s*.35);
      them(F,chop(.12,.4,.1),D('#ff8a1f'),0,1.68,.05);them(F,chop(.09,.3,-.12),D('#ffc02e'),-.12,1.68,.08);mat(1.16,.62,.25);tay(m,.86,.72);chan(m);
      [['#4bb7e8','#fff'],['#ffd257','#d8323a']].forEach(([c,n],i)=>{const a=this.tay[i],s=i?1:-1;them(a,new T.BoxGeometry(.4,.44,.24),D(c),s*.2,-.52,.16,0,s*.2,0);them(a,new T.TorusGeometry(.11,.022,8,20,PI),D(n),s*.2,-.3,.16);});},
    ()=>{/* Yêu Tinh Lãi Vay: tai dài, đồng xu phần trăm trước bụng, bao tải sau lưng */
      const m=D('#6fb04a'),n=D('#d9ea9c');cau(F,m,.66,0,1.12,0,1.08,.94,.9);cau(F,D('#7a4a2e'),.55,0,.5,0,1.02,.95,.85);for(const s of [-1,1]){const t=them(F,new T.ConeGeometry(.2,.85,20),m,s*.95,1.3,-.02,0,0,-s*1.32);t.scale.z=.45;const u=them(F,new T.ConeGeometry(.11,.6,16),n,s*.9,1.29,.075,0,0,-s*1.32);u.scale.z=.3;}
      cau(F,n,.15,0,1.06,.66,.9,1.1,1.2);mat(1.24,.56,.25,{mat:'#e8442e'});this.mm.position.y=-.42;tay(m,.68,.56,.15);chan(D('#4a2c1c'),.28,.19);
      const x=them(F,new T.CylinderGeometry(.27,.27,.08,36),VANG,0,.5,.54,PI/2);x.rotation.order='XYZ';them(F,new T.CircleGeometry(.21,32),new T.MeshStandardMaterial({map:chu('%','#ffd84a','#8a4a10',128,128,92),roughness:.4}),0,.5,.585);
      cau(F,D('#c89a62',.9),.48,-.3,.85,-.56,1,1.1,.85);cau(F,D('#a87a44',.9),.13,-.3,1.4,-.56);},
    ()=>{/* Ma Trà Sữa: cả ly là thân, trân châu nằm dưới đáy */
      const m=D('#d9a878',.25,{clearcoat:.9});them(F,new T.CylinderGeometry(.68,.5,1.3,48),m,0,.82,0);cau(F,D('#e8c49a',.25),.67,0,1.46,0,1,.18,1);
      them(F,new T.TorusGeometry(.69,.055,12,48),D('#ffffff',.3),0,1.46,0,PI/2);const v=them(F,new T.SphereGeometry(.64,36,18,0,2*PI,0,PI/2),new T.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.28,roughness:.08,depthWrite:false}),0,1.47,0);v.scale.y=.62;v.castShadow=false;
      cau(F,D('#fffaf0',.7),.34,-.12,1.62,.05,1.2,.6,1);cau(F,D('#fffaf0',.7),.24,.2,1.66,-.04);them(F,new T.CylinderGeometry(.075,.075,1.1,20),D('#ff6f91',.35),.24,2.02,-.1,0,0,-.2);
      const p=M('#2c1a14',.18);for(let i=0;i<26;i++){const a=i*2.4,h=.26+.34*((i*7)%10)/10,r=.5+.14*(h-.17);cau(F,p,.085,Math.sin(a)*r,h,Math.cos(a)*r);}mat(1.0,.62,.24,{mat:'#7a4ae0'});tay(m,.92,.7,.14);chan(D('#b8845a'),.26,.17);},
    ()=>{/* Cáo Giảm Giá: tai to, đuôi bông, đeo thẻ giảm nửa giá */
      const m=D('#f58a3a'),k=D('#fff4e2');cau(F,m,.62,0,1.22,0,1.12,.92,.9);cau(F,m,.5,0,.55,0,1,1.05,.85);cau(F,k,.36,0,.5,.24,1,1.1,.7);for(const s of [-1,1]){them(F,new T.ConeGeometry(.24,.56,20),m,s*.42,1.83,0,0,0,-s*.24).scale.z=.55;them(F,new T.ConeGeometry(.13,.34,16),D('#5a2c1c'),s*.42,1.79,.09,0,0,-s*.24).scale.z=.4;cau(F,k,.3,s*.27,1.02,.36,1,.75,.75);}
      cau(F,DEN,.075,0,1.1,.7);mat(1.34,.52,.25,{mat:'#3f9a4a'});this.mm.position.set(0,-.4,.1);tay(m,.72,.5,.14);chan(D('#5a2c1c'),.26,.18);
      const d=this.duoi=new T.Group();d.position.set(.2,.45,-.4);F.add(d);cau(d,m,.34,.32,.22,-.12,1.35,1,1);cau(d,m,.36,.62,.6,-.16,1,1.3,1);cau(d,k,.27,.66,1.02,-.16,.95,1.25,.95);
      const t=them(F,new T.BoxGeometry(.62,.4,.05),new T.MeshStandardMaterial({map:chu('-50%','#e8343a','#fff',192,128,72),roughness:.5}),0,.6,.55,-.12,0,.1);this.the=t;},
    ()=>{/* Bóng Ma Quên Ghi: lơ lửng, ôm tờ giấy trắng */
      this.bay=true;const m=D('#9a8cf0',.35,{transparent:true,opacity:.93,emissive:'#5a48c8',emissiveIntensity:.25});cau(F,m,.68,0,1.25,0,1,1.02,.92);const g1=new T.CylinderGeometry(.68,.8,.9,48,6,true),p=g1.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),e=clamp((.45-p.getY(i))/.9,0,1);p.setY(i,p.getY(i)-.16*e*Math.cos(a*6));p.setX(i,p.getX(i)*(1+.06*e*Math.cos(a*6)));p.setZ(i,p.getZ(i)*(.92+.06*e*Math.cos(a*6)));}g1.computeVertexNormals();m.side=T.DoubleSide;them(F,g1,m,0,.8,0);
      mat(1.32,.58,.24,{mat:'#ff6ad0',may:D('#4a3a9c')});tay(m,.98,.7,.16);const c=them(F,new T.BoxGeometry(.5,.62,.04),new T.MeshStandardMaterial({map:chu('?','#fffdf4','#c8bfae',128,160,110),roughness:.8}),0,.6,.72,-.15,0,-.08);this.the=c;},
    ()=>{/* Sâu Đăng Ký Ngầm: năm đốt, râu, mỗi đốt một nút gia hạn */
      const A=D('#9ad04a'),B=D('#5fae3c');this.dot=[];[[0,1.2,.1,.6],[.18,.55,-.05,.5],[.62,.42,-.3,.43],[1.06,.38,-.42,.37],[1.42,.34,-.4,.29]].forEach(([x,y,z,r],i)=>{const o=cau(F,i%2?B:A,r,x,y,z,1,.95,.95);this.dot.push([o,y]);if(i)for(const s of [-1,1])cau(F,D('#ff9a3c'),.1,x+s*.13,.1,z+r*.62,1,.8,1.2);});
      for(const s of [-1,1]){them(F,chop(.05,.45,s*.2),B,s*.22,1.7,.1);cau(F,D('#ff5a7a',.3),.1,s*.42,2.14,.1);cau(F,D('#ffb0a0'),.11,s*.44,1.02,.58,1,.7,.5);}mat(1.3,.62,.24,{mat:'#e8442e'});tay(A,.72,.5,.13);
      const n=them(F,new T.CapsuleGeometry(.13,.36,8,20),D('#e8343a',.3),.2,.56,.48,0,.1,PI/2);n.scale.z=.6;},
    ()=>{/* Đại Vương Nợ: to nhất, vương miện, áo choàng, búa */
      const m=D('#6a4ab8'),b=D('#b8a0f0');cau(F,m,.92,0,1.05,0,1,1.05,.9);cau(F,b,.6,0,.78,.38,1,.95,.75);for(const s of [-1,1])them(F,chop(.18,.6,s*.42),D('#f4e2c0',.35),s*.62,1.62,0,0,0,-s*.7);
      them(F,new T.CylinderGeometry(.42,.38,.22,32,1,true),M('#ffc83a',.28,{metalness:.75,side:T.DoubleSide}),0,2.12,0);for(let i=0;i<6;i++){const a=i*PI/3;them(F,new T.ConeGeometry(.1,.24,12),VANG,Math.sin(a)*.4,2.32,Math.cos(a)*.4);cau(F,D(i%2?'#e83a4a':'#3aa8f0',.15),.055,Math.sin(a)*.42,2.12,Math.cos(a)*.42);}
      const ao=them(F,new T.CylinderGeometry(.72,1.2,1.5,40,1,true,PI/2+.25,PI-.5),D('#b8243a',.7,{side:T.DoubleSide}),0,.9,-.08);ao.scale.z=.95;mat(1.32,.76,.29,{mat:'#ff5a3a'});tay(m,.98,.88,.22);chan(D('#4a328c'),.4,.25);
      const a=this.tay[0];them(a,new T.CylinderGeometry(.055,.055,1.1,14),D('#8a5a3a',.8),-.2,.12,.26,.2);them(a,new T.CylinderGeometry(.26,.26,.62,28),D('#5a5a68',.35,{metalness:.5}),-.2,.72,.38,0,0,PI/2);}
    ][loai]();
    this.co=[1,.98,.95,.95,1,.95,1.06][loai];g.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});
    this.mau0=new Map();g.traverse(o=>{if(o.isMesh&&o.material.emissive&&!this.mau0.has(o.material))this.mau0.set(o.material,[o.material.emissive.clone(),o.material.emissiveIntensity]);});
  }
  /* chỗ miệng, để đạn bay ra */
  mieng(){return this.mm.getWorldPosition(V(0,0,0));}
  dau(){return this.mat.getWorldPosition(V(0,0,0));}
  trung(manh){this.trungT=0;this.lucT=manh?1.6:1;}
  danh(manh){this.danhT=0;this.lucD=manh?1.5:1;}
  update(dt){
    const t=this.t+=dt,F=this.F;this.vao=Math.min(1,this.vao+dt/.7);this.trungT+=dt;this.danhT+=dt;this.gongV=lerp(this.gongV,this.gong?1:0,1-Math.exp(-dt*5));this.cuoi=Math.max(0,this.cuoi-dt);
    const v=this.vao,ra=v<1?1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2):1,th=Math.sin(t*2.6),gn=this.gongV;let nen=.03*th,x=0,y=0,z=0,rz=0,rx=0;
    if(this.bay)y+=.12+.09*Math.sin(t*1.9);
    if(gn>.01){nen-=.12*gn;x+=.035*gn*Math.sin(t*46);}
    const a=this.danhT/.75;if(a<1){const u=a<.35?-smooth(a/.35)*.35:lerp(-.35,1,smooth((a-.35)/.25))*(a<.6?1:1-smooth((a-.6)/.4));z+=.75*u*this.lucD;y+=.35*Math.max(0,Math.sin(PI*clamp((a-.3)/.4,0,1)))*this.lucD;rx+=.35*u;}
    const h=this.trungT/.55;if(h<1){const e=(1-h)*this.lucT;x+=.10*e*Math.sin(h*34);z-=.32*e*Math.sin(PI*Math.min(1,h*1.6));nen-=.16*e*Math.sin(PI*h);rx-=.25*e;}
    if(this.cuoi>0){nen+=.06*Math.abs(Math.sin(t*13));rx-=.10;}
    if(this.thua>=0){this.thua+=dt;const e=clamp(this.thua/1.5,0,1);rz+=e*e*9;y+=1.6*Math.sin(PI*Math.min(1,e*.75));this.k=Math.max(.001,1-smooth(clamp((e-.25)/.75,0,1)));this.g.visible=e<1;}
    F.position.set(x,y,z);F.rotation.set(rx,.05*Math.sin(t*1.1),rz+.03*Math.sin(t*1.7));const c=this.co*ra*this.k*(1+.10*gn);F.scale.set(c*(1-.5*nen),c*(1+nen),c*(1-.5*nen));
    const nh=h<.35?.9:0,do_=gn*(.30+.22*Math.sin(t*12));this.mau0.forEach(([c0,i0],m)=>{if(nh){m.emissive.set('#ffffff');m.emissiveIntensity=nh*.55;}else if(do_>.02){m.emissive.set('#ff2a10');m.emissiveIntensity=do_;}else{m.emissive.copy(c0);m.emissiveIntensity=i0;}});
    if(this.tay)this.tay.forEach((g,i)=>{const s=i?1:-1;g.rotation.z=s*(.10*Math.sin(t*2.6+i)+1.5*gn);g.rotation.x=a<1?-1.3*Math.sin(PI*Math.min(1,a*1.3)):0;});
    if(this.duoi)this.duoi.rotation.z=.22*Math.sin(t*2.2);if(this.dot)this.dot.forEach(([o,y0],i)=>{o.position.y=y0+(i?.05*Math.sin(t*3-i*.9):0);});
    this.mi.forEach(([l,s])=>{l.position.y=.225-.05*gn+(h<1?.08:0);});this.mm.scale.set(1,1+(a<1||this.cuoi>0?.55:0)+.25*gn+(h<1?.4:0),1);
    const cm=(t%3.7)<.13?.12:1;this.mat.children.forEach((e,i)=>{if(i<2)e.scale.y=lerp(e.scale.y,cm,1-Math.exp(-dt*40));});
  }
  huy(){this.g.removeFromParent();this.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(![DEN,TRANG,VANG,HONG].includes(o.material)){o.material.map?.dispose();o.material.dispose();}}});}
}
