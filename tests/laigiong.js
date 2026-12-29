/* Luật lai giống (rong3d/giong.js): tổng tỉ lệ = 1, giống nào cũng săn được, gieo thật khớp bảng tỉ lệ, gen hợp lệ. Chạy: node tests/laigiong.js */
(async()=>{
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'../rong3d/giong.js'),'utf8');
const G=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
let loi=0;const dung=(t,ok)=>{console.log((ok?'✓ ':'✗ ')+t);if(!ok)loi++;};
const goc=[...Array(7)].map((_,m)=>({m})),lai=G.GIONG.map((_,g)=>({m:7+g,g})),het=[...goc,...lai],tong=t=>t.reduce((s,x)=>s+x[1],0);
let ok=true;for(const a of het)for(const b of het)if(a!==b&&Math.abs(tong(G.tiLe(a,b))-1)>1e-9)ok=false;dung('mọi cặp có tổng tỉ lệ bằng 100%',ok);
const ra=new Set();for(const a of goc)for(const b of goc)if(a!==b)G.tiLe(a,b).forEach(([g])=>ra.add(g));dung('bé gốc ra được 11 giống, trừ Cầu Vồng',ra.size===11&&!ra.has(11));
dung('Cầu Vồng ra từ hai bé lai',G.tiLe(lai[0],lai[1]).some(([g])=>g===11));
let k2=true;G.GIONG.forEach((x,i)=>{if(x.bac===2)return;if(!G.tiLe({m:x.goc[0]},{m:x.goc[1]}).some(([g])=>g===i))k2=false;});dung('mỗi giống ra được từ đúng cặp hệ của mình',k2);
const x=G.tiLe({m:0},{m:3},new Set([0,2]),4);dung('xui 4 lần thì chắc chắn ra giống mới',x.every(([g])=>![0,2].includes(g))&&Math.abs(tong(x)-1)<1e-9);
const mm=(m,g)=>({m,g,mm:{than:'#ff8f1f',sang:'#ffb52e',lua:'#f23a1a',ngon:'#ff9430',...(g!==undefined?{sungL:G.GIONG[g].sungL,canhL:G.GIONG[g].canhL,kieu:2}:{})}}),A=mm(7,0),B=mm(12,5),dem={},N=40000;let gen=true,keS=0;
for(let i=0;i<N;i++){const c=G.laiGiong(A,B,new Set(),0);dem[c.g]=(dem[c.g]||0)+1;const m=G.bangMau({m:99,...c});if(!G.SUNG[c.sungL]||!G.CANH[c.canhL]||!/^#[0-9a-f]{6}$/.test(m.than)||!(c.kieu>=0&&c.kieu<7))gen=false;if(c.tuS>=0)keS++;}
dung('gen của con luôn hợp lệ',gen);dung('con có lúc mang sừng của bố mẹ',keS>N*.15&&keS<N*.45);
dung('gieo thật khớp bảng tỉ lệ',G.tiLe(A,B).every(([g,p])=>Math.abs((dem[g]||0)/N-p)<.012));
console.log(loi?loi+' lỗi':'Đạt hết');process.exit(loi?1:0);
})();
