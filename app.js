/* ---------- DATA ---------- */
const BANKS=[{code:'AGB',name:'Agribank',color:'#8b1e2f'},{code:'VCB',name:'Vietcombank',color:'#00733e'},{code:'BIDV',name:'BIDV',color:'#0a4f8c'},{code:'MB',name:'MB Bank (Quân đội)',color:'#c8102e'},{code:'CTG',name:'VietinBank',color:'#0033a0'},{code:'TCB',name:'Techcombank',color:'#e4032e'},{code:'ACB',name:'ACB',color:'#003da5'},{code:'SHB',name:'SHB',color:'#f7941d'},{code:'MSB',name:'MSB (Hàng Hải)',color:'#f36f21'},{code:'CB',name:'CB Bank (Xây dựng)',color:'#1b6fb5'},{code:'OJB',name:'Oceanbank',color:'#0a4f8c'},{code:'GPB',name:'GPBank',color:'#009944'},{code:'VPB',name:'VPBank',color:'#00a651'},{code:'STB',name:'Sacombank',color:'#0066b3'},{code:'SCB',name:'SCB (Sài Gòn)',color:'#004b93'},{code:'EIB',name:'Eximbank',color:'#f7941d'},{code:'HDB',name:'HDBank',color:'#e2231a'},{code:'PVC',name:'PVcomBank',color:'#004b93'},{code:'TPB',name:'TPBank',color:'#7b2d8e'},{code:'VIB',name:'VIB',color:'#1b75bc'},{code:'OCB',name:'OCB (Phương Đông)',color:'#00335c'},{code:'LPB',name:'LPBank',color:'#e2231a'},{code:'DAB',name:'DongABank',color:'#f7941d'},{code:'SEA',name:'SeABank',color:'#7b2d8e'},{code:'BAB',name:'Bac A Bank',color:'#009944'},{code:'ABB',name:'ABBANK',color:'#f9a51a'},{code:'BVB',name:'BaoVietBank',color:'#f4b400'},{code:'VAB',name:'VietABank',color:'#0a4f8c'},{code:'VBB',name:'VietBank',color:'#009944'},{code:'SGB',name:'Saigonbank',color:'#0066b3'},{code:'NAB',name:'Nam A Bank',color:'#f36f21'},{code:'NCB',name:'NCB',color:'#00a99d'},{code:'PGB',name:'PG Bank',color:'#f7941d'},{code:'CITI',name:'Citibank',color:'#003b70'},{code:'HSBC',name:'HSBC',color:'#db0011'},{code:'SHBVN',name:'Shinhan Bank',color:'#0033a0'}];
/* v118: logo ngân hàng / ví điện tử (banklogos/*.webp – nhãn hiệu thuộc các ngân hàng; ảnh lấy từ gói npm vietqr-zero, MIT).
   Nhận theo mã ngân hàng của ví (bankCode), không có thì theo tên ví / tên ngân hàng. */
const BANK_LOGO_CODE={AGB:'vba',CTG:'icb',CB:'cbb',OJB:'mbv',PVC:'pvcb',DAB:'vikki',SEA:'seab',VBB:'vietbank',SGB:'sgicb',CITI:'citibank'};
const BANK_LOGOS='abb acb bab bidv bvb cake cbb cimb citibank coopbank dbs eib gpb hdb hlbvn hsbc ibk icb ivb kbank kebhanahcm kebhanahn klb kookmin lpb mafc mb mbv momo msb nab ncb nhbhn ocb pbvn pgb pvcb scb scvn seab sgicb shb shbvn stb tcb timo tpb ubank uob vab vba vbsp vcb vccb vib vietbank vikki vnptmoney vpb vrb vtlmoney wvn'.split(' ');
const BANK_LOGO_ALIAS=[[/vietcombank|\bvcb\b/,'vcb'],[/vietinbank|\bctg\b/,'icb'],[/\bbidv\b/,'bidv'],[/agribank/,'vba'],[/techcombank|\btcb\b/,'tcb'],[/\bmb ?bank\b|\bmb\b/,'mb'],[/\bacb\b|a chau/,'acb'],[/vp ?bank|\bvpb\b/,'vpb'],[/tp ?bank|\btpb\b/,'tpb'],[/sacombank|\bstb\b/,'stb'],[/hd ?bank|\bhdb\b/,'hdb'],[/\bvib\b/,'vib'],[/shinhan/,'shbvn'],[/\bshb\b/,'shb'],[/eximbank|\beib\b/,'eib'],[/\bmsb\b|maritime|hang hai/,'msb'],[/\bocb\b|phuong dong/,'ocb'],[/lp ?bank|lienviet|loc phat/,'lpb'],[/seabank|dong nam a/,'seab'],[/vikki|dong ?a ?bank|\bdonga\b|\bdong a\b/,'vikki'],[/\bcake\b/,'cake'],[/\btimo\b/,'timo'],[/\bubank\b/,'ubank'],[/momo/,'momo'],[/viettel ?(money|pay)/,'vtlmoney'],[/vnpt ?(money|pay)/,'vnptmoney'],[/\bhsbc\b/,'hsbc'],[/\bciti(bank)?\b/,'citibank'],[/standard chartered/,'scvn'],[/woori/,'wvn'],[/\buob\b/,'uob'],[/kbank|kasikorn/,'kbank'],[/pvcom/,'pvcb'],[/nam ?a ?bank/,'nab'],[/bac ?a ?bank/,'bab'],[/abbank|an binh/,'abb'],[/viet ?a ?bank/,'vab'],[/bao ?viet/,'bvb'],[/\bncb\b|quoc dan/,'ncb'],[/pg ?bank/,'pgb'],[/kien ?long/,'klb'],[/\bvietbank\b/,'vietbank'],[/saigon ?bank/,'sgicb'],[/gp ?bank|dau khi toan cau/,'gpb'],[/co-?op ?bank/,'coopbank'],[/\bcb ?bank\b|xay dung/,'cbb'],[/\bdbs\b/,'dbs'],[/\bcimb\b/,'cimb'],[/hong ?leong/,'hlbvn'],[/public ?bank/,'pbvn'],[/indovina|\bivb\b/,'ivb'],[/\bvrb\b|viet nga/,'vrb'],[/kookmin/,'kookmin'],[/\bibk\b/,'ibk'],[/keb ?hana|hana ?bank/,'kebhanahn'],[/ban ?viet|bvbank|viet ?capital/,'vccb'],[/oceanbank|\bmbv\b/,'mbv'],[/\bscb\b|sai ?gon thuong mai/,'scb'],[/nonghyup/,'nhbhn'],[/chinh sach xa hoi|\bvbsp\b/,'vbsp']];
function bankLogoKey(w){
  if(!w||w.type==='cash')return '';
  const c=String(w.bankCode||'').trim();
  if(c){const k=BANK_LOGO_CODE[c.toUpperCase()]||c.toLowerCase().replace(/[^a-z0-9]/g,'');if(BANK_LOGOS.includes(k))return k;}
  const n=(' '+[w.bankName,w.name].filter(Boolean).join(' ')+' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  for(const [re,k] of BANK_LOGO_ALIAS)if(re.test(n))return k;
  return '';
}
/* v119: chỉ dùng BIỂU TƯỢNG (bỏ chữ), ảnh vuông, mọi ô cùng cỡ. Ngân hàng có logo toàn chữ (không có biểu tượng riêng) → ô màu thương hiệu + chữ viết tắt */
const BANK_LOGO_TXT={abb:['ABB','#0cb4b4'],acb:['ACB','#243c9c'],cake:['CAKE','#fc3c9c'],citibank:['citi','#2454e4'],ivb:['IVB','#0c6cb4'],mafc:['MAFC','#0c3c6c'],nab:['NAB','#0c6cb4'],stb:['STB','#0c549c'],timo:['TIMO','#5a2d82'],ubank:['ÜB','#fcb424'],momo:['momo','#a50064']};
function bankLogoHtml(w,cls){
  const k=bankLogoKey(w);if(!k)return '';
  const c=cls?' '+cls:'',t=BANK_LOGO_TXT[k];
  if(t){const [bg,fg]=typeof wbColors==='function'?wbColors(t[1]):[t[1],'#fff'];return '<span class="bk-logo bk-txt'+c+(t[0].length>3?' bk-4':'')+'" style="background:'+bg+';color:'+fg+'">'+t[0]+'</span>';}
  return '<span class="bk-logo'+c+'"><img src="banklogos/'+k+'.webp" alt="" decoding="async" draggable="false"></span>';
}
/* v120: ví KHÔNG có logo ngân hàng – ô trắng bo góc (cùng cỡ logo) + biểu tượng 3D theo loại ví;
   ZaloPay/ShopeePay/VNPay = ô màu thương hiệu + chữ. Ví ngân hàng có mã nhưng chưa có logo: trả '' (giữ ô mã màu v117). */
const WALLET_TXT=[[/zalo/,'Zalo<br>Pay','#0068ff'],[/shopee/,'Shopee<br>Pay','#ee4d2d'],[/vn ?pay/,'VN<br>PAY','#005baa']];
function walletIconHtml(w,cls){
  const lg=bankLogoHtml(w,cls);if(lg)return lg;
  const c=cls?' '+cls:'',cr=isCredit(w),nm=String(w.name||'').toLowerCase();
  const t=WALLET_TXT.find(x=>x[0].test(nm));
  if(t&&!cr&&w.type!=='saving'){const [bg,fg]=typeof wbColors==='function'?wbColors(t[2]):[t[2],'#fff'];return '<span class="bk-logo bk-txt bk-2l'+c+'" style="background:'+bg+';color:'+fg+'">'+t[1]+'</span>';}
  if(w.bankCode&&!cr&&w.type!=='saving')return '';
  const n=cr?'credit-card':w.type==='saving'?'money-bag':w.type==='ewallet'?'purse':w.type==='cash'?'dollar-banknote':'bank';
  return '<span class="bk-logo bk-3d'+c+'"><img src="'+iconImg(n)+'" alt="" decoding="async" draggable="false"></span>';
}
const WTYPES=[{id:'cash',name:'Tiền mặt',color:'#22a765'},{id:'bank',name:'Ngân hàng',color:'#1487d8'},{id:'ewallet',name:'Ví điện tử',color:'#f7941d'},{id:'credit',name:'Thẻ tín dụng',color:'#e0483c'},{id:'saving',name:'Tiết kiệm',color:'#7b2d8e'}];
/* Hạng mục thu/chi – mỗi mục có biểu tượng riêng (emoji). icon:'e:<emoji>' được hàm icon() vẽ thành emoji */
const CAT_TINTS=['rgba(20,135,216,.16)','rgba(224,160,0,.16)','rgba(224,72,60,.16)','rgba(34,167,101,.16)'];
const CAT_DEF={
  chi:[
    ['Ăn uống','🥗','#22a765',[['Ăn tiệm','🍽️'],['Cafe','☕'],['Ăn sáng','🍩'],['Ăn trưa','🍜'],['Ăn tối','🥩'],['Đi chợ/siêu thị','🛒']]],
    ['Hiếu hỉ','🕯️','#b0578a',[['Cưới xin','💍'],['Biếu tặng','🎁'],['Ma chay','🪷'],['Thăm hỏi','🤒']]],
    ['Đi lại','📍','#c9860b',[['Taxi/thuê xe','🚕'],['Xăng xe','⛽'],['Bảo hiểm xe','🛡️'],['Gửi xe','🅿️'],['Rửa xe','🚿'],['Sửa chữa, bảo dưỡng xe','🔧']]],
    ['Dịch vụ sinh hoạt','🏠','#1487d8',[['Điện thoại di động','📱'],['Gas','🔥'],['Internet','📶'],['Nước','💧'],['Thuê người giúp việc','🧹'],['Truyền hình','📺'],['Điện','💡'],['Điện thoại cố định','☎️']]],
    ['Nhà cửa','🏡','#0e6fb8',[['Mua sắm đồ đạc','🛋️'],['Sửa chữa nhà cửa','🔨'],['Thuê nhà','🔑']]],
    ['Con cái','👶','#e0a000',[['Học phí','🎓'],['Sách vở','📚'],['Sữa','🍼'],['Tiền tiêu vặt','💵'],['Đồ chơi','🧸']]],
    ['Hưởng thụ','🏖️','#7b2d8e',[['Du lịch','🗺️'],['Làm đẹp','💆'],['Mỹ phẩm','💄'],['Phim ảnh, ca nhạc','🎬'],['Vui chơi giải trí','🎵']]],
    ['Ngân hàng','🏦','#0a4f8c',[['Phí chuyển khoản','💸'],['Thanh toán thẻ tín dụng','💳'],['Trả lãi vay','📈']]],
    ['Phát triển bản thân','🌱','#22a765',[['Giao lưu, quan hệ','🤝'],['Học hành','✏️']]],
    ['Sức khỏe','❤️','#e0483c',[['Khám chữa bệnh','🩺'],['Thuốc men','💊'],['Thể thao','⚽']]],
    ['Trang phục','👔','#1b6fb5',[['Giày dép','👟'],['Phụ kiện khác','🕶️'],['Quần áo','👕']]],
    ['Khác','📦','#7c8b98',[['Khác','📦'],['Tạm ứng ăn chung','🍻']]]
  ],
  thu:[
    ['Lương','💰','#22a765',[]],['Thưởng','🏅','#e0a000',[]],['Được cho/tặng','🤲','#b0578a',[]],
    ['Lãi tiết kiệm','🐷','#e0483c',[]],['Tiền lãi','🪙','#1487d8',[]],['Thu hồi nợ','🔁','#0e6fb8',[]],['Thu lại tạm ứng','🍻','#c9860b',[]],['Khác','🌼','#7c8b98',[]]
  ]
};
const ITEM_EMOJI={};
const GROUPS={};
/* Hạng mục tự tạo của người dùng (đồng bộ Cloud):
   customCats[type] = {groups:[{name,emoji,items:[[tên,emoji],...]}], add:{'Tên nhóm':[[tên,emoji],...]}, hidden:['Nhóm|Mục',...]} */
let customCats={};
try{customCats=JSON.parse(localStorage.getItem('tc_custom_cats')||'{}')||{};}catch(e){customCats={};}
const CUSTOM_ACCENTS=['#22a765','#1487d8','#c9860b','#b0578a','#7b2d8e','#e0483c','#0e6fb8','#e0a000'];
function ccOf(type){const c=(customCats&&customCats[type])||{};return {groups:Array.isArray(c.groups)?c.groups:[],add:(c.add&&typeof c.add==='object')?c.add:{},hidden:Array.isArray(c.hidden)?c.hidden:[]};}
function rebuildGroups(){
  Object.keys(ITEM_EMOJI).forEach(k=>delete ITEM_EMOJI[k]);
  Object.keys(CAT_DEF).forEach(type=>{
    const cc=ccOf(type);
    const defs=CAT_DEF[type].map(d=>[d[0],d[1],d[2],d[3].slice()]);
    const custom=cc.groups.filter(g=>g&&g.name&&!defs.some(d=>d[0]===g.name)).map((g,i)=>[g.name,g.emoji||'📁',CUSTOM_ACCENTS[i%CUSTOM_ACCENTS.length],(g.items||[]).filter(x=>x&&x[0]).map(x=>[x[0],x[1]||g.emoji||'📁']),true]);
    /* nhóm "Khác" luôn nằm cuối */
    const kIdx=defs.findIndex(d=>d[0]==='Khác');const khac=kIdx>=0?defs.splice(kIdx,1):[];
    const all=defs.concat(custom,khac);
    all.forEach(d=>{const extra=cc.add[d[0]];if(Array.isArray(extra)&&type==='chi')extra.forEach(x=>{if(x&&x[0]&&!d[3].some(y=>y[0]===x[0]))d[3].push([x[0],x[1]||'📌']);});});
    GROUPS[type]=all.map(([name,emo,accent,items,isCustom],gi)=>{
      const single=type==='thu'||!items.length;
      const list=single?[[name,emo]]:items;
      list.forEach(([n,e])=>{ITEM_EMOJI[type+'|'+name+'|'+n]=e;if(!ITEM_EMOJI[n])ITEM_EMOJI[n]=e;});
      return {name,emoji:emo,icon:'e:'+emo,accent,bg:CAT_TINTS[gi%4],items:list.map(x=>x[0]),single,custom:!!isCustom};
    });
  });
}
rebuildGroups();
/* Mục bị ẩn: vẫn giữ trong dữ liệu (giao dịch cũ không lỗi), chỉ không hiện khi chọn hạng mục */
function catHidden(type,group,item){const h=ccOf(type).hidden;return h.includes(group+'|'+item)||h.includes(group+'|*');}
function visibleItems(type,G){return G.items.filter(it=>!catHidden(type,G.name,it));}
function itemEmoji(type,group,item){return ITEM_EMOJI[type+'|'+group+'|'+item]||ITEM_EMOJI[item]||((GROUPS[type]||[]).find(g=>g.name===group)||{}).emoji||'📦';}
function itemTint(type,group,item){const g=(GROUPS[type]||[]).find(x=>x.name===group);if(!g)return CAT_TINTS[0];const i=g.items.indexOf(item);return i<0?g.bg:CAT_TINTS[i%4];}
/* v120: ô icon hạng mục tô màu nhạt theo màu của NHÓM (mọi mục trong nhóm cùng màu) – CSS đọc --pi (nền) và --pib (viền mảnh) */
function hexRgba(h,a){const m=/^#?([0-9a-f]{6})$/i.exec(String(h||'').trim());if(!m)return '';const n=parseInt(m[1],16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')';}
function tintVars(hex){const bg=hexRgba(hex,.17);return bg?'--pi:'+bg+';--pib:'+hexRgba(hex,.3)+';':'';}
function grpTintVars(type,group,accent){const g=(GROUPS[type]||[]).find(x=>x.name===group);return tintVars((g&&g.accent)||accent||'#c29a5c');}
/* Chuyển các giao dịch/ngân sách/định kỳ cũ (nhóm cũ: Di chuyển, Gia đình, Cá nhân, Thu nhập) sang hạng mục mới */
const LEGACY_ITEM_MAP={chi:{'Cà phê':['Ăn uống','Cafe'],'Ăn sáng':['Ăn uống','Ăn sáng'],'Ăn trưa':['Ăn uống','Ăn trưa'],'Ăn tối':['Ăn uống','Ăn tối'],
  'Xăng xe':['Đi lại','Xăng xe'],'Taxi':['Đi lại','Taxi/thuê xe'],'Grab':['Đi lại','Taxi/thuê xe'],'Gửi xe':['Đi lại','Gửi xe'],
  'Điện':['Dịch vụ sinh hoạt','Điện'],'Nước':['Dịch vụ sinh hoạt','Nước'],'Internet':['Dịch vụ sinh hoạt','Internet'],
  'Mua sắm':['Nhà cửa','Mua sắm đồ đạc'],'Y tế':['Sức khỏe','Khám chữa bệnh'],'Giáo dục':['Phát triển bản thân','Học hành'],
  'Quần áo':['Trang phục','Quần áo'],'Mỹ phẩm':['Hưởng thụ','Mỹ phẩm'],'Giải trí':['Hưởng thụ','Vui chơi giải trí'],'Du lịch':['Hưởng thụ','Du lịch'],
  'Thể thao':['Sức khỏe','Thể thao'],'Sức khỏe':['Sức khỏe','Khám chữa bệnh']}};
const LEGACY_GROUP_MAP={'Di chuyển':'Đi lại','Gia đình':'Dịch vụ sinh hoạt','Cá nhân':'Hưởng thụ'};
function legacyTarget(type,group,item){
  if(type==='thu'&&group==='Thu nhập'){const g=GROUPS.thu.find(x=>x.name===item);return g?[g.name,g.name]:['Khác',item];}
  const gs=GROUPS[type];if(!gs)return null;
  if(gs.some(g=>g.name===group&&(g.items.includes(item)||item===group)))return null;
  const m=(LEGACY_ITEM_MAP[type]||{})[item];return m||null;
}
/* Cho vay, thu hồi nợ, vay/trả nợ người khác, chia tiền nhóm, tạm ứng ăn chung và giao dịch được đánh dấu
   "Không tính vào thu chi" (noCF) chỉ là tiền đi/về: vẫn tính số dư ví nhưng không tính vào thu chi */
const NON_CF_ITEMS=['Cho vay','Thu hồi nợ','Vay nợ khác','Trả nợ vay khác','Tạm ứng ăn chung','Thu lại tạm ứng'];
function isCashFlow(t){return !(t.noCF||t.debtId||t.split||t.group==='Thu hồi nợ'||NON_CF_ITEMS.includes(t.item));}
/* Ô "Không tính vào thu chi" ở màn Thêm giao dịch: mục luôn loại trừ (vd. Tạm ứng ăn chung) thì tự tích và khoá */
function syncNoCfChk(force){
  const c=document.getElementById('noCfChk');if(!c)return;
  const fixed=!!selectedItem&&(NON_CF_ITEMS.includes(selectedItem)||selectedGroup==='Thu hồi nợ');
  if(force!==undefined)c.checked=!!force;
  if(fixed)c.checked=true;
  if(c.disabled&&!fixed&&force===undefined)c.checked=false;
  c.disabled=fixed;
}
function migrateCategories(){
  let changed=false;
  (txs||[]).forEach(t=>{if(t.item==='Đi vay cá nhân'){t.item='Vay nợ khác';changed=true;}else if(t.item==='Trả nợ cá nhân'){t.item='Trả nợ vay khác';changed=true;}});
  (txs||[]).forEach(t=>{if(t.type==='chi'&&t.loanId&&t.item==='Trả lãi vay'&&t.group!=='Ngân hàng'){t.group='Ngân hàng';t.icon='';changed=true;}});
  (txs||[]).forEach(t=>{
    if(t.type!=='chi'&&t.type!=='thu')return;
    const to=legacyTarget(t.type,t.group,t.item);
    if(to){t.group=to[0];t.item=to[1];changed=true;}
    const g=GROUPS[t.type].find(x=>x.name===t.group);
    if(g&&g.items.includes(t.item)&&!String(t.icon||'').startsWith('e:')){t.icon='e:'+itemEmoji(t.type,t.group,t.item);t.accent=g.accent;t.bg=itemTint(t.type,t.group,t.item);changed=true;}
  });
  (recurring||[]).forEach(r=>{const to=legacyTarget(r.type,r.group,r.item);if(to){r.group=to[0];r.item=to[1];changed=true;}});
  Object.keys(budgets||{}).forEach(k=>{
    if(k.startsWith('item:')){const [g,it]=k.slice(5).split('|');const to=legacyTarget('chi',g,it);if(to){const nk='item:'+to[0]+'|'+to[1];if(!budgets[nk])budgets[nk]=budgets[k];delete budgets[k];changed=true;}}
    else if(LEGACY_GROUP_MAP[k]){const nk=LEGACY_GROUP_MAP[k];budgets[nk]=(budgets[nk]||0)+(budgets[k]||0);delete budgets[k];changed=true;}
  });
  return changed;
}
const ICONS={
palette:'<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10" cy="7.5" r="1.2"/><circle cx="14.5" cy="7.5" r="1.2"/>',
textsize:'<path d="M4 7V5h10v2"/><path d="M9 5v14"/><path d="M7 19h4"/><path d="M14 12v-1h7v1"/><path d="M17.5 11v8"/><path d="M16 19h3"/>',
cloudsync:'<path d="M7 18a4.5 4.5 0 1 1 .9-8.9A6 6 0 0 1 19.5 11 3.5 3.5 0 0 1 18 18H7z"/><path d="M10 14l2-2 2 2"/><path d="M12 12v5"/>',
  handshake:'<path d="M11 17l2 2a1.4 1.4 0 002-2"/><path d="M14 14l2.5 2.5a1.4 1.4 0 002-2l-3.9-3.9a2.8 2.8 0 00-4 0l-.9.9a1.4 1.4 0 01-2-2l2.8-2.8a4 4 0 015.2-.4l.5.4"/><path d="M21 11l-2 1"/><path d="M3 11l5 5 1 1a1.4 1.4 0 002-2"/><path d="M3 5l3 3 3-2"/><path d="M21 5l-3 3"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/><circle cx="12" cy="16" r="1.3"/>',
  paw:'<circle cx="7" cy="9" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="9" r="2"/><path d="M8 17c0-3 1.8-5 4-5s4 2 4 5c0 1.7-1.4 2.5-4 2.5S8 18.7 8 17z"/>',
  anuong:'<path d="M3 11h18"/><path d="M4 11a8 8 0 0016 0"/><path d="M9 5l1-3M15 5l-1-3"/>',
  dichuyen:'<rect x="2" y="11" width="20" height="6" rx="2"/><path d="M5 11l2-5h10l2 5"/><circle cx="7" cy="18" r="1.4"/><circle cx="17" cy="18" r="1.4"/>',
  house:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>',
  khac:'<path d="M4 20l4-1 11-11a2 2 0 000-3l-1-1a2 2 0 00-3 0L4 15l-1 5z"/>',
  luong:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 10h18"/><circle cx="17" cy="14" r="1.4"/>',
  bank:'<path d="M3 10l9-6 9 6"/><path d="M4 10v9h16v-9"/><path d="M9 10v9M15 10v9"/><path d="M2 22h20"/>',
  wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="16" cy="14" r="1.3"/>',
  home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  chart:'<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M2 20h20"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  dots:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  trash:'<path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m2 0-1 13a2 2 0 01-2 2H9a2 2 0 01-2-2L6 7"/>',
  transfer:'<path d="M7 7h13l-4-4"/><path d="M17 17H4l4 4"/>',
  repeat:'<path d="M17 2l4 4-4 4"/><path d="M3 12v-2a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 12v2a4 4 0 01-4 4H3"/>',
  download:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  upload:'<path d="M12 21V9"/><path d="M7 14l5-5 5 5"/><path d="M5 3h14"/>',
  piggy:'<path d="M4 12a7 7 0 0113-3l2-1v3l-2 1a7 7 0 01-1 3v2a1 1 0 01-1 1h-2v-2h-3v2H8a1 1 0 01-1-1v-2a7 7 0 01-3-3z"/><circle cx="15" cy="10" r="0.6"/>',
  trophy:'<path d="M7 4h10v3a5 5 0 01-10 0V4z"/><path d="M7 5H4a3 3 0 003 3"/><path d="M17 5h3a3 3 0 01-3 3"/><path d="M10 14h4v3h-4z"/><path d="M8 20h8"/><path d="M12 17v3"/>'
};
/* Biểu tượng (icons.js): hạng mục = Fluent Emoji (Microsoft, MIT), giao diện = Solar Bold Duotone (480 Design, CC BY 4.0).
   Cài đặt › Kiểu biểu tượng = "Emoji của máy" thì dùng lại emoji/nét vẽ cũ. */
/* Kiểu biểu tượng hạng mục: 'noto' (Google Noto, ảnh iconsnoto/ – mặc định từ v154) · 'native' (emoji của máy) · 'flat' (Fluent phẳng) · '3d' (Fluent 3D, ảnh icons3d/).
   Icon giao diện (Solar) dùng ở mọi kiểu. iconsnoto/ và icons3d/ cùng tên tệp, tra theo FLUENT_3D. */
try{if(localStorage.getItem('tc_owner')==='1'&&!localStorage.getItem('tc_icon_v154')){localStorage.setItem('tc_icon_v154','1');localStorage.setItem('tc_icon_style','noto');}}catch(e){}/* chủ app chọn Noto: bật một lần, sau đó đổi lại thì giữ nguyên */
function iconStyle(){let s='';try{s=localStorage.getItem('tc_icon_style')||'';}catch(e){}return s==='flat'||s==='3d'||s==='native'?s:'noto';}
function iconImg(n,st){st=st||iconStyle();return (st==='noto'?'iconsnoto/':'icons3d/')+n+'.webp';}
function iconNative(){return iconStyle()==='native';}
const FE_MAP={},FE3_MAP={};(function(){const F=window.FLUENT_EMOJI||{},T=window.FLUENT_3D||{};Object.keys(F).forEach(k=>{FE_MAP[k]=F[k];FE_MAP[k.replace(/\ufe0f/g,'')]=F[k];});Object.keys(T).forEach(k=>{FE3_MAP[k]=T[k];FE3_MAP[k.replace(/\ufe0f/g,'')]=T[k];});})();
function fluentSvg(e){const st=iconStyle();if(st==='native')return '';const k=String(e).replace(/\ufe0f/g,'');
  if(st==='3d'||st==='noto'){const n=FE3_MAP[e]||FE3_MAP[k];if(n)return '<img class="fe fe3d" src="'+iconImg(n,st)+'" alt="" decoding="async" draggable="false">';if(st==='noto')return '';}
  const b=FE_MAP[e]||FE_MAP[k];return b?'<svg class="fe" viewBox="0 0 32 32" width="1em" height="1em" aria-hidden="true">'+b+'</svg>':'';}
function icon(name,color,size){
  if(String(name).startsWith('e:')){const e=name.slice(2);return '<span class="emo-ic" data-f="1" style="font-size:'+Math.round((size||20)*1.05)+'px">'+(fluentSvg(e)||e)+'</span>';}
  const S=window.SOLAR_ICONS;if(S&&S[name])return '<svg class="si" viewBox="0 0 24 24" width="'+(size||20)+'" height="'+(size||20)+'" style="color:'+color+'" aria-hidden="true">'+S[name]+'</svg>';
  return '<svg viewBox="0 0 24 24" width="'+(size||20)+'" height="'+(size||20)+'" fill="none" stroke="'+color+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[name]||ICONS.khac)+'</svg>';}
/* emoji viết thẳng trong HTML (ô hạng mục, thẻ nợ, bảng chọn emoji…) → đổi sang Fluent Emoji */
function upgradeEmoji(root){if(iconNative())return;(root||document).querySelectorAll('.emo-ic:not([data-f]),.dc-ic:not([data-f]),.emo-pick button:not([data-f])').forEach(el=>{el.dataset.f='1';if(el.children.length)return;const t=el.textContent.trim(),s=t&&fluentSvg(t);if(s)el.innerHTML=s;});}
(function(){let q=false;const mo=new MutationObserver(()=>{if(q)return;q=true;Promise.resolve().then(()=>{q=false;upgradeEmoji();});});
  const start=()=>{upgradeEmoji();mo.observe(document.body,{childList:true,subtree:true});};if(document.body)start();else document.addEventListener('DOMContentLoaded',start);})();
const ICON_STYLE_NAMES={noto:'Google Noto',flat:'Phẳng (Fluent)','3d':'3D bóng bẩy (Fluent)',native:'Emoji của máy'};
function toggleIconStyle(){
  const cur=iconStyle(),demo=['🍜','⛽','💡','🎁','💰','🏠'];
  const prev=st=>demo.map(e=>{const k=e;if(st==='native')return '<span>'+e+'</span>';if(st==='3d'||st==='noto'){const n=FE3_MAP[k];return n?'<img src="'+iconImg(n,st)+'" alt="">':'<span>'+e+'</span>';}const b=FE_MAP[k];return b?'<svg viewBox="0 0 32 32">'+b+'</svg>':'<span>'+e+'</span>';}).join('');
  document.getElementById('appModalBody').innerHTML='<h3>Kiểu biểu tượng hạng mục</h3><div class="is-opts">'+['noto','native','flat','3d'].map(st=>
    '<button type="button" class="is-opt'+(st===cur?' on':'')+'" onclick="setIconStyle(\''+st+'\')"><span class="is-name">'+ICON_STYLE_NAMES[st]+(st===cur?' ✓':'')+'</span><span class="is-prev">'+prev(st)+'</span></button>').join('')+
    '</div><div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Đóng</button></div>';
  document.getElementById('appModal').classList.add('show');
}
function setIconStyle(st){try{localStorage.setItem('tc_icon_style',st);}catch(e){}location.reload();}
/* kiểu 3D, Noto: tải sẵn toàn bộ ảnh (nhỏ) để mất mạng vẫn hiện đủ – service worker tự lưu ảnh khi tải */
if(iconStyle()==='3d'||iconStyle()==='noto')setTimeout(()=>{try{const st=iconStyle(),k='tc_3d_cached',dau=st+APP_VERSION;if(localStorage.getItem(k)===dau)return;Promise.all([...new Set(Object.values(window.FLUENT_3D||{}))].map(n=>fetch(iconImg(n,st)).catch(()=>{}))).then(()=>{try{localStorage.setItem(k,dau);}catch(e){}});}catch(e){}},4000);
function fmt(n){return Number(n||0).toLocaleString('vi-VN')+' VND';}
function fmtBig(n){return Number(n||0).toLocaleString('vi-VN')+'<sup class="cur">VND</sup>';}
let hideBal=false;try{hideBal=localStorage.getItem('tc_hide_bal')==='1';}catch(e){}
const EYE_ON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.5 10.5 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4.2M6.6 6.6A17 17 0 002 12s3.6 7 10 7a10 10 0 005.4-1.6"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/></svg>';
function balHtml(n){return hideBal?'******<sup class="cur">VND</sup>':fmtBig(n);}
function toggleHideBal(ev){if(ev)ev.stopPropagation();hideBal=!hideBal;try{localStorage.setItem('tc_hide_bal',hideBal?'1':'0');}catch(e){}renderHome();try{renderAccounts();}catch(e){}}
function eyeBtn(){return '<button class="eye-btn" onclick="toggleHideBal(event)" aria-label="Ẩn/hiện số dư">'+(hideBal?EYE_OFF:EYE_ON)+'</button>';}
function fmtShort(n){return Number(n||0).toLocaleString('vi-VN');}
function attachThousandFormat(el){el.addEventListener('input',()=>{const d=el.value.replace(/\D/g,'');el.value=d?Number(d).toLocaleString('vi-VN'):'';});}
function todayStr(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function nowTime(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function ym(dateStr){return dateStr.slice(0,7);}

/* ---------- GIAO DIỆN SÁNG / TỐI ---------- */
function applyTheme(){document.documentElement.removeAttribute('data-theme');return;
  let mode='system';
  try{mode=localStorage.getItem('tc_theme')||'system';}catch(e){}
  if(mode==='light'||mode==='dark')document.documentElement.setAttribute('data-theme',mode);
  else document.documentElement.removeAttribute('data-theme');
  document.querySelectorAll('#themeToggle button').forEach(b=>b.classList.toggle('active',b.dataset.th===mode));
}
function setTheme(mode){try{localStorage.setItem('tc_theme',mode);}catch(e){}applyTheme();}

/* ---------- STATE ---------- */
let txs=[],wallets=[],budgets={},recurring=[];
try{txs=JSON.parse(localStorage.getItem('tc_txs')||'[]');}catch(e){txs=[];}
try{wallets=JSON.parse(localStorage.getItem('tc_wallets')||'[]');}catch(e){wallets=[];}
try{budgets=JSON.parse(localStorage.getItem('tc_budgets')||'{}');}catch(e){budgets={};}
try{recurring=JSON.parse(localStorage.getItem('tc_recurring')||'[]');}catch(e){recurring=[];}
try{if(migrateCategories()){localStorage.setItem('tc_txs',JSON.stringify(txs));localStorage.setItem('tc_budgets',JSON.stringify(budgets));localStorage.setItem('tc_recurring',JSON.stringify(recurring));}}catch(e){}
let debts=[];
try{debts=JSON.parse(localStorage.getItem('tc_debts')||'[]');}catch(e){debts=[];}
let loans=[];
try{loans=JSON.parse(localStorage.getItem('tc_loans')||'[]');}catch(e){loans=[];}
/* Mục tiêu tiết kiệm */
let goals=[];
try{goals=JSON.parse(localStorage.getItem('tc_goals')||'[]');}catch(e){goals=[];}
/* Giao dịch mẫu (more.js): [{id,name,type,group,item,amount,walletId,note,person,noCF}] */
let txTemplates=[];
try{txTemplates=JSON.parse(localStorage.getItem('tc_templates')||'[]')||[];}catch(e){txTemplates=[];}
/* v101: đã bỏ tính năng tin ngân hàng – dọn dữ liệu cũ trên máy */
try{['tc_bankdb','tc_inbox_secret','tc_inbox_stat'].forEach(k=>localStorage.removeItem(k));}catch(e){}
/* Ví "Tiết kiệm" bị khoá khỏi các thao tác chi tiêu/chuyển tiền thủ công.
   Toàn bộ tiền vào/ra sổ tiết kiệm chỉ được xử lý qua màn hình Ví tiền
   (gửi mới, đáo hạn, tất toán...) để tránh làm sai lệch lãi suất/kỳ hạn. */
function getSpendableWallets(){return wallets.filter(w=>w.type!=='saving');}
/* Ví có tiền thật (không gồm sổ tiết kiệm và thẻ tín dụng) — dùng cho gửi tiết kiệm, trả nợ vay, trả nợ thẻ */
function getCashWallets(){return wallets.filter(w=>w.type!=='saving'&&w.type!=='credit');}

/* ---------- SAVING POINTS / REWARD STATE ---------- */
const PET_STAGES=[
  {name:'Ngưng Khí (Luyện Khí)',required:0,step:1,desc:'Linh khí khởi động · Thức tỉnh bản năng tu luyện'},
  {name:'Trúc Cơ',required:5,step:1,desc:'Linh căn hình thành · Cơ thể dần cường đại'},
  {name:'Kết Đan',required:15,step:1,desc:'Đan điền mở ra · Linh lực tụ thành đan'},
  {name:'Nguyên Anh',required:30,step:1,desc:'Nguyên anh xuất hiện · Tiên lực gia tăng'},
  {name:'Hóa Thần',required:50,step:1,desc:'Hóa thần thành hình · Thần pháp phiêu diêu'},
  {name:'Anh Biến',required:80,step:1,desc:'Thể chất biến đổi · Linh lực thăng hoa'},
  {name:'Vấn Đỉnh',required:120,step:1,desc:'Vấn đỉnh thiên địa · Chạm đến đỉnh cao'},
  {name:'Khuy Niết',required:170,step:2,desc:'Buông bỏ chấp niệm · Tâm cảnh thanh tịnh'},
  {name:'Tịnh Niết',required:240,step:2,desc:'Tịnh niết tâm hồn · Linh lực vô hạn'},
  {name:'Toái Niết',required:330,step:2,desc:'Phá vỡ giới hạn · Tái tạo bản thân'},
  {name:'Không Niết',required:440,step:3,desc:'Không niết vô ngã · Bất sinh bất diệt'},
  {name:'Không Linh',required:580,step:3,desc:'Linh thể vô hạn · Hội tụ thiên địa'},
  {name:'Không Huyền',required:760,step:3,desc:'Không huyền vô tận · Thấu suốt vạn pháp'},
  {name:'Không Kiếp',required:1000,step:3,desc:'Không kiếp hoàn nguyên · Vượt qua luân hồi'}
];
const ACHIEVEMENTS=PET_STAGES.slice(1).map((a,i)=>({code:'cg_'+(i+2),name:a.name,required:a.required,idx:i+1}));
const DAILY_REWARD_LIMIT=5;
let rewardProfile={total_points:0,current_streak:0,longest_streak:0,last_reward_date:null};
let rewardHistory=[],userAchievements=[];
try{rewardProfile=JSON.parse(localStorage.getItem('tc_reward_profile')||'null')||rewardProfile;}catch(e){}
try{rewardHistory=JSON.parse(localStorage.getItem('tc_reward_history')||'[]');}catch(e){rewardHistory=[];}
try{userAchievements=JSON.parse(localStorage.getItem('tc_user_achievements')||'[]');}catch(e){userAchievements=[];}

/* Lưu dữ liệu: localStorage (mở app nhanh) + IndexedDB (dung lượng lớn, bản chính khi localStorage đầy) */
const LS_KEYS=[['tc_txs',()=>txs],['tc_wallets',()=>wallets],['tc_budgets',()=>budgets],['tc_recurring',()=>recurring],['tc_debts',()=>debts],['tc_loans',()=>loans],
  ['tc_reward_profile',()=>rewardProfile],['tc_reward_history',()=>rewardHistory],['tc_user_achievements',()=>userAchievements],['tc_custom_cats',()=>customCats],['tc_goals',()=>goals],['tc_templates',()=>txTemplates]];
let storeReady=false,storePending=false,storeTimer=null,lsPartial=false;
try{lsPartial=localStorage.getItem('tc_ls_partial')==='1';}catch(e){}
/* Chống chèn mã HTML (vd. nội dung SMS dán vào): đổi < > trong chữ người dùng nhập thành ‹ › */
function sanitizeData(){
  const re=/[<>]/,fix=s=>s.replace(/</g,'‹').replace(/>/g,'›');
  const f=(arr,keys)=>(Array.isArray(arr)?arr:[]).forEach(o=>{if(o&&typeof o==='object')keys.forEach(k=>{if(typeof o[k]==='string'&&re.test(o[k]))o[k]=fix(o[k]);});});
  const ren={};(Array.isArray(wallets)?wallets:[]).forEach(w=>{if(w&&typeof w.name==='string'&&re.test(w.name))ren[w.name]=fix(w.name);});
  f(txs,['note','person']);txs.forEach(t=>{if(t&&ren[t.fromName])t.fromName=ren[t.fromName];if(t&&ren[t.toName])t.toName=ren[t.toName];});
  f(wallets,['name','note','bankName']);f(debts,['person','note']);f(loans,['name','note']);f(recurring,['name','note']);f(goals,['name']);
  try{f(txTemplates,['name','note','person']);}catch(e){}
}
function saveAll(){
  try{sanitizeData();}catch(e){}
  let lsOk=true;
  LS_KEYS.forEach(([k,get])=>{try{localStorage.setItem(k,JSON.stringify(get()));}catch(e){lsOk=false;}});
  if(lsOk){if(lsPartial){lsPartial=false;try{localStorage.removeItem('tc_ls_partial');}catch(e){}}}
  else{
    /* localStorage đầy: bỏ bản cũ ở localStorage, IndexedDB giữ bản chính */
    lsPartial=true;
    ['tc_txs','tc_reward_history'].forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
    try{localStorage.setItem('tc_ls_partial','1');}catch(e){}
  }
  storeQueue(lsPartial);
  try{if(window.Cloud)window.Cloud.queuePush(buildCloudPayload);}catch(e){}
}
function storeQueue(now){
  if(!window.StcStore||!StcStore.available)return;
  if(!storeReady){storePending=true;return;}
  clearTimeout(storeTimer);
  if(now)storeFlush();else storeTimer=setTimeout(storeFlush,400);
}
function storeFlush(){
  clearTimeout(storeTimer);storeTimer=null;
  if(!storeReady||!window.StcStore)return Promise.resolve();
  return StcStore.set('state',{rev:Date.now(),data:buildCloudPayload()}).catch(e=>console.warn('IDB save',e));
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&storeTimer)storeFlush();});
window.addEventListener('pagehide',()=>{if(storeTimer)storeFlush();});
/* Khởi động: nếu localStorage không đủ dữ liệu → lấy bản chính từ IndexedDB */
async function storeInit(){
  let st=null;
  if(window.StcStore&&StcStore.available){try{st=await StcStore.get('state');}catch(e){console.warn('IDB load',e);}}
  if(lsPartial&&st&&st.data&&Array.isArray(st.data.txs)){
    applyCloudPayload(st.data);
    try{renderHome();const s=currentScreen();if(s&&s!=='home')showScreen(s);}catch(e){}
  }
  document.documentElement.classList.remove('idb-wait');
  storeReady=!!(window.StcStore&&StcStore.available);
  if(storeReady){storePending=false;storeFlush().then(()=>{try{autoBackupCheck();}catch(e){}});}
}
function buildCloudPayload(){
  return {txs,wallets,budgets,recurring,debts,loans,customBanks,rewardProfile,rewardHistory,userAchievements,customCats,goals,txTemplates,profile:profileExport()};
}
function applyCloudPayload(data){
  txs=data.txs||[];wallets=data.wallets||[];budgets=data.budgets||{};recurring=data.recurring||[];
  debts=data.debts||[];loans=data.loans||[];
  if(Array.isArray(data.customBanks)){customBanks=data.customBanks;saveCustomBanks();customBanks.forEach(b=>{if(!BANKS.some(x=>x.code===b.code))BANKS.push(b);});}
  rewardProfile=data.rewardProfile||{total_points:0,current_streak:0,longest_streak:0,last_reward_date:null};
  rewardHistory=data.rewardHistory||[];userAchievements=data.userAchievements||[];
  /* bản từ máy chưa cập nhật có thể thiếu 2 mục này → giữ nguyên dữ liệu đang có */
  if(data.customCats&&typeof data.customCats==='object'){customCats=data.customCats;rebuildGroups();}
  if(Array.isArray(data.goals))goals=data.goals;
  if(Array.isArray(data.txTemplates))txTemplates=data.txTemplates;
  try{sanitizeData();}catch(e){}
  if(data.profile&&typeof data.profile==='object')profileImport(data.profile);
  try{migrateCategories();}catch(e){}
  setTimeout(()=>{try{shrinkOldReceipts();}catch(e){}},3000);
}

let currentType='chi', selectedGroup=null, selectedItem=null, receiptData=null, editingTxId=null;

/* ---------- SỬA GIAO DỊCH ---------- */
function resetEditUI(){try{syncNoCfChk(false);}catch(e){}
  editingTxId=null;
  const ti=document.getElementById('addScreenTitle');if(ti)ti.textContent='Thêm giao dịch';
  const bt=document.getElementById('saveTxBtn');if(bt)bt.textContent='Lưu lại';
  const cb=document.getElementById('cancelEditBtn');if(cb)cb.style.display='none';
}
/* v143:ví của giao dịch cũ không có trong danh sách chọn (sổ tiết kiệm, ví đã xoá, chưa gắn ví) thì thêm đúng lựa chọn đó;
   trước đây ô chọn nhảy sang ví khác nên chỉ sửa ghi chú cũng làm lệch số dư */
function keepWalletOpt(selId,walletId,goneLabel){
  const sel=document.getElementById(selId);if(!sel)return;const v=walletId?String(walletId):'';
  if(![...sel.options].some(o=>o.value===v)){
    const w=v&&wallets.find(x=>String(x.id)===v),o=document.createElement('option');
    o.value=v;o.textContent=w?w.name:(goneLabel||(v?'Ví đã xoá':'Không gắn ví'));sel.insertBefore(o,sel.firstChild);}
  sel.value=v;
}
function openEditTx(id){
  const t=txs.find(x=>x.id===id);
  if(!t)return;
  if(t.loanId&&(t.item==='Trả nợ gốc vay'||t.item==='Trả lãi vay')&&openLoanTxEdit(t))return;
  if(t.loanId&&(t.item==='Trả nợ gốc vay'||t.item==='Trả lãi vay')){alert('Giao dịch trả nợ vay được sửa trong mục "Vay ngân hàng" (bấm ✎ ở lịch sử trả nợ) để dư nợ luôn khớp.');showScreen('loans');return;}
  /* v143:giao dịch xuất tiền cho vay / nhận tiền vay thì sửa ngay ở khoản đó để số nợ luôn khớp với ví */
  {const d=t.debtId&&debts.find(x=>x.id===t.debtId);if(d&&d.outTxId===t.id){openDebts(debtIsIn(d)?'in':'out');openDebtEdit(d.id);return;}}
  showScreen('add'); // reset về mặc định trước, rồi ghi đè bên dưới
  editingTxId=id;
  setType(t.type);
  document.getElementById('amountInput').value=fmtShort(t.amount);
  document.getElementById('dateInput').value=t.date||todayStr();
  document.getElementById('timeInput').value=t.time||nowTime();
  document.getElementById('noteInput').value=t.note||'';
  if(t.type==='family'){
    famDir=t.dir||'in';famPerson=t.person||'Vợ';renderFamFields();
    keepWalletOpt('famWallet',t.walletId);
    document.getElementById('famRepay').checked=!!t.repay;document.getElementById('famDue').value=t.dueDate||'';onFamRepay();
  }else if(t.type==='transfer'){
    const from=wallets.find(w=>w.name===t.fromName), to=wallets.find(w=>w.name===t.toName);
    keepWalletOpt('xferFrom',from&&from.id,t.fromName+' (đã xoá)');
    keepWalletOpt('xferTo',to&&to.id,t.toName+' (đã xoá)');
  }else{
    selectedGroup=t.group;selectedItem=t.item;
    renderGroupChips();renderItemGrid();
    keepWalletOpt('accSelect',t.walletId);
    document.getElementById('personInput').value=t.person||'';
    const rp=document.getElementById('receiptPreview'), ri=document.getElementById('receiptInput');
    {const ri=document.getElementById('receiptInfo');if(ri)ri.textContent=t.receipt?'Ảnh đang lưu: '+fmtKB(dataUrlBytes(t.receipt)):'';}
    if(t.receipt){receiptData=t.receipt;rp.src=t.receipt;rp.style.display='block';}
    else{receiptData=null;rp.style.display='none';if(ri)ri.value='';}
  }
  if(window.editTxExtras){try{editTxExtras(t);}catch(e){console.error(e);}}
  document.getElementById('addScreenTitle').textContent='Sửa giao dịch';
  document.getElementById('saveTxBtn').textContent='Cập nhật giao dịch';
  document.getElementById('cancelEditBtn').style.display='block';
}
function cancelEditTx(){
  resetEditUI();
  document.getElementById('amountInput').value='';document.getElementById('noteInput').value='';document.getElementById('personInput').value='';
  receiptData=null;
  showScreen('history');
}

/* ---------- NAV ---------- */
const TAB_SCREENS=['home','accounts','report','more'];
let navStack=[];
function currentScreen(){const a=document.querySelector('.screen.active');return a?a.id.replace('screen-',''):'home';}
function goBack(){
  const cur=currentScreen();
  if(cur==='add'&&editingTxId){resetEditUI();}
  const prev=navStack.pop();
  showScreen(prev||(cur==='add'?'home':'more'),true);
}
function showScreen(name,isBack){
  if((name==='reward'||name==='chars')&&!isTuTien()){name='home';}
  if(name==='admin'&&!isOwner()){name='home';}
  const cur=currentScreen();
  if(!isBack&&cur!==name){if(TAB_SCREENS.includes(name))navStack=[];else{navStack.push(cur);if(navStack.length>20)navStack.shift();}}
  window.scrollTo(0,0);
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-'+name).classList.add('active');
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  const t=document.querySelector('.tab[data-s="'+name+'"]');if(t)t.classList.add('active');
  if(name==='add'){resetEditUI();{const ai=document.getElementById('amountInput');ai.value='';ai.setAttribute('autocomplete','off');}document.getElementById('dateInput').value=todayStr();document.getElementById('timeInput').value=nowTime();renderWalletSelects();renderGroupChips();renderItemGrid();}
  if(name==='home')renderHome();
  if(name==='history'){histLimit=HIST_STEP;renderHistory();}
  if(name==='family')renderFamily();
  if(name!=='accounts'){const af=document.getElementById('addAccForm');if(af&&af.style.display!=='none')cancelAccForm();}
  if(name==='accounts')renderAccounts();
  if(name==='report')renderReport();
  if(name==='budget')renderBudget();
  if(name==='recurring')renderRecurring();
  if(name==='debts')renderDebts();
  if(name==='loans')renderLoans();
  if(name==='reward')renderReward();
  if(name==='more'){updateLockMenu();renderModeSwitch();renderSkinOpts();renderMoreGroups();}
  if(name==='chars')renderChars();
  if(name==='cloud')renderCloudScreen();
  if(window.screenHooks&&screenHooks[name]){try{screenHooks[name]();}catch(e){console.error(e);}}
}

/* ---------- WALLETS ---------- */
/* Thẻ tín dụng: số dư lưu dạng âm = dư nợ thẻ. Chi bằng thẻ làm tăng tổng chi nhưng KHÔNG làm giảm
   tổng tiền các ví; chỉ khi trả nợ thẻ (chuyển từ ví khác sang thẻ) thì tiền ở ví mới giảm. */
function isCredit(w){return !!w&&w.type==='credit';}
function creditDebt(w){return Math.max(0,-(w.balance||0));}
function walletOptLabel(w){return w.name+(isCredit(w)?' (thẻ TD · nợ '+fmt(creditDebt(w))+')':' ('+fmt(w.balance)+')');}
function walletTotal(){return wallets.reduce((s,w)=>s+(isCredit(w)?0:(w.balance||0)),0);}
function renderWTypeGrid(selected){
  const g=document.getElementById('wtypeGrid');
  g.innerHTML=WTYPES.map(w=>'<div class="wtype-btn'+(selected===w.id?' selected':'')+'" onclick="selectWType(\''+w.id+'\')">'+w.name+'</div>').join('');
}
let selectedWType='cash';
function selectWType(id){
  selectedWType=id;renderWTypeGrid(id);
  const bs=document.getElementById('bankSelect'),nm=document.getElementById('accNameInput');
  if(id==='bank'){bs.style.display='block';nm.style.display='block';nm.placeholder='Tên ví (tuỳ chọn, mặc định là tên ngân hàng)';nm.title='Ví dụ: Lương, Chi tiêu hằng ngày';}
  else{bs.style.display='none';nm.style.display='block';nm.placeholder='Tên '+WTYPES.find(w=>w.id===id).name.toLowerCase();nm.title='Ví dụ: Ví Momo';}
  const cf=document.getElementById('creditFields'),bi=document.getElementById('accBalInput');
  if(cf)cf.style.display=id==='credit'?'block':'none';
  if(id==='credit'){nm.title='Ví dụ: Visa Techcombank';bi.placeholder='Dư nợ thẻ hiện tại (nếu có)';}
  else bi.placeholder=id==='saving'?'Số tiền gửi ban đầu (VND)':'Số dư hiện tại (VND)';
  const sf=document.getElementById('savingFields');
  if(id==='saving'){
    sf.style.display='block';nm.placeholder='Tên sổ tiết kiệm';nm.title='Ví dụ: Sổ TK Vietcombank';
    document.getElementById('savDate').value=todayStr();
    populateSavBankSelect();renderSavSourceWalletSelect();
  }
  else{sf.style.display='none';}
}
/* Ngân hàng tự thêm */
let customBanks=[];try{customBanks=JSON.parse(localStorage.getItem('tc_custom_banks')||'[]');}catch(e){customBanks=[];}
customBanks.forEach(b=>{if(!BANKS.some(x=>x.code===b.code))BANKS.push(b);});
function saveCustomBanks(){try{localStorage.setItem('tc_custom_banks',JSON.stringify(customBanks));}catch(e){}}
const NEW_BANK_OPT='<option value="__newbank">＋ Thêm ngân hàng khác...</option>';
function addCustomBank(name){
  name=(name||'').trim();if(!name)return -1;
  const ex=BANKS.findIndex(b=>b.name.toLowerCase()===name.toLowerCase());if(ex>=0)return ex;
  const b={code:'C'+Date.now().toString(36).toUpperCase(),name,color:'#7c8b98',custom:true};
  BANKS.push(b);customBanks.push(b);saveCustomBanks();return BANKS.length-1;
}
document.addEventListener('change',e=>{
  const el=e.target;if(!el||el.tagName!=='SELECT'||el.value!=='__newbank')return;
  e.stopImmediatePropagation();
  const idx=addCustomBank(prompt('Tên ngân hàng muốn thêm')||'');
  ['bankSelect','savBank','loanBank'].forEach(id=>{const s=document.getElementById(id);if(!s)return;const v=s.value;
    if(id==='bankSelect')populateBankSelect();else if(id==='savBank')populateSavBankSelect();else if(typeof populateLoanBankSelect==='function')populateLoanBankSelect();
    if(s!==el&&v!=='__newbank')s.value=v;});
  if(el.id==='weBank'){if(idx>=0&&!el.querySelector('option[value="'+idx+'"]')){const o=document.createElement('option');o.value=idx;o.textContent=BANKS[idx].name;el.insertBefore(o,el.lastElementChild);}}
  el.value=idx>=0?String(idx):'';
  if(el.id==='bankSelect'&&typeof onBankChange==='function')onBankChange();
  if(idx>=0)showMiniToast('✓ Đã thêm ngân hàng "'+BANKS[idx].name+'"');
},true);
function populateSavBankSelect(){document.getElementById('savBank').innerHTML='<option value="">-- Không chọn --</option>'+BANKS.map((b,i)=>'<option value="'+i+'">'+b.name+'</option>').join('')+NEW_BANK_OPT;}
/* v121: gửi tiết kiệm BẮT BUỘC chọn ví lấy tiền (hoặc "Sổ đã có từ trước" = không trừ ví nào) */
const SAV_NONE='__none';
function savWalletOpts(sel){return getCashWallets().map(w=>'<option value="'+w.id+'"'+(String(sel)===String(w.id)?' selected':'')+'>'+pfEsc(w.name)+' ('+fmt(w.balance)+')</option>').join('');}
function renderSavSourceWalletSelect(){
  const cw=getCashWallets();
  document.getElementById('savSourceWallet').innerHTML=(cw.length?'<option value="">-- Chọn ví lấy tiền --</option>':'')+savWalletOpts()+'<option value="'+SAV_NONE+'">Sổ đã có từ trước – không trừ ví nào</option>';
  {const pw=document.getElementById('savPayoutWallet');if(pw)pw.innerHTML='<option value="">-- Cùng ví lấy tiền / hỏi khi đáo hạn --</option>'+savWalletOpts();}
  savSrcHint();
}
function savSrcHint(){
  const h=document.getElementById('savSrcHint'),s=document.getElementById('savSourceWallet');if(!h||!s)return;
  const amt=parseInt((document.getElementById('accBalInput').value||'').replace(/\D/g,''))||0;
  if(s.value===SAV_NONE){h.className='sav-src-h';h.textContent='Không trừ tiền ví nào – dùng khi sổ đã gửi từ trước lúc bắt đầu dùng app.';return;}
  const w=wallets.find(x=>String(x.id)===String(s.value));
  if(!w){h.className='sav-src-h';h.textContent=getCashWallets().length?'Tiền gửi sẽ được trừ khỏi ví này và ghi giao dịch "Gửi tiết kiệm".':'Chưa có ví tiền mặt/ngân hàng nào – thêm ví trước, hoặc chọn "Sổ đã có từ trước".';return;}
  const left=(w.balance||0)-amt;
  h.className='sav-src-h'+(amt&&left<0?' bad':'');
  h.textContent=amt?(left<0?'⚠ '+w.name+' chỉ còn '+fmt(w.balance)+' – thiếu '+fmt(-left)+'.':w.name+' còn '+fmt(w.balance)+' → sau khi gửi còn '+fmt(left)+'.'):w.name+' hiện có '+fmt(w.balance)+'.';
}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='accBalInput'&&selectedWType==='saving')savSrcHint();});
/* Giao dịch "Gửi tiết kiệm" đã trừ tiền ví nguồn của sổ (sổ cũ chưa lưu depTxId thì tìm theo ghi chú) */
function savDepTx(w){
  /* v150: giao dịch gửi đã bị sửa sang ví khác hoặc loại khác thì không còn là tiền gửi của sổ này */
  return (w.depTxId!=null&&txs.find(t=>t.id===w.depTxId&&t.type==='transfer'&&t.toName===w.name))||txs.find(t=>t.type==='transfer'&&t.toName===w.name&&String(t.note||'')==='Gửi tiết kiệm: '+w.name)||null;
}
/* Kế hoạch cộng/trừ ví khi sửa sổ: số tiền mới trong sổ + ví lấy tiền mới. moves = [[ví, số cộng thêm]] */
function savMovePlan(w,newBal,srcId){
  const dtx=savDepTx(w),oldSrc=dtx?wallets.find(x=>x.name===dtx.fromName&&x!==w)||null:null;
  const nsrc=srcId&&srcId!==SAV_NONE?wallets.find(x=>String(x.id)===String(srcId))||null:null;
  const diff=newBal-(w.balance||0);
  if(dtx&&oldSrc&&nsrc===oldSrc){const nd=Math.max(0,dtx.amount+diff);return {dtx,same:true,nd,nsrc,moves:nd!==dtx.amount?[[oldSrc,dtx.amount-nd]]:[]};}
  if(dtx&&!oldSrc&&!nsrc)return {dtx,keep:true,nd:0,nsrc:null,moves:[]}; /* ví đã trừ tiền không còn: giữ nguyên giao dịch cũ */
  const moves=[];let dep=newBal;
  if(dtx){dep=Math.max(0,dtx.amount+diff);if(oldSrc)moves.push([oldSrc,dtx.amount]);}
  if(nsrc&&dep>0)moves.push([nsrc,-dep]);
  return {dtx,same:false,nd:nsrc?dep:0,nsrc,moves};
}
function savPlanText(p){
  if(!p.moves.length)return 'Khi lưu: không cộng, trừ tiền ví nào.';
  return 'Khi lưu: '+p.moves.map(([x,d])=>(d<0?'trừ '+fmt(-d)+' từ ':'hoàn '+fmt(d)+' về ')+x.name).join(', ')+'.';
}
function savEditFx(){
  const w=wallets.find(x=>String(x.id)===String(editingWalletId)),h=document.getElementById('weSavFx');if(!w||!h)return;
  const nb=parseInt((document.getElementById('weBal').value||'').replace(/\D/g,''))||0;
  const p=savMovePlan(w,nb,document.getElementById('weSrc').value);h.textContent=savPlanText(p);h.classList.toggle('on',!!p.moves.length);
}
function renderDebtSourceWalletSelect(){
  const opts='<option value="">-- Không trừ ví nào --</option>'+getSpendableWallets().map(w=>'<option value="'+w.id+'">'+walletOptLabel(w)+'</option>').join('');
  document.getElementById('debtSourceWallet').innerHTML=opts;
}
function populateBankSelect(){document.getElementById('bankSelect').innerHTML='<option value="">-- Chọn ngân hàng --</option>'+BANKS.map((b,i)=>'<option value="'+i+'">'+b.name+'</option>').join('')+NEW_BANK_OPT;}
function onBankChange(){}
function toggleAccForm(){const f=document.getElementById('addAccForm');const open=f.style.display==='none';f.style.display=open?'block':'none';const tb=document.getElementById('accToggleBtn');if(tb)tb.style.display=open?'none':'block';if(open){renderWTypeGrid('cash');selectWType('cash');}}
function cancelAccForm(){['accNameInput','accBalInput','savRate','savNote','accLimitInput','accStmtDay','accDueDay'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});const f=document.getElementById('addAccForm');if(f.style.display!=='none')toggleAccForm();}
/* v143:chuyển tiền gắn với ví theo TÊN nên không cho hai ví trùng tên */
function walletNameTaken(name,except){const k=x=>String(x||'').trim().toLowerCase();return wallets.some(x=>x!==except&&k(x.name)===k(name));}
function saveAccount(){
  const bal=parseInt(document.getElementById('accBalInput').value.replace(/\D/g,''))||0;
  let name,code,color;
  if(selectedWType==='bank'){
    const v=document.getElementById('bankSelect').value;
    if(v===''){alert('Vui lòng chọn ngân hàng');return;}
    const b=BANKS[parseInt(v)];name=document.getElementById('accNameInput').value.trim()||b.name;code=b.code;color=b.color;
  }else{
    name=document.getElementById('accNameInput').value.trim();
    if(!name){alert('Vui lòng đặt tên ví');return;}
    const wt=WTYPES.find(w=>w.id===selectedWType);color=wt.color;code=name.slice(0,3).toUpperCase();
  }
  if(walletNameTaken(name)){alert('Đã có ví hoặc sổ tên "'+name+'". Hãy đặt tên khác để chuyển tiền không bị nhầm ví.');return;}
  const w={id:Date.now(),type:selectedWType,name,code,color,balance:bal};
  if(selectedWType==='credit'){
    w.balance=-bal; // dư nợ lưu dạng số âm
    const lim=parseInt((document.getElementById('accLimitInput').value||'').replace(/\D/g,''))||0;if(lim)w.limit=lim;
    const sd=parseInt(document.getElementById('accStmtDay').value)||0,dd=parseInt(document.getElementById('accDueDay').value)||0;
    if(sd>=1&&sd<=31)w.stmtDay=sd;if(dd>=1&&dd<=31)w.dueDay=dd;
  }
  if(selectedWType==='saving'){
    const srcV=document.getElementById('savSourceWallet').value;
    if(bal>0&&!srcV){alert('Vui lòng chọn ví lấy tiền gửi tiết kiệm.\nNếu sổ đã gửi từ trước khi dùng app, chọn "Sổ đã có từ trước – không trừ ví nào".');return;}
    {const s0=srcV&&srcV!==SAV_NONE?wallets.find(x=>String(x.id)===String(srcV)):null;
     if(s0&&bal>(s0.balance||0)&&!confirm('Ví "'+s0.name+'" chỉ còn '+fmt(s0.balance)+', ít hơn số tiền gửi '+fmt(bal)+'.\nVẫn gửi tiết kiệm (ví sẽ bị âm)?'))return;}
    const bankIdx=document.getElementById('savBank').value;
    const depositDate=document.getElementById('savDate').value||todayStr();
    const term=parseInt(document.getElementById('savTerm').value)||3;
    const rate=parseFloat(document.getElementById('savRate').value)||0;
    const rateNoTerm=parseFloat(document.getElementById('savRateNoTerm').value)||0;
    const dayBasis=parseInt(document.getElementById('savDayBasis').value)||365;
    const payTiming=document.getElementById('savPayTiming').value;
    const maturityAction=document.getElementById('savMaturityAction').value;
    const sourceWalletId=srcV&&srcV!==SAV_NONE?srcV:null;
    const payoutWalletId=document.getElementById('savPayoutWallet').value||null;
    const note=document.getElementById('savNote').value.trim();
    if(bankIdx!==''){const b=BANKS[parseInt(bankIdx)];w.bankCode=b.code;w.bankName=b.name;w.color=b.color;}
    w.depositDate=depositDate;w.termMonths=term;w.rate=rate;w.rateNoTerm=rateNoTerm;
    w.dayBasis=dayBasis;w.payTiming=payTiming;w.maturityAction=maturityAction;
    w.sourceWalletId=sourceWalletId;w.payoutWalletId=payoutWalletId;w.note=note;
    w.maturityDate=addMonths(depositDate,term);w.matured=false;w.lastAccrualYm=null;
    if(payTiming==='monthly')w.lastInterestDate=savLastPaidAnniv(w);

    if(sourceWalletId){
      const sw=wallets.find(x=>String(x.id)===String(sourceWalletId));
      if(sw&&bal>0){
        sw.balance-=bal;
        const dt={id:Date.now()+Math.random(),type:'transfer',amount:bal,fromName:sw.name,toName:name,note:'Gửi tiết kiệm: '+name,date:depositDate,time:nowTime(),savOf:w.id};
        txs.unshift(dt);w.depTxId=dt.id;
      }
    }
    if(payTiming==='start'&&rate>0&&bal>0){
      const days=daysBetween(depositDate,w.maturityDate);
      const interest=calcInterest(bal,rate,days,dayBasis);
      if(interest>0){
        const target=savPayoutOf(w);
        if(target){target.balance+=interest;txs.unshift(Object.assign(mkSavTx('thu',interest,'Lãi trả trước: '+name,target.id,depositDate),{savOf:w.id}));}
        else{w.balance+=interest;txs.unshift(Object.assign(mkSavTx('thu',interest,'Lãi trả trước: '+name,w.id,depositDate),{savOf:w.id}));}
      }
    }
  }
  wallets.push(w);
  saveAll();
  document.getElementById('accNameInput').value='';document.getElementById('accBalInput').value='';
  document.getElementById('savRate').value='';document.getElementById('savNote').value='';
  ['accLimitInput','accStmtDay','accDueDay'].forEach(i=>{const e=document.getElementById(i);if(e)e.value='';});
  toggleAccForm();renderAccounts();
}
function addMonths(dateStr,months){
  const p=dateStr.split('-').map(Number);const y=p[0],m=p[1]-1+months;
  const dim=new Date(y,m+1,0).getDate();const d=new Date(y,m,Math.min(p[2],dim));
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function daysUntil(dateStr){
  const now=new Date();now.setHours(0,0,0,0);
  const d=new Date(dateStr+'T00:00:00');
  return Math.round((d-now)/86400000);
}
function daysBetween(a,b){return Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000);}
function calcInterest(balance,ratePct,days,dayBasis){return Math.round(balance*(ratePct||0)/100*days/(dayBasis||365));}
function mkSavTx(type,amount,note,walletId,date){
  return {id:Date.now()+Math.random(),type,amount,group:'Lãi tiết kiệm',item:'Lãi tiết kiệm',icon:'e:🐷',accent:'#e0483c',bg:CAT_TINTS[3],walletId,note,date,time:nowTime()};
}
function deleteAccount(id){const w0=wallets.find(w=>w.id===id);if(w0&&w0.type==='saving')return openSavDelete(id);wallets=wallets.filter(w=>w.id!==id);saveAll();renderAccounts();}
let editingWalletId=null;
function openWalletEdit(id){
  const w=wallets.find(x=>String(x.id)===String(id));if(!w)return;
  editingWalletId=id;
  const sav=w.type==='saving';
  const bankOpts='<option value="">-- Không chọn --</option>'+BANKS.map((b,i)=>'<option value="'+i+'"'+((sav?w.bankCode:w.code)===b.code&&(sav?w.bankName:true)?' selected':'')+'>'+b.name+'</option>').join('')+NEW_BANK_OPT;
  const typeOpts=WTYPES.filter(t=>sav?t.id==='saving':t.id!=='saving').map(t=>'<option value="'+t.id+'"'+(t.id===w.type?' selected':'')+'>'+t.name+'</option>').join('');
  const sel=(id,opts,v)=>'<select id="'+id+'" class="we-in">'+opts.map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(v)?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
  const txCount=txs.filter(t=>String(t.walletId)===String(w.id)||t.fromName===w.name||t.toName===w.name).length;
  let h='<h3>'+(sav?'Sửa sổ tiết kiệm':'Sửa ví / tài khoản')+'</h3><div class="we-form">'+
    '<label>'+(sav?'Tên sổ':'Tên ví')+'</label><input id="weName" class="we-in" type="text" value="'+w.name.replace(/"/g,'&quot;')+'">'+
    '<label>Loại</label><select id="weType" class="we-in"'+(sav?' disabled':'')+' onchange="document.getElementById(\'weBankWrap\').style.display=this.value===\'bank\'?\'block\':\'none\';document.getElementById(\'weCreditWrap\').style.display=this.value===\'credit\'?\'block\':\'none\'">'+typeOpts+'</select>'+
    '<div id="weBankWrap" style="display:'+(w.type==='bank'||sav?'block':'none')+'"><label>Ngân hàng</label><select id="weBank" class="we-in">'+bankOpts+'</select></div>'+
    (isCredit(w)?'<label>Dư nợ thẻ hiện tại (VND)</label><input id="weBal" class="we-in" type="tel" inputmode="numeric" value="'+fmtShort(-(w.balance||0))+'" oninput="fmtInput(this)">'
      :sav?(()=>{const dtx=savDepTx(w),src=dtx?wallets.find(x=>x.name===dtx.fromName&&x!==w):null;
        return '<label>Số tiền trong sổ (VND)</label><input id="weBal" class="we-in" type="tel" inputmode="numeric" value="'+fmtShort(w.balance)+'" oninput="fmtInput(this);savEditFx()">'+
        '<label>Tiền gửi lấy từ ví</label><select id="weSrc" class="we-in" onchange="savEditFx()">'+(src&&!getCashWallets().includes(src)?'<option value="'+src.id+'" selected>'+pfEsc(src.name)+'</option>':'')+savWalletOpts(src?src.id:'')+'<option value="'+SAV_NONE+'"'+(src?'':' selected')+'>Sổ đã có từ trước – không trừ ví nào</option></select>'+
        '<div id="weSavFx" class="sav-fx">'+(dtx&&!src?'Ví đã trừ tiền gửi ('+pfEsc(dtx.fromName)+') không còn trong app.':dtx?'Đã trừ '+fmt(dtx.amount)+' từ '+pfEsc(src.name)+' ngày '+dmy(dtx.date)+'.':'Sổ này chưa trừ tiền ví nào. Chọn ví để trừ tiền gửi.')+'</div>';})()
      :'<label>Số dư hiện tại (VND)</label><input id="weBal" class="we-in" type="tel" inputmode="numeric" value="'+fmtShort(w.balance)+'" oninput="fmtInput(this)">')+
    '<div id="weCreditWrap" style="display:'+(isCredit(w)?'block':'none')+'">'+
      '<label>Hạn mức thẻ (VND, tuỳ chọn)</label><input id="weLimit" class="we-in" type="tel" inputmode="numeric" value="'+(w.limit?fmtShort(w.limit):'')+'" oninput="fmtInput(this)">'+
      '<label>Ngày sao kê / Ngày hạn trả (tuỳ chọn)</label><div style="display:flex;gap:8px"><input id="weStmt" class="we-in" type="number" min="1" max="31" placeholder="Sao kê" value="'+(w.stmtDay||'')+'"><input id="weDue" class="we-in" type="number" min="1" max="31" placeholder="Hạn trả" value="'+(w.dueDay||'')+'"></div>'+
    '</div>';
  if(sav){
    h+='<div class="we-sec">Chi tiết sổ tiết kiệm</div>'+
      '<label>Ngày gửi</label><input id="weDep" class="we-in" type="date" value="'+(w.depositDate||'')+'">'+
      '<label>Kỳ hạn</label>'+sel('weTerm',[1,3,6,9,12,18,24,36].map(m=>[m,m+' tháng']),w.termMonths||3)+
      '<label>Lãi suất (%/năm)</label><input id="weRate" class="we-in" type="number" step="0.01" inputmode="decimal" value="'+(w.rate||'')+'">'+
      '<label>Lãi không kỳ hạn (%/năm)</label><input id="weRateNT" class="we-in" type="number" step="0.01" inputmode="decimal" value="'+(w.rateNoTerm!=null?w.rateNoTerm:0.1)+'">'+
      '<label>Trả lãi</label>'+sel('wePay',[['end','Cuối kỳ'],['start','Đầu kỳ'],['monthly','Hàng tháng']],w.payTiming||'end')+
      '<label>Khi đến hạn</label>'+sel('weMat',[['no_renew','Tất toán: gốc về tài khoản, lãi ghi Thu nhập'],['renew_principal','Tái tục gốc, lãi về tài khoản'],['renew_all','Tái tục cả gốc và lãi']],w.maturityAction||'renew_all')+
      '<label>Tài khoản nhận lãi và tiền đáo hạn</label><select id="wePayout" class="we-in"><option value="">-- Hỏi tôi khi đáo hạn --</option>'+getCashWallets().map(x=>'<option value="'+x.id+'"'+(String(x.id)===String(w.payoutWalletId||w.sourceWalletId)?' selected':'')+'>'+x.name+'</option>').join('')+'</select>'+
      '<label>Ghi chú</label><input id="weNote" class="we-in" type="text" value="'+(w.note||'').replace(/"/g,'&quot;')+'">';
  }
  h+='</div><div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="saveWalletEdit()">Lưu thay đổi</button></div>'+
    (sav?'<button class="we-del" onclick="openSavDelete('+w.id+')">'+icon('trash','#e0766c',17)+' Xoá sổ tiết kiệm</button><div class="we-hint">Xoá sổ: chọn rút tiền về ví hoặc huỷ hẳn (nếu nhập nhầm).</div>':
    '<button class="we-del" onclick="deleteWallet()">'+icon('trash','#e0766c',17)+' Xoá ví này</button>'+
    '<div class="we-hint">'+(txCount?'Ví có '+txCount+' giao dịch. Xoá ví sẽ giữ lại các giao dịch trong lịch sử nhưng không còn gắn với ví.':'Ví chưa có giao dịch nào.')+'</div>');
  document.getElementById('appModalBody').innerHTML=h;
  document.getElementById('appModal').classList.add('show');
}
function closeWalletEdit(){closeAppModal();editingWalletId=null;}
function saveWalletEdit(){
  const w=wallets.find(x=>String(x.id)===String(editingWalletId));if(!w)return;
  const v=id=>{const e=document.getElementById(id);return e?e.value:'';};
  const name=v('weName').trim();
  if(!name){alert('Vui lòng nhập tên ví');return;}
  const oldName=w.name;
  if(name!==oldName&&walletNameTaken(name,w)){alert('Đã có ví hoặc sổ tên "'+name+'". Hãy đặt tên khác để chuyển tiền không bị nhầm ví.');return;}
  /* v121 sổ tiết kiệm: tính trước việc trừ/hoàn ví lấy tiền (trước khi đổi tên) */
  const savPlan=w.type==='saving'&&document.getElementById('weSrc')?savMovePlan(w,parseInt(v('weBal').replace(/[^\d-]/g,''))||0,v('weSrc')):null;
  /* Đổi tên: cập nhật tên trong các giao dịch chuyển ví cũ (chỉ khi không có ví khác trùng tên cũ) */
  if(name!==oldName&&!wallets.some(x=>x!==w&&x.name===oldName))txs.forEach(t=>{if(t.fromName===oldName)t.fromName=name;if(t.toName===oldName)t.toName=name;});
  const wasCredit=isCredit(w);
  w.name=name;w.balance=parseInt(v('weBal').replace(/[^\d-]/g,''))||0;
  if(wasCredit)w.balance=-w.balance; // ô nhập là dư nợ
  if(w.type!=='saving'){
    const nt=v('weType');
    if(nt==='credit'){
      const lim=parseInt(v('weLimit').replace(/\D/g,''))||0;if(lim)w.limit=lim;else delete w.limit;
      const sd=parseInt(v('weStmt'))||0,dd=parseInt(v('weDue'))||0;
      if(sd>=1&&sd<=31)w.stmtDay=sd;else delete w.stmtDay;if(dd>=1&&dd<=31)w.dueDay=dd;else delete w.dueDay;
    }if(nt){w.type=nt;const wt=WTYPES.find(t=>t.id===nt);if(wt&&nt!=='bank')w.color=wt.color;}
    if(w.type==='bank'&&v('weBank')!==''){const b=BANKS[+v('weBank')];w.code=b.code;w.color=b.color;}
  }else{
    const bi=v('weBank');if(bi!==''){const b=BANKS[+bi];w.bankCode=b.code;w.bankName=b.name;w.color=b.color;}else{delete w.bankCode;delete w.bankName;}
    const dep=v('weDep')||w.depositDate||todayStr(),term=parseInt(v('weTerm'))||w.termMonths||3;
    const changedDates=dep!==w.depositDate||term!==w.termMonths;
    w.depositDate=dep;w.termMonths=term;
    if(changedDates){w.maturityDate=addMonths(dep,term);w.matured=false;}
    w.rate=parseFloat(v('weRate'))||0;w.rateNoTerm=parseFloat(v('weRateNT'))||0;
    const oldPay=w.payTiming;
    w.payTiming=v('wePay')||w.payTiming;w.maturityAction=v('weMat')||w.maturityAction;
    w.payoutWalletId=v('wePayout')||null;w.note=v('weNote').trim();
    if(w.payTiming==='monthly'&&(changedDates||oldPay!=='monthly'||!w.lastInterestDate))w.lastInterestDate=savLastPaidAnniv(w);
    if(savPlan){
      const p=savPlan,dtx=p.dtx;
      p.moves.forEach(([x,d])=>{x.balance+=d;});
      if(p.keep){}
      else if(p.same){
        if(p.nd>0){Object.assign(dtx,{amount:p.nd,date:w.depositDate,toName:w.name,note:'Gửi tiết kiệm: '+w.name});w.depTxId=dtx.id;}
        else{txs=txs.filter(t=>t!==dtx);delete w.depTxId;}
      }else{
        if(dtx)txs=txs.filter(t=>t!==dtx);
        delete w.depTxId;
        if(p.nsrc&&p.nd>0){const t={id:Date.now()+Math.random(),type:'transfer',amount:p.nd,fromName:p.nsrc.name,toName:w.name,note:'Gửi tiết kiệm: '+w.name,date:w.depositDate,time:nowTime(),savOf:w.id};txs.unshift(t);w.depTxId=t.id;}
      }
      w.sourceWalletId=p.nsrc?String(p.nsrc.id):null;
    }
  }
  saveAll();closeWalletEdit();renderAccounts();renderHome();
  showMiniToast('✓ Đã lưu '+(w.type==='saving'?'sổ':'ví')+' "'+name+'"');
}
/* v121: xoá sổ tiết kiệm – (1) rút tiền về ví (tất toán/rút trước hạn) hoặc (2) huỷ hẳn vì nhập nhầm: hoàn tiền về ví đã trừ, bỏ giao dịch gửi */
function savCreateTxs(w){const d=savDepTx(w);return txs.filter(t=>t===d||(t.savOf!=null&&String(t.savOf)===String(w.id)&&t.type==='thu'&&t.item==='Lãi tiết kiệm')||(t.type==='thu'&&t.note==='Lãi trả trước: '+w.name&&t.date===w.depositDate));}
function openSavDelete(id){
  const w=wallets.find(x=>String(x.id)===String(id)&&x.type==='saving');if(!w)return;
  const bal=w.balance||0,cw=getCashWallets(),dtx=savDepTx(w),src=dtx?wallets.find(x=>x.name===dtx.fromName&&x!==w):null;
  const ct=savCreateTxs(w),def=src||savPayoutOf(w)||cw[0];
  const undoTxt=dtx?(src?'Hoàn '+fmt(dtx.amount)+' về '+pfEsc(src.name)+', bỏ giao dịch "Gửi tiết kiệm"'+(ct.length>1?' và lãi trả trước':'')+'.':'Bỏ giao dịch "Gửi tiết kiệm" (ví đã trừ tiền không còn trong app).'):'Sổ chưa trừ tiền ví nào – chỉ xoá sổ, không cộng tiền vào ví nào.';
  const canOut=bal>0&&cw.length;
  openModal('<h3>Xoá sổ "'+pfEsc(w.name)+'"</h3>'+
    '<div class="loan-hint" style="margin:-6px 0 10px;">Số tiền trong sổ: <b>'+fmt(bal)+'</b></div>'+
    '<div class="sd-opts">'+
    (canOut?'<label class="sd-opt"><input type="radio" name="sdMode" value="out" checked onchange="savDelMode()"><span><b>Rút tiền về ví rồi xoá sổ</b><small>Tất toán hoặc rút trước hạn: chuyển '+fmt(bal)+' về ví bạn chọn, có ghi giao dịch hôm nay.</small></span></label>'+
      '<select id="sdWallet" class="we-in">'+cw.map(x=>'<option value="'+x.id+'"'+(def&&x.id===def.id?' selected':'')+'>'+pfEsc(x.name)+' ('+fmt(x.balance)+')</option>').join('')+'</select>':'')+
    '<label class="sd-opt"><input type="radio" name="sdMode" value="undo"'+(canOut?'':' checked')+' onchange="savDelMode()"><span><b>Xoá vì nhập nhầm</b><small>'+undoTxt+'</small></span></label>'+
    '</div>'+
    '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save sd-go" onclick="doSavDelete('+w.id+')">Xoá sổ</button></div>');
  savDelMode();
}
function savDelMode(){const m=(document.querySelector('input[name="sdMode"]:checked')||{}).value,s=document.getElementById('sdWallet');if(s)s.disabled=m!=='out';}
function doSavDelete(id){
  const w=wallets.find(x=>String(x.id)===String(id)&&x.type==='saving');if(!w)return;
  const m=(document.querySelector('input[name="sdMode"]:checked')||{}).value||'undo',bal=w.balance||0;
  let msg;
  if(m==='out'){
    const to=wallets.find(x=>String(x.id)===String((document.getElementById('sdWallet')||{}).value));
    if(!to){alert('Vui lòng chọn ví nhận tiền');return;}
    to.balance+=bal;
    txs.unshift({id:Date.now()+Math.random(),type:'transfer',amount:bal,fromName:w.name,toName:to.name,note:'Rút sổ tiết kiệm: '+w.name,date:todayStr(),time:nowTime()});
    msg='Đã rút '+fmt(bal)+' về '+to.name+' và xoá sổ';
  }else{
    const ct=savCreateTxs(w);ct.forEach(t=>reverseTxBalance(t));
    txs=txs.filter(t=>!ct.includes(t));
    msg='Đã xoá sổ "'+w.name+'"'+(ct.length?' và hoàn tiền về ví':'');
  }
  wallets=wallets.filter(x=>x!==w);
  recurring.forEach(r=>{if(String(r.walletId)===String(w.id))r.walletId=null;});
  saveAll();closeAppModal();editingWalletId=null;renderAccounts();renderHome();
  showMiniToast('✓ '+msg);
}
function deleteWallet(){
  const w=wallets.find(x=>String(x.id)===String(editingWalletId));if(!w)return;
  if(w.type==='saving')return openSavDelete(w.id);
  if(!confirm('Xoá ví "'+w.name+'" (số dư '+fmt(w.balance)+')?\nCác giao dịch cũ vẫn giữ trong lịch sử.'))return;
  wallets=wallets.filter(x=>x!==w);
  recurring.forEach(r=>{if(String(r.walletId)===String(w.id))r.walletId=null;});
  saveAll();closeWalletEdit();renderAccounts();renderHome();
  showMiniToast('Đã xoá ví "'+w.name+'"');
}
/* v126: kỳ trả thẻ sắp tới {date, amt}. Có ngày sao kê → chỉ tính nợ đến ngày sao kê (chi thêm sau đó thuộc kỳ sau); không có → toàn bộ dư nợ.
   Qua ngày hạn trả thì chuyển sang tháng sau (app không biết ngân hàng đã thu hay chưa) */
function creditDue(w){
  const debt=creditDebt(w);if(!w.dueDay||!debt)return null;
  const today=todayStr(),cur=today.slice(0,7),nx=k=>addMonths(cur+'-01',k).slice(0,7);
  const on=(m,d)=>m+'-'+String(Math.min(d,new Date(+m.slice(0,4),+m.slice(5,7),0).getDate())).padStart(2,'0');
  let date=on(cur,w.dueDay);if(date<today)date=on(nx(1),w.dueDay);
  let amt=debt;
  if(w.stmtDay){const dm=date.slice(0,7);let st=on(dm,w.stmtDay);if(st>=date)st=on(addMonths(dm+'-01',-1).slice(0,7),w.stmtDay);
    if(st<=today){const later=txs.filter(t=>(t.date||'')>st&&((t.type==='chi'&&String(t.walletId)===String(w.id))||(t.type==='transfer'&&t.fromName===w.name))).reduce((s,t)=>s+(t.amount||0),0);amt=Math.max(0,debt-later);}}
  return {date,amt};
}
/* Dòng phụ "lãi ≈… · cách xử lý khi đến hạn" của sổ tiết kiệm ở thẻ Sắp đến hạn */
function savMatText(w){
  const act=w.maturityAction||(w.autoRenew===false?'no_renew':'renew_all'),to=savPayoutOf(w);
  const i=w.payTiming==='start'?0:calcInterest(w.balance,w.rate,daysBetween(w.payTiming==='monthly'?savLastInterest(w):w.depositDate,w.maturityDate),w.dayBasis||365);
  return (i>0?'lãi ≈'+fmtShort(i)+' · ':'')+(act==='no_renew'?'tất toán về '+(to?pfEsc(to.name):'ví bạn chọn'):act==='renew_principal'?'tự gửi tiếp gốc, lãi về '+(to?pfEsc(to.name):'ví bạn chọn'):'tự gửi tiếp cả gốc và lãi');
}
/* ---------- TRẢ NỢ THẺ TÍN DỤNG ---------- */
function openCreditPay(id,amt){
  const c=wallets.find(x=>String(x.id)===String(id));if(!c)return;
  const src=getCashWallets();
  if(!src.length){alert('Chưa có ví tiền mặt / ngân hàng để trả nợ thẻ. Hãy thêm ví trước.');return;}
  const debt=creditDebt(c);
  document.getElementById('appModalBody').innerHTML='<h3>Trả nợ thẻ '+c.name+'</h3>'+
    '<div class="loan-hint" style="margin:-6px 0 10px;">Dư nợ hiện tại: <b>'+fmt(debt)+'</b>. Tiền sẽ bị trừ khỏi ví bạn chọn; khoản này không tính thêm vào chi tiêu (đã tính lúc quẹt thẻ).</div>'+
    '<div class="we-form"><label>Trả từ ví</label><select id="ccPaySrc" class="we-in">'+src.map(w=>'<option value="'+w.id+'">'+w.name+' ('+fmt(w.balance)+')</option>').join('')+'</select>'+
    '<label>Số tiền trả (VND)</label><input id="ccPayAmt" class="we-in" type="tel" inputmode="numeric" value="'+fmtShort(amt>0?Math.min(amt,debt):debt)+'" oninput="fmtInput(this)">'+
    '<label>Ngày trả</label><input id="ccPayDate" class="we-in" type="date" value="'+todayStr()+'"></div>'+
    '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="saveCreditPay('+c.id+')">Trả nợ</button></div>';
  document.getElementById('appModal').classList.add('show');
}
function saveCreditPay(id){
  const c=wallets.find(x=>String(x.id)===String(id));if(!c)return;
  const s=wallets.find(x=>String(x.id)===String(document.getElementById('ccPaySrc').value));
  const amount=parseInt((document.getElementById('ccPayAmt').value||'').replace(/\D/g,''))||0;
  if(!s){alert('Vui lòng chọn ví trả nợ');return;}
  if(amount<=0){alert('Vui lòng nhập số tiền trả');return;}
  const date=document.getElementById('ccPayDate').value||todayStr();
  s.balance-=amount;c.balance+=amount;
  txs.unshift({id:Date.now(),type:'transfer',amount,fromName:s.name,toName:c.name,note:'Trả nợ thẻ tín dụng: '+c.name,date,time:nowTime(),creditPay:true});
  saveAll();closeAppModal();renderAccounts();renderHome();
  showMiniToast('✓ Đã trả '+fmt(amount)+' cho thẻ '+c.name);
}
/* ---------- TÀI SẢN RÒNG ---------- */
function netWorth(){
  const have=wallets.reduce((s,w)=>s+Math.max(0,w.balance||0),0);
  const negW=wallets.filter(w=>!isCredit(w)).reduce((s,w)=>s+Math.max(0,-(w.balance||0)),0);
  const cardDebt=wallets.filter(isCredit).reduce((s,w)=>s+creditDebt(w),0);
  const loanDebt=loans.filter(l=>l.status!=='closed').reduce((s,l)=>s+(l.balance||0),0);
  const famOwe=txs.filter(t=>t.type==='family'&&t.repay&&!t.settled&&!t.settleOf&&t.dir==='in').reduce((s,t)=>s+t.amount,0);
  const famLent=txs.filter(t=>t.type==='family'&&t.repay&&!t.settled&&!t.settleOf&&t.dir==='out').reduce((s,t)=>s+t.amount,0);
  const lent=(debts||[]).filter(d=>d.status==='pending'&&!debtIsIn(d)).reduce((s,d)=>s+debtLeft(d),0)+famLent;
  const personalOwe=(debts||[]).filter(d=>d.status==='pending'&&debtIsIn(d)).reduce((s,d)=>s+debtLeft(d),0);
  const owe=loanDebt+famOwe+negW+personalOwe+cardDebt;
  const saving=wallets.filter(w=>w.type==='saving').reduce((s,w)=>s+Math.max(0,w.balance||0),0);
  return {have,owe,lent,net:have+lent-owe,loanDebt,famOwe,negW,cardDebt,personalOwe,saving,ready:have-saving};
}
function renderNetWorth(elId){
  const el=document.getElementById(elId);if(!el)return;const n=netWorth();
  const v=x=>hideBal?'******':fmtShort(x);
  el.innerHTML='<div class="nw-cell" onclick="openNwDetail(\'ready\')"><span>Tiền sẵn dùng</span><b>'+v(n.ready)+'</b><small>không gồm tiết kiệm</small></div>'+
    '<div class="nw-cell" onclick="openNwDetail(\'saving\')"><span>Tiết kiệm</span><b>'+v(n.saving)+'</b><small>sổ tiết kiệm</small></div>'+
    '<div class="nw-cell" onclick="closeAppModal();showScreen(\'loans\')"><span>Đang nợ</span><b class="neg">'+v(n.owe)+'</b><small>vay, mượn, thẻ tín dụng</small></div>'+
    '<div class="nw-cell" onclick="openNetWorthInfo()"><span>Tài sản ròng</span><b class="'+(n.net>=0?'pos':'neg')+'">'+v(n.net)+'</b><small>bấm xem chi tiết</small></div>';
}
function openNetWorthInfo(){
  const n=netWorth();const r=(l,x,c)=>'<div class="rp-row"><span>'+l+'</span><b'+(c?' class="'+c+'"':'')+'>'+x+'</b></div>';
  document.getElementById('appModalBody').innerHTML='<h3>Tài sản ròng</h3><div class="rp-list">'+
    r('Tiền sẵn dùng (tiền mặt, tài khoản, ví)',fmtShort(n.ready))+r('Tiết kiệm',fmtShort(n.saving))+(n.lent?r('+ Người khác đang nợ bạn',fmtShort(n.lent),'pos'):'')+
    (n.loanDebt?r('− Dư nợ vay ngân hàng',fmtShort(n.loanDebt),'neg'):'')+(n.famOwe?r('− Đang mượn người thân',fmtShort(n.famOwe),'neg'):'')+(n.personalOwe?r('− Vay nợ khác',fmtShort(n.personalOwe),'neg'):'')+(n.cardDebt?r('− Dư nợ thẻ tín dụng',fmtShort(n.cardDebt),'neg'):'')+(n.negW?r('− Ví đang âm',fmtShort(n.negW),'neg'):'')+
    '<div class="rp-row rp-tot"><span>Tài sản ròng</span><b class="'+(n.net>=0?'pos':'neg')+'">'+fmt(n.net)+'</b></div></div>'+
    '<div class="loan-hint" style="margin-bottom:12px;">Tài sản ròng = tiền đang có + khoản người khác nợ bạn − các khoản bạn đang nợ.</div>'+
    '<div class="edit-modal-actions"><button class="edit-modal-save" onclick="closeAppModal()">Đóng</button></div>';
  document.getElementById('appModal').classList.add('show');
}
function renderAccounts(){
  document.getElementById('walletTotal').innerHTML=balHtml(walletTotal())+eyeBtn();
  renderNetWorth('accNet');
  const wc=document.getElementById('walletCount');if(wc)wc.textContent=wallets.length?wallets.length+' ví':'';
  const list=document.getElementById('accList');
  if(!wallets.length){list.innerHTML='<div class="empty">Chưa có ví nào. Thêm ví tiền mặt, ngân hàng, ví điện tử... để theo dõi số dư.</div>';return;}
  list.innerHTML=wallets.map(w=>{
    let sub=WTYPES.find(t=>t.id===w.type).name;
    let name=w.name;
    if(w.type==='saving'){
      const left=daysUntil(w.maturityDate);
      if(w.bankName)name=w.name+' • '+w.bankName;
      sub=(w.rate||0)+'%/năm • '+w.termMonths+' tháng • '+(w.matured?'Đã tất toán/không kỳ hạn':!w.maturityDate?'Chưa có ngày đáo hạn':(left<0?'Đã đáo hạn '+Math.abs(left)+' ngày trước':'Đáo hạn sau '+left+' ngày ('+w.maturityDate.split('-').reverse().join('/')+')'));
    }
    const wt=WTYPES.find(t=>t.id===w.type)||{};
    if(isCredit(w)){
      const debt=creditDebt(w),hb=x=>hideBal?'******':fmtShort(x);
      const parts=['Thẻ tín dụng'];
      if(w.limit)parts.push('Hạn mức '+hb(w.limit)+' · còn '+hb(Math.max(0,w.limit-debt)));
      if(w.dueDay)parts.push('Hạn trả ngày '+w.dueDay);
      if(w.balance>0)parts.push('Đang dư '+hb(w.balance));
      return '<div class="wcard wcard-credit"><div class="wc-top">'+(walletIconHtml(w,'wc-logo')||'<span class="wc-ic">'+icon('wallet','#e2c28b',18)+'</span>')+'<span class="wc-name">'+name+'</span><button class="icon-btn wc-edit" onclick="openWalletEdit('+w.id+')" aria-label="Sửa">'+icon('dots','#e2c28b',20)+'</button></div>'+
        '<div class="wc-row"><span class="wc-l">Dư nợ thẻ</span><span class="wc-bal'+(debt>0?' neg':'')+'">'+hb(debt)+'<sup class="cur">VND</sup></span></div>'+
        (w.limit?'<div class="cc-bar"><i style="width:'+Math.min(100,Math.round(debt/w.limit*100))+'%"></i></div>':'')+
        '<div class="wc-foot cc-foot"><span>'+parts.join(' • ')+'</span>'+(debt>0?'<button class="cc-pay" onclick="openCreditPay('+w.id+')">Trả nợ thẻ</button>':'')+'</div></div>';
    }
    return '<div class="wcard"><div class="wc-top">'+(walletIconHtml(w,'wc-logo')||'<span class="wc-ic">'+icon(w.type==='bank'?'bank':(w.type==='saving'?'piggy':'wallet'),'#e2c28b',18)+'</span>')+'<span class="wc-name">'+name+'</span><button class="icon-btn wc-edit" onclick="openWalletEdit('+w.id+')" aria-label="Sửa">'+icon('dots','#e2c28b',20)+'</button></div>'+
      '<div class="wc-row"><span class="wc-l">Số dư</span><span class="wc-bal'+(w.balance<0?' neg':'')+'">'+(hideBal?'******':fmtShort(w.balance))+'<sup class="cur">VND</sup></span></div>'+
      '<div class="wc-foot">'+sub+'</div></div>';
  }).join('');
}
function renderWalletSelects(){
  const spendable=getSpendableWallets();
  const opts=spendable.length?spendable.map(w=>'<option value="'+w.id+'">'+walletOptLabel(w)+'</option>').join(''):'<option value="">Chưa có ví chi tiêu — hãy thêm ví</option>';
  document.getElementById('accSelect').innerHTML=opts;
  document.getElementById('xferFrom').innerHTML=opts;
  document.getElementById('xferTo').innerHTML=opts;
  document.getElementById('recWallet').innerHTML=opts;
  const fw=document.getElementById('famWallet');if(fw)fw.innerHTML=opts;
}

/* ---------- CATEGORY PICKER ---------- */
function setType(t){
  currentType=t;selectedGroup=null;selectedItem=null;
  ['tabChi','tabThu','tabXfer','tabFam'].forEach(id=>document.getElementById(id).classList.remove('active'));
  document.getElementById(t==='chi'?'tabChi':t==='thu'?'tabThu':t==='family'?'tabFam':'tabXfer').classList.add('active');
  const normal=t==='chi'||t==='thu';
  document.getElementById('normalFields').style.display=normal?'block':'none';
  document.getElementById('xferFields').style.display=t==='transfer'?'block':'none';
  document.getElementById('famFields').style.display=t==='family'?'block':'none';
  document.getElementById('personField').style.display=normal?'block':'none';
  document.getElementById('receiptField').style.display=normal?'block':'none';
  if(normal){renderGroupChips();renderItemGrid();}
  if(t==='family')renderFamFields();
  if(window.onTypeExtras){try{onTypeExtras(t);}catch(e){console.error(e);}}
}
/* Chọn hạng mục: "Hay dùng" + màn "Tất cả" (giống sổ thu chi phổ biến) */
let catFavOpen=true,catFavEdit=false,csType='chi';
try{catFavOpen=localStorage.getItem('tc_fav_open')!=='0';}catch(e){}
const FAV_DEFAULT={chi:['Ăn uống|Ăn tiệm','Ăn uống|Ăn uống','Ăn uống|Cafe','Đi lại|Taxi/thuê xe','Hiếu hỉ|Cưới xin','Đi lại|Xăng xe','Đi lại|Bảo hiểm xe'],
  thu:['Lương|Lương','Thưởng|Thưởng','Được cho/tặng|Được cho/tặng','Tiền lãi|Tiền lãi','Lãi tiết kiệm|Lãi tiết kiệm','Khác|Khác']};
function catValid(type,g,it){const G=(GROUPS[type]||[]).find(x=>x.name===g);return !!G&&(G.items.includes(it)||it===g)&&!catHidden(type,g,it);}
function getCustomFav(type){try{const a=JSON.parse(localStorage.getItem('tc_fav_'+type)||'null');return Array.isArray(a)?a:null;}catch(e){return null;}}
function getFavs(type){
  const c=getCustomFav(type);
  if(c)return c.filter(k=>{const [g,it]=k.split('|');return catValid(type,g,it);});
  const cnt={};(txs||[]).forEach(t=>{if(t.type===type&&catValid(type,t.group,t.item)){const k=t.group+'|'+t.item;cnt[k]=(cnt[k]||0)+1;}});
  const used=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
  const out=[];used.concat(FAV_DEFAULT[type]||[]).forEach(k=>{if(out.length<7&&!out.includes(k))out.push(k);});
  return out;
}
function catTile(type,g,it,size){const G=GROUPS[type].find(x=>x.name===g)||{};const isG=it===g&&!G.single;
  return '<span class="cat-emoji" style="'+grpTintVars(type,g)+'"><span class="emo-ic" style="font-size:'+(size||22)+'px">'+(isG?G.emoji:itemEmoji(type,g,it))+'</span></span>';}
function esc1(x){return String(x).replace(/\\/g,'\\\\').replace(/'/g,"\\'");}
function renderCatPicker(){
  const box=document.getElementById('catPicker');if(!box||!GROUPS[currentType])return;
  const sel=selectedItem?catTile(currentType,selectedGroup,selectedItem,22):'<span class="cp-plus">+</span>';
  const selName=selectedItem?'<span class="cp-sel-name"><b>'+selectedItem+'</b>'+(selectedItem!==selectedGroup?'<small>'+selectedGroup+'</small>':'')+'</span>':'<span class="cp-sel-name cp-ph">Chọn hạng mục</span>';
  const favs=getFavs(currentType);
  let h='<div class="cp-sel" onclick="openCatSheet()">'+sel+selName+'<span class="cp-all">Tất cả ›</span></div>';
  h+='<div class="cp-fav-head" onclick="toggleFavOpen()"><span>Hay dùng</span><span class="cp-arrow'+(catFavOpen?' open':'')+'">⌃</span></div>';
  if(catFavOpen){
    h+='<div class="cat-grid cp-grid">'+favs.map(k=>{const [g,it]=k.split('|');
      return '<div class="cat-btn'+(selectedGroup===g&&selectedItem===it?' selected':'')+'" onclick="pickCat(\''+esc1(g)+'\',\''+esc1(it)+'\')">'+catTile(currentType,g,it)+'<span class="cat-lbl">'+it+'</span></div>';}).join('')+
      '<div class="cat-btn cp-editbtn" onclick="openCatSheet(true)"><span class="cat-emoji"><span class="emo-ic" style="font-size:20px">✏️</span></span><span class="cat-lbl">Sửa</span></div></div>';
  }
  box.innerHTML=h;syncNoCfChk();
}
function renderGroupChips(){renderCatPicker();}
function renderItemGrid(){renderCatPicker();}
function toggleFavOpen(){catFavOpen=!catFavOpen;try{localStorage.setItem('tc_fav_open',catFavOpen?'1':'0');}catch(e){}renderCatPicker();}
function pickCat(g,it){selectedGroup=g;selectedItem=it;renderCatPicker();}
function pickGroup(name){selectedGroup=name;selectedItem=null;renderCatPicker();}
function pickItem(it){selectedItem=it;renderCatPicker();}

function openCatSheet(edit){
  csType=(currentType==='thu')?'thu':'chi';catFavEdit=!!edit;
  const q=document.getElementById('csQ');if(q)q.value='';
  document.getElementById('catSheet').classList.add('show');renderCatSheet();
  document.getElementById('csBody').scrollTop=0;
}
function closeCatSheet(){document.getElementById('catSheet').classList.remove('show');catFavEdit=false;renderCatPicker();}
function csSetType(t){
  csType=t;
  if(t==='chi'||t==='thu'){if(currentType!==t){setType(t);}}
  renderCatSheet();document.getElementById('csBody').scrollTop=0;
}
function toggleFavEdit(){
  if(csType==='vayno')return;
  if(!catFavEdit&&!getCustomFav(csType)){try{localStorage.setItem('tc_fav_'+csType,JSON.stringify(getFavs(csType)));}catch(e){}}
  catFavEdit=!catFavEdit;renderCatSheet();
}
function toggleFav(g,it){
  const k=g+'|'+it;let a=getCustomFav(csType)||getFavs(csType).slice();
  if(a.includes(k))a=a.filter(x=>x!==k);else{if(a.length>=11){showMiniToast('Tối đa 11 mục hay dùng');return;}a.push(k);}
  try{localStorage.setItem('tc_fav_'+csType,JSON.stringify(a));}catch(e){}
  renderCatSheet();
}
function resetFavs(){try{localStorage.removeItem('tc_fav_'+csType);}catch(e){}catFavEdit=false;renderCatSheet();showMiniToast('Đã đặt lại mục hay dùng theo tần suất');}
function csPick(g,it){
  if(catFavEdit){toggleFav(g,it);return;}
  if(currentType!==csType)setType(csType);
  selectedGroup=g;selectedItem=it;closeCatSheet();
}
function csVayNo(k){
  closeCatSheet();
  if(k==='chovay'){openDebts('out',true);}
  else if(k==='thuno'){openDebts('out');}
  else if(k==='divaycn'){openDebts('in',true);}
  else if(k==='tranocn'){openDebts('in');}
  else if(k==='divay'){showScreen('loans');setTimeout(()=>{try{toggleLoanForm(true);}catch(e){}},50);}
  else showScreen('loans');
}
function renderCatSheet(){
  ['chi','thu','vayno'].forEach(t=>{const b=document.getElementById('csTab_'+t);if(b)b.classList.toggle('active',t===csType);});
  document.getElementById('csTitle').textContent=catFavEdit?'Sửa mục hay dùng':'Chọn hạng mục';
  const eb=document.getElementById('csEditBtn');eb.style.visibility=csType==='vayno'?'hidden':'visible';eb.textContent=catFavEdit?'Xong':'✏️';eb.classList.toggle('done',catFavEdit);
  document.getElementById('csSearchWrap').style.display=csType==='vayno'?'none':'block';
  const body=document.getElementById('csBody');
  if(csType==='vayno'){
    const rows=[['chovay','💵','Cho vay','Ghi khoản bạn cho người khác vay'],['thuno','📥','Thu nợ','Thu hồi khoản đã cho vay'],['divaycn','👛','Vay nợ khác','Ghi khoản bạn vay của người khác'],['tranocn','💸','Trả nợ vay khác','Trả khoản đã vay của người khác'],['divay','🏦','Vay ngân hàng','Thêm khoản vay ngân hàng/tổ chức'],['trano','💰','Trả nợ ngân hàng','Trả gốc/lãi khoản vay']];
    body.innerHTML='<div class="cs-rows">'+rows.map(r=>'<div class="cs-row" onclick="csVayNo(\''+r[0]+'\')"><span class="cat-emoji" style="'+tintVars(['#c9860b','#22a765','#b0578a','#e0483c','#1487d8','#e0a000'][rows.indexOf(r)])+'"><span class="emo-ic" style="font-size:22px">'+r[1]+'</span></span><span class="cs-row-t"><b>'+r[2]+'</b><small>'+r[3]+'</small></span><span class="cs-chev">›</span></div>').join('')+'</div>'+
      '<div class="cs-note">Mượn/cho mượn với người thân: dùng tab "Gia đình" khi thêm giao dịch.</div>';
    return;
  }
  const q=stripVN((document.getElementById('csQ').value||'').trim());
  const favs=catFavEdit?(getCustomFav(csType)||getFavs(csType)):[];
  const star=(g,it)=>catFavEdit?'<span class="cs-star'+(favs.includes(g+'|'+it)?' on':'')+'">'+(favs.includes(g+'|'+it)?'★':'☆')+'</span>':'';
  const isSel=(g,it)=>!catFavEdit&&currentType===csType&&selectedGroup===g&&selectedItem===it;
  let h=catFavEdit?'<div class="cs-note top">Bấm vào hạng mục để thêm/bỏ khỏi "Hay dùng" (tối đa 11). <a onclick="resetFavs()">Đặt lại tự động</a></div>':'';
  let any=false;
  GROUPS[csType].forEach(G=>{
    const gm=!q||stripVN(G.name).includes(q);
    const items=G.single?[]:visibleItems(csType,G).filter(it=>gm||stripVN(it).includes(q));
    if(catHidden(csType,G.name,G.single?G.name:'*'))return;
    if(!gm&&!items.length)return;any=true;
    h+='<div class="cs-group"><div class="cs-ghead'+(isSel(G.name,G.name)?' selected':'')+'" onclick="csPick(\''+esc1(G.name)+'\',\''+esc1(G.name)+'\')"><span class="cat-emoji" style="'+tintVars(G.accent)+'"><span class="emo-ic" style="font-size:24px">'+G.emoji+'</span></span><span class="cs-gname">'+G.name+'</span>'+star(G.name,G.name)+'</div>';
    if(items.length)h+='<div class="cat-grid cs-grid">'+items.map(it=>'<div class="cat-btn'+(isSel(G.name,it)?' selected':'')+'" onclick="csPick(\''+esc1(G.name)+'\',\''+esc1(it)+'\')">'+star(G.name,it)+catTile(csType,G.name,it)+'<span class="cat-lbl">'+it+'</span></div>').join('')+'</div>';
    h+='</div>';
  });
  if(!any)h+='<div class="empty">Không tìm thấy hạng mục phù hợp.</div>';
  body.innerHTML=h;
}
/* ---------- NÉN ẢNH HOÁ ĐƠN: thu nhỏ còn ~100 KB (JPEG, cạnh dài tối đa 1280px) ---------- */
const IMG_MAX_SIDE=1280,IMG_TARGET=110*1024;
function dataUrlBytes(u){const i=String(u||'').indexOf(',');return i<0?0:Math.floor((u.length-i-1)*3/4);}
function fmtKB(b){return b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';}
function loadImg(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('img'));im.src=src;});}
async function compressImage(src){
  const im=await loadImg(src);
  let w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)throw new Error('size');
  let side=Math.min(IMG_MAX_SIDE,Math.max(w,h)),best=null;
  for(let round=0;round<6;round++){
    const k=side/Math.max(w,h),cw=Math.max(1,Math.round(w*k)),ch=Math.max(1,Math.round(h*k));
    const c=document.createElement('canvas');c.width=cw;c.height=ch;
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cw,ch);g.drawImage(im,0,0,cw,ch);
    for(const q of [0.72,0.6,0.5,0.42]){
      const out=c.toDataURL('image/jpeg',q);
      if(!best||dataUrlBytes(out)<dataUrlBytes(best))best=out;
      if(dataUrlBytes(out)<=IMG_TARGET)return out;
    }
    side=Math.round(side*0.8);if(side<480)break;
  }
  return best;
}
function fileToDataUrl(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f);});}
let receiptBusy=false;
async function onReceiptChange(e){
  const f=e.target.files[0];if(!f)return;
  const img=document.getElementById('receiptPreview'),info=document.getElementById('receiptInfo');
  receiptBusy=true;if(info)info.textContent='⏳ Đang nén ảnh...';
  let url=null,orig=f.size||0;
  try{url=URL.createObjectURL(f);receiptData=await compressImage(url);}
  catch(err){
    try{const raw=await fileToDataUrl(f);receiptData=await compressImage(raw);}
    catch(e2){receiptData=null;receiptBusy=false;if(info)info.textContent='';img.style.display='none';e.target.value='';alert('Không đọc được ảnh này. Hãy thử chụp lại hoặc chọn ảnh khác (định dạng JPG/PNG).');return;}
  }finally{if(url)try{URL.revokeObjectURL(url);}catch(_){}}
  receiptBusy=false;
  img.src=receiptData;img.style.display='block';
  if(info)info.textContent='✓ Đã nén ảnh: '+fmtKB(orig)+' → '+fmtKB(dataUrlBytes(receiptData));
  if(window.afterReceipt){try{afterReceipt();}catch(e){console.error(e);}}
}
/* Nén lại các ảnh hoá đơn cũ đang lưu dạng ảnh gốc (chạy ngầm, 1 lần) */
let shrinkRunning=false;
async function shrinkOldReceipts(){
  if(shrinkRunning)return;shrinkRunning=true;let changed=0;
  try{
    for(const t of txs){
      if(t.receipt&&typeof t.receipt==='string'&&t.receipt.startsWith('data:image')&&dataUrlBytes(t.receipt)>IMG_TARGET*1.6){
        try{const out=await compressImage(t.receipt);if(out&&dataUrlBytes(out)<dataUrlBytes(t.receipt)){t.receipt=out;changed++;}}catch(e){}
        await new Promise(r=>setTimeout(r,30));
      }
    }
    if(changed){saveAll();showMiniToast('🗜️ Đã nén '+changed+' ảnh hoá đơn cũ để tiết kiệm bộ nhớ');}
  }finally{shrinkRunning=false;}
}
setTimeout(()=>{try{shrinkOldReceipts();}catch(e){}},4000);

/* ---------- SAVE TX ---------- */
function saveTx(){
  if(receiptBusy){showMiniToast('⏳ Đang nén ảnh, đợi 1 giây rồi bấm Lưu lại nhé');return;}
  const amount=parseInt(document.getElementById('amountInput').value.replace(/\D/g,''))||0;
  if(amount<=0){alert('Vui lòng nhập số tiền');return;}
  const date=document.getElementById('dateInput').value||todayStr();
  const time=document.getElementById('timeInput').value||nowTime();
  const note=document.getElementById('noteInput').value;

  /* ----- CHẾ ĐỘ SỬA GIAO DỊCH ĐÃ CÓ ----- */
  if(editingTxId){
    const old=txs.find(x=>x.id===editingTxId);
    if(!old){resetEditUI();}
    else{
      /* v149: lần trả của một khoản cho vay / vay nợ không đổi sang loại khác được, nếu không khoản đó sẽ lệch số */
      {const d=old.debtId&&debts.find(x=>x.id===old.debtId);
        if(d&&currentType!==old.type&&(d.inTxId===old.id||debtPays(d).some(x=>x.txId===old.id))){alert('Đây là lần trả của '+d.person+' nên không đổi loại được. Muốn bỏ thì xoá giao dịch này.');return;}}
      reverseTxBalance(old); // hoàn tác ảnh hưởng số dư của giao dịch cũ trước khi ghi giá trị mới
      if(currentType==='family'){
        const f=readFamForm();if(!f){applyTxBalance(old);return;}
        ['group','item','icon','accent','bg','fromName','toName','receipt'].forEach(k=>delete old[k]);
        Object.assign(old,{type:'family',amount,note,date,time},f);
        if(!f.repay){delete old.dueDate;delete old.settled;}
        applyTxBalance(old);
        if(old.reward_status==='REWARDED'){revokeTxLinhLuc(old,true);delete old.reward_status;delete old.rewarded_at;}
      }else if(currentType==='transfer'){
        const fromId=document.getElementById('xferFrom').value, toId=document.getElementById('xferTo').value;
        /* v143:ví gốc đã xoá (giá trị rỗng) thì giữ nguyên tên cũ, chỉ cộng trừ ví còn lại */
        const pick=(v,nm)=>v?wallets.find(w=>String(w.id)===String(v)):(old.type==='transfer'&&nm&&!wallets.some(w=>w.name===nm)?{name:nm,balance:0}:null);
        const from=pick(fromId,old.fromName), to=pick(toId,old.toName);
        if(!from||!to||(fromId&&fromId===toId)){
          // hoàn tác lại lệnh reverse ở trên vì chưa lưu được, giữ nguyên số dư ban đầu
          applyTxBalance(old);
          alert('Chọn 2 ví khác nhau');return;
        }
        from.balance-=amount; to.balance+=amount;
        Object.assign(old,{type:'transfer',amount,fromName:from.name,toName:to.name,note,date,time});
        delete old.group;delete old.item;delete old.icon;delete old.accent;delete old.bg;delete old.walletId;delete old.person;delete old.receipt;
        if(old.reward_status==='REWARDED')revokeTxLinhLuc(old,true);delete old.reward_status;delete old.rewarded_at;
      }else{
        if(!selectedItem){applyTxBalance(old);alert('Vui lòng chọn danh mục');return;}
        /* v148: sửa một lần trả dần thì không được vượt số còn nợ */
        {const d=old.debtId&&debts.find(x=>x.id===old.debtId),p=d&&debtPays(d).find(x=>x.txId===old.id);
          if(p){const mx=d.status==='paid'?p.amount:debtLeft(d)+p.amount;
            if(amount>mx||(d.status==='paid'&&amount!==p.amount)){applyTxBalance(old);alert(d.status==='paid'?'Khoản này đã trả hết nên không sửa số tiền của lần trả dần được. Hãy bấm "Đánh dấu chưa trả" ở khoản đó trước.':'Lần trả này không thể lớn hơn số còn nợ: '+fmt(mx));return;}}}
        /* v143:nhóm của giao dịch cũ có thể đã bị xoá khỏi danh mục: giữ nguyên tên nhóm, biểu tượng cũ */
        const g0=GROUPS[currentType].find(x=>x.name===selectedGroup),g=g0||{name:selectedGroup,accent:old.accent,bg:old.bg,emoji:'📁'};
        const walletId=document.getElementById('accSelect').value;
        const person=document.getElementById('personInput').value;
        const ic=!g0&&old.icon?old.icon:'e:'+(selectedItem===g.name&&!g.single?g.emoji:itemEmoji(currentType,g.name,selectedItem));
        Object.assign(old,{type:currentType,amount,group:g.name,item:selectedItem,icon:ic,accent:g.accent,bg:!g0||selectedItem===g.name?g.bg:itemTint(currentType,g.name,selectedItem),walletId:walletId||null,person,note,receipt:receiptData,date,time});
        {const d=old.debtId&&debts.find(x=>x.id===old.debtId);if(d&&d.inTxId===old.id){
            /* v149: sửa lần trả hết thành số nhỏ hơn thì đó chỉ là trả một phần, phần còn lại vẫn nợ */
            if(amount<debtLeft(d)){d.pays=debtPays(d).concat({txId:old.id,date,amount,walletId:walletId||null});d.status='pending';d.paidDate=null;d.paidWalletId=null;d.inTxId=null;setTimeout(()=>showMiniToast(d.person+' còn nợ '+fmt(debtLeft(d))),400);}
            else{d.paidDate=date;d.paidWalletId=walletId||null;}}
          const p=d&&debtPays(d).find(x=>x.txId===old.id);if(p){p.amount=amount;p.date=date;p.walletId=walletId||null;
            /* v150: sửa lên đúng bằng số còn nợ thì khoản đó đã trả hết */
            if(d.status==='pending'&&debtLeft(d)===0){d.pays=d.pays.filter(x=>x!==p);d.status='paid';d.paidDate=date;d.paidWalletId=walletId||null;d.inTxId=old.id;}}}
        delete old.fromName;delete old.toName;delete old.dir;delete old.repay;delete old.dueDate;delete old.settled;
        if(window.txExtras){try{txExtras(old);}catch(e){console.error(e);}}
        if(currentType!=='chi'&&old.reward_status==='REWARDED'){revokeTxLinhLuc(old,true);delete old.reward_status;delete old.rewarded_at;}
        if(walletId){const w=wallets.find(x=>String(x.id)===String(walletId));if(w)w.balance+=(currentType==='thu'?amount:-amount);}
      }
      saveAll();
      resetEditUI();
      document.getElementById('amountInput').value='';document.getElementById('noteInput').value='';document.getElementById('personInput').value='';
      receiptData=null;
      const ri0=document.getElementById('receiptInput'),rp0=document.getElementById('receiptPreview');
      if(ri0)ri0.value='';if(rp0)rp0.style.display='none';{const ri=document.getElementById('receiptInfo');if(ri)ri.textContent='';}
      selectedItem=null;
      showScreen('history');
    }
    return;
  }

  /* ----- THÊM GIAO DỊCH MỚI ----- */
  if(currentType==='family'){
    const f=readFamForm();if(!f)return;
    const tx=Object.assign({id:Date.now(),type:'family',amount,note,date,time},f);
    txs.unshift(tx);applyTxBalance(tx);awardBaseLinhThach(tx);saveAll();
    document.getElementById('amountInput').value='';document.getElementById('noteInput').value='';
    document.getElementById('famRepay').checked=false;document.getElementById('famDue').value='';
    showMiniToast('✓ Đã ghi: '+(tx.dir==='in'?'nhận từ ':'đưa cho ')+tx.person+' '+fmt(amount));
    showScreen('home');return;
  }
  if(currentType==='transfer'){
    const fromId=document.getElementById('xferFrom').value, toId=document.getElementById('xferTo').value;
    if(!fromId||!toId||fromId===toId){alert('Chọn 2 ví khác nhau');return;}
    const from=wallets.find(w=>String(w.id)===String(fromId)), to=wallets.find(w=>String(w.id)===String(toId));
    from.balance-=amount; to.balance+=amount;
    const xferTx={id:Date.now(),type:'transfer',amount,fromName:from.name,toName:to.name,note,date,time};
    txs.unshift(xferTx);
    awardBaseLinhThach(xferTx);
    saveAll();
    document.getElementById('amountInput').value='';document.getElementById('noteInput').value='';
    showScreen('home');return;
  }

  if(!selectedItem){alert('Vui lòng chọn danh mục');return;}
  const g=GROUPS[currentType].find(x=>x.name===selectedGroup);
  const walletId=document.getElementById('accSelect').value;
  const person=document.getElementById('personInput').value;
  const tx={id:Date.now(),type:currentType,amount,group:g.name,item:selectedItem,icon:'e:'+(selectedItem===g.name&&!g.single?g.emoji:itemEmoji(currentType,g.name,selectedItem)),accent:g.accent,bg:selectedItem===g.name?g.bg:itemTint(currentType,g.name,selectedItem),walletId:walletId||null,person,note,receipt:receiptData,date,time};
  if(window.txExtras){try{txExtras(tx);}catch(e){console.error(e);}}
  txs.unshift(tx);
  if(walletId){const w=wallets.find(x=>String(x.id)===String(walletId));if(w)w.balance+=(currentType==='thu'?amount:-amount);}
  awardBaseLinhThach(tx);
  saveAll();budgetWarn(tx);syncNoCfChk(false);
  document.getElementById('amountInput').value='';document.getElementById('noteInput').value='';document.getElementById('personInput').value='';
  receiptData=null;document.getElementById('receiptInput').value='';document.getElementById('receiptPreview').style.display='none';{const ri=document.getElementById('receiptInfo');if(ri)ri.textContent='';}
  selectedItem=null;
  showScreen('home');
}

function famSign(t){return t.dir==='in'?1:-1;}
function reverseTxBalance(t){
  if(t.type==='family'){const w=wallets.find(x=>String(x.id)===String(t.walletId));if(w)w.balance-=famSign(t)*t.amount;return;}
  if(t.type==='transfer'){
    const from=wallets.find(w=>w.name===t.fromName),to=wallets.find(w=>w.name===t.toName);
    if(from)from.balance+=t.amount; if(to)to.balance-=t.amount;
  }else if(t.walletId){
    const w=wallets.find(x=>String(x.id)===String(t.walletId));
    if(w)w.balance+=(t.type==='thu'?-t.amount:t.amount);
  }
}
function applyTxBalance(t){
  if(t.type==='family'){const w=wallets.find(x=>String(x.id)===String(t.walletId));if(w)w.balance+=famSign(t)*t.amount;return;}
  if(t.type==='transfer'){
    const from=wallets.find(w=>w.name===t.fromName),to=wallets.find(w=>w.name===t.toName);
    if(from)from.balance-=t.amount; if(to)to.balance+=t.amount;
  }else if(t.walletId){
    const w=wallets.find(x=>String(x.id)===String(t.walletId));
    if(w)w.balance+=(t.type==='thu'?t.amount:-t.amount);
  }
}
function revokeTxLinhLuc(t,onlyBonus){
  // Thu hồi linh lực của giao dịch (chống cày: tạo rồi xoá)
  const hs=rewardHistory.filter(h=>h.transaction_id===t.id&&(!onlyBonus||h.reward_type==='CHI_TIEU_HOP_LY'||h.reward_type==='SAVING_EXPENSE'));
  const pts=hs.reduce((a,h)=>a+(h.points||0),0);
  if(!pts)return;
  rewardProfile.total_points=Math.max(0,(rewardProfile.total_points||0)-pts);
  rewardHistory=rewardHistory.filter(h=>!hs.includes(h));
  if(onlyBonus){t.reward_points=Math.max(0,(t.reward_points||0)-pts);}
}
/* v143:xoá giao dịch thu hồi / trả nợ thì khoản đó về lại "chưa trả"; xoá giao dịch xuất tiền thì khoản đó không còn gắn ví */
function unlinkDebtTx(t){
  if(t.settleOf){const o=txs.find(x=>x.id===t.settleOf);if(o)delete o.settled;} /* Tiền gia đình: xoá lần trả lại thì khoản mượn về "chưa trả" */
  const d=t.debtId&&debts.find(x=>x.id===t.debtId);if(!d)return;
  if(d.inTxId===t.id){d.status='pending';d.paidDate=null;d.paidWalletId=null;d.inTxId=null;}
  else if(debtPays(d).some(p=>p.txId===t.id)){
    d.pays=d.pays.filter(p=>p.txId!==t.id);
    /* v148: khoản đã trả hết mà bỏ một lần trả dần thì còn nợ lại đúng số đó; lần trả cuối thành một lần trả dần */
    if(d.status==='paid'){const l=d.inTxId&&txs.find(x=>x.id===d.inTxId);if(l)d.pays.push({txId:l.id,date:l.date,amount:l.amount,walletId:l.walletId});
      d.status='pending';d.paidDate=null;d.paidWalletId=null;d.inTxId=null;}
  }
  else if(d.outTxId===t.id){d.outTxId=null;d.sourceWalletId=null;}
}
function deleteTx(id){
  const t0=txs.find(x=>x.id===id);
  if(t0&&t0.loanId&&t0.loanHistId){const l=loans.find(x=>x.id===t0.loanId);if(l&&confirm('Đây là giao dịch trả nợ vay. Xoá sẽ huỷ cả lần trả nợ này (cả gốc và lãi) và cộng lại dư nợ. Tiếp tục?')){revokeTxLinhLuc(t0,false);deleteLoanHist(l.id,t0.loanHistId,true);}return;}
  const t=txs.find(x=>x.id===id);if(t){reverseTxBalance(t);revokeTxLinhLuc(t,false);unlinkDebtTx(t);}
  txs=txs.filter(x=>x.id!==id);saveAll();renderHistory();renderHome();
}
/* v143:trước khi xoá sạch hoặc nhập đè, tự lưu một bản vào "Bản sao lưu tự động" để lấy lại được nếu bấm nhầm */
async function backupBefore(label){if(!txs.length&&!wallets.length)return false;try{await makeBackup(label);return true;}catch(e){return false;}}
async function clearAll(){
  if(!confirm('Xoá toàn bộ dữ liệu (giao dịch, ví, ngân sách, định kỳ, vay nợ, vay ngân hàng, mẫu ghi nhanh)?'))return;
  const had=txs.length||wallets.length,bk=await backupBefore('Trước khi xoá hết');
  if(had&&!bk&&!confirm('Máy này không tự sao lưu được trước khi xoá. Vẫn xoá hết?'))return;
  txs=[];wallets=[];budgets={};recurring=[];debts=[];loans=[];rewardProfile={total_points:0,current_streak:0,longest_streak:0,last_reward_date:null};rewardHistory=[];userAchievements=[];goals=[];customCats={};txTemplates=[];rebuildGroups();saveAll();renderHome();
  if(bk)showMiniToast('Đã xoá hết. Bấm nhầm thì lấy lại ở Cài đặt › Sao lưu và đồng bộ › Bản sao lưu tự động',true);
}

function txItemHTML(t){
  if(t.type==='loanmark')return loanMarkHTML(t);
  /* hiển thị an toàn: mọi chữ người dùng nhập đều được mã hoá HTML */
  const H=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const t0=t;t=Object.assign({},t,{note:t.note&&H(t.note),person:t.person&&H(t.person),item:H(t.item),fromName:t.fromName&&H(t.fromName),toName:t.toName&&H(t.toName)});
  if(t.type==='family'){
    const w=wallets.find(x=>String(x.id)===String(t.walletId));
    return '<div class="tx-item" onclick="openEditTx('+t.id+')"><div class="tx-icon" style="'+tintVars('#d678aa')+'">'+icon('house','#d678aa',19)+'</div><div class="tx-info"><div class="cat">'+(t.dir==='in'?'Nhận từ ':'Đưa cho ')+t.person+(t.repay?' <span class="fam-tag">'+(t.settled?'đã trả xong':(t.dir==='in'?'mượn':'cho mượn'))+'</span>':'')+'</div><div class="note">'+(t.note?t.note+' • ':'')+dmy(t.date)+(w?' • '+w.name:'')+'</div></div><div class="tx-amt fam">'+(t.dir==='in'?'+':'-')+fmt(t.amount)+'</div>'+
      '<button class="icon-btn" onclick="event.stopPropagation();openEditTx('+t.id+')" aria-label="Sửa">'+icon('khac','#e2c28b',19)+'</button>'+
      '<button class="icon-btn" onclick="event.stopPropagation();deleteTx('+t.id+')" aria-label="Xoá">'+icon('trash','#e0766c',19)+'</button></div>';
  }
  if(t.type==='transfer'){
    return '<div class="tx-item" onclick="if(!event.target.closest(\'button\'))openEditTx('+t.id+')" style="cursor:pointer"><div class="tx-icon" style="'+tintVars('#1487d8')+'">'+icon('transfer','#1487d8',19)+'</div><div class="tx-info"><div class="cat">'+(isCredit(wallets.find(w=>w.name===t0.toName))?'Trả nợ thẻ: ':'Chuyển: ')+t.fromName+' → '+t.toName+'</div><div class="note">'+(t.note||t.time||dmy(t.date))+'</div></div><div class="tx-amt xfer">'+fmt(t.amount)+'</div><button class="icon-btn" onclick="event.stopPropagation();openEditTx('+t.id+')" aria-label="Sửa">'+icon('khac','#e2c28b',19)+'</button><button class="icon-btn" onclick="event.stopPropagation();deleteTx('+t.id+')" aria-label="Xoá">'+icon('trash','#e0766c',19)+'</button></div>';
  }
  const sign=t.type==='chi'?'-':'+';const cls=t.type==='chi'?'out':'in';
  const wl=wallets.find(x=>String(x.id)===String(t0.walletId));const sub=[wl?H(wl.name):'',t.time||''].filter(Boolean).join(' · ')||dmy(t.date);
  return '<div class="tx-item" onclick="if(!event.target.closest(\'button\'))openEditTx('+t.id+')" style="cursor:pointer"><div class="tx-icon" style="'+grpTintVars(t.type,t.group,t.accent)+'">'+icon(t.icon||'khac',t.accent||'#1487d8',19)+'</div><div class="tx-info"><div class="cat">'+t.item+(isCashFlow(t0)?'':' <span class="fam-tag">không tính thu chi</span>')+'</div><div class="note">'+(t.note||t.person||sub)+(t.fx&&t.fx.cur?' · '+t.fx.amt+' '+t.fx.cur:'')+'</div></div><div class="tx-amt '+cls+'">'+sign+fmt(t.amount)+'</div>'+rewardBtnHTML(t)+'<button class="icon-btn" onclick="event.stopPropagation();openEditTx('+t.id+')" aria-label="Sửa">'+icon('khac','#e2c28b',19)+'</button><button class="icon-btn" onclick="event.stopPropagation();deleteTx('+t.id+')" aria-label="Xoá">'+icon('trash','#e0766c',19)+'</button></div>';
}
function rewardBtnHTML(t){
  if(!isTuTien())return '';
  if(t.type!=='chi')return '';
  if(t.reward_status==='REWARDED')return '<button class="rw-badge rw-done" title="Đã x2: '+t.reward_points+' linh lực" onclick="event.stopPropagation()">✓</button>';
  return '<button class="rw-badge rw-pending" title="Đánh dấu chi tiêu hợp lý (x2 linh lực)" onclick="awardSavingReward('+t.id+')">✨</button>';
}
const histF={q:'',type:'',group:'',month:'',wallet:'',from:'',to:''};
function stripVN(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();}
function setHistF(k,v){histF[k]=v;renderHistory(true);}
function renderHistory(keepFilters){
  const list=document.getElementById('historyList');
  const fb=document.getElementById('historyFilters');
  if(fb&&!keepFilters){
    const months=[...new Set(txs.map(t=>(t.date||'').slice(0,7)).filter(Boolean))].sort().reverse();
    const groups=[...new Set([...GROUPS.chi,...GROUPS.thu].map(g=>g.name))];
    document.getElementById('hfMonth').innerHTML='<option value="">Mọi tháng</option><option value="range"'+(histF.month==='range'?' selected':'')+'>Khoảng ngày…</option>'+months.map(m=>'<option value="'+m+'"'+(histF.month===m?' selected':'')+'>Tháng '+(+m.slice(5,7))+'/'+m.slice(0,4)+'</option>').join('');
    const hw=document.getElementById('hfWallet');if(hw)hw.innerHTML='<option value="">Mọi ví</option>'+wallets.map(w=>'<option value="'+w.id+'"'+(String(histF.wallet)===String(w.id)?' selected':'')+'>'+String(w.name).replace(/</g,'‹')+'</option>').join('');
    document.getElementById('hfGroup').innerHTML='<option value="">Mọi nhóm</option>'+groups.map(g=>'<option'+(histF.group===g?' selected':'')+'>'+g+'</option>').join('');
  }
  const q=stripVN(histF.q.trim());
  const match=t=>{
    if(histF.type&&t.type!==histF.type&&!(t.type==='loanmark'&&histF.type==='chi'))return false;
    if(histF.month==='range'){if(histF.from&&(t.date||'')<histF.from)return false;if(histF.to&&(t.date||'')>histF.to)return false;}
    else if(histF.month&&(t.date||'').slice(0,7)!==histF.month)return false;
    if(histF.wallet){const w=wallets.find(x=>String(x.id)===String(histF.wallet));if(String(t.walletId)!==String(histF.wallet)&&!(w&&(t.fromName===w.name||t.toName===w.name)))return false;}
    if(histF.group&&t.group!==histF.group)return false;
    if(q){const hay=stripVN([t.item,t.group,t.note,t.person,t.fromName,t.toName,t.amount,fmtShort(t.amount)].join(' '));if(!q.split(/\s+/).every(w=>hay.includes(w)))return false;}
    return true;};
  const res=txs.filter(match);
  /* v132: xen các lần trả nợ vay không trừ ví vào đúng ngày; res vẫn chỉ gồm giao dịch thật (tổng, chọn nhiều) */
  const marks=loanMarkRows().filter(match),show=res.slice();
  marks.forEach(m=>{let k=show.findIndex(t=>(t.date||'')<=m.date);if(k<0)k=show.length;show.splice(k,0,m);});
  const filtered=histF.q||histF.type||histF.month||histF.group||histF.wallet;
  const hr=document.getElementById('hfRange');if(hr)hr.style.display=histF.month==='range'?'flex':'none';
  const sumChi=res.filter(t=>t.type==='chi'&&isCashFlow(t)).reduce((s,t)=>s+(t.amount||0),0),sumThu=res.filter(t=>t.type==='thu'&&isCashFlow(t)).reduce((s,t)=>s+(t.amount||0),0);
  const sumEl=document.getElementById('historySum');
  if(sumEl)sumEl.innerHTML=txs.length||marks.length?'<span>'+res.length+' giao dịch'+(marks.length?' + '+marks.length+' lần trả vay':'')+'</span><span class="hs-thu">Thu '+fmtShort(sumThu)+'</span><span class="hs-chi">Chi '+fmtShort(sumChi)+'</span>'+(filtered?'<button onclick="clearHistF()">Xoá lọc</button>':''):'';
  /* v126: hiện dần khi cuộn; đổi bộ lọc thì quay lại đợt đầu */
  const sig=JSON.stringify(histF);if(sig!==histSig){histSig=sig;histLimit=HIST_STEP;}
  const more=show.length-histLimit;
  list.innerHTML=show.length?txByDayHTML(show,histLimit)+(more>0?'<button class="load-more" id="histMore" onclick="histShowMore()">Xem thêm ('+more+' giao dịch cũ hơn)</button>':''):'<div class="empty">'+(txs.length?'Không tìm thấy giao dịch phù hợp.':'Chưa có giao dịch nào.')+'</div>';
  window.histRes=res;
  if(histObs){histObs.disconnect();histObs=null;}
  const mb=document.getElementById('histMore');
  if(mb&&'IntersectionObserver' in window){histObs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))histShowMore();},{rootMargin:'600px'});histObs.observe(mb);}
}
const HIST_STEP=60;let histLimit=HIST_STEP,histSig='',histObs=null;
function histShowMore(){if(histObs){histObs.disconnect();histObs=null;}histLimit+=Math.max(HIST_STEP,Math.round(histLimit/2));window.renderHistory(true);}
function clearHistF(){histF.q='';histF.type='';histF.group='';histF.month='';histF.wallet='';histF.from='';histF.to='';const i=document.getElementById('hfQ');if(i)i.value='';document.getElementById('hfType').value='';['hfFrom','hfTo'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});renderHistory();}


/* ---------- CHẾ ĐỘ: Bình thường (mặc định) / Tu tiên (linh thú, nhân vật, video) ---------- */
/* v63: Chế độ Tu tiên & trang Admin chỉ dành cho chủ app (đăng nhập đúng Gmail chủ). Người dùng khác không thấy. */
function isOwner(){try{if(window.Cloud&&Cloud.isLoggedIn())return Cloud.isOwner();return localStorage.getItem('tc_owner')==='1';}catch(e){return false;}}
/* v102: đã bỏ chế độ Tu tiên – luôn là chế độ bình thường */
function isTuTien(){return false;}
try{localStorage.removeItem('tc_mode');}catch(e){}
function updateOwnerUI(){
  const own=isOwner();
  const a=document.getElementById('more-admin');if(a)a.style.display=own?'':'none';
  stopTuTienMedia();
  renderModeSwitch();
}
function stopTuTienMedia(){
  ['homePetVid','petVid','balChar'].forEach(id=>{const v=document.getElementById(id);if(!v)return;try{v.pause();v.removeAttribute('src');v.removeAttribute('poster');delete v.dataset.st;v.load();}catch(e){}});
}
function renderModeSwitch(){
  const on=isTuTien();document.documentElement.classList.toggle('tt',on);
  const sw=document.getElementById('modeSwitch');if(sw){sw.classList.toggle('on',on);sw.setAttribute('aria-checked',on?'true':'false');}
  const d=document.getElementById('modeDesc');if(d)d.textContent=on?'Đang bật · Linh thú, bộ sưu tập nhân vật và video đang hiện':'Đang tắt · Bật để nuôi linh thú, sưu tầm nhân vật và xem video';
}
function renderSkinOpts(){const cur=window.getSkinPref?getSkinPref():(window.getSkin?getSkin():'gold');document.querySelectorAll('.skin-opt[data-skin]').forEach(b=>b.classList.toggle('active',b.dataset.skin===cur));renderFsOpts();}
function getFontSize(){let v=13;try{v=parseFloat(localStorage.getItem('tc_fs'))||13;}catch(e){}return v;}
function renderFsOpts(){const cur=getFontSize();document.querySelectorAll('.fs-opt').forEach(b=>b.classList.toggle('active',parseFloat(b.dataset.fs)===cur));}
const FS_NAMES={12:'Nhỏ',13:'Vừa',14.5:'Lớn',16:'Rất lớn'},SKIN_NAMES={dem:'Đêm vàng',ngoc:'Ngọc sáng',gold:'Vàng đen',sky:'Xanh trắng',red:'Đỏ trắng',mono:'Tối giản',apple:'Apple',auto:'Tự động theo máy'};
function toggleMoreGroup(id){const g=document.getElementById(id);if(g)g.classList.toggle('open');}
function renderMoreGroups(){
  const h=(id,ic,txt,val)=>{const e=document.getElementById(id);if(e)e.innerHTML='<span>'+icon(ic,'#c29a5c',20)+'</span><span>'+txt+'</span><span class="grp-val">'+(val||'')+'</span><span class="grp-chev">›</span>';};
  h('more-backup','cloudsync','Sao lưu và đồng bộ','');
  h('more-skin','palette','Giao diện màu',SKIN_NAMES[window.getSkinPref?getSkinPref():(window.getSkin?getSkin():'gold')]||'');
  h('more-fs','textsize','Cỡ chữ & số',FS_NAMES[getFontSize()]||(getFontSize()+'px'));
}
function chooseFontSize(v){try{localStorage.setItem('tc_fs',String(v));}catch(e){}document.documentElement.style.setProperty('--fs',v+'px');renderFsOpts();renderMoreGroups();showMiniToast('Đã đổi cỡ chữ & số: '+(FS_NAMES[v]||v+'px'));}
function chooseSkin(s){if(window.setSkin)setSkin(s);renderSkinOpts();showMiniToast(s==='auto'?'Giao diện tự đổi sáng/tối theo cài đặt điện thoại':'Đã đổi sang giao diện '+(SKIN_NAMES[s]||'Vàng đen'));try{renderMoreGroups();}catch(e){}}
function toggleTuTien(){
  return; /* v102: đã bỏ chế độ Tu tiên */
  const on=!isTuTien();
  try{localStorage.setItem('tc_mode',on?'tutien':'normal');}catch(e){}
  if(!on)stopTuTienMedia();
  renderModeSwitch();
  try{renderHome();}catch(e){}
  showMiniToast(on?'🐾 Đã bật chế độ Tu tiên':'Đã chuyển về chế độ bình thường');
}
/* ---------- DANH SÁCH GIAO DỊCH NHÓM THEO NGÀY ---------- */
function sortTxDesc(list){return list.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.time||'').localeCompare(a.time||'')||((+b.id||0)-(+a.id||0)));}
function dayLabel(d){
  if(!d)return 'Không rõ ngày';
  const t=todayStr(),y=addDays(t,-1);const dt=new Date(d+'T00:00:00');
  const wd=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'][dt.getDay()];
  const dmyS=d.split('-').reverse().join('/');
  return (d===t?'Hôm nay':d===y?'Hôm qua':wd)+' · '+dmyS;
}
function txByDayHTML(list,limit){
  const sorted=sortTxDesc(list);const shown=limit?sorted.slice(0,limit):sorted;
  const days=[];const byDay={},allDay={};
  shown.forEach(t=>{const d=t.date||'';if(!byDay[d]){byDay[d]=[];allDay[d]=[];days.push(d);}byDay[d].push(t);});
  sorted.forEach(t=>{const a=allDay[t.date||''];if(a)a.push(t);}); /* tổng ngày tính đủ cả giao dịch chưa hiện */
  return days.map(d=>{
    const all=allDay[d];
    const thu=all.filter(t=>t.type==='thu'&&isCashFlow(t)).reduce((s,t)=>s+(t.amount||0),0),chi=all.filter(t=>t.type==='chi'&&isCashFlow(t)).reduce((s,t)=>s+(t.amount||0),0);
    return '<div class="day-group"><div class="day-head"><span class="dh-date">'+dayLabel(d)+'</span><span class="dh-sum">'+(thu?'<i class="pos">+'+fmtShort(thu)+'</i>':'')+(chi?'<i class="neg">−'+fmtShort(chi)+'</i>':'')+'</span></div>'+byDay[d].map(txItemHTML).join('')+'</div>';
  }).join('');
}
const HOME_N=5; /* v151: Tổng quan mặc định ('week') chỉ hiện 5 giao dịch mới nhất */
let homeDay='',homeRange='week',homeTxLimit=40,homeTxObs=null;
function setHomeRange(r){homeRange=r;homeDay='';homeTxLimit=40;const i=document.getElementById('homeDay');if(i)i.value='';renderHomeTxList();}
function setHomeDay(v){homeDay=v||'';homeTxLimit=40;const i=document.getElementById('homeDay');if(i&&i.value!==homeDay)i.value=homeDay;if(!homeDay&&homeRange==='day')homeRange='week';renderHomeTxList();}
function pickHomeDay(){const i=document.getElementById('homeDay');if(!i)return;if(!i.value)i.value=todayStr();try{if(i.showPicker){i.showPicker();return;}}catch(e){}i.focus();i.click();}
function renderHomeTxList(){
  const el=document.getElementById('recentList');if(!el)return;
  const mode=homeDay?'day':homeRange;
  [['rlWeek','week'],['rlAll','all'],['rlDay','day']].forEach(([id,m])=>{const b=document.getElementById(id);if(b)b.classList.toggle('active',m===mode);});
  const dBtn=document.getElementById('rlDayTxt');if(dBtn)dBtn.textContent=homeDay?'📅 '+homeDay.split('-').reverse().join('/'):'📅 Chọn ngày';
  const list=mode==='day'?txs.filter(t=>t.date===homeDay):txs;
  let foot='';
  if(mode!=='all'){const n=txs.length-(mode==='week'?Math.min(HOME_N,list.length):list.length);if(n>0)foot='<button class="load-more" onclick="setHomeRange(\'all\')">Xem tất cả giao dịch ('+txs.length+')</button>';}
  if(!list.length){el.innerHTML='<div class="empty">'+(mode==='day'?'Không có giao dịch nào trong ngày '+homeDay.split('-').reverse().join('/')+'.':'Chưa có giao dịch nào. Bấm nút + để thêm.')+'</div>'+foot;return;}
  const lim=mode==='all'?homeTxLimit:mode==='week'?HOME_N:0;
  const more=mode==='all'?list.length-lim:0;
  el.innerHTML=txByDayHTML(list,lim)+(more>0?'<button class="load-more" id="homeMore" onclick="homeTxLimit+=60;renderHomeTxList()">Xem thêm ('+more+' giao dịch cũ hơn)</button>':'')+foot;
  if(homeTxObs){homeTxObs.disconnect();homeTxObs=null;}
  const btn=document.getElementById('homeMore');
  if(btn&&'IntersectionObserver' in window){homeTxObs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){homeTxObs.disconnect();homeTxObs=null;homeTxLimit+=60;renderHomeTxList();}},{rootMargin:'300px'});homeTxObs.observe(btn);}
}

/* ---------- Giữ thanh công cụ dưới đúng vị trí (lỗi iPhone khi cuộn/xoay/đóng bàn phím) ---------- */
function fixFixedBars(){
  requestAnimationFrame(()=>{const tb=document.querySelector('.tabbar');if(!tb)return;tb.style.display='none';void tb.offsetHeight;tb.style.display='';});
}
window.addEventListener('orientationchange',()=>{setTimeout(()=>{window.scrollTo(window.scrollX,window.scrollY);fixFixedBars();},350);});
document.addEventListener('focusout',e=>{if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))setTimeout(()=>{window.scrollTo(window.scrollX,window.scrollY);fixFixedBars();},120);});
if(window.visualViewport){let vvT=0;window.visualViewport.addEventListener('resize',()=>{clearTimeout(vvT);vvT=setTimeout(fixFixedBars,150);});}
try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('portrait').catch(()=>{});}catch(e){}
/* iPhone không cho web khoá xoay: khi máy nằm ngang, xoay ngược nội dung 90° để app luôn đứng dọc */
(function(){
  const root=document.documentElement;
  function wrap(){
    if(document.getElementById('appScroll'))return document.getElementById('appScroll');
    const w=document.createElement('div');w.id='appScroll';
    const first=document.querySelector('.screen');if(!first)return null;
    first.parentNode.insertBefore(w,first);
    document.querySelectorAll('body>.screen').forEach(s=>w.appendChild(s));
    return w;
  }
  function angle(){
    if(screen.orientation&&typeof screen.orientation.angle==='number')return screen.orientation.angle;
    if(typeof window.orientation==='number')return (window.orientation+360)%360;
    return 0;
  }
  function apply(){
    const W=window.innerWidth,H=window.innerHeight;
    const touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
    const land=W>H&&touch&&Math.min(W,H)<=600;
    if(!land){root.classList.remove('rot-lock','rot-cw','rot-ccw');return;}
    wrap();
    const a=angle();
    /* a=90: máy xoay ngược chiều kim đồng hồ -> nội dung xoay -90°; a=270: ngược lại */
    const ccw=a!==270;
    root.style.setProperty('--pw',H+'px');root.style.setProperty('--ph',W+'px');
    root.style.setProperty('--pw0',W+'px');root.style.setProperty('--ph0',H+'px');
    root.classList.add('rot-lock');root.classList.toggle('rot-ccw',ccw);root.classList.toggle('rot-cw',!ccw);
  }
  const _st=window.scrollTo.bind(window);
  window.scrollTo=function(){_st.apply(null,arguments);if(root.classList.contains('rot-lock')){const sc=document.getElementById('appScroll');if(sc){const a=arguments[0];if(a&&typeof a==='object')sc.scrollTo(a);else sc.scrollTo(arguments[0]||0,arguments[1]||0);}}};
  window.addEventListener('resize',()=>setTimeout(apply,60));
  window.addEventListener('orientationchange',()=>setTimeout(apply,250));
  if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener('change',()=>setTimeout(apply,60));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
})();

/* ---------- HOME / DASHBOARD ---------- */
function renderHomePet(){
  if(!isTuTien()){const hs=document.getElementById('homeHeadSub');if(hs){const d=new Date();hs.textContent=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'][d.getDay()]+', '+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear();}return;}
  const st=petStageIndex(),S=PET_STAGES[st],N=PET_STAGES[st+1],p=rewardProfile.total_points||0;
  document.getElementById('homePetName').textContent=rewardProfile.pet_name||'Linh Thú';
  document.getElementById('homePetLv').textContent=st+1;
  document.getElementById('homePetStage').textContent=S.name;
  document.getElementById('homePetStep').textContent='Bước '+S.step+' · '+S.desc;
  document.getElementById('homePetBar').style.width=(N?Math.round((p-S.required)/(N.required-S.required)*100):100)+'%';
  document.getElementById('homePetNext').textContent=N?('Còn '+(N.required-p)+' ✨ linh lực nữa để đột phá '+N.name):'🎉 Đã viên mãn Không Kiếp!';
  const v=document.getElementById('homePetVid'),im=document.getElementById('homePetImg');
  im.src=PET_IMGS[st];
  if(PET_VIDEOS[st]){
    v.muted=true;v.defaultMuted=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
    if(v.dataset.st!==String(st)){v.src=PET_VIDEOS[st];v.dataset.st=st;v.load();}
    v.onerror=()=>{v.style.display='none';im.style.display='block';};
    v.style.display='block';im.style.display='none';
    const pl=v.play();if(pl&&pl.catch)pl.catch(()=>{});
  }else{v.style.display='none';im.style.display='block';}
}
function renderHome(){
  renderHomePet();
  applyMood();
  renderQuests();
  checkBackupReminder();
  try{renderInstallTip();renderReminders();renderQuickAdd();applyCompanion();}catch(e){console.error(e);}
  document.getElementById('homeBalance').innerHTML=balHtml(walletTotal())+eyeBtn();
  document.getElementById('rwMiniPoints').textContent=rewardProfile.total_points||0;
  document.getElementById('rwMiniStreak').textContent=rewardProfile.current_streak||0;
  const pendingDebts=debts.filter(d=>d.status==='pending'&&!debtIsIn(d));
  const debtMini=document.getElementById('debtMini');
  if(pendingDebts.length){
    debtMini.style.display='flex';
    document.getElementById('debtMiniAmt').textContent=fmtShort(pendingDebts.reduce((s,d)=>s+debtLeft(d),0))+' VND';
    document.getElementById('debtMiniCount').textContent=pendingDebts.length+' người';
  }else{debtMini.style.display='none';}
  const activeLoans=loans.filter(l=>l.status==='active');
  const loanMini=document.getElementById('loanMini');
  if(activeLoans.length){
    loanMini.style.display='none'; /* đã bỏ ô Dư nợ vay ở Tổng quan (xem trong Cài đặt → Vay ngân hàng) */
    document.getElementById('loanMiniAmt').textContent=fmtShort(activeLoans.reduce((s,l)=>s+l.balance,0))+' VND';
    {const ms=loanNextSummary();document.getElementById('loanMiniCount').textContent=activeLoans.length+' khoản'+((ms.p+ms.i)>0?' • kỳ tới '+fmtShort(ms.p+ms.i):'');}
  }else{loanMini.style.display='none';}
  const now=new Date(); const curYm=todayStr().slice(0,7); /* v125: tháng theo giờ máy (toISOString là giờ UTC – 0h–7h sáng ngày 1 vẫn ra tháng cũ) */
  document.getElementById('monthTitle').innerHTML='Tháng '+(now.getMonth()+1)+'/'+now.getFullYear()+' <span class="unit">Đơn vị: VND</span>';
  const monthTx=txs.filter(t=>t.type!=='transfer' && ym(t.date)===curYm);
  const thu=monthTx.filter(t=>t.type==='thu'&&isCashFlow(t)).reduce((s,t)=>s+t.amount,0);
  const chi=monthTx.filter(t=>t.type==='chi'&&isCashFlow(t)).reduce((s,t)=>s+t.amount,0);
  document.getElementById('mThu').textContent=fmtShort(thu);
  document.getElementById('mChi').textContent=fmtShort(chi);
  {const hf=document.getElementById('homeFam');if(hf){hf.innerHTML='';hf.style.display='none';}} /* v62: bỏ 'Gia đình hỗ trợ' & 'Còn lại sau hỗ trợ' khỏi Tổng quan */
  const net=document.getElementById('mNet');net.textContent=fmtShort(thu-chi);net.style.color=(thu-chi>=0)?'var(--green)':'var(--red)';

  const byGroup={};
  let spendTot=0;
  monthTx.filter(t=>t.type==='chi'&&isCashFlow(t)).forEach(t=>{if(!byGroup[t.group]){const G=GROUPS.chi.find(x=>x.name===t.group);byGroup[t.group]=G?{sum:0,n:0,icon:G.icon,accent:G.accent,bg:G.bg}:{sum:0,n:0,icon:t.icon,accent:t.accent,bg:t.bg};}byGroup[t.group].sum+=t.amount;byGroup[t.group].n++;spendTot+=t.amount;});
  const rows=Object.entries(byGroup).sort((a,b)=>b[1].sum-a[1].sum).slice(0,4);
  /* v117: một thẻ gọn, mỗi nhóm có thanh tỷ lệ so với tổng chi tháng */
  document.getElementById('topSpendList').innerHTML=rows.length?'<div class="ts-card">'+rows.map(([name,d])=>{const p=spendTot?Math.round(d.sum/spendTot*100):0;
    return '<div class="ts-row"><div class="tx-icon" style="'+tintVars(d.accent)+'">'+icon(d.icon,d.accent,19)+'</div><div class="ts-mid"><div class="ts-top"><span class="ts-n">'+pfEsc(name)+'</span><b class="ts-a">'+fmt(d.sum)+'</b></div>'+
      '<div class="ts-bar"><i style="width:'+Math.max(p,2)+'%;background:'+(d.accent||'var(--red)')+'"></i></div><div class="ts-sub"><span>'+d.n+' giao dịch</span><span>'+p+'% chi tháng</span></div></div></div>';}).join('')+'</div>':'<div class="empty">Chưa có chi tiêu tháng này.</div>';

  if(document.getElementById('insightList'))document.getElementById('insightList').innerHTML=computeInsights(monthTx,thu,chi,byGroup,now).map(i=>'<div class="insight-card"><span class="ic">'+i.emoji+'</span><span>'+i.text+'</span></div>').join('') || '<div class="empty">Chưa đủ dữ liệu để đưa ra nhận định.</div>';

  renderHomeTxList();
  if(window.homeExtras){try{homeExtras();}catch(e){console.error(e);}}
}

function computeInsights(monthTx,thu,chi,byGroup,now){
  const out=[];
  const rows=Object.entries(byGroup).sort((a,b)=>b[1].sum-a[1].sum);
  if(rows.length){
    const [topName,topData]=rows[0];
    const pctOfTotal=chi>0?Math.round(topData.sum/chi*100):0;
    out.push({emoji:'📌',text:'Bạn đã chi '+fmt(topData.sum)+' cho <b>'+topName+'</b> trong tháng này, chiếm '+pctOfTotal+'% tổng chi tiêu.'});
    let prevSum=0,prevCount=0;
    for(let i=1;i<=3;i++){
      const d=new Date(now.getFullYear(),now.getMonth()-i,1);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
      const s=txs.filter(t=>t.type==='chi'&&isCashFlow(t)&&t.group===topName&&ym(t.date)===key).reduce((a,t)=>a+t.amount,0);
      if(s>0){prevSum+=s;prevCount++;}
    }
    if(prevCount>0){
      const avg=prevSum/prevCount;
      const diff=Math.round((topData.sum-avg)/avg*100);
      if(Math.abs(diff)>=5) out.push({emoji: diff>0?'🔺':'🔻', text:'Chi <b>'+topName+'</b> tháng này '+(diff>0?'cao hơn':'thấp hơn')+' '+Math.abs(diff)+'% so với trung bình các tháng gần đây.'});
    }
  }
  const dayOfMonth=now.getDate();
  const daysInMonth=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
  if(chi>0 && dayOfMonth>=3){
    const projected=Math.round(chi/dayOfMonth*daysInMonth);
    const projRemain=thu-projected;
    out.push({emoji:'🔮',text:'Nếu duy trì tốc độ chi hiện tại, cuối tháng bạn dự kiến còn khoảng <b>'+fmt(projRemain)+'</b>.'});
  }
  if(window.extraInsights){try{extraInsights(out,now);}catch(e){console.error(e);}}
  return out;
}

/* ---------- REPORT ---------- */
let reportPeriod='month',reportRef=new Date();
function setPeriod(p,btn){reportPeriod=p;document.querySelectorAll('.period-tabs button').forEach(b=>b.classList.remove('active'));btn.classList.add('active');reportRef=new Date();renderReport();}
function navPeriod(dir){const d=new Date(reportRef);if(reportPeriod==='day')d.setDate(d.getDate()+dir);if(reportPeriod==='week')d.setDate(d.getDate()+dir*7);if(reportPeriod==='month')d.setMonth(d.getMonth()+dir,1);if(reportPeriod==='year')d.setFullYear(d.getFullYear()+dir);reportRef=d;renderReport();}
function getRange(){
  const d=new Date(reportRef);let start,end,label;
  if(reportPeriod==='day'){start=new Date(d.getFullYear(),d.getMonth(),d.getDate());end=start;label=start.toLocaleDateString('vi-VN');}
  else if(reportPeriod==='week'){const day=(d.getDay()+6)%7;start=new Date(d.getFullYear(),d.getMonth(),d.getDate()-day);end=new Date(start.getFullYear(),start.getMonth(),start.getDate()+6);label=start.toLocaleDateString('vi-VN')+' - '+end.toLocaleDateString('vi-VN');}
  else if(reportPeriod==='month'){start=new Date(d.getFullYear(),d.getMonth(),1);end=new Date(d.getFullYear(),d.getMonth()+1,0);label='Tháng '+(d.getMonth()+1)+'/'+d.getFullYear();}
  else{start=new Date(d.getFullYear(),0,1);end=new Date(d.getFullYear(),11,31);label='Năm '+d.getFullYear();}
  return {start,end,label};
}
function renderReport(){
  const {start,end,label}=getRange();
  document.getElementById('rangeLabel').textContent=label;
  const inRange=repTxs().filter(t=>{if(t.type==='transfer'||!repWalletOk(t))return false;const td=new Date(t.date+'T00:00:00');return td>=start&&td<=end;});
  const thu=inRange.filter(t=>t.type==='thu'&&repCF(t)).reduce((s,t)=>s+t.amount,0);
  const chi=inRange.filter(t=>t.type==='chi'&&repCF(t)).reduce((s,t)=>s+t.amount,0);
  renderRepAll(start,end);
  document.getElementById('repThu').textContent=fmtShort(thu);document.getElementById('repChi').textContent=fmtShort(chi);
  const net=document.getElementById('repNet');net.textContent=(thu-chi>=0?'+':'')+fmtShort(thu-chi);net.style.color=(thu-chi>=0)?'var(--green)':'var(--red)';
  renderRepDetail(inRange);
  renderFamSupport('repFam',inRange,thu-chi);
  renderReportCharts(inRange,thu,chi);
  repRenderGroup(inRange,'chi','repCatList','Không có chi tiêu trong kỳ này.');
  repRenderGroup(inRange,'thu','repThuList','Không có khoản thu trong kỳ này.');
  if(window.reportExtras){try{reportExtras(inRange,start,end);}catch(e){console.error(e);}}
}
/* Bấm ô Thu / Chi ở Báo cáo: xem thu gì, chi gì và 5 khoản lớn nhất trong kỳ */
let repDetailType=null,repInRange=[],repOpenItems=new Set();
function toggleRepDetail(type){repDetailType=repDetailType===type?null:type;repOpenItems.clear();renderRepDetail(repInRange);}
/* Bấm một hạng mục (vd. Khác) để xem từng giao dịch trong đó */
function toggleRepItem(el){const k=decodeURIComponent(el.dataset.k);if(repOpenItems.has(k))repOpenItems.delete(k);else repOpenItems.add(k);renderRepDetail(repInRange);}
function renderRepDetail(inRange){
  repInRange=inRange;const box=document.getElementById('repDetail');if(!box)return;
  ['thu','chi'].forEach(k=>{const b=document.getElementById(k==='thu'?'repThuBox':'repChiBox');if(b)b.classList.toggle('on',repDetailType===k);});
  if(!repDetailType){box.style.display='none';box.innerHTML='';return;}
  const type=repDetailType,word=type==='thu'?'thu':'chi';
  const list=inRange.filter(t=>t.type===type&&repCF(t));
  box.style.display='block';
  if(!list.length){box.innerHTML='<div class="rep-detail-t">Chi tiết '+word+'</div><div class="empty">Không có khoản '+word+' nào trong kỳ này.</div>';return;}
  const total=list.reduce((s,t)=>s+t.amount,0);
  const by={};list.forEach(t=>{const k=(t.item||t.group||'Khác');const o=by[k]=by[k]||{v:0,n:0,g:t.group||'',icon:t.icon||'khac',accent:t.accent||'#7c8b98',bg:t.bg||'#e7e9ee'};o.v+=t.amount;o.n++;});
  const rows=Object.entries(by).sort((a,b)=>b[1].v-a[1].v);
  const top=list.slice().sort((a,b)=>b.amount-a.amount||(b.date||'').localeCompare(a.date||'')).slice(0,5);
  box.innerHTML='<div class="rep-detail-t">'+(type==='thu'?'Thu gì':'Chi gì')+' · tổng '+fmt(total)+'<button class="icon-btn" onclick="toggleRepDetail(\''+type+'\')" aria-label="Đóng">✕</button></div>'+
    rows.map(([k,o])=>{const open=repOpenItems.has(k);
      const its=open?list.filter(t=>(t.item||t.group||'Khác')===k).sort((a,b)=>b.amount-a.amount||(b.date||'').localeCompare(a.date||'')):[],nCF=its.filter(isCashFlow).length;
      const sub=open?'<div class="rep-sub">'+its.map(repTxRow).join('')+'<button class="rep-all" data-k="'+encodeURIComponent(k)+'" onclick="'+(its.every(t=>t.fam)?'showScreen(\'family\')':'openHistSearch(decodeURIComponent(this.dataset.k))')+'">🔍 Xem tất cả «'+k+'» từ trước đến nay ›</button>'+(nCF?'<button class="rep-nocf-all" data-k="'+encodeURIComponent(k)+'" onclick="repExcludeItem(this)">Không tính cả mục «'+k+'» vào thu chi ('+nCF+' giao dịch trong kỳ)</button>':'')+'</div>':'';
      return '<div class="tx-item rep-cat" data-k="'+encodeURIComponent(k)+'" onclick="toggleRepItem(this)" style="cursor:pointer"><div class="tx-icon" style="'+grpTintVars(type,o.g,o.accent)+'">'+icon(o.icon,o.accent,19)+'</div><div class="tx-info"><div class="cat">'+k+' <span class="rep-caret">'+(open?'▾':'▸')+'</span></div><div class="note">'+(o.g&&o.g!==k?o.g+' • ':'')+o.n+' giao dịch • '+Math.round(o.v/total*100)+'%</div></div><div class="tx-amt '+(type==='thu'?'in':'out')+'">'+fmt(o.v)+'</div></div>'+sub;}).join('')+
    '<div class="loan-hint" style="margin:4px 0 0;">Bấm vào từng hạng mục để xem chi tiết các giao dịch.</div>'+
    '<div class="rep-detail-t" style="margin-top:12px;">'+(top.length<5?top.length:5)+' khoản '+word+' lớn nhất</div>'+
    top.map((t,i)=>'<div class="rep-top"><span class="rep-rank">'+(i+1)+'</span>'+repTxRow(t)+'</div>').join('');
}
/* Giao dịch trong bảng chi tiết kèm nút "Không tính thu chi": bấm là giao dịch biến khỏi báo cáo (số dư ví giữ nguyên) */
function repTxRow(t){return '<div class="rep-txw">'+repTopItem(t)+(isCashFlow(t)?'<button class="rep-nocf" onclick="repExclude(['+t.id+'])">Không tính thu chi</button>':'')+'</div>';}
function repExclude(ids,silent){
  const n=ids.length;ids.forEach(id=>{const t=txs.find(x=>x.id===id);if(t)t.noCF=true;});
  saveAll();renderReport();try{renderHome();}catch(e){}
  if(!silent)showMiniToast('✓ Đã bỏ '+(n>1?n+' giao dịch':'giao dịch')+' khỏi thu chi. Muốn tính lại: sửa giao dịch, bỏ tích "Không tính vào thu chi"');
}
function repExcludeItem(el){
  const k=decodeURIComponent(el.dataset.k);
  const ids=repInRange.filter(t=>t.type===repDetailType&&isCashFlow(t)&&(t.item||t.group||'Khác')===k).map(t=>t.id);
  if(!ids.length||!confirm('Không tính '+ids.length+' giao dịch «'+k+'» trong kỳ này vào thu chi? Số dư ví vẫn giữ nguyên.'))return;
  repExclude(ids);
}
function repTopItem(t){if(t.fam)return txItemHTML(txs.find(x=>x.id===t.id)||t);const h=txItemHTML(t),n='<div class="note">';return h.includes(n+t.date)?h.replace(n+t.date,n+dmy(t.date)):h.replace(n,n+dmy(t.date)+' • ');}
/* v145: ô tích "Gồm cả khoản không tính vào thu chi" (repAll, chỉ giữ đến khi đóng app). Mọi số trong Báo cáo phải lấy qua
   repTxs() + repCF(), không dùng thẳng txs + isCashFlow. Tiền gia đình được đổi thành bản sao kiểu thu/chi (fam, noCF), dữ liệu gốc giữ nguyên.
   Chuyển tiền giữa các ví, gửi tiết kiệm và lần trả nợ chỉ đánh dấu (loanmark) không bao giờ gồm. */
let repAll=false;
function repCF(t){return repAll||isCashFlow(t);}
function repFamRow(t){return t.type!=='family'?t:Object.assign({},t,{type:t.dir==='in'?'thu':'chi',group:'Tiền gia đình',item:t.dir==='in'?'Nhận từ gia đình':'Đưa cho gia đình',icon:'house',accent:'#d678aa',bg:'#f7e4ee',fam:true,noCF:true});}
function repTxs(){return repAll?txs.map(repFamRow):txs;}
function setRepAll(on){repAll=!!on;repOpenItems.clear();renderReport();}
function renderRepAll(start,end){
  const c=document.getElementById('repAllChk'),n=document.getElementById('repAllNote');if(!c||!n)return;
  c.checked=repAll;
  const ex=txs.map(repFamRow).filter(t=>{if((t.type!=='thu'&&t.type!=='chi')||isCashFlow(t)||!repWalletOk(t))return false;const d=new Date(t.date+'T00:00:00');return d>=start&&d<=end;});
  const s=k=>ex.filter(t=>t.type===k).reduce((x,t)=>x+t.amount,0),a=s('thu'),b=s('chi');
  n.textContent=ex.length?(repAll?'Đang gồm thêm ':'Đang bỏ ra ')+ex.length+' khoản: '+[a?'thu '+fmtShort(a):'',b?'chi '+fmtShort(b):''].filter(Boolean).join(', '):'Kỳ này không có khoản nào như vậy';
}
/* Lọc báo cáo theo ví ('' = tất cả ví) */
let repWalletId='';
function repWalletOk(t){return !repWalletId||String(t.walletId)===repWalletId;}
function sumRange(a,b,type){return repTxs().filter(t=>t.type===type&&repCF(t)&&repWalletOk(t)&&(()=>{const d=new Date(t.date+'T00:00:00');return d>=a&&d<=b;})()).reduce((x,t)=>x+t.amount,0);}
function renderReportCharts(inRange,thu,chi){
  // So sánh kỳ trước
  const saved=new Date(reportRef),pr=new Date(reportRef);
  if(reportPeriod==='day')pr.setDate(pr.getDate()-1);else if(reportPeriod==='week')pr.setDate(pr.getDate()-7);else if(reportPeriod==='month')pr.setMonth(pr.getMonth()-1,1);else pr.setFullYear(pr.getFullYear()-1);
  reportRef=pr;const P=getRange();reportRef=saved;
  const pThu=sumRange(P.start,P.end,'thu'),pChi=sumRange(P.start,P.end,'chi');
  const cmp=(cur,prev,good)=>{if(!prev)return cur?'<b>mới phát sinh</b>':'không đổi';const d=Math.round((cur-prev)/prev*100);const up=d>0;const ok=good==='up'?up:!up;return '<b style="color:'+(d===0?'var(--sub)':ok?'var(--green)':'var(--red)')+'">'+(up?'▲ ':d<0?'▼ ':'')+Math.abs(d)+'%</b>';};
  document.getElementById('repCompare').innerHTML='So với kỳ trước ('+P.label+'): Chi '+cmp(chi,pChi,'down')+' · Thu '+cmp(thu,pThu,'up');
  // Donut cơ cấu chi
  const by={};inRange.filter(t=>t.type==='chi'&&repCF(t)).forEach(t=>{const k=t.group||'Khác';by[k]=by[k]||{v:0,c:t.accent||'#7c8b98'};by[k].v+=t.amount;});
  const rows=Object.entries(by).sort((a,b)=>b[1].v-a[1].v);
  const dn=document.getElementById('repDonut');
  if(!chi){dn.innerHTML='<div class="empty" style="padding:10px">Chưa có chi tiêu.</div>';}
  else{let acc=0;const seg=rows.map(([k,o])=>{const a=acc/chi*360;acc+=o.v;return o.c+' '+a+'deg '+(acc/chi*360)+'deg';}).join(',');
    dn.innerHTML='<div class="donut-wrap"><div class="donut" style="background:conic-gradient('+seg+')"></div><div class="donut-legend">'+rows.map(([k,o])=>'<div><i style="background:'+o.c+'"></i>'+k+' · '+Math.round(o.v/chi*100)+'%</div>').join('')+'</div></div>';}
  // Xu hướng 6 tháng
  const base=new Date(reportRef);const cols=[];
  for(let i=5;i>=0;i--){const a=new Date(base.getFullYear(),base.getMonth()-i,1),b=new Date(base.getFullYear(),base.getMonth()-i+1,0);cols.push({lb:'T'+(a.getMonth()+1),t:sumRange(a,b,'thu'),c:sumRange(a,b,'chi')});}
  const mx=Math.max(1,...cols.map(c=>Math.max(c.t,c.c)));
  /* v117: Thu xanh – Chi đỏ (chú thích đúng màu cột), số chi trên mỗi cột, tháng đang xem in đậm, dòng tóm tắt */
  const L=cols[cols.length-1],net=L.t-L.c;
  document.getElementById('repTrend').innerHTML='<div class="trend">'+cols.map((c,i)=>'<div class="trend-col'+(i===cols.length-1?' cur':'')+'"><div class="trend-v">'+(c.c?moneyShort(c.c):'')+'</div><div class="trend-bars"><div class="tb-t'+(c.t?'':' z')+'" title="Thu '+fmt(c.t)+'" style="height:'+(c.t/mx*100)+'%"></div><div class="tb-c'+(c.c?'':' z')+'" title="Chi '+fmt(c.c)+'" style="height:'+(c.c/mx*100)+'%"></div></div><div class="trend-lb">'+c.lb+'</div></div>').join('')+'</div>'+
    '<div class="trend-leg"><span><i class="tb-t"></i>Thu</span><span><i class="tb-c"></i>Chi (số trên cột)</span></div>'+
    '<div class="trend-sum"><span>'+L.lb+': Thu <b>'+moneyShort(L.t)+'</b></span><span>Chi <b>'+moneyShort(L.c)+'</b></span><span>Còn lại <b class="'+(net<0?'neg':'pos')+'">'+(net<0?'−':'')+moneyShort(net)+'</b></span></div>';
}
/* Số tiền rút gọn: 950k · 9,7tr · 13tr · 1,2 tỷ */
function moneyShort(v){v=Math.abs(Number(v)||0);const f=(x,u)=>(Math.round(x*10)/10).toLocaleString('vi-VN',{maximumFractionDigits:x>=10?0:1})+u;
  if(v>=1e9)return f(v/1e9,' tỷ');if(v>=1e6)return f(v/1e6,'tr');if(v>=1e3)return Math.round(v/1e3)+'k';return String(Math.round(v));}
function repRenderGroup(inRange,type,elId,emptyMsg){
  const byCat={};
  inRange.filter(t=>t.type===type&&repCF(t)).forEach(t=>{const k=t.group||'Khác';if(!byCat[k]){const G=(GROUPS[type]||[]).find(x=>x.name===k);byCat[k]=G?{sum:0,icon:G.icon,accent:G.accent,items:{}}:{sum:0,icon:t.icon||'khac',accent:t.accent||'#7c8b98',items:{}};}byCat[k].sum+=t.amount;const it=t.item||k;byCat[k].items[it]=(byCat[k].items[it]||0)+t.amount;});
  const rows=Object.entries(byCat).sort((a,b)=>b[1].sum-a[1].sum);
  const list=document.getElementById(elId);
  if(!rows.length){list.innerHTML='<div class="empty">'+emptyMsg+'</div>';return;}
  const total=rows.reduce((s,r)=>s+r[1].sum,0);
  const maxSum=rows[0][1].sum;
  list.innerHTML=rows.map(([name,d])=>'<div class="cat-row"><div class="cat-row-top"><span style="display:flex;align-items:center;gap:8px;">'+icon(d.icon,d.accent,18)+name+'</span><span>'+fmt(d.sum)+' <small style="color:var(--sub)">'+Math.round(d.sum/total*100)+'%</small></span></div><div class="bar-bg"><div class="bar-fill" style="width:'+Math.round(d.sum/maxSum*100)+'%;background:'+d.accent+'"></div></div>'+(Object.keys(d.items).length>1?'<div style="font-size:11.5px;color:var(--sub);margin-top:4px;">'+Object.entries(d.items).sort((a,b)=>b[1]-a[1]).map(([n,v])=>n+': '+fmt(v)).join(' · ')+'</div>':'')+'</div>').join('');
}

/* ---------- BUDGET ---------- */
/* v120: thẻ tổng (thanh tiến độ + vạch "hôm nay" + nên chi tối đa/ngày), nhóm "Đang theo dõi" xếp theo % đã dùng, nhóm chưa đặt gọn thành danh sách */
function bdLvl(p){return p>=90?'bad':p>=70?'warn':'ok';}
function bdCol(p){return p>=90?'var(--red)':p>=70?'var(--yellow)':'var(--green)';}
/* giao dịch chi thuộc nhóm có đặt ngân sách (dùng chung: màn Ngân sách, thanh ngân sách và dòng Hôm nay ở Tổng quan) */
function budIn(t){return budgets[t.group]>0;}
function renderBudget(){
  const now=new Date(),curYm=todayStr().slice(0,7),mon=+curYm.slice(5,7);
  const monthChi=txs.filter(t=>t.type==='chi'&&isCashFlow(t)&&ym(t.date)===curYm);
  const spentOf=g=>monthChi.filter(t=>t.group===g).reduce((s,t)=>s+t.amount,0);
  const totalBudget=GROUPS.chi.reduce((s,g)=>s+(budgets[g.name]||0),0);
  /* v126: tổng chỉ so các nhóm CÓ ngân sách; nhóm chưa đặt ghi riêng một dòng */
  const totalSpent=monthChi.filter(budIn).reduce((s,t)=>s+t.amount,0),otherSpent=monthChi.reduce((s,t)=>s+t.amount,0)-totalSpent;
  const tl=document.getElementById('budgetTotalLine');if(tl)tl.textContent=fmt(totalSpent)+' / '+fmt(totalBudget);
  const dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),left=dim-now.getDate()+1;
  let h='';
  if(totalBudget>0){
    const p=Math.round(totalSpent/totalBudget*100),rem=totalBudget-totalSpent,dayPos=Math.round((now.getDate()-.5)/dim*100);
    h+='<div class="bd-sum"><div class="bd-sum-top"><div><small>Đã chi tháng '+mon+'</small><b>'+fmtShort(totalSpent)+'</b></div><div class="r"><small>Ngân sách</small><b>'+fmtShort(totalBudget)+'</b></div></div>'+
      '<div class="bd-bar"><i style="width:'+Math.min(p,100)+'%;background:'+bdCol(p)+'"></i><span class="bd-today" style="left:'+dayPos+'%" title="Hôm nay"></span></div>'+
      (rem>=0&&left===1?'<div class="bd-tip">Còn lại <b>'+fmtShort(rem)+'</b> cho hôm nay, ngày cuối tháng</div>'
       :rem>=0?'<div class="bd-tip">Còn lại <b>'+fmtShort(rem)+'</b> cho '+left+' ngày · nên chi tối đa <b>'+fmtShort(Math.floor(rem/left/1000)*1000)+'</b>/ngày</div>'
             :'<div class="bd-tip over">Đã vượt <b>'+fmtShort(-rem)+'</b> ('+p+'% ngân sách) · còn '+left+' ngày trong tháng</div>')+
      (otherSpent>0?'<div class="bd-tip bd-other">Nhóm chưa đặt ngân sách: đã chi thêm <b>'+fmtShort(otherSpent)+'</b></div>':'')+'</div>';
  }else h+='<div class="bd-sum"><div class="bd-tip">Đặt ngân sách cho các nhóm chi bên dưới để theo dõi mức chi mỗi tháng.</div></div>';
  /* nhóm "đang theo dõi" = có ngân sách nhóm HOẶC có ngân sách theo từng mục (không để mất mức đã đặt cho từng mục) */
  const hasItemBud=g=>g.items.some(it=>budgets[itemKey(g.name,it)]>0);
  const set=GROUPS.chi.filter(g=>budgets[g.name]>0||hasItemBud(g)).map(g=>({g,sp:spentOf(g.name),b:budgets[g.name]||0})).sort((a,b)=>(b.b?b.sp/b.b:-1)-(a.b?a.sp/a.b:-1));
  const unset=GROUPS.chi.filter(g=>!(budgets[g.name]>0)&&!hasItemBud(g));
  const ic=g=>'<span class="bd-ic" style="'+tintVars(g.accent)+'">'+icon(g.icon,g.accent,19)+'</span>';
  if(set.length){
    h+='<div class="bd-sec">Đang theo dõi</div>'+set.map(({g,sp,b})=>{const p=b?Math.round(sp/b*100):0,r=b-sp;
      return '<div class="bd-card"><div class="bd-h">'+ic(g)+'<span class="bd-n">'+pfEsc(g.name)+'</span>'+(b?'<span class="bd-pill '+bdLvl(p)+'">'+p+'%</span>':'')+'<button type="button" class="bd-ed" aria-expanded="'+!!bdOpen(g.name)+'" onclick="toggleBudEdit(\''+pfEsc(esc1(g.name))+'\')">'+(bdOpen(g.name)?'Xong':'Sửa')+'</button></div>'+
        (b?'<div class="bd-bar"><i style="width:'+Math.min(p,100)+'%;background:'+bdCol(p)+'"></i></div>'+
        '<div class="bd-line"><span>Đã chi <b>'+fmtShort(sp)+'</b> / '+fmtShort(b)+'</span><span>'+(r>=0?'Còn <b>'+fmtShort(r)+'</b>':'<b class="neg">Vượt '+fmtShort(-r)+'</b>')+'</span></div>'
        :'<div class="bd-line" style="margin-top:8px"><span>Tháng này đã chi <b>'+fmtShort(sp)+'</b> · chỉ đặt theo từng mục</span></div>')+
        (!bdOpen(g.name)?'':'<div class="bd-edit"><label>Ngân sách mỗi tháng</label><input class="bd-in" type="tel" inputmode="numeric" value="'+(b?fmtShort(b):'')+'" placeholder="Đặt mức…" oninput="fmtInput(this)" onchange="setBudget(\''+pfEsc(esc1(g.name))+'\',this.value)"></div>'+
        itemBudgetHtml(g,monthChi))+'</div>';}).join('');
  }
  if(unset.length){
    h+='<div class="bd-sec">Chưa đặt ngân sách</div><div class="bd-list">'+unset.map(g=>{const sp=spentOf(g.name);
      return '<div class="bd-r"><span class="bd-h">'+ic(g)+'<span class="bd-n">'+pfEsc(g.name)+(sp?'<small>Tháng này đã chi '+fmtShort(sp)+'</small>':'')+'</span></span>'+
        '<input class="bd-in" type="tel" inputmode="numeric" placeholder="Đặt mức…" aria-label="Ngân sách '+pfEsc(g.name)+'" oninput="fmtInput(this)" onchange="setBudget(\''+pfEsc(esc1(g.name))+'\',this.value)"></div>';}).join('')+'</div>';
  }
  document.getElementById('budgetList').innerHTML=h;
}
function itemKey(g,it){return 'item:'+g+'|'+it;}
/* v146: ô sửa mức + ngân sách từng mục chỉ hiện khi bấm "Sửa" */
const openBudEdit={};
function bdOpen(n){return openBudEdit[n]||openItemBud[n];}
function toggleBudEdit(n){if(bdOpen(n)){openBudEdit[n]=openItemBud[n]=false;}else openBudEdit[n]=true;renderBudget();}
const openItemBud={};
function toggleItemBud(n){openItemBud[n]=!openItemBud[n];renderBudget();}
function itemBudgetHtml(g,monthChi){
  const set=g.items.filter(it=>budgets[itemKey(g.name,it)]>0).length;
  const open=openItemBud[g.name];
  let h='<button class="ib-toggle" onclick="toggleItemBud(\''+pfEsc(esc1(g.name))+'\')">'+(open?'▾':'▸')+' Ngân sách theo từng mục'+(set?' ('+set+')':'')+'</button>';
  if(!open)return h;
  return h+'<div class="ib-list">'+g.items.filter(it=>!catHidden('chi',g.name,it)||budgets[itemKey(g.name,it)]>0).map(it=>{
    const b=budgets[itemKey(g.name,it)]||0,sp=monthChi.filter(t=>t.group===g.name&&t.item===it).reduce((s,t)=>s+t.amount,0);
    const pct=b>0?Math.round(sp/b*100):0,c=pct>=90?'var(--red)':pct>=70?'var(--yellow)':'var(--green)';
    return '<div class="ib-row"><div class="ib-top"><span>'+pfEsc(it)+'</span><span>'+fmtShort(sp)+(b?' / '+fmtShort(b)+' <b style="color:'+c+'">'+pct+'%</b>':'')+'</span></div>'+
      (b?'<div class="bar-bg"><div class="bar-fill" style="width:'+Math.min(pct,100)+'%;background:'+c+'"></div></div>':'')+
      '<input type="tel" inputmode="numeric" placeholder="Ngân sách '+pfEsc(it)+'/tháng" value="'+(b?fmtShort(b):'')+'" oninput="fmtInput(this)" onchange="setItemBudget(\''+pfEsc(esc1(g.name))+'\',\''+pfEsc(esc1(it))+'\',this.value)"></div>';}).join('')+'</div>';
}
function setItemBudget(g,it,val){const n=parseInt(String(val).replace(/\D/g,''))||0;if(n)budgets[itemKey(g,it)]=n;else delete budgets[itemKey(g,it)];saveAll();renderBudget();}
function setBudget(group,val){const n=parseInt(String(val).replace(/\D/g,''))||0;budgets[group]=n;saveAll();renderBudget();}

/* ---------- RECURRING ---------- */
let recType='chi';
function setRecType(t){recType=t;document.getElementById('recTabChi').classList.toggle('active',t==='chi');document.getElementById('recTabThu').classList.toggle('active',t==='thu');populateRecGroup();}
function populateRecGroup(){document.getElementById('recGroup').innerHTML=GROUPS[recType].flatMap(g=>visibleItems(recType,g).map(it=>'<option value="'+g.name+'|||'+it+'">'+g.name+' • '+it+'</option>')).join('');}
function toggleRecurForm(){const f=document.getElementById('addRecurForm');f.style.display=f.style.display==='none'?'block':'none';if(f.style.display==='block'){setRecType('chi');populateRecGroup();renderWalletSelects();}}
function saveRecurring(){
  const name=document.getElementById('recName').value.trim();
  const amount=parseInt(document.getElementById('recAmount').value.replace(/\D/g,''))||0;
  const gi=document.getElementById('recGroup').value.split('|||');
  const walletId=document.getElementById('recWallet').value;
  const day=Math.min(31,Math.max(1,parseInt(document.getElementById('recDay').value)||1));
  if(!name||amount<=0){alert('Nhập tên và số tiền');return;}
  recurring.push({id:Date.now(),type:recType,name,amount,group:gi[0],item:gi[1],walletId,day,lastLoggedYm:null});
  saveAll();
  document.getElementById('recName').value='';document.getElementById('recAmount').value='';document.getElementById('recDay').value='';
  toggleRecurForm();renderRecurring();
}
function deleteRecurring(id){const r0=recurring.find(r=>r.id===id);if(!r0||!confirm('Xoá khoản định kỳ "'+r0.name+'"? Các giao dịch đã ghi vẫn giữ nguyên.'))return;recurring=recurring.filter(r=>r.id!==id);saveAll();renderRecurring();}
function renderRecurring(){
  const list=document.getElementById('recurList');
  if(!recurring.length){list.innerHTML='<div class="empty">Chưa có khoản định kỳ nào.</div>';return;}
  /* v120: icon hạng mục, tổng thu/chi cố định mỗi tháng, trạng thái tháng này: "✓ Đã ghi" / nút "Ghi dd/mm" (đến hạn) / "còn N ngày" */
  const today=todayStr(),curYm=today.slice(0,7),d0=new Date(today+'T00:00:00');
  const ymd=(y,m,d)=>{const x=new Date(y,m,1),dim=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(Math.min(d,dim)).padStart(2,'0');};
  let sThu=0,sChi=0;
  const rows=recurring.map(r=>{
    if(r.type==='thu')sThu+=r.amount;else sChi+=r.amount;
    const thisDue=ymd(d0.getFullYear(),d0.getMonth(),r.day),done=r.lastLoggedYm>=curYm;
    const next=done?ymd(d0.getFullYear(),d0.getMonth()+1,r.day):thisDue;
    const dd=Math.round((new Date(next+'T00:00:00')-d0)/864e5),nd=next.slice(8)+'/'+next.slice(5,7);
    const g=GROUPS[r.type].find(x=>x.name===r.group)||{};
    const w=wallets.find(x=>String(x.id)===String(r.walletId));
    const stt=done?'<span class="rc2-st done">✓ Đã ghi T'+(+curYm.slice(5))+'</span>'
      :dd<=0?'<button type="button" class="rc2-go" onclick="logRecurringNow('+r.id+',\''+thisDue+'\');renderRecurring()">Ghi '+nd+'</button>'
      :'<span class="rc2-st soon">còn '+dd+' ngày</span>';
    return '<div class="rc2"><div class="tx-icon" style="'+grpTintVars(r.type,r.group)+'">'+icon('e:'+itemEmoji(r.type,r.group,r.item),g.accent||'#1487d8',19)+'</div>'+
      '<div class="rc2-m"><b>'+pfEsc(r.name)+'</b><small>Ngày '+r.day+' hằng tháng · '+pfEsc(r.item)+(w?' · '+pfEsc(w.name):'')+'</small></div>'+
      '<div class="rc2-r"><span class="amt '+(r.type==='thu'?'pos':'neg')+'">'+(r.type==='thu'?'+':'−')+fmtShort(r.amount)+'</span>'+stt+'</div>'+
      '<button type="button" class="rc2-x" aria-label="Xoá '+pfEsc(r.name)+'" onclick="deleteRecurring('+r.id+')">✕</button></div>';
  }).join('');
  list.innerHTML='<div class="rc2-sum"><div><small>Thu cố định / tháng</small><b class="pos">+'+fmtShort(sThu)+'</b></div><div><small>Chi cố định / tháng</small><b class="neg">−'+fmtShort(sChi)+'</b></div></div>'+rows;
}
function checkDueRecurring(){
  const now=new Date();const curYm=todayStr().slice(0,7);const curDay=now.getDate();
  const dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(); /* v143:ngày 29–31 ở tháng thiếu ngày = ngày cuối tháng */
  const due=recurring.filter(r=>!(r.lastLoggedYm>=curYm) && curDay>=Math.min(r.day,dim));
  if(!due.length)return;
  const names=due.map(r=>r.name+' ('+fmt(r.amount)+')').join(', ');
  if(confirm('Có '+due.length+' khoản định kỳ đến hạn: '+names+'.\nThêm vào sổ thu chi ngay?')){
    due.forEach(r=>logRecurring(r,todayStr(),curYm));
    saveAll();renderHome();
  }
}
/* Ghi 1 khoản định kỳ vào sổ (dùng chung cho hộp hỏi khi mở app và nút "Ghi" một chạm) */
function logRecurring(r,date,forYm){
  const g=GROUPS[r.type].find(x=>x.name===r.group)||GROUPS[r.type][0];
  const t={id:Date.now()+Math.random(),type:r.type,amount:r.amount,group:r.group,item:r.item,icon:'e:'+itemEmoji(r.type,r.group,r.item),accent:g.accent,bg:itemTint(r.type,r.group,r.item),walletId:r.walletId||null,note:'Tự động: '+r.name,date,time:nowTime(),recurringId:r.id};
  txs.unshift(t);
  if(r.walletId){const w=wallets.find(x=>String(x.id)===String(r.walletId));if(w)w.balance+=(r.type==='thu'?r.amount:-r.amount);}
  r.lastLoggedYm=forYm||date.slice(0,7);
  return t;
}
/* v116: ghi định kỳ MỘT CHẠM từ thẻ "Sắp đến hạn": ghi đúng ngày đến hạn (đến hạn trong tương lai thì ghi hôm nay) */
function logRecurringNow(id,dt){
  const r=recurring.find(x=>x.id===id);if(!r)return;
  const today=todayStr(),date=dt&&dt<=today?dt:today;
  const t=logRecurring(r,date,(dt||today).slice(0,7));
  saveAll();renderHome();try{if(currentScreen()==='history')renderHistory();}catch(e){}
  showMiniToast('✓ Đã ghi '+r.name+': '+(r.type==='thu'?'+':'−')+fmtShort(r.amount)+' VND'+(t.walletId?' · '+((wallets.find(w=>String(w.id)===String(t.walletId))||{}).name||''):''));
}

/* ---------- VAY NỢ: Cho vay (dir 'out') & Vay nợ khác (dir 'in') — 2 mục riêng dùng chung 1 màn hình ---------- */
let debtDir='out';
function debtIsIn(d){return d.dir==='in';}
function openDebts(dir,openForm){const nd=dir==='in'?'in':'out';if(nd!==debtDir){const f=document.getElementById('addDebtForm');if(f)f.style.display='none';}debtDir=nd;showScreen('debts');if(openForm)setTimeout(()=>{const f=document.getElementById('addDebtForm');if(f.style.display==='none')toggleDebtForm();},50);}
function setDebtDir(dir){debtDir=dir==='in'?'in':'out';const f=document.getElementById('addDebtForm');if(f)f.style.display='none';renderDebts();}
function applyDebtLabels(){
  const inn=debtDir==='in';
  const set=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t;};
  set('debtTitle',inn?'Vay nợ khác':'Cho vay');
  document.querySelectorAll('.tab[data-dd]').forEach(b=>b.classList.toggle('active',document.getElementById('screen-debts').classList.contains('active')&&b.dataset.dd===debtDir));
  set('debtTotalLbl',inn?'Tổng đang nợ người khác':'Tổng đang cho vay');
  set('debtDateLbl',inn?'Ngày vay':'Ngày cho vay');
  set('debtWalletLbl',inn?'Nhận tiền vào ví (tuỳ chọn)':'Xuất tiền từ ví (tuỳ chọn)');
  set('debtSaveBtn',inn?'Lưu khoản vay nợ':'Lưu khoản cho vay');
  set('debtAddBtn',inn?'+ Thêm khoản vay nợ':'+ Thêm khoản cho vay');
  const p=document.getElementById('debtPerson');if(p)p.placeholder=inn?'Tên người cho vay':'Tên người vay';
  const am=document.getElementById('debtAmount');if(am)am.placeholder=inn?'Số tiền vay (VND)':'Số tiền cho vay (VND)';
}
function toggleDebtForm(){
  const f=document.getElementById('addDebtForm');
  f.style.display=f.style.display==='none'?'block':'none';
  if(f.style.display==='block'){
    renderDebtSourceWalletSelect();
    const o=document.querySelector('#debtSourceWallet option[value=""]');if(o)o.textContent=debtDir==='in'?'-- Không cộng vào ví nào --':'-- Không trừ ví nào --';
    document.getElementById('debtDate').value=todayStr();
    document.getElementById('debtDueDate').value='';
  }
}
function debtStartTx(d,walletId){
  const inn=debtIsIn(d);
  return inn?{type:'thu',group:'Khác',item:'Vay nợ khác',icon:'e:👛',accent:'#7c8b98',bg:CAT_TINTS[1],walletId,person:d.person,note:'Vay của: '+d.person+(d.note?' — '+d.note:''),date:d.date,debtId:d.id}
            :{type:'chi',group:'Khác',item:'Cho vay',icon:'khac',accent:'#7c8b98',bg:'#e7e9ee',walletId,person:d.person,note:'Cho vay: '+d.person+(d.note?' — '+d.note:''),date:d.date,debtId:d.id};
}
function saveDebt(){
  const inn=debtDir==='in';
  const person=document.getElementById('debtPerson').value.trim();
  const amount=parseInt(document.getElementById('debtAmount').value.replace(/\D/g,''))||0;
  const date=document.getElementById('debtDate').value||todayStr();
  const dueDate=document.getElementById('debtDueDate').value||'';
  const sourceWalletId=document.getElementById('debtSourceWallet').value||null;
  const note=document.getElementById('debtNote').value.trim();
  if(!person){alert(inn?'Vui lòng nhập tên người cho vay':'Vui lòng nhập tên người vay');return;}
  if(amount<=0){alert(inn?'Vui lòng nhập số tiền vay':'Vui lòng nhập số tiền cho vay');return;}
  const d={id:Date.now(),dir:inn?'in':'out',person,amount,date,dueDate,note,status:'pending',sourceWalletId,outTxId:null,paidDate:null,paidWalletId:null};
  if(sourceWalletId){
    const w=wallets.find(x=>String(x.id)===String(sourceWalletId));
    if(w){
      const t=Object.assign({id:Date.now()+Math.random(),amount,time:nowTime()},debtStartTx(d,sourceWalletId));
      txs.unshift(t);applyTxBalance(t);d.outTxId=t.id;
    }
  }
  debts.push(d);
  saveAll();
  document.getElementById('debtPerson').value='';document.getElementById('debtAmount').value='';document.getElementById('debtNote').value='';
  toggleDebtForm();renderDebts();renderHome();
}
/* v148: trả từng phần. d.pays=[{txId,date,amount,walletId}] là các lần trả dần; d.amount luôn là số gốc.
   Mọi tổng của khoản chưa trả phải dùng debtLeft(d), không dùng d.amount. Lần trả hết vẫn nằm ở d.inTxId như cũ. */
function debtPays(d){return Array.isArray(d.pays)?d.pays:[];}
function debtPaidSum(d){return debtPays(d).reduce((s,p)=>s+(p.amount||0),0);}
function debtLeft(d){return Math.max(0,(d.amount||0)-debtPaidSum(d));}
/* v149: ngày hẹn trả là tuỳ chọn. Bản cũ tự điền ngày hẹn = ngày vay, nên trùng ngày cũng coi như chưa hẹn (không báo quá hạn) */
function debtDue(d){return d.dueDate&&d.dueDate!==d.date?d.dueDate:'';}
let debtOpen=new Set();
function toggleDebtPays(id){if(debtOpen.has(id))debtOpen.delete(id);else debtOpen.add(id);renderDebts();}
function debtPaysHtml(d){
  const ps=debtPays(d);if(!ps.length)return '';
  const open=debtOpen.has(d.id),got=debtPaidSum(d),left=debtLeft(d),paid=d.status==='paid',pct=paid?100:Math.min(100,Math.round(got/d.amount*100));
  const nm=id=>{const w=wallets.find(x=>String(x.id)===String(id));return w?' · '+pfEsc(w.name):'';};
  const rows=ps.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  return '<div class="db-prog"><div class="db-bar"><i style="width:'+pct+'%"></i></div>'+
    '<div class="db-line"><span>Đã trả '+fmtShort(paid?d.amount:got)+' / '+fmtShort(d.amount)+'</span><button type="button" class="db-tog" aria-expanded="'+open+'" onclick="toggleDebtPays('+d.id+')">'+(ps.length+(paid?1:0))+' lần trả '+(open?'▴':'▾')+'</button></div>'+
    (open?'<div class="db-pays">'+(paid?'<div class="db-pay"><span>'+dmy(d.paidDate)+nm(d.paidWalletId)+'</span><b>'+fmtShort(left)+'</b></div>':'')+
      rows.map(p=>'<div class="db-pay"><span>'+dmy(p.date)+nm(p.walletId)+'</span><b>'+fmtShort(p.amount)+'</b>'+(paid?'':'<button type="button" onclick="undoDebtPart('+d.id+','+p.txId+')">Hoàn tác</button>')+'</div>').join('')+'</div>':'')+'</div>';
}
function openDebtPart(id){
  const d=debts.find(x=>x.id===id);if(!d||d.status!=='pending')return;
  const inn=debtIsIn(d),wl=getSpendableWallets(),left=debtLeft(d);
  if(!wl.length){alert('Hãy thêm một ví trước, tiền trả sẽ được ghi vào ví đó.');return;}
  const cur=(document.getElementById('payWallet_'+id)||{}).value||d.sourceWalletId;
  document.getElementById('appModalBody').innerHTML='<h3>'+(inn?'Trả bớt nợ cho ':'')+pfEsc(d.person)+(inn?'':' trả một phần')+'</h3>'+
    '<div class="loan-hint" style="margin:-4px 0 10px;">Còn nợ <b>'+fmt(left)+'</b></div><div class="we-form">'+
    '<label>Số tiền trả lần này (VND)</label><input id="dpA" class="we-in" type="tel" inputmode="numeric" placeholder="Ví dụ 500.000" oninput="fmtInput(this);debtPartHint('+id+')">'+
    '<label>'+(inn?'Trả từ ví':'Nhận vào ví')+'</label><select id="dpW" class="we-in">'+wl.map(x=>'<option value="'+x.id+'"'+(String(x.id)===String(cur)?' selected':'')+'>'+pfEsc(x.name)+'</option>').join('')+'</select>'+
    '<label>Ngày trả</label><input id="dpD" class="we-in" type="date" value="'+todayStr()+'" max="'+todayStr()+'">'+
    '</div><div class="loan-hint" id="dpHint" style="margin:0 0 12px;min-height:18px;"></div>'+
    '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="saveDebtPart('+id+')">Ghi nhận</button></div>';
  document.getElementById('appModal').classList.add('show');setTimeout(()=>{const e=document.getElementById('dpA');if(e)e.focus();},150);
}
function debtPartHint(id){
  const d=debts.find(x=>x.id===id),h=document.getElementById('dpHint');if(!d||!h)return;
  const a=parseInt(document.getElementById('dpA').value.replace(/\D/g,''))||0,l=debtLeft(d)-a;
  h.textContent=!a?'':l>0?'Sau lần này còn nợ '+fmt(l):l===0?'Lần này là trả hết.':'Nhiều hơn số còn nợ '+fmt(-l);
}
function saveDebtPart(id){
  const d=debts.find(x=>x.id===id);if(!d||d.status!=='pending')return;
  const amount=parseInt(document.getElementById('dpA').value.replace(/\D/g,''))||0,walletId=document.getElementById('dpW').value,date=document.getElementById('dpD').value||todayStr(),left=debtLeft(d);
  if(amount<=0){alert('Vui lòng nhập số tiền trả lần này');return;}
  if(amount>left){alert('Số tiền nhiều hơn số còn nợ ('+fmt(left)+')');return;}
  if(!wallets.some(x=>String(x.id)===String(walletId))){alert('Vui lòng chọn ví');return;}
  const t=Object.assign({id:Date.now()+Math.random(),amount,date,time:nowTime(),debtId:d.id},debtSettleTx(d,walletId));
  const done=amount===left;if(!done)t.note+=' (trả một phần)';
  txs.unshift(t);applyTxBalance(t);
  if(done){d.status='paid';d.paidDate=date;d.paidWalletId=walletId;d.inTxId=t.id;}
  else{d.pays=debtPays(d).concat({txId:t.id,date,amount,walletId});}
  saveAll();closeAppModal();renderDebts();renderHome();
  showMiniToast(done?'✓ '+d.person+': đã trả hết':'✓ Đã ghi '+fmtShort(amount)+', còn nợ '+fmtShort(debtLeft(d)));
}
function undoDebtPart(id,txId){
  const d=debts.find(x=>x.id===id),p=d&&debtPays(d).find(x=>x.txId===txId);if(!p)return;
  if(!confirm('Bỏ lần trả '+fmt(p.amount)+' ngày '+dmy(p.date)+'? Giao dịch này sẽ bị xoá và số dư ví trở lại như trước.'))return;
  const t=txs.find(x=>x.id===txId);if(t){reverseTxBalance(t);txs=txs.filter(x=>x!==t);}
  d.pays=d.pays.filter(x=>x!==p);
  saveAll();renderDebts();renderHome();
}
function debtStatusInfo(d){
  if(d.status==='paid')return {label:(debtIsIn(d)?'Đã trả nợ ngày ':'Đã trả ngày ')+d.paidDate.split('-').reverse().join('/'),cls:'paid'};
  if(!debtDue(d))return {label:'Chưa hẹn ngày trả',cls:'pending'};
  const left=daysUntil(d.dueDate);
  if(left<0)return {label:'Quá hạn '+Math.abs(left)+' ngày',cls:'overdue'};
  if(left===0)return {label:'Hẹn trả hôm nay',cls:'overdue'};
  return {label:'Còn '+left+' ngày (hẹn '+d.dueDate.split('-').reverse().join('/')+')',cls:'pending'};
}
function renderDebts(){
  applyDebtLabels();
  const inn=debtDir==='in';
  const mine=debts.filter(d=>debtIsIn(d)===inn);
  const totalOut=mine.filter(d=>d.status==='pending').reduce((s,d)=>s+debtLeft(d),0);
  document.getElementById('debtTotalLine').textContent=fmt(totalOut);
  const list=document.getElementById('debtList');
  if(!mine.length){list.innerHTML='<div class="empty">'+(inn?'Chưa có khoản vay nợ nào.':'Chưa có khoản cho vay nào.')+'</div>';return;}
  const sorted=mine.slice().sort((a,b)=>{
    if(a.status!==b.status)return a.status==='pending'?-1:1;
    return (debtDue(a)||'9999').localeCompare(debtDue(b)||'9999')||(b.date||'').localeCompare(a.date||'');
  });
  const walletOpts=(sel)=>getSpendableWallets().map(x=>'<option value="'+x.id+'"'+(sel&&String(x.id)===String(sel)?' selected':'')+'>'+x.name+'</option>').join('')||'<option value="">Chưa có ví</option>';
  list.innerHTML=sorted.map(d=>{
    const st=debtStatusInfo(d);
    let payRow='';
    if(d.status==='pending'){
      payRow='<div class="debt-pay-row"><select id="payWallet_'+d.id+'">'+walletOpts(d.sourceWalletId)+'</select><button onclick="markDebtPaid('+d.id+')">'+(debtPays(d).length?'Trả hết':inn?'Đã trả nợ':'Đã trả')+'</button></div>';
    }
    return '<div class="debt-item'+(inn?' debt-in':'')+'"><div class="debt-top"><div><div class="debt-person">'+(inn?'Vay của ':'')+pfEsc(d.person)+'</div><div class="debt-sub">'+(inn?'Vay ngày ':'Cho vay ngày ')+d.date.split('-').reverse().join('/')+(d.note?' • '+pfEsc(d.note):'')+'</div></div><div class="debt-amt">'+(d.status==='pending'&&debtPays(d).length?'<small>còn nợ</small>'+fmt(debtLeft(d)):fmt(d.amount))+'</div></div>'+
      '<span class="debt-badge '+st.cls+'">'+st.label+'</span>'+
      debtPaysHtml(d)+payRow+
      '<div class="debt-actions">'+(d.status==='pending'?'<button onclick="openDebtPart('+d.id+')">Trả một phần</button>':'')+'<button onclick="openDebtEdit('+d.id+')">Sửa</button>'+(d.status==='paid'?'<button onclick="undoDebtPaid('+d.id+')">Đánh dấu chưa trả</button>':'')+'<button onclick="deleteDebt('+d.id+')">Xoá</button></div></div>';
  }).join('');
}
function debtSettleTx(d,walletId){
  return debtIsIn(d)?{type:'chi',group:'Khác',item:'Trả nợ vay khác',icon:'e:💸',accent:'#7c8b98',bg:CAT_TINTS[2],walletId,person:d.person,note:'Trả nợ: '+d.person}
                    :{type:'thu',group:'Thu hồi nợ',item:'Thu hồi nợ',icon:'e:🔁',accent:'#0e6fb8',bg:CAT_TINTS[1],walletId,person:d.person,note:'Thu hồi nợ: '+d.person};
}
function markDebtPaid(id){
  const d=debts.find(x=>x.id===id);if(!d)return;
  const sel=document.getElementById('payWallet_'+id);
  const walletId=sel?sel.value:'';
  if(!walletId){alert(debtIsIn(d)?'Vui lòng chọn ví dùng để trả nợ':'Vui lòng chọn ví nhận tiền trả nợ');return;}
  const w=wallets.find(x=>String(x.id)===String(walletId));if(!w)return;
  const txId=Date.now()+Math.random();
  const st=Object.assign({id:txId,amount:debtLeft(d),date:todayStr(),time:nowTime(),debtId:d.id},debtSettleTx(d,walletId));
  txs.unshift(st);applyTxBalance(st);
  d.status='paid';d.paidDate=todayStr();d.paidWalletId=walletId;d.inTxId=txId;
  saveAll();renderDebts();renderHome();
}
function deleteDebt(id){
  const d=debts.find(x=>x.id===id);if(!d)return;
  if(!confirm((debtIsIn(d)?'Xoá khoản vay của ':'Xoá khoản cho vay của ')+d.person+'? Các giao dịch liên quan (nếu có) cũng sẽ bị xoá và hoàn lại số dư ví.'))return;
  if(d.outTxId){const t=txs.find(x=>x.id===d.outTxId);if(t){reverseTxBalance(t);txs=txs.filter(x=>x.id!==d.outTxId);}}
  if(d.inTxId){const t=txs.find(x=>x.id===d.inTxId);if(t){reverseTxBalance(t);txs=txs.filter(x=>x.id!==d.inTxId);}}
  debtPays(d).forEach(p=>{const t=txs.find(x=>x.id===p.txId);if(t){reverseTxBalance(t);txs=txs.filter(x=>x!==t);}});
  debts=debts.filter(x=>x.id!==id);
  saveAll();renderDebts();renderHome();renderHistory();
}


/* ---------- LỊCH NGÀY LÀM VIỆC VIỆT NAM ---------- */
/* Tết Nguyên đán (mùng 1) và Giỗ Tổ (10/3 âm) theo dương lịch, tính theo lịch âm Việt Nam (GMT+7) */
const VN_LUNAR={2024:['02-10','04-18'],2025:['01-29','04-07'],2026:['02-17','04-26'],2027:['02-06','04-16'],2028:['01-26','04-04'],2029:['02-13','04-23'],2030:['02-02','04-12'],2031:['01-23','04-01'],2032:['02-11','04-19'],2033:['01-31','04-09'],2034:['02-19','04-28'],2035:['02-08','04-17'],2036:['01-28','04-06'],2037:['02-15','04-24'],2038:['02-04','04-13'],2039:['01-24','04-03'],2040:['02-12','04-20'],2041:['02-01','04-10'],2042:['01-22','04-29'],2043:['02-10','04-19'],2044:['01-30','04-07'],2045:['02-17','04-26'],2046:['02-06','04-15'],2047:['01-26','04-04'],2048:['02-14','04-22'],2049:['02-02','04-11'],2050:['01-23','04-01']};
/* Lịch nghỉ chính thức đã công bố (ngày thường được nghỉ, gồm cả nghỉ bù). 2027: khớp thông báo chính thức của Bộ Nội vụ (Tết 04–10/02, Quốc khánh 02–05/09). */
const VN_HOLIDAY_OFFICIAL={
  2025:['01-01','01-27','01-28','01-29','01-30','01-31','04-07','04-30','05-01','05-02','09-01','09-02'],
  2026:['01-01','02-16','02-17','02-18','02-19','02-20','04-27','04-30','05-01','08-31','09-01','09-02','11-24'],
  2027:['01-01','02-04','02-05','02-08','02-09','02-10','04-16','04-30','05-03','09-02','09-03','11-24']
};
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function parseYmd(s){const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2]);}
function dmy(s){return s?s.split('-').reverse().join('/'):'';}
function isWeekend(s){const w=parseYmd(s).getDay();return w===0||w===6;}
const _holiCache={};
function vnHolidays(y){
  if(_holiCache[y])return _holiCache[y];
  const set=new Set();
  if(VN_HOLIDAY_OFFICIAL[y]){VN_HOLIDAY_OFFICIAL[y].forEach(md=>set.add(y+'-'+md));}
  else{
    const base=[y+'-01-01',y+'-04-30',y+'-05-01',y+'-09-01',y+'-09-02'];
    if(y>=2026)base.push(y+'-11-24');
    const lu=VN_LUNAR[y];
    if(lu){base.push(y+'-'+lu[1]);const tet=y+'-'+lu[0];for(let i=-1;i<=3;i++)base.push(addDays(tet,i));}
    base.forEach(d=>set.add(d));
    /* ngày lễ trùng cuối tuần -> nghỉ bù ngày làm việc kế tiếp */
    base.filter(isWeekend).forEach(d=>{let x=addDays(d,1);while(isWeekend(x)||set.has(x))x=addDays(x,1);set.add(x);});
  }
  _holiCache[y]=set;return set;
}
function isWorkday(s){return !isWeekend(s)&&!vnHolidays(+s.slice(0,4)).has(s);}
function nextWorkday(s){let x=s,n=0;while(!isWorkday(x)&&n<30){x=addDays(x,1);n++;}return x;}

/* ---------- VAY NGÂN HÀNG ---------- */
const LOAN_TYPES={overdraft:'Thấu chi',consumer:'Vay tiêu dùng'};
function populateLoanBankSelect(){document.getElementById('loanBank').innerHTML='<option value="">-- Không chọn --</option>'+BANKS.map((b,i)=>'<option value="'+i+'">'+b.name+'</option>').join('')+NEW_BANK_OPT;}
function renderLoanAutoPaySelect(val){
  const el=document.getElementById('loanAutoPay');if(!el)return;
  el.innerHTML='<option value="__mark">Có – tự đánh dấu đã trả (không trừ ví)</option>'+getCashWallets().map(w=>'<option value="'+w.id+'">Có – tự trừ tiền ví '+escH(w.name)+'</option>').join('')+'<option value="">Không – tôi tự bấm "Đã trả"</option>';
  const v=val===undefined?'__mark':String(val);el.value=[...el.options].some(o=>o.value===v)?v:'__mark';
}
function renderLoanDisburseWalletSelect(){
  const opts='<option value="">-- Không chọn --</option>'+getCashWallets().map(w=>'<option value="'+w.id+'">'+w.name+' ('+fmt(w.balance)+')</option>').join('');
  document.getElementById('loanDisburseWallet').innerHTML=opts;
}
function num(id){return parseInt((document.getElementById(id).value||'').replace(/\D/g,''))||0;}
function readDay(id){const v=parseInt(document.getElementById(id).value);return v>=1&&v<=31?v:null;}
let editingLoanId=null,formLoanType='consumer';
function setLoanType(t){
  formLoanType=t;
  document.getElementById('ltOverdraft').classList.toggle('active',t==='overdraft');
  document.getElementById('ltConsumer').classList.toggle('active',t==='consumer');
  document.getElementById('loanTypeHint').innerHTML=t==='overdraft'
    ?'<b>Thấu chi:</b> lãi trả hàng tháng vào ngày cố định, gốc trả một lần vào cuối kỳ hạn vay.'
    :'<b>Vay tiêu dùng:</b> gốc mỗi kỳ = số tiền vay ban đầu ÷ số kỳ trả gốc, mặc định trả cùng ngày với lãi (có thể chọn ngày trả gốc đầu tiên riêng). Trả trước bao nhiêu thì lịch trả gốc lùi lại bấy nhiêu kỳ.';
  syncLoanFirstFields();updateLoanPreview();
}
function toggleLoanForm(forceOpen){
  const f=document.getElementById('addLoanForm');
  const open=forceOpen===true||(forceOpen!==false&&f.style.display==='none');
  f.style.display=open?'block':'none';
  const tb=document.getElementById('loanToggleBtn');if(tb)tb.style.display=open?'none':'block';
  if(open&&!editingLoanId){
    clearLoanForm();populateLoanBankSelect();renderLoanDisburseWalletSelect();renderLoanAutoPaySelect();
    document.getElementById('loanStartDate').value=todayStr();
    document.getElementById('loanDisburseWrap').style.display='block';
    document.getElementById('loanSaveBtn').textContent='Lưu khoản vay';
    setLoanType('consumer');
  }
  if(!open){editingLoanId=null;clearLoanForm();}
}
function clearLoanForm(){formRateChanges=[];try{renderRateChgList();}catch(e){}{const di=document.getElementById('loanDayIncl');if(di)di.checked=false;}['loanName','loanPrincipal','loanPaid','loanRate','loanTerm','loanInterestDay','loanFirstIDate','loanFirstPDate','loanPrincipalDay','loanMatDate','loanNote'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});const p=document.getElementById('loanPreview');if(p)p.innerHTML='';}

/* Ngày danh nghĩa kỳ k: ngày D của tháng (tháng giải ngân + k); tháng thiếu ngày thì lấy ngày cuối tháng */
function nominalDate(startDate,k,day){
  const s=parseYmd(startDate);const y=s.getFullYear(),m=s.getMonth()+k;
  const dim=new Date(y,m+1,0).getDate();return ymd(new Date(y,m,Math.min(day,dim)));
}
function loanMaturity(l){return nextWorkday(loanMatNominal(l));}
/* Danh sách kỳ trả lãi: [{nominal, due}] ; kỳ cuối = ngày đáo hạn */
/* v105: ngày đáo hạn danh nghĩa (chưa dời ngày nghỉ) */
/* v109: có "ngày đáo hạn theo hợp đồng" (matDate) thì dùng ngày đó */
function loanMatNominal(l){if(l.matDate&&l.matDate>l.startDate)return l.matDate;return l.type==='overdraft'?addMonths(l.startDate,l.termMonths):nominalDate(l.startDate,l.termMonths,l.interestDay);}
/* v105: chuỗi ngày hàng tháng bắt đầu từ ngày `first`, các kỳ sau vào ngày `day` của tháng kế tiếp; kỳ cuối luôn là ngày đáo hạn */
function monthlyFrom(first,day,matNom,mergeLast){
  const out=[];
  for(let k=0;k<700;k++){const n=k===0?first:nominalDate(first,k,day);if(n>=matNom)break;
    /* v108 (lịch gốc): kỳ thường rơi cùng tháng với ngày đáo hạn thì gộp vào kỳ đáo hạn */
    if(mergeLast&&k>0&&n.slice(0,7)===matNom.slice(0,7))break;
    out.push({nominal:n,due:nextWorkday(n)});}
  out.push({nominal:matNom,due:nextWorkday(matNom)});
  return out;
}
function loanSchKey(l){return l.startDate+'|'+l.termMonths+'|'+l.interestDay+'|'+l.type+'|'+(l.firstIDate||'')+'|'+(l.firstPDate||'')+'|'+(l.pDayM||'')+'|'+(l.matDate||'');}
/* v107: ngày trả gốc hàng tháng (pDayM, tên mới để không lẫn trường cũ principalDay): ô riêng, nếu trống thì lấy ngày của "ngày trả gốc đầu tiên", rồi tới ngày trả lãi */
function loanPDay(l){return l.pDayM||(l.firstPDate?parseYmd(l.firstPDate).getDate():l.interestDay);}
function loanSchedule(l){
  if(!l.startDate||!l.termMonths||!l.interestDay)return [];
  if(l._sch&&l._schKey===loanSchKey(l))return l._sch;
  let out=[];
  if(l.firstIDate&&l.firstIDate>l.startDate){out=monthlyFrom(l.firstIDate,l.interestDay,loanMatNominal(l));}
  else if(l.matDate&&l.matDate>l.startDate){out=monthlyFrom(nominalDate(l.startDate,1,l.interestDay),l.interestDay,loanMatNominal(l));}
  else if(l.type==='overdraft'){
    const matNom=loanMatNominal(l),mat=nextWorkday(matNom);
    for(let k=1;k<=l.termMonths+1;k++){const n=nominalDate(l.startDate,k,l.interestDay);if(n>=matNom)break;out.push({nominal:n,due:nextWorkday(n)});}
    out.push({nominal:matNom,due:mat});
  }else{
    for(let k=1;k<=l.termMonths;k++){const n=nominalDate(l.startDate,k,l.interestDay);out.push({nominal:n,due:nextWorkday(n)});}
  }
  Object.defineProperty(l,'_sch',{value:out,writable:true,configurable:true,enumerable:false});
  Object.defineProperty(l,'_schKey',{value:loanSchKey(l),writable:true,configurable:true,enumerable:false});
  return out;
}
/* v105: lịch trả GỐC (vay tiêu dùng). Có "ngày trả gốc đầu tiên" thì tính từ ngày đó, mỗi tháng một kỳ, kỳ cuối = ngày đáo hạn;
   không có thì gốc trả cùng ngày với lãi (như trước). Thấu chi: gốc trả 1 lần ngày đáo hạn. */
function loanPSchedule(l){
  const sch=loanSchedule(l);if(!sch.length)return [];
  if(l.type==='overdraft')return [sch[sch.length-1]];
  const hasFirst=l.firstPDate&&l.firstPDate>l.startDate,pDay=loanPDay(l);
  if(!hasFirst&&pDay===l.interestDay)return sch;
  if(l._psch&&l._pschKey===loanSchKey(l))return l._psch;
  const out=monthlyFrom(hasFirst?l.firstPDate:nominalDate(l.startDate,1,pDay),pDay,loanMatNominal(l),true);
  Object.defineProperty(l,'_psch',{value:out,writable:true,configurable:true,enumerable:false});
  Object.defineProperty(l,'_pschKey',{value:loanSchKey(l),writable:true,configurable:true,enumerable:false});
  return out;
}
function loanPCount(l){const n=loanPSchedule(l).length;return n||l.termMonths||1;}
function loanPaidPrincipal(l){return (l.paidBefore||0)+(l.history||[]).reduce((s,h)=>s+(h.principal||0),0);}
function recalcLoan(l){l.balance=Math.max(0,(l.principal||0)-loanPaidPrincipal(l));l.status=l.balance>0?'active':'closed';}
function loanMonthlyPrincipal(l){return l.termMonths?Math.round(l.principal/loanPCount(l)):0;}
/* Tổng gốc phải trả tích luỹ đến hết kỳ gốc n (vay tiêu dùng) */
function cumPrincipal(l,n){return n>=loanPCount(l)?l.principal:loanMonthlyPrincipal(l)*n;}
/* Kỳ gốc tiếp theo phải trả (vay tiêu dùng): gốc đã trả phủ được bao nhiêu kỳ thì lùi bấy nhiêu kỳ */
function nextPrincipalDue(l){
  if(l.status==='closed')return null;
  const sch=loanSchedule(l);if(!sch.length)return null;
  if(l.type==='overdraft'){const last=sch[sch.length-1];return {due:last.due,nominal:last.nominal,amount:l.balance,idx:sch.length};}
  const ps=loanPSchedule(l),paid=loanPaidPrincipal(l);let n=1;
  while(n<ps.length&&cumPrincipal(l,n)<=paid)n++;
  const s=ps[n-1];return {due:s.due,nominal:s.nominal,amount:Math.max(0,cumPrincipal(l,n)-paid),idx:n};
}
/* ----- v73: điều chỉnh lãi suất theo ngày (rateChanges: [{date, rate}]) ----- */
function loanRateChanges(l){return (l.rateChanges||[]).filter(c=>c&&c.date&&c.rate>=0).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);}
/* Lãi suất (%/năm) áp dụng cho ngày date: lần điều chỉnh gần nhất có ngày áp dụng <= date, chưa có thì dùng lãi suất ban đầu */
function loanRateAt(l,date){let r=l.rate||0;loanRateChanges(l).forEach(c=>{if(c.date<=date)r=c.rate;});return r;}
/* Lãi của dư nợ bal từ ngày from (tính) đến ngày to (không tính), tách theo từng đoạn lãi suất */
function loanInterestFor(l,bal,from,to){
  const days=Math.max(0,daysBetween(from,to));
  const segs=[];let cur=from,rate=loanRateAt(l,from);
  loanRateChanges(l).filter(c=>c.date>from&&c.date<to).forEach(c=>{segs.push({from:cur,to:c.date,days:daysBetween(cur,c.date),rate});cur=c.date;rate=c.rate;});
  segs.push({from:cur,to,days:Math.max(0,daysBetween(cur,to)),rate});
  let sum=0;segs.forEach(s=>{sum+=bal*s.rate/100*s.days/365;});
  return {days,amount:Math.round(sum),segs};
}
let formRateChanges=[];
function cleanRateChanges(){return formRateChanges.map(c=>({date:c.date,rate:c.rate})).sort((a,b)=>a.date<b.date?-1:1);}
function renderRateChgList(){
  const box=document.getElementById('loanRateChgList');if(!box)return;
  const a=cleanRateChanges();
  box.innerHTML=a.length?a.map(c=>'<div class="loan-hist-row"><span>Từ '+dmy(c.date)+'</span><span class="lh-txt">Lãi suất mới '+c.rate+'%/năm</span><button type="button" class="icon-btn" style="color:var(--red)" data-d="'+c.date+'" onclick="removeLoanRateChange(this.dataset.d)" aria-label="Xoá">✕</button></div>').join(''):'<div class="loan-hint" style="margin:0 0 8px;">Chưa có lần điều chỉnh lãi suất nào.</div>';
}
function addLoanRateChange(){
  const r=parseFloat(document.getElementById('loanRateNew').value);const d=document.getElementById('loanRateNewDate').value;
  if(isNaN(r)||r<0){alert('Vui lòng nhập lãi suất mới (%/năm)');return;}
  if(!d){alert('Vui lòng chọn ngày áp dụng lãi suất mới');return;}
  const start=document.getElementById('loanStartDate').value;
  if(start&&d<=start){alert('Ngày điều chỉnh phải sau ngày giải ngân ('+dmy(start)+')');return;}
  formRateChanges=formRateChanges.filter(c=>c.date!==d);formRateChanges.push({date:d,rate:r});
  document.getElementById('loanRateNew').value='';document.getElementById('loanRateNewDate').value='';
  renderRateChgList();updateLoanPreview();
}
function removeLoanRateChange(d){formRateChanges=formRateChanges.filter(c=>c.date!==d);renderRateChgList();updateLoanPreview();}
function openLoanRateChange(id){
  openEditLoan(id);
  setTimeout(()=>{const e=document.getElementById('loanRateNew'),dt=document.getElementById('loanRateNewDate');if(dt&&!dt.value)dt.value=todayStr();if(e){e.scrollIntoView({behavior:'smooth',block:'center'});e.focus();}},400);
}
function loanRateHistHtml(l){
  const ch=loanRateChanges(l);if(!ch.length)return '';
  const today=todayStr();
  const parts=['Ban đầu '+(l.rate||0)+'%'].concat(ch.map(c=>'từ '+dmy(c.date)+': '+c.rate+'%'+(c.date>today?' (sắp áp dụng)':'')));
  return '<div class="loan-hint" style="margin-top:6px;">Lịch sử lãi suất: '+parts.join(' → ')+'</div>';
}
function nextInterestDue(l){
  if(l.status==='closed')return null;
  const sch=loanSchedule(l);const i=l.iPaid||0;if(i>=sch.length)return null;
  /* v109: số ngày tính lãi theo NGÀY HỢP ĐỒNG (chưa dời), như ngân hàng; ngày thu tiền (due) vẫn dời sang ngày làm việc */
  const s=sch[i],rg=loanPeriodRange(l,i);
  const calc=loanInterestFor(l,l.balance||0,rg.from,rg.to);const ov=loanIOver(l,s.nominal);
  return {due:s.due,nominal:s.nominal,from:rg.from,days:calc.days,idx:i+1,amount:ov!=null?ov:calc.amount,auto:calc.amount,manual:ov!=null,segs:calc.segs};
}
/* v112: khoảng ngày tính lãi của kỳ j: [from, to) – to không tính.
   Mặc định: từ ngày trả kỳ trước (hoặc ngày giải ngân) đến trước ngày trả kỳ này.
   l.dayIncl (tính GỒM CẢ ngày trả lãi): kỳ đầu từ ngày giải ngân đến hết ngày trả; kỳ sau từ ngày kế tiếp ngày trả kỳ trước đến hết ngày trả → không ngày nào bị tính 2 lần. */
function loanPeriodRange(l,j){
  const sch=loanSchedule(l),cur=sch[j].nominal,prev=j===0?null:sch[j-1].nominal;
  if(l.dayIncl)return {from:j===0?l.startDate:addDays(prev,1),to:addDays(cur,1)};
  return {from:j===0?l.startDate:prev,to:cur};
}
/* v111: tiền lãi người dùng tự sửa cho một kỳ (theo số ngân hàng báo): l.iOver = {ngày hợp đồng: số tiền} */
function loanIOver(l,nominal){const o=l.iOver;return o&&o[nominal]!=null&&o[nominal]>=0?o[nominal]:null;}
function editLoanInterest(id,nominal){
  const l=loans.find(x=>x.id===id);if(!l)return;
  const ni=nextInterestDue(l);const cur=loanIOver(l,nominal);
  openModal('<h3>Sửa tiền lãi kỳ '+dmy(nominal)+'</h3><div class="we-form">'+
    '<label>Khoản vay</label><div class="we-in" style="opacity:.8">'+escH(l.name)+'</div>'+
    '<label>Tiền lãi kỳ này (VND)</label><input id="lioAmt" class="we-in" type="tel" inputmode="numeric" value="'+(cur!=null?fmtShort(cur):'')+'" placeholder="'+(ni?fmtShort(ni.auto):'')+'" oninput="fmtInput(this)">'+
    '<div class="we-hint">Nhập đúng số ngân hàng báo. App tự tính: <b>'+(ni?fmt(ni.auto):'—')+'</b>'+(ni?' ('+ni.days+' ngày từ '+dmy(ni.from)+')':'')+'. Để trống rồi Lưu để dùng lại số app tự tính.</div>'+
    '</div><div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="saveLoanInterest('+id+',\''+nominal+'\')">Lưu</button></div>');
}
function saveLoanInterest(id,nominal){
  const l=loans.find(x=>x.id===id);if(!l)return closeAppModal();
  const raw=(document.getElementById('lioAmt').value||'').replace(/\D/g,'');
  l.iOver=l.iOver||{};if(raw)l.iOver[nominal]=parseInt(raw,10);else delete l.iOver[nominal];
  saveAll();closeAppModal();renderLoans();renderHome();
  showMiniToast(raw?'✓ Đã sửa tiền lãi kỳ '+dmy(nominal)+': '+fmt(parseInt(raw,10)):'Đã dùng lại số app tự tính');
}
function loanAccruedHtml(l){
  if(l.status==='closed'||!l.termMonths)return '';
  const a=loanAccrued(l),n0=nextInterestDue(l),ni=n0&&n0.due<=loanPayLimit()?n0:null;
  return'<div><span>Lãi cộng dồn đến hôm nay</span><b>'+fmt(a.amount)+'</b>'+(a.days?'<small style="display:block">'+a.days+' ngày từ '+dmy(a.from)+'</small>':'')+'</div>'+
    '<div><span>Kỳ trả lãi tiếp theo</span><b>'+(ni?fmt(ni.amount):'—')+'</b>'+(ni?' <button type="button" class="ls-paid" onclick="editLoanInterest('+l.id+',\''+ni.nominal+'\')">Sửa</button><small style="display:block">'+dmy(ni.nominal)+(ni.due!==ni.nominal?' (thu '+dmy(ni.due)+')':'')+' · '+(ni.manual?'số bạn nhập theo ngân hàng':ni.days+' ngày')+'</small>':'')+'</div>';
}
/* v109: lãi cộng dồn đến hôm nay (từ kỳ trả lãi gần nhất theo ngày hợp đồng, hoặc từ ngày giải ngân) */
function loanAccrued(l){
  if(l.status==='closed'||!l.balance)return {days:0,amount:0,from:''};
  const today=todayStr();const sch=loanSchedule(l);let from=l.startDate;
  let last=null;sch.forEach(s=>{if(s.nominal<=today)last=s.nominal;});
  if(last)from=l.dayIncl?addDays(last,1):last;
  const to=l.dayIncl?addDays(today,1):today;
  if(from>=to)return {days:0,amount:0,from};
  const c=loanInterestFor(l,l.balance,from,to);return {days:c.days,amount:c.amount,from};
}
/* Lãi ước tính của kỳ j (0-based) */
function loanPeriodInterest(l,j){
  const sch=loanSchedule(l),rg=loanPeriodRange(l,j);const from=rg.from;const days=Math.max(0,daysBetween(rg.from,rg.to));
  let bal=l.balance||0;
  if(j>(l.iPaid||0)&&l.type==='consumer'){const k=loanPSchedule(l).filter(s=>s.nominal<=from).length;bal=Math.max(0,l.principal-Math.max(loanPaidPrincipal(l),cumPrincipal(l,k)));}
  const ov=loanIOver(l,sch[j].nominal);
  return {days,from,amount:ov!=null?ov:loanInterestFor(l,bal,rg.from,rg.to).amount};
}
/* Các khoản gốc/lãi chưa trả có hạn đến ngày `until` (gồm cả khoản quá hạn) */
function loanDueUntil(l,until){
  const res={p:0,i:0,iCount:0,items:{},overdue:false};
  if(l.status==='closed')return res;
  const sch=loanSchedule(l);if(!sch.length)return res;
  const today=todayStr();const add=(d,k,v)=>{if(v<=0)return;res.items[d]=res.items[d]||{p:0,i:0};res.items[d][k]+=v;if(d<today)res.overdue=true;};
  for(let j=l.iPaid||0;j<sch.length&&sch[j].due<=until;j++){const a=loanPeriodInterest(l,j).amount;res.i+=a;res.iCount++;add(sch[j].due,'i',a);}
  const paid=loanPaidPrincipal(l);
  if(l.type==='overdraft'){const last=sch[sch.length-1];if(last.due<=until){res.p=l.balance;add(last.due,'p',l.balance);}}
  else{const ps=loanPSchedule(l);for(let k=1;k<=ps.length&&ps[k-1].due<=until;k++){const v=Math.max(0,cumPrincipal(l,k)-Math.max(paid,cumPrincipal(l,k-1)));res.p+=v;add(ps[k-1].due,'p',v);}}
  return res;
}
/* Kỳ tiếp theo của từng khoản vay: kỳ gốc/lãi chưa trả gần nhất (kèm các khoản quá hạn) */
/* v110: "Ngân hàng tự thu khi đến hạn" (l.autoPay): '__mark' = tự đánh dấu đã trả (mặc định), id ví = tự trừ ví đó, '' = tắt (tự bấm ghi nhận).
   Kỳ gốc/lãi đã QUA ngày thu (due < hôm nay) mà chưa ghi nhận thì tự ghi nhận, nên ô "kỳ tiếp theo" luôn là kỳ sắp tới. */
function loanAutoMode(l){return l.autoPay===undefined?MARK_PAY:l.autoPay;}
function loanAutoCatchUp(l){
  if(l.status==='closed'||!l.termMonths||!l.startDate)return false;
  const src0=loanAutoMode(l);if(!src0)return false;
  if(l.acHold)return false; /* v132: vừa hoàn tác một kỳ đã qua ngày thu → không tự đánh dấu lại, chờ người dùng tự ghi nhận */
  const today=todayStr();if(l._ac===today)return false;
  Object.defineProperty(l,'_ac',{value:today,writable:true,configurable:true,enumerable:false});
  const src=src0===MARK_PAY||wallets.some(w=>String(w.id)===String(src0))?src0:MARK_PAY;
  const dates=new Set();loanSchedule(l).forEach(s=>{if(s.due<today)dates.add(s.due);});loanPSchedule(l).forEach(s=>{if(s.due<today)dates.add(s.due);});
  let ch=false;
  [...dates].sort().forEach(d=>{
    if(l.status==='closed')return;
    const r=loanDueUntil(l,d);const p=Math.min(r.p,l.balance||0);if(p+r.i<=0)return;
    if(payLoanCore(l,p,r.i,src,d,d)){l.history[0].auto=true;ch=true;}
  });
  return ch;
}
/* v132: sau khi hoàn tác, nếu còn kỳ đã qua ngày thu mà chưa trả thì tạm ngừng tự đánh dấu khoản vay này (l.acHold); tự ghi nhận trả nợ là bật lại */
function loanHoldCheck(l){const r=loanDueUntil(l,addDays(todayStr(),-1));if(r.p+r.i>0)l.acHold=true;else delete l.acHold;return !!l.acHold;}
/* v132: chỉ hiện và cho trả các kỳ đã quá hạn hoặc đến hạn trong vòng 1 tháng tới */
function loanPayLimit(){return addMonths(todayStr(),1);}
function loansCatchUp(){let ch=false;loans.forEach(l=>{ensureLoanV2(l);if(loanAutoCatchUp(l))ch=true;});if(ch){try{saveAll();}catch(e){}}return ch;}
/* ngày hợp đồng của một ngày thu (để hiện 01/01 thay vì 04/01 đã dời) */
function loanNominalOf(l,due){const s=loanSchedule(l).concat(loanPSchedule(l)).find(x=>x.due===due);return s?s.nominal:due;}
function loanNextSummary(){
  loansCatchUp();
  const today=todayStr();const out={p:0,i:0,rows:[],overdue:false};
  loans.forEach(l=>{ensureLoanV2(l);
    if(l.status==='closed'||!l.termMonths)return;
    const np=nextPrincipalDue(l),ni=nextInterestDue(l);
    const nextD=[np&&np.amount>0?np.due:null,ni&&ni.due].filter(Boolean).sort()[0];if(!nextD||nextD>loanPayLimit())return;
    const d=loanDueUntil(l,nextD>today?nextD:today);out.p+=d.p;out.i+=d.i;if(d.overdue)out.overdue=true;
    Object.keys(d.items).forEach(dt=>out.rows.push({date:dt,nominal:loanNominalOf(l,dt),id:l.id,name:l.name,type:l.type,p:d.items[dt].p,i:d.items[dt].i}));
  });
  out.rows.sort((a,b)=>a.date.localeCompare(b.date));return out;
}
function loanMonthlyInterest(l){const n=nextInterestDue(l);return n?n.amount:0;}
/* Chuyển dữ liệu khoản vay kiểu cũ sang kiểu mới */
function ensureLoanV2(l){
  if(l.v===2)return;
  l.type=l.type||'consumer';
  l.interestDay=l.interestDay||l.payDay||l.principalDay||1;
  const histP=(l.history||[]).reduce((s,h)=>s+(h.principal||0),0);
  l.paidBefore=Math.max(0,(l.principal||0)-(l.balance||0)-histP);
  l.iPaid=0;
  if(l.termMonths&&l.startDate&&l.nextInterestDue){l.iPaid=loanSchedule(l).filter(s=>s.due<l.nextInterestDue).length;}
  l.v=2;recalcLoan(l);
}
function updateLoanPreview(){
  const box=document.getElementById('loanPreview');if(!box)return;
  const principal=num('loanPrincipal'),term=parseInt(document.getElementById('loanTerm').value)||0,day=readDay('loanInterestDay');
  const start=document.getElementById('loanStartDate').value;
  if(!principal||!term||!day||!start){box.innerHTML='';return;}
  const tmp={type:formLoanType,principal,termMonths:term,interestDay:day,startDate:start,paidBefore:num('loanPaid'),history:[],iPaid:0,rate:parseFloat(document.getElementById('loanRate').value)||0,
    firstIDate:loanFirstVal('loanFirstIDate',start),firstPDate:formLoanType==='consumer'?loanFirstVal('loanFirstPDate',start):'',pDayM:formLoanType==='consumer'?readDay('loanPrincipalDay'):null,matDate:loanFirstVal('loanMatDate',start),dayIncl:!!(document.getElementById('loanDayIncl')||{}).checked};
  recalcLoan(tmp);
  const sch=loanSchedule(tmp),first=sch[0],mat=loanMaturity(tmp);
  const sh=s=>s.due!==s.nominal?' <span class="shift">(dời từ '+dmy(s.nominal)+')</span>':'';
  let h='Kỳ trả lãi đầu tiên: <b>'+dmy(first.due)+'</b>'+sh(first)+(sch[1]?' · kỳ sau: '+dmy(sch[1].due):'')+' · <b>'+sch.length+'</b> kỳ lãi';
  if(formLoanType==='consumer'){const ps=loanPSchedule(tmp),np=nextPrincipalDue(tmp);
    h+='<br>Kỳ trả gốc đầu tiên: <b>'+dmy(ps[0].due)+'</b>'+sh(ps[0])+(ps[1]?' · kỳ sau: '+dmy(ps[1].due):'')+' · <b>'+ps.length+'</b> kỳ gốc';
    h+='<br>Gốc mỗi kỳ: <b>'+fmt(loanMonthlyPrincipal(tmp))+'</b>'+(np&&np.idx>1?'<br>Đã trả trước → kỳ gốc tiếp theo: kỳ '+np.idx+' ('+dmy(np.due)+')':'');}
  if(tmp.rate>0){const f=nextInterestDue(tmp);if(f)h+='<br>Lãi kỳ đầu ước tính: <b>'+fmt(f.amount)+'</b> ('+f.days+' ngày, '+dmy(f.from)+' → '+dmy(f.nominal)+(tmp.dayIncl?' gồm cả ngày trả':'')+')';}
  h+='<br>Đáo hạn / trả hết gốc: <b>'+dmy(mat)+'</b>';
  box.innerHTML=h;
}
/* v105: đọc ô "ngày trả … đầu tiên"; chỉ nhận ngày sau ngày giải ngân */
function loanFirstVal(id,start){const e=document.getElementById(id);const v=e?e.value:'';return v&&(!start||v>start)?v:'';}
function onLoanFirstIDate(){
  const v=document.getElementById('loanFirstIDate').value,d=document.getElementById('loanInterestDay');
  if(v&&d&&!d.value)d.value=String(parseYmd(v).getDate());
  updateLoanPreview();
}
function onLoanFirstPDate(){
  const v=document.getElementById('loanFirstPDate').value,d=document.getElementById('loanPrincipalDay');
  if(v&&d&&!d.value)d.value=String(parseYmd(v).getDate());
  updateLoanPreview();
}
function syncLoanFirstFields(){const w=document.getElementById('loanFirstPWrap');if(w)w.style.display=formLoanType==='consumer'?'':'none';}
function saveLoan(){
  const name=document.getElementById('loanName').value.trim();
  const bankIdx=document.getElementById('loanBank').value;
  const principal=num('loanPrincipal'),paid=num('loanPaid');
  const startDate=document.getElementById('loanStartDate').value||todayStr();
  const term=parseInt(document.getElementById('loanTerm').value)||0;
  const rate=parseFloat(document.getElementById('loanRate').value)||0;
  const iDay=readDay('loanInterestDay');
  const note=document.getElementById('loanNote').value.trim();
  if(!name){alert('Vui lòng nhập tên khoản vay');return;}
  /* Đã gõ lãi suất mới nhưng chưa bấm "+ Thêm lần điều chỉnh": tự thêm luôn (chưa chọn ngày thì áp dụng từ hôm nay) */
  const rNew=document.getElementById('loanRateNew');
  if(rNew&&rNew.value.trim()!==''){const dEl=document.getElementById('loanRateNewDate');if(!dEl.value)dEl.value=todayStr();addLoanRateChange();if(rNew.value.trim()!=='')return;}
  if(principal<=0){alert('Vui lòng nhập số tiền vay ban đầu');return;}
  if(paid>principal){alert('Số tiền đã trả không được lớn hơn số tiền vay ban đầu');return;}
  if(term<1||term>600){alert('Vui lòng nhập kỳ hạn vay (số tháng)');return;}
  if(!iDay){alert('Vui lòng nhập ngày trả lãi cố định (1–31)');return;}
  const fI=(document.getElementById('loanFirstIDate')||{}).value||'',fP=formLoanType==='consumer'?((document.getElementById('loanFirstPDate')||{}).value||''):'';
  const mD=(document.getElementById('loanMatDate')||{}).value||'';
  if(mD&&mD<=startDate){alert('Ngày đáo hạn phải sau ngày giải ngân ('+dmy(startDate)+')');return;}
  const matN=loanMatNominal({type:formLoanType,startDate,termMonths:term,interestDay:iDay,matDate:mD});
  if(fI&&fI<=startDate){alert('Ngày trả lãi đầu tiên phải sau ngày giải ngân ('+dmy(startDate)+')');return;}
  if(fP&&fP<=startDate){alert('Ngày trả gốc đầu tiên phải sau ngày giải ngân ('+dmy(startDate)+')');return;}
  if(fI&&fI>matN){alert('Ngày trả lãi đầu tiên phải trước ngày đáo hạn ('+dmy(matN)+')');return;}
  if(fP&&fP>matN){alert('Ngày trả gốc đầu tiên phải trước ngày đáo hạn ('+dmy(matN)+')');return;}
  const pDayRaw=formLoanType==='consumer'?((document.getElementById('loanPrincipalDay')||{}).value||'').trim():'',pDay=pDayRaw?readDay('loanPrincipalDay'):null;
  if(pDayRaw&&!pDay){alert('Ngày trả gốc hàng tháng phải từ 1 đến 31 (hoặc để trống)');return;}
  const firstSet=l=>{if(fI)l.firstIDate=fI;else delete l.firstIDate;if(fP)l.firstPDate=fP;else delete l.firstPDate;if(pDay)l.pDayM=pDay;else delete l.pDayM;if(mD)l.matDate=mD;else delete l.matDate;const ap=document.getElementById('loanAutoPay');if(ap){l.autoPay=ap.value;if(l._ac)l._ac='';}const di=document.getElementById('loanDayIncl');if(di&&di.checked)l.dayIncl=true;else delete l.dayIncl;};
  const setBank=l=>{if(bankIdx!==''){const b=BANKS[parseInt(bankIdx)];l.bankCode=b.code;l.bankName=b.name;l.bankColor=b.color;}else{delete l.bankCode;delete l.bankName;delete l.bankColor;}};
  if(editingLoanId){
    const l=loans.find(x=>x.id===editingLoanId);if(!l)return;
    const histP=(l.history||[]).reduce((s,h)=>s+(h.principal||0),0);
    if(paid<histP){alert('Số tiền đã trả nợ gốc không được nhỏ hơn tổng gốc đã ghi nhận trong lịch sử trả nợ ('+fmt(histP)+').');return;}
    Object.assign(l,{type:formLoanType,name,principal,startDate,termMonths:term,rate,rateChanges:cleanRateChanges(),interestDay:iDay,note,paidBefore:paid-histP});
    firstSet(l);setBank(l);recalcLoan(l);
    const sch=loanSchedule(l);if((l.iPaid||0)>sch.length)l.iPaid=sch.length;
    saveAll();toggleLoanForm(false);renderLoans();renderHome();return;
  }
  const disburseWalletId=document.getElementById('loanDisburseWallet').value||null;
  const loan={v:2,id:Date.now(),type:formLoanType,name,principal,paidBefore:paid,balance:principal-paid,startDate,termMonths:term,rate,rateChanges:cleanRateChanges(),interestDay:iDay,iPaid:0,note,status:'active',history:[],disburseTxId:null};
  firstSet(loan);
  /* kỳ lãi đã qua trước hôm nay coi như đã trả (khoản vay đang trả dở) */
  loan.iPaid=loanSchedule(loan).filter(s=>s.due<todayStr()).length;
  setBank(loan);recalcLoan(loan);
  if(disburseWalletId){
    const w=wallets.find(x=>String(x.id)===String(disburseWalletId));
    if(w){w.balance+=principal;const txId=Date.now()+Math.random();
      txs.unshift({id:txId,type:'thu',amount:principal,group:'Khác',item:'Giải ngân khoản vay',icon:'luong',accent:'#22a765',bg:'#dcefe4',walletId:disburseWalletId,note:'Giải ngân: '+name,date:startDate,time:nowTime(),loanId:loan.id});
      loan.disburseTxId=txId;}
  }
  loans.push(loan);saveAll();toggleLoanForm(false);renderLoans();renderHome();
}
function openEditLoan(id){
  const l=loans.find(x=>x.id===id);if(!l)return;ensureLoanV2(l);
  editingLoanId=id;populateLoanBankSelect();
  document.getElementById('loanName').value=l.name;
  const bi=BANKS.findIndex(b=>b.code===l.bankCode);document.getElementById('loanBank').value=bi>=0?String(bi):'';
  document.getElementById('loanPrincipal').value=fmtShort(l.principal);
  document.getElementById('loanPaid').value=fmtShort(loanPaidPrincipal(l));
  document.getElementById('loanStartDate').value=l.startDate||todayStr();
  document.getElementById('loanTerm').value=l.termMonths||'';
  document.getElementById('loanRate').value=l.rate||'';
  document.getElementById('loanInterestDay').value=l.interestDay||'';
  {const a=document.getElementById('loanFirstIDate'),b=document.getElementById('loanFirstPDate'),c=document.getElementById('loanPrincipalDay');if(a)a.value=l.firstIDate||'';if(b)b.value=l.firstPDate||'';if(c)c.value=l.pDayM||'';const m=document.getElementById('loanMatDate');if(m)m.value=l.matDate||'';renderLoanAutoPaySelect(l.autoPay);const di=document.getElementById('loanDayIncl');if(di)di.checked=!!l.dayIncl;}
  document.getElementById('loanNote').value=l.note||'';
  formRateChanges=(l.rateChanges||[]).map(c=>({date:c.date,rate:c.rate}));renderRateChgList();
  document.getElementById('loanDisburseWrap').style.display='none';
  document.getElementById('loanSaveBtn').textContent='Cập nhật khoản vay';
  toggleLoanForm(true);setLoanType(l.type||'consumer');
  document.getElementById('addLoanForm').scrollIntoView({behavior:'smooth',block:'start'});
}
function dueBadge(kind,d,amount){
  const diff=daysBetween(todayStr(),d.due);
  const shift=d.nominal&&d.nominal!==d.due?' • dời từ '+dmy(d.nominal):'';
  const amt=amount!=null?' '+fmtShort(amount)+' VND':'';
  if(diff<0)return '<span class="loan-badge overdue">'+kind+amt+': quá hạn '+(-diff)+' ngày ('+dmy(d.due)+')</span>';
  if(diff===0)return '<span class="loan-badge overdue">'+kind+amt+': đến hạn hôm nay ('+dmy(d.due)+')</span>';
  return '<span class="loan-badge pending">'+kind+amt+': còn '+diff+' ngày ('+dmy(d.due)+shift+')</span>';
}
function loanScheduleHtml(l){
  const sch=loanSchedule(l);if(!sch.length)return '';
  const paid=loanPaidPrincipal(l),mp=loanMonthlyPrincipal(l),ps=loanPSchedule(l);
  /* v105: gộp lịch lãi và lịch gốc theo ngày (2 lịch có thể khác ngày) */
  const byD={};const at=s=>byD[s.due]=byD[s.due]||{s,i:null,p:null};
  sch.forEach((s,j)=>{at(s).i=j+1;});
  if(l.type==='consumer')ps.forEach((s,j)=>{at(s).p=j+1;});else at(sch[sch.length-1]).p=sch.length;
  const rows=Object.keys(byD).sort().map((d,ix)=>{
    const r=byD[d],s=r.s;let g='—';
    if(r.p){const k=r.p;
      if(l.type==='consumer'){const need=cumPrincipal(l,k)-cumPrincipal(l,k-1);const covered=Math.min(need,Math.max(0,paid-cumPrincipal(l,k-1)));g=covered>=need?'<span style="color:var(--green)">✓ đã trả</span>':(covered>0?'còn '+fmtShort(need-covered):fmtShort(need));}
      else g=l.balance>0?fmtShort(l.balance):'<span style="color:var(--green)">✓</span>';}
    /* v113: kỳ chưa trả hiện kèm tiền lãi dự tính */
    const iAmt=r.i&&r.i>(l.iPaid||0)&&l.status!=='closed'?loanPeriodInterest(l,r.i-1).amount:0;
    const iCell=r.i?(r.i<=(l.iPaid||0)?'<span style="color:var(--green)">✓</span>':'chưa'+(iAmt?' <small style="color:var(--sub)">≈'+fmtShort(iAmt)+'</small>':'')+(s.due<=todayStr()&&l.status!=='closed'?' <button type="button" class="ls-paid" onclick="openLoanDuePay('+l.id+',\''+s.due+'\')">Đã trả</button>':'')):'—';
    return '<tr><td>'+(ix+1)+'</td><td>'+dmy(s.due)+(s.due!==s.nominal?'<span class="shift">*</span>':'')+'</td><td>'+g+'</td><td>'+iCell+'</td></tr>';
  }).join('');
  return '<div class="loan-sched" id="loanSched_'+l.id+'" style="display:none;"><table><tr><th>Kỳ</th><th>Ngày trả</th><th>Gốc</th><th>Lãi</th></tr>'+rows+'</table>'+
    '<div class="loan-hint" style="margin-top:6px;">* Ngày đã dời do trùng Thứ 7, Chủ nhật hoặc ngày lễ.'+(l.type==='consumer'?' Gốc mỗi kỳ: '+fmt(mp)+'.':'')+'</div></div>';
}
/* v132: các lần tự bấm "Đã trả" có thể bấm nhầm – kỳ chưa tới ngày thu mà đã đánh dấu, hoặc vừa ghi trong 7 ngày qua – kèm nút Hoàn tác.
   Lịch sử xếp mới nhất trước nên lần đầu tiên phủ các kỳ cuối cùng đã trả (iPaid), lần kế phủ các kỳ trước đó. */
function loanRecentPays(){
  const today=todayStr(),wk=Date.now()-7*864e5,mo=addDays(today,-31),out=[];
  loans.forEach(l=>{const sch=loanSchedule(l);let end=l.iPaid||0;
    (l.history||[]).forEach(h=>{
      const n=histICount(h),ps=n>0?sch.slice(Math.max(0,end-n),end):[];end=Math.max(0,end-n);
      const last=ps[ps.length-1],at=!h.auto&&/^h\d{13}/.test(String(h.id))?+String(h.id).slice(1,14):0;
      if((last&&last.due>=mo)||at>wk)out.push({l,h,first:ps[0],last});
    });
    /* kỳ gần đây đang coi là đã trả nhưng không có lần ghi nào (vd. số kỳ đã trả nhập lúc thêm khoản vay) */
    const s=end>0&&sch[end-1];if(s&&s.due>=mo)out.push({l,h:null,first:s,last:s,idx:end});
  });
  return out;
}
/* Hoàn tác từ một kỳ: bỏ lần trả đó và mọi lần trả lãi của các kỳ SAU nó, để kỳ được chọn hiện lại đúng là "chưa trả" */
function undoLoanFrom(loanId,hid){
  const l=loans.find(x=>x.id===loanId);if(!l)return;
  const hs=l.history||[],k=hid?hs.findIndex(x=>String(x.id)===String(hid)):hs.length;if(k<0)return;
  const cur=hid?hs[k]:null;
  const list=hs.filter((h,i)=>i===k||(i<k&&histICount(h)>0&&(!cur||histICount(cur)>0)));
  const wal=list.filter(h=>!h.external).reduce((s,h)=>s+(h.principal||0)+(h.interest||0),0);
  if(!confirm('Hoàn tác '+(list.length>1?list.length+' lần trả':'lần trả này')+' của "'+l.name+'"?'+(list.length>1||(!hid&&list.length)?' Gồm cả các kỳ sau kỳ bạn chọn.':'')+(wal?' Hoàn '+fmt(wal)+' vào ví.':' Số dư ví giữ nguyên.')))return;
  list.forEach(h=>{setHistTx(l,h,'Trả nợ gốc vay','txP',0,h.date);setHistTx(l,h,'Trả lãi vay','txI',0,h.date);l.iPaid=Math.max(0,(l.iPaid||0)-histICount(h));});
  l.history=hs.filter(h=>!list.includes(h));
  if(!hid)l.iPaid=Math.max(0,(l.iPaid||0)-1);
  recalcLoan(l);const held=loanHoldCheck(l);
  saveAll();renderLoans();renderHome();renderHistory(true);
  showMiniToast('✓ Đã hoàn tác · '+l.name+(held?' · kỳ quá hạn hiện lại là chưa trả':''));
}
function loanRecentHtml(){
  const r=loanRecentPays();if(!r.length)return '';
  return '<div class="ls-undo-box" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--line,rgba(128,128,128,.35))"><button type="button" class="ls-undo-tog" aria-expanded="'+loanRecentOpen+'" onclick="loanRecentOpen=!loanRecentOpen;renderLoans()"><span>Đã ghi nhận trả gần đây ('+r.length+')</span><span>'+(loanRecentOpen?'▴':'▾')+'</span></button>'+
    (!loanRecentOpen?'</div>':'<div class="loan-hint" style="margin:2px 0 4px;">Bấm Hoàn tác ở kỳ nào thì kỳ đó và các kỳ sau của khoản vay về lại "chưa trả".</div>'+
    r.map(x=>'<div class="ls-undo-row" style="display:flex;align-items:center;gap:10px;padding:8px 0"><div style="flex:1;min-width:0;font-size:13.5px"><b>'+escH(x.l.name)+'</b><div style="color:var(--sub)">'+
      (x.last?'Kỳ '+(x.first!==x.last?dmy(x.first.nominal)+' đến ':'')+dmy(x.last.nominal):'Ngày trả '+dmy(x.h.date))+(x.h?(x.h.principal?' · gốc '+fmtShort(x.h.principal):'')+(x.h.interest?' · lãi '+fmtShort(x.h.interest):'')+(x.h.auto?' · app tự đánh dấu':''):' · đã đánh dấu trả')+'</div></div>'+
      '<button type="button" class="ls-undo" style="flex:none;min-height:36px;padding:6px 14px;border-radius:999px;border:1px solid var(--red);background:transparent;color:var(--red);font-weight:700;font-family:inherit;font-size:13px" onclick="undoLoanFrom('+x.l.id+',\''+(x.h?x.h.id:'')+'\')">Hoàn tác</button></div>').join('')+'</div>');
}
var loanRecentOpen=false; /* v146: danh sách kỳ đã trả thu lại, bấm mới mở */
/* v122: các thẻ khoản vay đang mở "Xem chi tiết" (giữ nguyên khi vẽ lại) */
const loanOpen=new Set();
function renderLoans(){
  loansCatchUp();
  const active=loans.filter(l=>l.status!=='closed');
  document.getElementById('loanTotalLine').textContent=fmt(active.reduce((s,l)=>s+l.balance,0));
  const ms=loanNextSummary(),today=todayStr();
  document.getElementById('loanMonthBox').innerHTML=loans.length?
    '<div class="ls-grid"><div><span>Tổng gốc kỳ tiếp theo</span><b>'+fmt(ms.p)+'</b></div>'+
    '<div><span>Tổng lãi kỳ tiếp theo</span><b>'+fmt(ms.i)+'</b></div></div>'+
    '<div class="ls-total"><span>Tổng gốc lãi phải trả kỳ tiếp theo</span><b>'+fmt(ms.p+ms.i)+'</b></div>'+
    (ms.rows.length?'<div class="ls-rows">'+ms.rows.map(r=>'<div class="ls-row'+(r.date<today?' od':'')+'"><span class="d">'+dmy(r.nominal||r.date)+(r.nominal&&r.nominal!==r.date?'<small style="display:block;font-weight:400;opacity:.75">thu '+dmy(r.date).slice(0,5)+'</small>':'')+(r.date<today?' ⚠':'')+'</span><span class="n">'+r.name+'</span><span class="v">'+(r.p?'Gốc '+fmtShort(r.p):'')+(r.p&&r.i?' • ':'')+(r.i?'Lãi '+fmtShort(r.i):'')+'</span><button type="button" class="ls-paid" onclick="openLoanDuePay('+r.id+',\''+r.date+'\')">Đã trả</button></div>').join('')+'</div>':'<div class="loan-hint" style="margin:8px 0 0;">Không có khoản gốc, lãi nào đến hạn trong 1 tháng tới.</div>')+
    '<div class="loan-hint" style="margin:8px 0 0;">Chỉ hiện kỳ trả gần nhất đến hạn trong 1 tháng tới'+(ms.overdue?', kèm các khoản quá hạn (⚠)':'')+'. Lãi là số ước tính theo dư nợ hiện tại.</div>'+loanRecentHtml():'';
  const list=document.getElementById('loanList');
  if(!loans.length){list.innerHTML='<div class="empty">Chưa có khoản vay ngân hàng nào. Thêm khoản vay thấu chi hoặc vay tiêu dùng để theo dõi dư nợ và lịch trả nợ.</div>';return;}
  const firstDue=l=>{const a=nextPrincipalDue(l),b=nextInterestDue(l);return [a&&a.due,b&&b.due].filter(Boolean).sort()[0]||'9999';};
  const sorted=loans.slice().sort((a,b)=>{if(a.status!==b.status)return a.status==='active'?-1:1;return firstDue(a).localeCompare(firstDue(b));});
  const walletOpts=()=>getCashWallets().map(x=>'<option value="'+x.id+'">'+x.name+' ('+fmt(x.balance)+')</option>').join('')||'<option value="">Chưa có ví</option>';
  list.innerHTML=sorted.map(l=>{
    const paid=loanPaidPrincipal(l);
    const pctPaid=l.principal>0?Math.min(100,Math.round(paid/l.principal*100)):0;
    const np=nextPrincipalDue(l),ni=nextInterestDue(l);
    const incomplete=!l.termMonths||!l.startDate;
    let badges='';
    if(l.status==='closed')badges='<span class="loan-badge closed">Đã tất toán</span>';
    else if(incomplete)badges='<span class="loan-badge overdue">Thiếu kỳ hạn vay — bấm "Sửa khoản vay" để bổ sung</span>';
    else{
      const od=loanDueUntil(l,addDays(todayStr(),-1));
      const odK=Object.values(od.items).filter(x=>x.p>0).length;
      const pKind=l.type==='overdraft'?'Trả gốc cuối kỳ':(np&&np.due<todayStr()&&odK>1?'Trả gốc '+odK+' kỳ':'Trả gốc kỳ '+(np?np.idx:''));
      const pAmt=np&&np.due<todayStr()&&od.p>0?od.p:(np?np.amount:0);
      const iKind=ni&&ni.due<todayStr()&&od.iCount>1?'Trả lãi '+od.iCount+' kỳ':'Trả lãi';
      const iAmt=ni&&ni.due<todayStr()&&od.i>0?od.i:(ni?ni.amount:0);
      badges='<div class="loan-due">'+
        (np?dueBadge(pKind,np,pAmt):'')+
        (ni&&ni.due<=loanPayLimit()?dueBadge(iKind,ni,iAmt):'')+'</div>';
    }
    let prepaid='';
    if(l.type==='consumer'&&np&&l.status!=='closed'){
      const today=todayStr();const dueNow=loanPSchedule(l).filter(s=>s.due<=today).length;
      if(np.idx-1>dueNow&&np.idx-1>0)prepaid='<div class="loan-hint" style="margin-top:6px;color:var(--green)">Đã trả gốc trước '+(np.idx-1-dueNow)+' kỳ — kỳ gốc tiếp theo: '+dmy(np.due)+'</div>';
    }
    let payBox='';
    if(l.status!=='closed'){
      const nextD=[np&&np.due,ni&&ni.due].filter(Boolean).sort()[0]||todayStr();
      const dd=loanDueUntil(l,nextD>todayStr()&&nextD<=loanPayLimit()?nextD:todayStr()); /* v132: kỳ còn hơn 1 tháng thì không điền sẵn */
      const preP=dd.p,preI=dd.i;
      const iLbl=dd.iCount>1?' — '+dd.iCount+' kỳ lãi chưa trả, tự tính theo dư nợ, có thể sửa':(ni&&ni.due>loanPayLimit()?' — chưa có kỳ lãi nào đến hạn trong 1 tháng tới':ni?' — kỳ '+ni.idx+': '+ni.days+' ngày'+(ni.segs&&ni.segs.length>1?' (có đổi lãi suất giữa kỳ)':'')+', tự tính theo dư nợ, có thể sửa':'');
      payBox='<div class="loan-pay-box" id="loanPayBox_'+l.id+'" style="display:none;">'+
        '<div class="field"><label>Ngày trả</label><input type="date" id="loanPayDate_'+l.id+'" value="'+todayStr()+'"></div>'+
        '<div class="field"><label>Trả nợ gốc (VND)'+(l.type==='consumer'?' — trả nhiều hơn sẽ lùi lịch trả gốc':'')+'</label><input type="tel" inputmode="numeric" id="loanPayPrincipal_'+l.id+'" value="'+(preP?fmtShort(preP):'')+'" placeholder="0" oninput="fmtInput(this)"></div>'+
        '<div class="field"><label>Trả lãi (VND)'+iLbl+'</label><input type="tel" inputmode="numeric" id="loanPayInterest_'+l.id+'" value="'+(preI?fmtShort(preI):'')+'" placeholder="0" oninput="fmtInput(this)"></div>'+
        '<label class="nocf-row" style="margin:0 0 10px"><input type="checkbox" id="loanPayNoCf_'+l.id+'"><span><b>Không tính tiền lãi vào chi phí</b><small>Vẫn trừ ví, chỉ không cộng tiền lãi vào tổng chi, báo cáo.</small></span></label>'+
        '<div class="field"><label>Trả từ</label><select id="loanPayWallet_'+l.id+'">'+walletOpts().replace('<option value="">Chưa có ví</option>','')+EXT_OPT+'</select></div>'+
        '<button class="save-btn" style="margin-top:4px;" onclick="submitLoanPayment('+l.id+')">Xác nhận đã trả</button>'+
        '</div>';
    }
    const histRows=(l.history||[]).map((h,hi)=>'<div class="loan-hist-row'+(hi>=3?' lh-x':'')+'"><span>'+dmy(h.date)+'</span><span class="lh-txt">Gốc '+fmtShort(h.principal)+' VND • Lãi '+fmtShort(h.interest)+' VND'+(h.auto?' <span class="fam-tag">'+(h.markOnly?'tự đánh dấu khi đến hạn':'tự trừ ví khi đến hạn')+'</span>':h.markOnly?' <span class="fam-tag">chỉ đánh dấu đã trả</span>':h.external?' <span class="fam-tag">người khác trả</span>':'')+(h.txI&&(txs.find(x=>x.id===h.txI)||{}).noCF?' <span class="fam-tag">lãi không tính chi phí</span>':'')+'</span><button class="icon-btn" style="color:var(--blue)" onclick="toggleHistEdit(\''+h.id+'\')">✎</button><button class="icon-btn" style="color:var(--sub)" onclick="deleteLoanHist('+l.id+',\''+h.id+'\')">✕</button></div>'+
      '<div class="loan-hist-edit'+(hi>=3?' lh-x':'')+'" id="lhe_'+h.id+'"><input type="date" id="lhd_'+h.id+'" value="'+h.date+'"><input type="tel" inputmode="numeric" id="lhp_'+h.id+'" placeholder="Trả gốc" value="'+fmtShort(h.principal)+'" oninput="fmtInput(this)"><input type="tel" inputmode="numeric" id="lhi_'+h.id+'" placeholder="Trả lãi" value="'+fmtShort(h.interest)+'" oninput="fmtInput(this)"><button onclick="saveLoanHist('+l.id+',\''+h.id+'\')">Lưu</button><button style="background:#3a342d;color:var(--text)" onclick="toggleHistEdit(\''+h.id+'\')">Huỷ</button></div>').join('');
    /* v122: thẻ gọn – vài dòng tóm tắt + "Kỳ tới"; chi tiết (số liệu, lịch sử, lịch trả nợ, sửa/xoá) nằm trong "Xem chi tiết" */
    const nHist=(l.history||[]).length,open=loanOpen.has(String(l.id));
    let nextHtml='';
    if(l.status!=='closed'&&!incomplete){
      const nd=[np&&np.due,ni&&ni.due].filter(Boolean).sort()[0];
      if(nd&&nd>loanPayLimit())nextHtml='<div class="ld-next"><span class="t">✓ Không có kỳ nào đến hạn trong 1 tháng tới<small>kỳ sau '+dmy(nd)+'</small></span></div>';
      else if(nd){const diff=daysBetween(todayStr(),nd),dd=loanDueUntil(l,diff<0?addDays(todayStr(),-1):nd); /* quá hạn: cộng mọi kỳ chưa trả đến hôm qua */
        const nom=(np&&np.due===nd&&np.nominal)||(ni&&ni.due===nd&&ni.nominal)||nd; /* ngày theo hợp đồng; ngày thu thực tế có thể dời do lễ/T7/CN */
        if(dd.p||dd.i)nextHtml='<div class="ld-next'+(diff<0?' od':'')+'"><span class="t">'+(diff<0?'Chưa trả từ':'Kỳ tới')+' <b>'+dmy(nom).slice(0,5)+'</b>: '+(dd.p?'gốc <b>'+fmtShort(dd.p)+'</b>':'')+(dd.p&&dd.i?' · ':'')+(dd.i?'lãi <b>'+fmtShort(dd.i)+'</b>':'')+
          '<small>'+(diff<0?'⚠ quá hạn '+(-diff)+' ngày':diff===0?'đến hạn hôm nay':'còn '+diff+' ngày')+(nom!==nd?' · thu '+dmy(nd).slice(0,5):'')+' · tổng '+fmtShort(dd.p+dd.i)+' VND</small></span></div>';}
    }
    return '<div class="loan-item'+(open?' ld-open':'')+'" id="loanItem_'+l.id+'">'+
      '<div class="loan-top"><div><div class="loan-name">'+pfEsc(l.name)+' <span class="loan-type-chip">'+(LOAN_TYPES[l.type]||'')+'</span></div><div class="loan-bank">'+(l.bankName?l.bankName+' • ':'')+(l.termMonths?l.termMonths+' tháng • đáo hạn '+dmy(loanMaturity(l)):'')+'</div></div><div class="loan-bal">'+fmt(l.balance)+'<div style="font-size:11px;font-weight:500;color:var(--sub);">dư nợ</div></div></div>'+
      '<div class="bar-bg" style="margin-top:8px;"><div class="bar-fill" style="width:'+pctPaid+'%;background:var(--blue)"></div></div>'+
      '<div class="ld-sum"><span>Đã trả gốc <b>'+pctPaid+'%</b> · lãi suất <b>'+loanRateAt(l,todayStr())+'%</b>/năm</span>'+(l.type==='consumer'?'<span>Gốc/tháng <b>'+fmtShort(loanMonthlyPrincipal(l))+'</b></span>':'')+'</div>'+
      (l.status==='closed'||incomplete?badges:nextHtml)+
      '<div class="ld-acts"><button type="button" class="ld-tog" aria-expanded="'+open+'" onclick="toggleLoanMore('+l.id+')">'+(open?'Thu gọn ▴':'Xem chi tiết ▾')+'</button>'+(l.status!=='closed'?'<button type="button" class="ld-pay" onclick="toggleLoanPayBox('+l.id+')">Ghi nhận trả nợ</button>':'')+'</div>'+
      '<div class="ld-more">'+
      '<div class="loan-grid"><div><span>Số tiền vay ban đầu</span><b>'+fmt(l.principal)+'</b></div><div><span>Đã trả nợ gốc</span><b>'+fmt(paid)+' ('+pctPaid+'%)</b></div>'+
      '<div><span>Lãi suất hiện tại</span><b>'+loanRateAt(l,todayStr())+'%/năm</b></div><div><span>'+(l.type==='consumer'?'Gốc mỗi tháng':'Ngày trả lãi')+'</span><b>'+(l.type==='consumer'?fmt(loanMonthlyPrincipal(l)):'Ngày '+l.interestDay+' hàng tháng')+'</b></div>'+loanAccruedHtml(l)+'</div>'+
      loanRateHistHtml(l)+(l.status==='closed'||incomplete?'':badges)+prepaid+
      (l.note?'<div class="debt-sub" style="margin-top:6px;">'+pfEsc(l.note)+'</div>':'')+
      (histRows?'<div class="ld-hist-h">Lịch sử trả nợ ('+nHist+' lần)</div><div class="lh-box" id="lhBox_'+l.id+'">'+histRows+(nHist>3?'<button type="button" class="lh-all" onclick="this.parentNode.classList.add(\'all\');this.remove()">Xem cả '+nHist+' lần trả</button>':'')+'</div>':'')+
      '<div class="loan-actions">'+(incomplete?'':'<button onclick="toggleLoanSched('+l.id+')">Lịch trả nợ</button>')+''+(l.status!=='closed'?'<button onclick="openLoanRateChange('+l.id+')">Đổi lãi suất</button>':'')+'<button onclick="openEditLoan('+l.id+')">Sửa khoản vay</button><button onclick="deleteLoan('+l.id+')">Xoá khoản vay</button></div>'+
      (incomplete?'':loanScheduleHtml(l))+
      '</div>'+payBox+
      '</div>';
  }).join('');
}
function toggleLoanPayBox(id){const box=document.getElementById('loanPayBox_'+id);if(!box)return;const show=box.style.display==='none';box.style.display=show?'block':'none';if(show&&box.scrollIntoView)try{box.scrollIntoView({behavior:'smooth',block:'nearest'});}catch(e){}}
function toggleLoanMore(id){const it=document.getElementById('loanItem_'+id);if(!it)return;const o=it.classList.toggle('ld-open');if(o)loanOpen.add(String(id));else loanOpen.delete(String(id));
  const b=it.querySelector('.ld-tog');if(b){b.textContent=o?'Thu gọn ▴':'Xem chi tiết ▾';b.setAttribute('aria-expanded',String(o));}}
function toggleLoanSched(id){const box=document.getElementById('loanSched_'+id);if(box)box.style.display=box.style.display==='none'?'block':'none';}
function submitLoanPayment(id){
  const l=loans.find(x=>x.id===id);if(!l)return;
  const principal=num('loanPayPrincipal_'+id),interest=num('loanPayInterest_'+id);
  const walletId=document.getElementById('loanPayWallet_'+id).value;setLastPaySrc(walletId);
  const date=document.getElementById('loanPayDate_'+id).value||todayStr();
  if(principal<=0&&interest<=0){alert('Vui lòng nhập số tiền trả gốc hoặc lãi');return;}
  if(principal>l.balance){alert('Số tiền trả gốc lớn hơn dư nợ còn lại ('+fmt(l.balance)+')');return;}
  if(!walletId){alert('Vui lòng chọn ví trả nợ');return;}
  /* v132: không cho trả trước kỳ lãi còn hơn 1 tháng mới đến hạn (trừ khi tất toán cả khoản vay) */
  const ni=nextInterestDue(l);
  if(interest>0&&principal<l.balance&&ni&&ni.due>loanPayLimit()){alert('Kỳ lãi tiếp theo đến '+dmy(ni.due)+' mới đến hạn, còn hơn 1 tháng nên chưa ghi nhận trả lãi được. Nếu chỉ trả bớt gốc, hãy để trống ô tiền lãi.');return;}
  if(!payLoanCore(l,principal,interest,walletId,date))return;
  const nc=document.getElementById('loanPayNoCf_'+id);
  if(nc&&nc.checked){const h=l.history[0],t=h&&txs.find(x=>x.id===h.txI);if(t)t.noCF=true;}
  saveAll();renderLoans();renderHome();
}
const EXT_PAY='__ext',MARK_PAY='__mark';
const EXT_OPT='<option value="__ext">👥 Người khác đã trả (không trừ ví)</option>';
const MARK_OPT='<option value="__mark">✓ Đã trả rồi – chỉ đánh dấu (không trừ ví, không tạo giao dịch)</option>';
/* v109: nút "Đã trả" ở ô Tổng gốc lãi kỳ tiếp theo – ghi nhận nhanh các khoản gốc/lãi đến hạn tới ngày `date` của khoản vay */
function openLoanDuePay(id,date){
  const l=loans.find(x=>x.id===id);if(!l)return;
  if(date>loanPayLimit()){alert('Kỳ '+dmy(date)+' còn hơn 1 tháng mới đến hạn nên chưa ghi nhận trả được.');return;}
  const d=loanDueUntil(l,date);
  const opts=getCashWallets().map(x=>'<option value="'+x.id+'">'+escH(x.name)+' ('+fmt(x.balance)+')</option>').join('')+EXT_OPT+MARK_OPT;
  openModal('<h3>Đã trả kỳ '+dmy(date)+'</h3><div class="we-form">'+
    '<label>Khoản vay</label><div class="we-in" style="opacity:.8">'+escH(l.name)+'</div>'+
    '<label>Ngày trả</label><input id="ldpDate" class="we-in" type="date" value="'+(date<todayStr()?date:todayStr())+'">'+
    '<label>Tiền gốc (VND)</label><input id="ldpP" class="we-in" type="tel" inputmode="numeric" value="'+(d.p?fmtShort(d.p):'')+'" placeholder="0" oninput="fmtInput(this)">'+
    '<label>Tiền lãi (VND)'+(d.iCount>1?' – '+d.iCount+' kỳ lãi':'')+'</label><input id="ldpI" class="we-in" type="tel" inputmode="numeric" value="'+(d.i?fmtShort(d.i):'')+'" placeholder="0" oninput="fmtInput(this)">'+
    '<label>Trả từ</label><select id="ldpW" class="we-in">'+opts+'</select>'+
    '<div class="we-hint">Số tiền tự điền theo lịch, sửa lại cho đúng số ngân hàng đã thu. Nếu bạn đã tự ghi giao dịch trả nợ ở màn Thêm thì chọn <b>"Đã trả rồi – chỉ đánh dấu"</b> để không bị trừ ví hai lần.</div>'+
    '</div><div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="saveLoanDuePay('+id+',\''+date+'\')">Xác nhận đã trả</button></div>');
  const sel=document.getElementById('ldpW'),last=lastPaySrc();if(sel&&last&&[...sel.options].some(o=>o.value===last))sel.value=last;
}
function saveLoanDuePay(id,date){
  const l=loans.find(x=>x.id===id);if(!l)return closeAppModal();
  const p=num('ldpP'),i=num('ldpI'),w=document.getElementById('ldpW').value,pd=document.getElementById('ldpDate').value||todayStr();
  if(p<=0&&i<=0){alert('Vui lòng nhập tiền gốc hoặc tiền lãi đã trả');return;}
  if(p>l.balance){alert('Tiền gốc lớn hơn dư nợ còn lại ('+fmt(l.balance)+')');return;}
  if(!w){alert('Vui lòng chọn nguồn trả');return;}
  setLastPaySrc(w);
  if(!payLoanCore(l,p,i,w,pd,date))return;
  saveAll();closeAppModal();renderLoans();renderHome();try{renderHistory();}catch(e){}
  showMiniToast('✓ Đã ghi nhận trả kỳ '+dmy(date)+' · '+l.name);
}
function lastPaySrc(){try{return localStorage.getItem('tc_last_paysrc')||'';}catch(e){return '';}}
function setLastPaySrc(v){try{localStorage.setItem('tc_last_paysrc',v);}catch(e){}}
function payLoanCore(l,principal,interest,walletId,date,coverUntil){
  const mark=walletId===MARK_PAY,ext=walletId===EXT_PAY||mark;
  const w=ext?null:wallets.find(x=>String(x.id)===String(walletId));if(!ext&&!w)return false;
  if(w)w.balance-=principal+interest;
  const hid='h'+Date.now()+Math.floor(Math.random()*1000);
  const sch=loanSchedule(l),ip=l.iPaid||0;let iCount=0;
  if(interest>0){iCount=1;const lim=coverUntil||(ip<sch.length&&sch[ip].due>date?sch[ip].due:date);for(let j=ip+1;j<sch.length&&sch[j].due<=lim;j++)iCount++;iCount=Math.min(iCount,Math.max(1,sch.length-ip));}
  const h={id:hid,date,principal,interest,walletId:ext?null:walletId,iCount,txP:null,txI:null};
  if(ext)h.external=true;if(mark)h.markOnly=true;
  if(principal>0&&!ext){h.txP=Date.now()+Math.random();txs.unshift({id:h.txP,type:'chi',amount:principal,group:'Khác',item:'Trả nợ gốc vay',icon:'khac',accent:'#7c8b98',bg:'#e7e9ee',walletId,note:'Trả gốc: '+l.name,date,time:nowTime(),loanId:l.id,loanHistId:hid});}
  if(interest>0&&ext){l.iPaid=Math.min(sch.length,ip+iCount);}
  if(interest>0&&!ext){h.txI=Date.now()+Math.random()+1;txs.unshift({id:h.txI,type:'chi',amount:interest,group:'Ngân hàng',item:'Trả lãi vay',icon:'e:'+itemEmoji('chi','Ngân hàng','Trả lãi vay'),accent:'#0a4f8c',bg:itemTint('chi','Ngân hàng','Trả lãi vay'),walletId,note:'Trả lãi: '+l.name,date,time:nowTime(),loanId:l.id,loanHistId:hid});l.iPaid=Math.min(sch.length,ip+iCount);}
  l.history=l.history||[];l.history.unshift(h);
  recalcLoan(l);
  delete l.acHold;
  return true;
}
function fmtInput(el){const d=el.value.replace(/\D/g,'');el.value=d?Number(d).toLocaleString('vi-VN'):'';}
function toggleHistEdit(hid){const e=document.getElementById('lhe_'+hid);if(e)e.style.display=e.style.display==='block'?'none':'block';}
function findHistTx(l,h,item,txKey){
  if(h[txKey])return txs.find(t=>t.id===h[txKey]);
  return txs.find(t=>t.loanId===l.id&&t.item===item&&t.date===h.date&&!t.loanHistId&&t.amount===(item==='Trả nợ gốc vay'?h.principal:h.interest));
}
function setHistTx(l,h,item,txKey,amount,date){
  if(h.external)return; // người khác trả: không có giao dịch ví
  let t=findHistTx(l,h,item,txKey);
  const w=wallets.find(x=>String(x.id)===String(h.walletId));
  if(t){if(w)w.balance+=t.amount;
    if(amount>0){t.amount=amount;t.date=date;t.loanHistId=h.id;h[txKey]=t.id;if(w)w.balance-=amount;}
    else{txs=txs.filter(x=>x!==t);h[txKey]=null;}}
  else if(amount>0){const id=Date.now()+Math.random()+(txKey==='txI'?1:0);const isI=txKey==='txI';txs.unshift({id,type:'chi',amount,group:isI?'Ngân hàng':'Khác',item,icon:isI?'e:'+itemEmoji('chi','Ngân hàng','Trả lãi vay'):'khac',accent:isI?'#0a4f8c':'#7c8b98',bg:isI?itemTint('chi','Ngân hàng','Trả lãi vay'):'#e7e9ee',walletId:h.walletId,note:(txKey==='txP'?'Trả gốc: ':'Trả lãi: ')+l.name,date,time:nowTime(),loanId:l.id,loanHistId:h.id});h[txKey]=id;if(w)w.balance-=amount;}
}
function histICount(h){if(h.iCount!=null)return h.iCount;if(h.iPeriod!==undefined)return h.iPeriod?1:0;return h.interest>0?1:0;}
function saveLoanHist(loanId,hid){
  const l=loans.find(x=>x.id===loanId);if(!l)return;const h=(l.history||[]).find(x=>String(x.id)===String(hid));if(!h)return;
  const date=document.getElementById('lhd_'+hid).value||h.date;
  const p=num('lhp_'+hid),i=num('lhi_'+hid);
  if(p<=0&&i<=0){alert('Số tiền trả gốc hoặc lãi phải lớn hơn 0. Muốn huỷ lần trả này hãy bấm ✕.');return;}
  applyLoanHist(l,h,p,i,date);
  saveAll();renderLoans();renderHome();
}
/* Ghi lại 1 lần trả nợ (gốc p, lãi i) và đồng bộ giao dịch ví + số kỳ lãi đã trả */
function applyLoanHist(l,h,p,i,date){
  setHistTx(l,h,'Trả nợ gốc vay','txP',p,date);setHistTx(l,h,'Trả lãi vay','txI',i,date);
  const cnt=histICount(h);
  if(cnt>0&&i<=0){l.iPaid=Math.max(0,(l.iPaid||0)-cnt);h.iCount=0;}
  else if(cnt===0&&i>0){l.iPaid=Math.min(loanSchedule(l).length,(l.iPaid||0)+1);h.iCount=1;}
  else h.iCount=cnt;
  delete h.iPeriod;h.principal=p;h.interest=i;h.date=date;
  recalcLoan(l);
  if(cnt>0&&i<=0)loanHoldCheck(l);
}
/* v132: lần trả nợ "chỉ đánh dấu" / "người khác trả" không có giao dịch ví, nên Lịch sử giao dịch hiện thêm dòng ghi chép riêng
   (type 'loanmark', không nằm trong txs, không cộng vào thu chi) để sửa và xoá được. */
function loanMarkRows(){
  const out=[];
  loans.forEach(l=>(l.history||[]).forEach(h=>{if(h.external)out.push({id:'lm_'+h.id,type:'loanmark',noCF:true,amount:(h.principal||0)+(h.interest||0),p:h.principal||0,i:h.interest||0,
    group:h.interest>0?'Ngân hàng':'Khác',item:h.interest>0?(h.principal>0?'Trả gốc và lãi vay':'Trả lãi vay'):'Trả nợ gốc vay',note:l.name,date:h.date,loanId:l.id,hid:h.id,
    tag:h.auto?'tự đánh dấu khi đến hạn':h.markOnly?'chỉ đánh dấu, không trừ ví':'người khác trả'});}));
  return out;
}
function loanMarkHTML(t){
  const a='('+t.loanId+',\''+t.hid+'\')';
  return '<div class="tx-item tx-loanmark" onclick="if(!event.target.closest(\'button\'))openLoanMarkEdit'+a+'" style="cursor:pointer"><div class="tx-icon" style="'+tintVars('#0a4f8c')+'">'+icon('bank','#1487d8',19)+'</div><div class="tx-info"><div class="cat">'+t.item+' <span class="fam-tag">'+t.tag+'</span></div><div class="note">'+escH(t.note)+'</div></div><div class="tx-amt xfer">'+fmt(t.amount)+'</div>'+
    '<button class="icon-btn" onclick="event.stopPropagation();openLoanMarkEdit'+a+'" aria-label="Sửa">'+icon('khac','#e2c28b',19)+'</button><button class="icon-btn" onclick="event.stopPropagation();deleteLoanHist'+a+'" aria-label="Xoá">'+icon('trash','#e0766c',19)+'</button></div>';
}
function loanUndoBtn(l,h){return '<button class="we-del" onclick="closeAppModal();deleteLoanHist('+l.id+',\''+h.id+'\')">'+icon('trash','#e0766c',17)+' Hoàn tác lần trả này</button>';}
function openLoanMarkEdit(loanId,hid){
  const l=loans.find(x=>x.id===loanId),h=l&&(l.history||[]).find(x=>String(x.id)===String(hid));if(!h)return;
  openModal('<h3>Sửa lần trả nợ vay</h3><div class="we-form">'+
    '<label>Khoản vay</label><div class="we-in" style="opacity:.8">'+escH(l.name)+'</div>'+
    '<label>Ngày trả</label><input id="lmDate" class="we-in" type="date" value="'+h.date+'">'+
    '<label>Tiền gốc (VND)</label><input id="lmP" class="we-in" type="tel" inputmode="numeric" value="'+(h.principal?fmtShort(h.principal):'')+'" placeholder="0" oninput="fmtInput(this)">'+
    '<label>Tiền lãi (VND)</label><input id="lmI" class="we-in" type="tel" inputmode="numeric" value="'+(h.interest?fmtShort(h.interest):'')+'" placeholder="0" oninput="fmtInput(this)">'+
    '<div class="we-hint">Lần trả này không trừ ví. Bấm nhầm thì chọn <b>Hoàn tác lần trả này</b>: kỳ đó về lại "chưa trả".</div>'+
    '</div><div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="saveLoanMarkEdit('+l.id+',\''+h.id+'\')">Lưu</button></div>'+loanUndoBtn(l,h));
}
function saveLoanMarkEdit(loanId,hid){
  const l=loans.find(x=>x.id===loanId),h=l&&(l.history||[]).find(x=>String(x.id)===String(hid));if(!h)return closeAppModal();
  const p=num('lmP'),i=num('lmI'),date=document.getElementById('lmDate').value||h.date;
  if(p<=0&&i<=0){alert('Số tiền phải lớn hơn 0. Muốn huỷ lần trả này hãy bấm "Hoàn tác lần trả này".');return;}
  const max=(l.balance||0)+(h.principal||0);if(p>max){alert('Số tiền trả gốc lớn hơn dư nợ ('+fmt(max)+')');return;}
  applyLoanHist(l,h,p,i,date);
  saveAll();closeAppModal();renderLoans();renderHome();renderHistory(true);
  showMiniToast('✓ Đã lưu');
}
/* Bấm vào giao dịch Trả lãi vay / Trả nợ gốc vay: sửa số tiền, ngày và chọn "Không tính vào chi phí" ngay tại chỗ */
function openLoanTxEdit(t){
  const l=loans.find(x=>x.id===t.loanId);const h=l&&(l.history||[]).find(x=>String(x.id)===String(t.loanHistId));
  if(!l||!h||h.external)return false;
  const isI=t.item==='Trả lãi vay';
  openModal('<h3>'+(isI?'Sửa tiền lãi vay':'Sửa tiền trả gốc vay')+'</h3><div class="we-form">'+
    '<label>Khoản vay</label><div class="we-in" style="opacity:.8">'+escH(l.name)+'</div>'+
    '<label>Ngày trả</label><input id="ltDate" class="we-in" type="date" value="'+h.date+'">'+
    '<label>'+(isI?'Tiền lãi':'Tiền gốc')+' (VND)</label><input id="ltAmt" class="we-in" type="tel" inputmode="numeric" value="'+fmtShort(t.amount)+'" oninput="fmtInput(this)">'+
    '<label class="nocf-row" style="margin:10px 0 0"><input type="checkbox" id="ltNoCf"'+(t.noCF?' checked':'')+'><span><b>Không tính vào chi phí'+(isI?' lãi vay':'')+'</b><small>Vẫn trừ tiền ví và ghi vào lịch sử trả nợ, nhưng không cộng vào tổng chi, báo cáo, ngân sách.</small></span></label>'+
    '<div class="we-hint">Sửa ở đây sẽ cập nhật luôn lịch sử trả nợ của khoản vay'+(isI?'':' và dư nợ')+'.</div>'+
    '</div><div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="saveLoanTxEdit('+t.id+')">Lưu</button></div>'+
    '<button class="we-del" onclick="closeAppModal();showScreen(\'loans\')">'+icon('bank','#c29a5c',17)+' Mở khoản vay</button>'+loanUndoBtn(l,h));
  return true;
}
function saveLoanTxEdit(txId){
  const t=txs.find(x=>x.id===txId);if(!t)return closeAppModal();
  const l=loans.find(x=>x.id===t.loanId),h=l&&(l.history||[]).find(x=>String(x.id)===String(t.loanHistId));if(!h)return closeAppModal();
  const isI=t.item==='Trả lãi vay',amt=num('ltAmt'),date=document.getElementById('ltDate').value||h.date,noCF=document.getElementById('ltNoCf').checked;
  const p=isI?h.principal:amt,i=isI?amt:h.interest;
  if(p<=0&&i<=0){alert('Số tiền phải lớn hơn 0. Muốn huỷ lần trả nợ này hãy xoá giao dịch hoặc bấm ✕ trong lịch sử trả nợ.');return;}
  if(!isI&&amt>(l.balance||0)+(h.principal||0)){alert('Số tiền trả gốc lớn hơn dư nợ ('+fmt((l.balance||0)+(h.principal||0))+')');return;}
  applyLoanHist(l,h,p,i,date);
  const nt=txs.find(x=>x.id===(isI?h.txI:h.txP));if(nt){if(noCF)nt.noCF=true;else delete nt.noCF;}
  saveAll();closeAppModal();renderLoans();renderHome();try{renderHistory();}catch(e){}
  try{if(currentScreen()==='report')renderReport();}catch(e){}
  showMiniToast('✓ Đã lưu'+(noCF?' (không tính vào chi phí)':''));
}
function deleteLoanHist(loanId,hid,silent){
  const l=loans.find(x=>x.id===loanId);if(!l)return;const h=(l.history||[]).find(x=>String(x.id)===String(hid));if(!h)return;
  if(!silent&&!confirm('Hoàn tác lần trả nợ ngày '+dmy(h.date)+' của "'+l.name+'"? '+(h.external?'Kỳ này về lại "chưa trả". Lần trả này không trừ ví nên số dư ví giữ nguyên.':'Số tiền sẽ được hoàn lại vào ví, kỳ này về lại "chưa trả".')))return;
  setHistTx(l,h,'Trả nợ gốc vay','txP',0,h.date);setHistTx(l,h,'Trả lãi vay','txI',0,h.date);
  l.iPaid=Math.max(0,(l.iPaid||0)-histICount(h));
  l.history=l.history.filter(x=>x!==h);
  recalcLoan(l);const held=loanHoldCheck(l);
  saveAll();renderLoans();renderHome();renderHistory(true);
  showMiniToast('✓ Đã hoàn tác lần trả nợ · '+l.name+(held?' · app tạm không tự đánh dấu lại':''));
}
function deleteLoan(id){
  const l=loans.find(x=>x.id===id);if(!l)return;
  if(!confirm('Xoá khoản vay "'+l.name+'"? Giao dịch giải ngân liên quan (nếu có) cũng sẽ bị xoá và trừ lại số dư ví.'))return;
  if(l.disburseTxId){const t=txs.find(x=>x.id===l.disburseTxId);if(t){reverseTxBalance(t);txs=txs.filter(x=>x.id!==l.disburseTxId);}}
  loans=loans.filter(x=>x.id!==id);
  saveAll();renderLoans();renderHome();renderHistory();
}
function repairLoanTxAmounts(){
  let fixed=false;
  txs.forEach(t=>{if(t.loanId&&(t.amount===undefined||t.amount===null||isNaN(t.amount))&&(t.item==='Trả nợ gốc vay'||t.item==='Trả lãi vay'||t.item==='Giải ngân khoản vay')){
    const l=loans.find(x=>x.id===t.loanId);const h=l&&(l.history||[]).find(x=>x.date===t.date);
    t.amount=t.item==='Giải ngân khoản vay'?(l?l.principal:0):(h?(t.item==='Trả nợ gốc vay'?h.principal:h.interest):0);fixed=true;}});
  wallets.forEach(w=>{if(w.balance===null||isNaN(w.balance)){w.balance=0;fixed=true;}});
  loans.forEach(l=>{if(l.v!==2){ensureLoanV2(l);fixed=true;}});
  if(fixed)saveAll();
}
let loanAckPending=[];
function checkLoanPaymentsDue(){
  const t=todayStr();const due=[];loanAckPending=[];
  loans.forEach(ensureLoanV2);
  loans.filter(l=>l.status==='active').forEach(l=>{
    const np=nextPrincipalDue(l),ni=nextInterestDue(l);
    if(np&&np.due<=t&&np.amount>0)due.push(l.name+' – trả gốc '+fmtShort(np.amount)+' VND ('+dmy(np.due)+')');
    /* Đã bấm "Đã đủ tiền trả lãi" cho đúng kỳ này thì không nhắc lại nữa */
    if(ni&&ni.due<=t&&l.interestAck!==ni.due){due.push(l.name+' – trả lãi khoảng '+fmtShort(ni.amount)+' VND ('+dmy(ni.due)+')');loanAckPending.push({id:l.id,due:ni.due});}
  });
  saveAll();
  if(!due.length)return;
  const html='<h3>🏦 Khoản vay đến hạn</h3>'+
    '<div class="rp-list">'+due.map(x=>'<div class="rp-row"><span>'+x+'</span></div>').join('')+'</div>'+
    '<div class="loan-hint" style="margin:8px 0 12px;">Vào mục "Vay ngân hàng" để ghi nhận trả nợ.'+(loanAckPending.length?' Nếu tiền trả lãi đã sẵn sàng (ngân hàng tự thu cuối ngày), bấm "Đã đủ tiền trả lãi" để không nhắc lại kỳ này.':'')+'</div>'+
    '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Đóng</button>'+
    (loanAckPending.length?'<button class="edit-modal-save" onclick="ackLoanInterest()">Đã đủ tiền trả lãi</button>':'<button class="edit-modal-save" onclick="closeAppModal();showScreen(\'loans\')">Mở Vay ngân hàng</button>')+'</div>';
  const show=(n)=>{const m=document.getElementById('appModal');
    if(m&&m.classList.contains('show')&&n>0){setTimeout(()=>show(n-1),1500);return;}/* chờ cửa sổ khác đóng */
    document.getElementById('appModalBody').innerHTML=html;if(m)m.classList.add('show');};
  show(20);
}
function ackLoanInterest(){
  loanAckPending.forEach(a=>{const l=loans.find(x=>x.id===a.id);if(l)l.interestAck=a.due;});
  loanAckPending=[];
  saveAll();closeAppModal();
  try{renderReminders();}catch(e){}
  showMiniToast('✓ Đã ghi nhớ: đủ tiền trả lãi kỳ này');
}

/* ---------- SAVING POINTS / REWARD ---------- */
function addDays(dateStr,days){const p=dateStr.split('-').map(Number);const d=new Date(p[0],p[1]-1,p[2]+days);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function todaysRewardCount(){const today=todayStr();return rewardHistory.filter(h=>h.created_at.slice(0,10)===today&&(h.reward_type==='CHI_TIEU_HOP_LY'||h.reward_type==='SAVING_EXPENSE')).length;}
function nextAchievement(){return ACHIEVEMENTS.find(a=>!userAchievements.find(u=>u.code===a.code));}

function awardBaseLinhThach(t){
  // Mỗi lần ghi chép 1 giao dịch mới = +1 Linh Lực (nền tảng tu luyện)
  const now=new Date(); const today=todayStr();
  t.reward_points=1;
  rewardHistory.unshift({id:Date.now()+Math.random(),transaction_id:t.id,reward_type:'GHI_CHEP',points:1,created_at:now.toISOString()});
  rewardProfile.total_points=(rewardProfile.total_points||0)+1;
  if(!rewardProfile.last_reward_date){rewardProfile.current_streak=1;}
  else if(rewardProfile.last_reward_date===today){/* đã tu luyện hôm nay, streak giữ nguyên */}
  else if(rewardProfile.last_reward_date===addDays(today,-1)){rewardProfile.current_streak=(rewardProfile.current_streak||0)+1;}
  else{rewardProfile.current_streak=1;}
  rewardProfile.last_reward_date=today;
  rewardProfile.longest_streak=Math.max(rewardProfile.longest_streak||0,rewardProfile.current_streak);
  let unlocked=null;
  ACHIEVEMENTS.forEach(a=>{
    const already=userAchievements.find(u=>u.code===a.code);
    if(!already&&rewardProfile.total_points>=a.required){userAchievements.push({code:a.code,unlocked_at:now.toISOString()});unlocked=a;}
  });
  if(document.getElementById('screen-home').classList.contains('active'))renderHome();
  if(document.getElementById('screen-reward').classList.contains('active'))renderReward();
  if(unlocked&&isTuTien())setTimeout(()=>showMilestoneModal(unlocked),350);
}
function awardSavingReward(txId){
  const t=txs.find(x=>x.id===txId);
  if(!t)return;
  if(t.type!=='chi')return; // chỉ áp dụng cho khoản chi
  if(t.reward_status==='REWARDED')return; // đảm bảo idempotent, không x2 lần 2
  if(todaysRewardCount()>=DAILY_REWARD_LIMIT){
    showRewardToast({limitReached:true});
    return;
  }
  const now=new Date();
  const today=todayStr();
  const bonus=t.reward_points||1; // x2: cộng thêm đúng bằng số linh lực đã có
  t.reward_status='REWARDED';t.reward_points=(t.reward_points||1)+bonus;t.rewarded_at=now.toISOString();
  rewardHistory.unshift({id:Date.now()+Math.random(),transaction_id:t.id,reward_type:'CHI_TIEU_HOP_LY',points:bonus,created_at:now.toISOString()});
  rewardProfile.total_points=(rewardProfile.total_points||0)+bonus;

  // Cập nhật streak theo ngày (logic mục 13)
  if(!rewardProfile.last_reward_date){
    rewardProfile.current_streak=1;
  }else if(rewardProfile.last_reward_date===today){
    // đã có giao dịch hôm nay rồi, streak không đổi
  }else if(rewardProfile.last_reward_date===addDays(today,-1)){
    rewardProfile.current_streak=(rewardProfile.current_streak||0)+1;
  }else{
    rewardProfile.current_streak=1;
  }
  rewardProfile.last_reward_date=today;
  rewardProfile.longest_streak=Math.max(rewardProfile.longest_streak||0,rewardProfile.current_streak);

  // Kiểm tra mở khoá thành tích
  let unlocked=null;
  ACHIEVEMENTS.forEach(a=>{
    const already=userAchievements.find(u=>u.code===a.code);
    if(!already&&rewardProfile.total_points>=a.required){
      userAchievements.push({code:a.code,unlocked_at:now.toISOString()});
      unlocked=a;
    }
  });

  saveAll();
  if(document.getElementById('screen-home').classList.contains('active'))renderHome();
  if(document.getElementById('screen-history').classList.contains('active'))renderHistory();
  if(document.getElementById('screen-reward').classList.contains('active'))renderReward();
  showRewardToast({points:bonus,total:t.reward_points,streak:rewardProfile.current_streak,achievement:unlocked});
  if(unlocked)setTimeout(()=>showMilestoneModal(unlocked),350);
}

function showRewardToast(opt){
  if(!isTuTien()&&(!opt.custom||/Linh Lực/.test(opt.custom)))return; /* v119: không còn thông báo điểm "Linh Lực" */
  const el=document.getElementById('rwToast');
  if(opt.custom){el.innerHTML='<div class="rw-toast-line">'+opt.custom+'</div>';}
  else if(opt.limitReached){
    el.innerHTML='<div class="rw-toast-line">🎯 Bạn đã đạt giới hạn x2 hôm nay</div><div class="rw-toast-sub">'+DAILY_REWARD_LIMIT+'/'+DAILY_REWARD_LIMIT+' lượt x2 Linh Lực hôm nay</div>';
  }else{
    let html='<div class="rw-toast-line">✨ Chi tiêu hợp lý! x2 → <b>'+opt.total+'</b> Linh Lực</div>';
    if(opt.streak>1)html+='<div class="rw-toast-sub">🔥 Chuỗi tu luyện: '+opt.streak+' ngày</div>';
    if(opt.achievement)html+='<div class="rw-toast-sub">🐾 Linh thú tiến hoá: '+opt.achievement.name+'</div>';
    el.innerHTML=html;
  }
  el.classList.add('show');
  clearTimeout(window._rwToastTimer);
  window._rwToastTimer=setTimeout(()=>el.classList.remove('show'),2800);
}
function showMilestoneModal(a){
  if(!isTuTien())return; /* v119 */
  if(a&&a.idx!==undefined){showBreakthrough(Math.max(0,a.idx-1),a.idx);return;}
  document.getElementById('rwMilestoneIcon').innerHTML='<img src="'+PET_IMGS[a.idx]+'" style="width:96px;height:125px;border-radius:12px;object-fit:contain;filter:drop-shadow(0 0 16px #00e5ff);">';
  document.getElementById('rwMilestoneName').textContent=a.name;
  document.getElementById('rwMilestonePoints').textContent=a.required;
  document.getElementById('rwMilestoneModal').classList.add('show');
}
function closeMilestoneModal(){document.getElementById('rwMilestoneModal').classList.remove('show');}

/* v115: đã xoá ảnh/video linh thú (chế độ Tu tiên bỏ từ v102) – mã cũ trỏ sang ảnh Mèo Xu để không gọi tệp không còn */
const PET_IMGS=[];for(let i=1;i<=14;i++)PET_IMGS.push('icon-192.png');
const PET_TALK={
  1:['Linh khí đang tụ lại quanh ta~ ✨','Chủ nhân ghi chép chi tiêu để ta tu luyện nhé!','Chi tiêu hợp lý, linh lực gấp đôi đó~','Meo~ hôm nay chủ nhân tiết kiệm chưa?'],
  2:['Tâm cảnh thanh tịnh, tiền tài tự đến 🌙','Buông bỏ chi tiêu thừa, tu vi tăng tiến~','Ta cảm nhận được niết bàn đang đến gần!'],
  3:['Không kiếp vô biên, cùng chủ nhân đồng hành 💫','Thần thú hộ mệnh túi tiền của người!','Đạo tiết kiệm, vạn pháp quy nhất~']
};
const PET_VIDEOS={}; /* v115: không còn video linh thú */
let petPreviewSt=null; // xem lại cảnh giới đã đạt
function petStageIndex(){const p=rewardProfile.total_points||0;let i=0;PET_STAGES.forEach((a,k)=>{if(p>=a.required)i=k;});return i;}
function renderPet(){
  const real=petStageIndex();
  if(petPreviewSt!==null&&petPreviewSt>real)petPreviewSt=null;
  const st=petPreviewSt!==null?petPreviewSt:real,S=PET_STAGES[st],img=document.getElementById('petImg'),box=document.getElementById('petStage');
  if(!img)return;
  img.src=PET_IMGS[st];
  const vid=document.getElementById('petVid');
  if(PET_VIDEOS[st]){
    vid.muted=true;vid.defaultMuted=true;vid.setAttribute('muted','');vid.setAttribute('playsinline','');vid.setAttribute('webkit-playsinline','');
    if(vid.dataset.st!==String(st)){vid.src=PET_VIDEOS[st];vid.dataset.st=st;vid.load();}
    vid.onerror=()=>{vid.style.display='none';img.style.display='block';console.warn('Không tải được video pet:',PET_VIDEOS[st]);};
    vid.style.display='block';img.style.display='none';
    petPlayVideo();
  }else{vid.pause();vid.style.display='none';img.style.display='block';}
  box.style.setProperty('--glow',(10+st*4)+'px');
  const nm=rewardProfile.pet_name||'Linh Thú';
  document.getElementById('petName').innerHTML=nm+' ✎<small id="petStageName">Cảnh giới '+(st+1)+'/14 · '+S.name+' (Bước '+S.step+')</small>';
  document.getElementById('petLv').textContent=st+1;
  if(petPreviewSt!==null)document.getElementById('petStageName').innerHTML+=' · <u onclick="event.stopPropagation();petPreviewSt=null;renderReward()">về hiện tại</u>';
  document.getElementById('petTalk').textContent=S.desc;
}
function petPlayVideo(){if(!isTuTien())return;['petVid','homePetVid'].forEach(id=>{const v=document.getElementById(id);if(v&&v.style.display!=='none'&&v.paused){const pl=v.play();if(pl&&pl.catch)pl.catch(()=>{});}});}
document.addEventListener('touchstart',petPlayVideo,{passive:true});document.addEventListener('click',petPlayVideo);
function petTap(){
  petPlayVideo();
  const box=document.getElementById('petStage');box.classList.remove('bounce');void box.offsetWidth;box.classList.add('bounce');
  const m=petMood();const lines=PET_TALK[PET_STAGES[petStageIndex()].step];document.getElementById('petTalk').textContent=(m.k!=='normal'&&Math.random()<.5)?m.say:lines[Math.floor(Math.random()*lines.length)];
}
function renamePet(){const n=prompt('Đặt tên cho linh thú:',rewardProfile.pet_name||'Linh Thú');if(n&&n.trim()){rewardProfile.pet_name=n.trim().slice(0,20);saveAll();renderPet();renderHomePet();}}
/* ---------- LINH LỰC CHUNG ---------- */
function grantLinhLuc(pts,type,txId){
  const before=petStageIndex(),now=new Date();
  rewardProfile.total_points=(rewardProfile.total_points||0)+pts;
  rewardHistory.unshift({id:Date.now()+Math.random(),transaction_id:txId||null,reward_type:type,points:pts,created_at:now.toISOString()});
  ACHIEVEMENTS.forEach(a=>{if(!userAchievements.find(u=>u.code===a.code)&&rewardProfile.total_points>=a.required)userAchievements.push({code:a.code,unlocked_at:now.toISOString()});});
  saveAll();
  const after=petStageIndex();
  if(after>before)setTimeout(()=>showBreakthrough(before,after),400);
}

/* ---------- TÂM TRẠNG PET ---------- */
function petMood(){
  const today=todayStr();
  const last=txs.filter(t=>t.type!=='transfer').map(t=>t.date).sort().pop();
  const idle=last?Math.floor((new Date(today)-new Date(last))/864e5):null;
  if(txs.length&&idle!==null&&idle>=3)return {k:'hungry',e:'🍂',l:'Đói linh khí',flt:'saturate(.5) brightness(.85)',say:'Đã '+idle+' ngày chủ nhân chưa ghi chép… ta đói linh khí quá~'};
  const curYm=today.slice(0,7);const mChi=txs.filter(t=>t.type==='chi'&&isCashFlow(t)&&t.date.slice(0,7)===curYm);
  const over=GROUPS.chi.filter(g=>budgets[g.name]>0&&mChi.filter(t=>t.group===g.name).reduce((a,t)=>a+t.amount,0)>budgets[g.name]).map(g=>g.name);
  if(over.length)return {k:'sad',e:'😢',l:'Buồn bã',flt:'grayscale(.45) brightness(.9)',say:'Linh khí đang tán loạn… nhóm '+over.join(', ')+' đã vượt ngân sách rồi!'};
  const totB=GROUPS.chi.reduce((a,g)=>a+(budgets[g.name]||0),0);
  const d=new Date(),dim=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  const spent=mChi.reduce((a,t)=>a+t.amount,0);
  if((totB>0&&spent/totB<=d.getDate()/dim)||last===today)return {k:'happy',e:'😊',l:'Vui vẻ',flt:'brightness(1.06) saturate(1.1)',say:totB>0?'Chủ nhân chi tiêu trong ngân sách, ta vui lắm~ ✨':'Hôm nay chủ nhân đã ghi chép, linh khí dồi dào~'};
  return {k:'normal',e:'🙂',l:'Bình thường',flt:'none',say:'Hôm nay chủ nhân nhớ ghi chép chi tiêu nhé~'};
}
function applyMood(){
  const m=petMood();
  ['petVid','petImg','homePetVid','homePetImg'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.filter=m.flt;});
  const h=document.getElementById('homePetMood');if(h)h.textContent=m.e+' '+m.l;
  const c=document.getElementById('petMoodChip');if(c)c.textContent=m.e+' '+m.l;
  return m;
}

/* ---------- THƯỞNG NGÂN SÁCH THÁNG ---------- */
function checkMonthlyBudgetBonus(){
  const d=new Date(),prev=new Date(d.getFullYear(),d.getMonth()-1,1);
  const pym=prev.getFullYear()+'-'+String(prev.getMonth()+1).padStart(2,'0');
  if(rewardProfile.budget_bonus_month===pym)return;
  const totB=GROUPS.chi.reduce((a,g)=>a+(budgets[g.name]||0),0);
  const pChi=txs.filter(t=>t.type==='chi'&&isCashFlow(t)&&budIn(t)&&t.date.slice(0,7)===pym); /* v143:chỉ nhóm có ngân sách, như màn Ngân sách */
  if(totB>0&&pChi.length&&pChi.reduce((a,t)=>a+t.amount,0)<=totB){
    rewardProfile.budget_bonus_month=pym;grantLinhLuc(20,'THUONG_NGAN_SACH');
    /* v119: Tu tiên đã bỏ → lời khen bình thường, không nhắc "Linh Lực" */
    setTimeout(()=>showRewardToast({custom:isTuTien()?'🎁 Tháng trước chi trong ngân sách! <b>+20</b> Linh Lực':'🎉 Tháng trước bạn chi <b>trong ngân sách</b>. Giữ vững nhé!'}),600);
  }else{rewardProfile.budget_bonus_month=pym;saveAll();}
}

/* ---------- NHIỆM VỤ HẰNG NGÀY ---------- */
const QUEST_POOL=[
  {id:'log3',t:'Ghi chép 3 giao dịch',r:3,check:()=>txs.filter(t=>t.date===todayStr()).length>=3},
  {id:'x2',t:'Đánh dấu 1 khoản chi tiêu hợp lý ✨',r:2,check:()=>todaysRewardCount()>=1},
  {id:'thu1',t:'Ghi 1 khoản thu',r:1,check:()=>txs.some(t=>t.type==='thu'&&t.date===todayStr())},
  {id:'visit',t:'Ghé thăm linh thú',r:1,check:()=>rewardProfile.visit_date===todayStr()},
  {id:'nofun',t:'Không chi Giải trí hôm nay',r:2,night:1,check:()=>!txs.some(t=>t.type==='chi'&&t.date===todayStr()&&t.item==='Giải trí')},
  {id:'nocafe',t:'Không chi Cà phê hôm nay',r:2,night:1,check:()=>!txs.some(t=>t.type==='chi'&&t.date===todayStr()&&(t.item==='Cà phê'||t.item==='Cafe'))},
  {id:'underavg',t:'Chi hôm nay thấp hơn trung bình ngày trong tháng',r:3,night:1,check:()=>{const td=todayStr(),ymv=td.slice(0,7);const m=txs.filter(t=>t.type==='chi'&&t.date.slice(0,7)===ymv&&t.date<td);const days=new Date(td).getDate()-1;if(!days||!m.length)return false;const avg=m.reduce((a,t)=>a+t.amount,0)/days;return txs.filter(t=>t.type==='chi'&&t.date===td).reduce((a,t)=>a+t.amount,0)<avg;}}
];
function todaysQuests(){
  const td=todayStr();let h=0;for(const c of td)h=(h*31+c.charCodeAt(0))%9973;
  const rest=QUEST_POOL.filter(q=>q.id!=='log3');const pick=[QUEST_POOL[0]];
  while(pick.length<3){const q=rest[h%rest.length];if(!pick.includes(q))pick.push(q);h=(h*7+3)%9973;}
  if(!rewardProfile.quests||rewardProfile.quests.date!==td)rewardProfile.quests={date:td,claimed:[]};
  return pick;
}
function questReady(q){return q.check()&&(!q.night||new Date().getHours()>=20);}
function renderQuests(){
  const qs=todaysQuests(),cl=rewardProfile.quests.claimed;
  const mini=document.getElementById('rwMiniQuest');if(mini)mini.textContent=cl.length+'/3';
  const el=document.getElementById('questList');if(!el)return;
  el.innerHTML=qs.map(q=>{const done=cl.includes(q.id),ok=!done&&questReady(q);
    const hint=q.night?(new Date().getHours()<20?'Nhận thưởng sau 20:00':''):'';
    return '<div class="quest"><div class="q-t">'+q.t+'<small>+'+q.r+' ✨ linh lực'+(hint?' · '+hint:'')+'</small></div>'+(done?'<button class="q-done">✓ Đã nhận</button>':ok?'<button class="q-claim" onclick="claimQuest(\''+q.id+'\')">Nhận</button>':'<button class="q-go">Chưa xong</button>')+'</div>';}).join('');
}
function claimQuest(id){
  const q=todaysQuests().find(x=>x.id===id);if(!q||rewardProfile.quests.claimed.includes(id)||!questReady(q))return;
  rewardProfile.quests.claimed.push(id);grantLinhLuc(q.r,'NHIEM_VU');
  showRewardToast({custom:'📜 Hoàn thành nhiệm vụ! <b>+'+q.r+'</b> Linh Lực'});
  renderReward();renderHome();
}

/* ---------- HIỆU ỨNG ĐỘT PHÁ ---------- */
function playBreakSound(){
  try{const C=window.AudioContext||window.webkitAudioContext;const ctx=new C();
    [523,659,784,1047,1319].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(ctx.destination);const t=ctx.currentTime+1.2+i*.12;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+1.2);o.start(t);o.stop(t+1.3);});
    const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(120,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(900,ctx.currentTime+1.2);o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.12,ctx.currentTime+1);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+1.4);o.start();o.stop(ctx.currentTime+1.5);
  }catch(e){}
}
function showBreakthrough(from,to){
  if(!isTuTien())return; /* v119: chế độ Tu tiên đã bỏ – không hiện màn "Đột phá cảnh giới" */
  const fx=document.getElementById('breakFx'),S=PET_STAGES[to];
  document.getElementById('bfOld').src=PET_IMGS[from];document.getElementById('bfNew').src=PET_IMGS[to];
  document.getElementById('bfName').textContent=(to+1)+'. '+S.name;document.getElementById('bfDesc').textContent='Bước '+S.step+' · '+S.desc;
  fx.classList.remove('show');void fx.offsetWidth;
  fx.querySelectorAll('*').forEach(e=>{e.style.animation='none';void e.offsetWidth;e.style.animation='';});
  fx.classList.add('show');playBreakSound();
  if(navigator.vibrate)navigator.vibrate([60,40,60,40,200]);
}
function closeBreakFx(){document.getElementById('breakFx').classList.remove('show');renderHome();if(document.getElementById('screen-reward').classList.contains('active'))renderReward();}

function renderReward(){
  if(rewardProfile.visit_date!==todayStr()){rewardProfile.visit_date=todayStr();saveAll();}
  renderQuests();
  renderPet();
  applyMood();
  document.getElementById('rwPoints').textContent=rewardProfile.total_points||0;
  document.getElementById('rwStreak').textContent=rewardProfile.current_streak||0;
  const next=nextAchievement();
  const prevReq=[...ACHIEVEMENTS].reverse().find(a=>userAchievements.find(u=>u.code===a.code));
  const base=prevReq?prevReq.required:0;
  const target=next?next.required:Math.max(rewardProfile.total_points||0,1);
  const cur=rewardProfile.total_points||0;
  const pct=next?Math.max(0,Math.min(100,Math.round((cur-base)/(target-base)*100))):100;
  document.getElementById('rwProgressFill').style.width=pct+'%';
  document.getElementById('rwProgressLabel').textContent=next?(cur+' / '+target+' linh lực — kế tiếp: '+next.name):'🎉 Linh thú đã trưởng thành viên mãn!';
  const curSt=petStageIndex();
  document.getElementById('rwAchList').innerHTML=PET_STAGES.map((a,i)=>{
    const unlocked=i<=curSt;
    const style=unlocked?'width:100%;height:92px;object-fit:cover;border-radius:10px;':'width:100%;height:92px;object-fit:cover;border-radius:10px;filter:grayscale(1) brightness(.35) blur(1.5px);';
    return '<div class="rw-ach'+(unlocked?' unlocked':'')+'"'+(unlocked?' onclick="petPreviewSt='+i+';renderReward();window.scrollTo({top:0,behavior:\'smooth\'})" style="cursor:pointer"':'')+'><div class="rw-ach-icon"><img src="'+PET_IMGS[i]+'" style="'+style+'"></div><div class="rw-ach-name">'+(i+1)+'. '+a.name+'</div><div class="rw-ach-req">'+a.required+' linh lực</div></div>';
  }).join('');
  const hist=rewardHistory.slice(0,30);
  document.getElementById('rwHistList').innerHTML=hist.length?hist.map(h=>{
    const d=new Date(h.created_at);
    const dateLabel=String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');
    const label={CHI_TIEU_HOP_LY:'x2 Chi tiêu hợp lý',SAVING_EXPENSE:'Chi tiêu hợp lý',NHIEM_VU:'📜 Nhiệm vụ hằng ngày',THUONG_NGAN_SACH:'🎁 Thưởng giữ ngân sách'}[h.reward_type]||'Ghi chép giao dịch';
    return '<div class="rw-hist-row"><span>'+dateLabel+'</span><span>'+label+'</span><span class="rw-hist-pts">+'+h.points+'</span></div>';
  }).join(''):'<div class="empty">Chưa có lịch sử tu luyện.</div>';
}

/* ---------- SỔ TIẾT KIỆM: TỰ ĐỘNG CỘNG LÃI / TẤT TOÁN KHI ĐÁO HẠN ---------- */
function checkMaturedSavings(){
  const today=todayStr();
  const payoutOf=savPayoutOf;
  const allDue=wallets.filter(w=>w.type==='saving'&&!w.matured&&w.maturityDate&&w.maturityDate<=today);
  const needPick=allDue.filter(w=>(w.maturityAction||'renew_all')!=='renew_all'&&!payoutOf(w));
  if(needPick.length)askPayoutWallet(needPick);
  const dueWallets=allDue.filter(w=>!needPick.includes(w));
  if(!dueWallets.length)return;
  const summary=[];
  let changed=false;
  dueWallets.forEach(w=>{
    let guard=0;
    while(w.maturityDate<=today&&guard<60){
      guard++;
      const dayBasis=w.dayBasis||365;
      const days=daysBetween(w.depositDate,w.maturityDate);
      // Nếu trả lãi đầu kỳ thì lãi của kỳ này đã được cộng lúc gửi/tái tục trước đó rồi
      /* Trả lãi hàng tháng: các tháng trước đã trả vào tài khoản, đến hạn chỉ còn lãi tháng cuối */
      const interest=(w.payTiming==='start')?0:w.payTiming==='monthly'?calcInterest(w.balance,w.rate,daysBetween(savLastInterest(w),w.maturityDate),dayBasis):calcInterest(w.balance,w.rate,days,dayBasis);
      const action=w.maturityAction||(w.autoRenew===false?'no_renew':'renew_all');
      changed=true;
      if(action==='renew_principal'){
        const target=payoutOf(w);
        if(interest>0){summary.push(w.name+': lãi '+fmt(interest)+(target?' → '+target.name:''));
          if(target){target.balance+=interest;txs.unshift(mkSavTx('thu',interest,'Rút lãi tiết kiệm: '+w.name,target.id,w.maturityDate));}
          else txs.unshift(mkSavTx('thu',interest,'Lãi tiết kiệm (chưa gán ví nhận): '+w.name,null,w.maturityDate));
        }
        w.depositDate=w.maturityDate;w.maturityDate=addMonths(w.depositDate,w.termMonths);w.lastInterestDate=w.depositDate;
        if(w.payTiming==='start'&&w.rate>0){
          const newDays=daysBetween(w.depositDate,w.maturityDate);
          const preInterest=calcInterest(w.balance,w.rate,newDays,dayBasis);
          if(preInterest>0){
            if(target){target.balance+=preInterest;txs.unshift(mkSavTx('thu',preInterest,'Lãi trả trước (tái tục): '+w.name,target.id,w.depositDate));}
            else{w.balance+=preInterest;txs.unshift(mkSavTx('thu',preInterest,'Lãi trả trước (tái tục): '+w.name,w.id,w.depositDate));}
          }
        }
      }else if(action==='no_renew'){
        const target=payoutOf(w);
        /* Lãi → Thu nhập "Lãi tiết kiệm" vào tài khoản nhận; Gốc → chuyển về tài khoản nhận */
        if(interest>0){target.balance+=interest;txs.unshift(mkSavTx('thu',interest,'Lãi tiết kiệm đáo hạn: '+w.name,target.id,w.maturityDate));}
        const principal=w.balance;
        if(principal>0){
          txs.unshift({id:Date.now()+Math.random(),type:'transfer',amount:principal,fromName:w.name,toName:target.name,note:'Tất toán sổ tiết kiệm (gốc)',date:w.maturityDate,time:nowTime()});
          target.balance+=principal;w.balance=0;
        }
        summary.push(w.name+': gốc '+fmt(principal)+(interest>0?' + lãi '+fmt(interest):'')+' → '+target.name);
        w.matured=true;break;
      }else{ // renew_all
        const mt=w.payTiming==='monthly'?payoutOf(w):null; /* trả lãi hàng tháng: lãi tháng cuối cũng về tài khoản nhận lãi */
        if(mt){if(interest>0){mt.balance+=interest;txs.unshift(mkSavTx('thu',interest,'Lãi tiết kiệm hàng tháng: '+w.name,mt.id,w.maturityDate));summary.push(w.name+': lãi '+fmt(interest)+' → '+mt.name);}}
        else{w.balance+=interest;
        if(interest>0){txs.unshift(mkSavTx('thu',interest,'Lãi tiết kiệm tự động: '+w.name,w.id,w.maturityDate));summary.push(w.name+': lãi '+fmt(interest)+' (tái tục vào sổ)');}}
        w.depositDate=w.maturityDate;w.maturityDate=addMonths(w.depositDate,w.termMonths);w.lastInterestDate=w.depositDate;
        if(w.payTiming==='start'&&w.rate>0){
          const newDays=daysBetween(w.depositDate,w.maturityDate);
          const preInterest=calcInterest(w.balance,w.rate,newDays,dayBasis);
          if(preInterest>0){w.balance+=preInterest;txs.unshift(mkSavTx('thu',preInterest,'Lãi trả trước (tái tục): '+w.name,w.id,w.depositDate));}
        }
      }
    }
  });
  if(changed){
    saveAll();
    alert('Sổ tiết kiệm đến hạn đã được xử lý:\n• '+(summary.join('\n• ')||dueWallets.map(w=>w.name).join(', '))+'\nLãi đã ghi vào Thu nhập › Lãi tiết kiệm.');
    renderHome();
  }
}
/* Tài khoản nhận lãi / tiền đáo hạn của sổ (không phải sổ tiết kiệm khác) */
function savPayoutOf(w){const id=w.payoutWalletId||w.sourceWalletId;return id?wallets.find(x=>String(x.id)===String(id)&&x.type!=='saving'):null;}
/* Ngày nhận lãi hàng tháng gần nhất đã qua (cùng ngày gửi mỗi tháng, trước ngày đáo hạn) */
function savLastPaidAnniv(w){const today=todayStr();let last=w.depositDate;for(let k=1;k<(w.termMonths||0);k++){const d=addMonths(w.depositDate,k);if(d>today)break;last=d;}return last;}
function savLastInterest(w){return w.lastInterestDate&&w.lastInterestDate>=w.depositDate?w.lastInterestDate:savLastPaidAnniv(w);}
/* Sổ "Trả lãi: Hàng tháng": mỗi tháng vào đúng ngày gửi, lãi của tháng đó chuyển vào tài khoản nhận lãi
   (chưa chọn tài khoản thì cộng vào sổ). Lãi tháng cuối trả khi đáo hạn (checkMaturedSavings). */
function checkMonthlyInterestAccrual(){
  const today=todayStr();let changed=false;const summary=[];
  wallets.filter(w=>w.type==='saving'&&!w.matured&&w.payTiming==='monthly'&&w.depositDate&&w.termMonths).forEach(w=>{
    /* dữ liệu từ bản cũ (cộng lãi theo tháng dương lịch): coi như đã nhận đến kỳ gần nhất để không trả trùng */
    if(!w.lastInterestDate){w.lastInterestDate=savLastPaidAnniv(w);changed=true;return;}
    const target=savPayoutOf(w);
    for(let k=1;k<w.termMonths;k++){
      const d=addMonths(w.depositDate,k);if(d>today)break;if(d<=w.lastInterestDate)continue;
      const amt=calcInterest(w.balance,w.rate,daysBetween(w.lastInterestDate,d),w.dayBasis||365);
      if(amt>0){
        if(target){target.balance+=amt;txs.unshift(mkSavTx('thu',amt,'Lãi tiết kiệm hàng tháng: '+w.name,target.id,d));}
        else{w.balance+=amt;txs.unshift(mkSavTx('thu',amt,'Lãi tiết kiệm hàng tháng: '+w.name,w.id,d));}
        summary.push(w.name+' '+fmtShort(amt)+(target?' → '+target.name:' (cộng vào sổ)'));
      }
      w.lastInterestDate=d;changed=true;
    }
  });
  if(changed){saveAll();renderHome();if(summary.length)showMiniToast('🐷 Đã nhận lãi tiết kiệm: '+summary.join(' · '));}
}
/* Sổ đã tất toán/hết kỳ hạn không tái tục: tiếp tục sinh lãi không kỳ hạn nếu còn số dư */
function checkNoTermAccrual(){
  const curYm=todayStr().slice(0,7);
  let changed=false;
  wallets.filter(w=>w.type==='saving'&&w.matured&&w.balance>0&&(w.rateNoTerm||0)>0&&w.lastAccrualYm!==curYm).forEach(w=>{
    const monthlyInterest=Math.round(w.balance*w.rateNoTerm/100/12);
    if(monthlyInterest>0){
      w.balance+=monthlyInterest;
      txs.unshift(mkSavTx('thu',monthlyInterest,'Lãi không kỳ hạn: '+w.name,w.id,todayStr()));
      changed=true;
    }
    w.lastAccrualYm=curYm;
  });
  if(changed){saveAll();renderHome();}
}

/* ---------- XUẤT / NHẬP DỮ LIỆU ---------- */
/* downloadFile: khi chạy dưới dạng Artifact trên claude.ai phải dùng capability
   "downloads" của nền tảng (các cách tải file kiểu web thông thường bị chặn ở đó).
   Khi mở như 1 file HTML bình thường (ngoài claude.ai) thì dùng Web Share / thẻ <a> / tab mới. */
async function downloadFile(content,filename,mime){
  // Cách 1: capability "downloads" của claude.ai Artifact (ưu tiên khi đang chạy trong claude.ai)
  try{
    if(window.claude && typeof window.claude.use==='function'){
      const downloads=await window.claude.use('downloads');
      if(downloads){
        const blob=new Blob([content],{type:mime});
        await downloads.save({filename,data:blob});
        return true;
      }
    }
  }catch(err){
    if(err && (err.code==='declined'))return false; // người dùng bấm Huỷ ở hộp thoại lưu file
    // các lỗi khác (unavailable, not_granted...) -> thử tiếp các cách bên dưới
  }
  // Cách 2: Web Share API (chọn "Lưu vào Files" / chia sẻ) - tốt khi mở như file HTML thường trên điện thoại
  try{
    const blob=new Blob([content],{type:mime});
    const file=new File([blob],filename,{type:mime});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:filename});
      return true;
    }
  }catch(err){
    if(err && err.name==='AbortError')return false; // người dùng tự đóng hộp thoại chia sẻ
  }
  // Cách 3: thẻ <a download> truyền thống
  try{
    const blob=new Blob([content],{type:mime});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=filename;a.rel='noopener';a.style.display='none';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{try{document.body.removeChild(a);}catch(e){}URL.revokeObjectURL(url);},400);
    return true;
  }catch(err){}
  // Cách 4: mở file ở tab mới dạng data URL để tự lưu/chia sẻ thủ công
  try{
    const blob=new Blob([content],{type:mime});
    await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>{const w=window.open(reader.result,'_blank');if(!w){reject(new Error('popup-blocked'));return;}resolve();};
      reader.onerror=reject;
      reader.readAsDataURL(blob);
    });
    return true;
  }catch(err){
    alert('Không thể tự động lưu file trên trình duyệt/chế độ hiện tại.\n\nMẹo: hãy mở trang này bằng Safari/Chrome (thay vì bản đã lưu ra màn hình chính), hoặc cho phép popup cho trang này rồi thử lại.');
    return false;
  }
}
async function exportCSV(){
  if(!txs.length){alert('Chưa có giao dịch nào để xuất.');return;}
  const rows=[['Ngày','Giờ','Loại','Nhóm','Khoản mục','Số tiền (VND)','Ví','Người/đối tượng','Ghi chú']];
  txs.slice().reverse().forEach(t=>{
    if(t.type==='transfer'){
      rows.push([t.date,t.time,'Chuyển tiền','','',t.amount,t.fromName+' → '+t.toName,'',t.note||'']);
    }else{
      const w=wallets.find(x=>String(x.id)===String(t.walletId));
      if(t.type==='family'){rows.push([t.date,t.time,'Gia đình',t.dir==='in'?'Nhận từ':'Đưa cho',t.repay?'Mượn/cho mượn':'',t.amount,w?w.name:'',t.person||'',t.note||'']);return;}
      rows.push([t.date,t.time,t.type==='thu'?'Thu':'Chi',t.group,t.item,t.amount,w?w.name:'',t.person||'',t.note||'']);
    }
  });
  const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
  await downloadFile('\ufeff'+csv,'so-thu-chi-'+todayStr()+'.csv','text/csv;charset=utf-8;');
}
function checkBackupReminder(){
  const el=document.getElementById('backupWarn');if(!el)return;
  let last=null,snooze=null;try{last=localStorage.getItem('tc_last_backup');snooze=localStorage.getItem('tc_backup_snooze');}catch(e){}
  const now=Date.now(),DAY=864e5;
  if(!txs.length||(snooze&&now<+snooze)){el.style.display='none';return;}
  if(!last){try{last=localStorage.getItem('tc_first_use');if(!last){last=String(now);localStorage.setItem('tc_first_use',last);}}catch(e){}}
  const days=Math.floor((now-(+last||now))/DAY);
  if(days>=7){document.getElementById('backupWarnTxt').textContent='💾 Đã '+days+' ngày chưa sao lưu. Mất dữ liệu nếu xoá trình duyệt!';el.style.display='flex';maybeBackupPrompt(days);}
  else el.style.display='none';
  updateBackupInfo();
}
let backupPrompted=false;
function maybeBackupPrompt(days){
  if(backupPrompted)return;let asked=null;try{asked=localStorage.getItem('tc_backup_asked');}catch(e){}
  if(asked===todayStr())return;backupPrompted=true;try{localStorage.setItem('tc_backup_asked',todayStr());}catch(e){}
  setTimeout(()=>{
    if(document.getElementById('lockScreen')&&getComputedStyle(document.getElementById('lockScreen')).display!=='none'){backupPrompted=false;try{localStorage.removeItem('tc_backup_asked');}catch(e){}return;}
    document.getElementById('appModalBody').innerHTML='<h3>💾 Sao lưu hàng tuần</h3>'+
    '<p class="bk-p">Đã <b>'+days+' ngày</b> bạn chưa sao lưu. Dữ liệu chỉ nằm trong máy này — nếu xoá trình duyệt, đổi hoặc mất điện thoại sẽ mất hết.</p>'+
    '<p class="bk-p">Bấm <b>Sao lưu ngay</b> rồi chọn <b>Lưu vào Tệp</b> (iCloud Drive) hoặc gửi cho chính mình qua Zalo/Mail.</p>'+
    '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Để sau</button><button class="edit-modal-save" onclick="closeAppModal();exportJSON()">Sao lưu ngay</button></div>';
    document.getElementById('appModal').classList.add('show');
  },1200);
}
function updateBackupInfo(){
  const el=document.getElementById('more-exportjson');if(!el)return;let last=null;try{last=+localStorage.getItem('tc_last_backup')||0;}catch(e){}
  const sub=last?'Lần gần nhất: '+new Date(last).toLocaleDateString('vi-VN'):'Chưa sao lưu lần nào';
  el.innerHTML='<span>'+icon('diskette','#c29a5c',20)+'</span><span>Sao lưu dữ liệu (JSON)<small class="more-sub">'+sub+'</small></span>';
}
function snoozeBackup(){try{localStorage.setItem('tc_backup_snooze',String(Date.now()+864e5));}catch(e){}checkBackupReminder();}
async function exportJSON(){
  const data={txs,wallets,budgets,recurring,debts,loans,customBanks,rewardProfile,rewardHistory,userAchievements,customCats,goals,txTemplates,profile:profileExport(),exportedAt:new Date().toISOString()};
  const ok=await downloadFile(JSON.stringify(data,null,2),'so-thu-chi-backup-'+todayStr()+'.json','application/json');
  if(ok!==false){try{localStorage.setItem('tc_last_backup',String(Date.now()));}catch(e){}checkBackupReminder();}
}
function triggerImport(){document.getElementById('importFileInput').click();}
function onImportFile(e){
  const f=e.target.files[0];if(!f)return;
  const reader=new FileReader();
  reader.onload=async()=>{
    try{
      const data=JSON.parse(reader.result);
      if(!Array.isArray(data.txs)||!Array.isArray(data.wallets)){alert('File không đúng định dạng backup.');return;}
      if(!confirm('Nhập dữ liệu sẽ GHI ĐÈ toàn bộ dữ liệu hiện tại trên máy này. Tiếp tục?'))return;
      await backupBefore('Trước khi nhập tệp');
      txs=data.txs||[];wallets=data.wallets||[];budgets=data.budgets||{};recurring=data.recurring||[];
      debts=data.debts||debts||[];loans=data.loans||[];
      if(Array.isArray(data.customBanks)){customBanks=data.customBanks;saveCustomBanks();customBanks.forEach(b=>{if(!BANKS.some(x=>x.code===b.code))BANKS.push(b);});}
      rewardProfile=data.rewardProfile||{total_points:0,current_streak:0,longest_streak:0,last_reward_date:null};
      rewardHistory=data.rewardHistory||[];userAchievements=data.userAchievements||[];
      customCats=(data.customCats&&typeof data.customCats==='object')?data.customCats:{};rebuildGroups();
      goals=Array.isArray(data.goals)?data.goals:[];
      if(Array.isArray(data.txTemplates))txTemplates=data.txTemplates;
      if(data.profile&&typeof data.profile==='object'){try{profileImport(data.profile);}catch(e){}}
      try{migrateCategories();}catch(e){}
      saveAll();renderHome();alert('Đã khôi phục dữ liệu thành công.');
    }catch(err){alert('File không hợp lệ hoặc bị lỗi.');}
  };
  reader.readAsText(f);
  e.target.value='';
}

/* ---------- ĐỒNG BỘ CLOUD (đăng nhập tài khoản Google) ---------- */
const GOOGLE_ICON_SVG='<svg width="20" height="20" viewBox="0 0 48 48" style="vertical-align:-4px;margin-right:8px"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function cloudFmtTime(ms){if(!ms)return'';const d=new Date(ms);return d.toLocaleString('vi-VN');}
function cloudErrMsg(e){
  const c=(e&&e.code)||'';
  if(c==='auth/popup-blocked')return'Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép cửa sổ bật lên (pop-up) rồi thử lại.';
  if(c==='auth/unauthorized-domain')return'Tên miền web chưa được cho phép trong Firebase Authentication.';
  if(c==='auth/operation-not-allowed')return'Đăng nhập Google chưa được bật trong Firebase.';
  if(c==='auth/too-many-requests')return'Bạn thử quá nhiều lần, hãy đợi một lúc rồi thử lại.';
  if(c==='auth/user-disabled')return'Tài khoản này đã bị khoá.';
  if(c==='auth/network-request-failed'||c==='unavailable')return'Không có mạng hoặc không kết nối được cloud.';
  if(c==='permission-denied')return'Cloud từ chối truy cập, hãy đăng nhập lại.';
  if(e&&e.message==='CLOUD_NEED_UPDATE')return'Dữ liệu trên cloud đã được nén, trình duyệt này quá cũ để đọc. Hãy cập nhật iOS/trình duyệt rồi thử lại.';
  if(e&&e.message==='CLOUD_TOO_BIG')return'Dữ liệu quá lớn (nhiều ảnh hoá đơn) để sao lưu cloud. Hãy xoá bớt ảnh hoá đơn cũ.';
  if(e&&e.message==='CLOUD_INCONSISTENT')return'Dữ liệu trên cloud đang được máy khác cập nhật, hãy thử lại sau vài giây.';
  return'Có lỗi xảy ra: '+(e&&e.message?e.message:'không rõ')+(c?' ('+c+')':'');
}
function cloudIsCancel(e){const c=(e&&e.code)||'';return c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request'||c==='auth/user-cancelled';}
function renderCloudScreen(){
  const el=document.getElementById('cloudBody');if(!el)return;
  if(!window.Cloud){el.innerHTML='<div class="more-item">Đang tải dịch vụ cloud, thử lại sau vài giây…</div>';return;}
  if(window.Cloud.isLoggedIn()){
    let last=0;try{last=+localStorage.getItem('tc_cloud_last_sync')||0;}catch(e){}
    el.innerHTML=
      '<div class="field"><label>Tài khoản Google đang đăng nhập</label><div class="more-item" style="margin-bottom:0;word-break:break-all;">'+window.Cloud.currentEmail()+'</div></div>'+
      '<div class="field"><label>Đồng bộ lần gần nhất</label><div class="more-item" id="cloudLastSync" style="margin-bottom:0;">'+(last?cloudFmtTime(last):'Chưa đồng bộ lần nào')+'</div></div>'+
      '<button class="save-btn" onclick="cloudManualPush()">☁️ Sao lưu ngay</button>'+
      '<button class="save-btn" style="background:var(--card2,#333);color:var(--text,#fff);margin-top:10px;" onclick="cloudManualPull()">⬇️ Khôi phục từ cloud</button>'+
      '<button class="save-btn" style="background:transparent;color:var(--red);border:1px solid var(--red);margin-top:10px;" onclick="cloudLogoutUI()">Đăng xuất</button>';
  }else{
    el.innerHTML=
      '<button class="save-btn" id="cloudGoogleBtn" style="background:#fff;color:#1f1f1f;border:1px solid #dadce0;" onclick="cloudGoogleLoginUI()">'+GOOGLE_ICON_SVG+'Đăng nhập bằng Google</button>'+
      '<p style="color:var(--sub);font-size:12.5px;margin:12px 2px 0;">Dùng cùng 1 tài khoản Gmail trên các máy để dùng chung dữ liệu.</p>';
  }
}
/* Đăng nhập Google dùng chung cho nút trong Cài đặt và màn hình cổng vào ban đầu */
async function cloudDoGoogleLogin(btn){
  if(btn){btn.disabled=true;btn.style.opacity='.6';}
  cloudLoggingIn=true;
  try{
    const u=await window.Cloud.signInGoogle();
    if(u){await cloudPostLogin();try{cloudGateUpdate();}catch(e){}}
  }catch(e){if(!cloudIsCancel(e))alert(cloudErrMsg(e));}
  cloudLoggingIn=false;if(btn){btn.disabled=false;btn.style.opacity='';}
}
function cloudGoogleLoginUI(){cloudDoGoogleLogin(document.getElementById('cloudGoogleBtn'));}
function cloudGateLoginUI(){cloudDoGoogleLogin(document.getElementById('gateGoogleBtn'));}
/* ---- Màn hình "cổng vào" bắt đăng nhập Google ngay khi mở app ---- */
function cloudGateSkip(){
  try{localStorage.setItem('tc_cloud_gate_skip','1');}catch(e){}
  const gate=document.getElementById('cloudGateScreen');if(gate)gate.classList.add('hidden');
}
function cloudGateUpdate(){
  const gate=document.getElementById('cloudGateScreen');if(!gate)return;
  if(!window.Cloud)return; /* chưa tải xong dịch vụ cloud, giữ nguyên màn hình "đang kiểm tra" */
  let skipped=false;try{skipped=localStorage.getItem('tc_cloud_gate_skip')==='1';}catch(e){}
  if(window.Cloud.isLoggedIn()||skipped){gate.classList.add('hidden');return;}
  const btn=document.getElementById('gateGoogleBtn');if(btn)btn.innerHTML=GOOGLE_ICON_SVG+'Đăng nhập bằng Google';
  document.getElementById('gateSub').textContent='Đăng nhập để dữ liệu được tự động sao lưu lên cloud và dùng chung nhiều thiết bị.';
  document.getElementById('gateBtnWrap').style.display='block';
  document.getElementById('gateSkipBtn').style.display='block';
  gate.classList.remove('hidden');
}
/* Dự phòng: nếu màn hình cổng vào vẫn còn kẹt ở "đang kiểm tra" (window.Cloud đã tải xong
   nhưng vì lý do gì đó sự kiện cloud-auth-changed chưa kịp bắn ra, hoặc mất mạng nên cloud.js
   không tải được) → chủ động cập nhật lại, không để khoá cứng người dùng mãi mãi.
   Thử sớm ở 1.5s (trường hợp thường gặp: Cloud tải xong nhưng lỡ mất sự kiện đầu),
   rồi mới tới mốc 5s hiện thông báo mất mạng nếu vẫn chưa tải được. */
[1500,5000].forEach((ms,i)=>setTimeout(()=>{
  const gate=document.getElementById('cloudGateScreen');if(!gate||gate.classList.contains('hidden'))return;
  if(window.Cloud){cloudGateUpdate();return;} /* Cloud đã sẵn sàng → thử cập nhật lại ngay */
  if(i===0)return; /* mốc đầu: Cloud chưa tải xong thì chờ tiếp, chưa vội báo lỗi mạng */
  document.getElementById('gateSub').textContent='Không tải được dịch vụ đăng nhập (kiểm tra mạng). Bạn có thể dùng tạm, dữ liệu chỉ lưu trên máy này.';
  document.getElementById('gateGoogleBtn').style.display='none';
  document.getElementById('gateBtnWrap').style.display='block';
  document.getElementById('gateSkipBtn').style.display='block';
},ms));
async function cloudPostLogin(){
  let cloudData=null;
  try{cloudData=await window.Cloud.pullState();}catch(e){}
  const hasLocal=txs.length||wallets.length;
  if(cloudData&&Array.isArray(cloudData.txs)){
    const when=cloudData.updatedAtClient?cloudFmtTime(cloudData.updatedAtClient):'không rõ thời gian';
    if(!hasLocal||confirm('Tìm thấy dữ liệu đã sao lưu trên cloud (cập nhật lúc '+when+').\n\nBấm OK để khôi phục dữ liệu này về máy (ghi đè dữ liệu hiện tại trên máy).\nBấm Huỷ để giữ dữ liệu hiện tại của máy và tải lên cloud (ghi đè dữ liệu trên cloud).')){
      cloudApply(cloudData);showMiniToast('✓ Đã khôi phục dữ liệu từ cloud');
    }else{
      try{await window.Cloud.pushState(buildCloudPayload(),{force:true});showMiniToast('✓ Đã tải dữ liệu máy này lên cloud');}catch(e){alert(cloudErrMsg(e));}
    }
  }else{
    try{await window.Cloud.pushState(buildCloudPayload(),{force:true});showMiniToast('✓ Đăng nhập thành công, đã sao lưu dữ liệu');}catch(e){alert(cloudErrMsg(e));}
  }
  renderCloudScreen();updateCloudMenu();
}
/* Áp dụng dữ liệu từ cloud vào máy mà không kích hoạt sao lưu ngược lại */
function cloudApply(data){
  window.Cloud.applying=true;
  try{applyCloudPayload(data);saveAll();}finally{window.Cloud.applying=false;}
  window.Cloud.markApplied(data);
  try{renderHome();}catch(e){}
  try{const s=currentScreen();if(s&&s!=='home')showScreen(s);}catch(e){}
}
function cloudLogoutUI(){
  if(!confirm('Đăng xuất khỏi đồng bộ cloud trên máy này?'))return;
  window.Cloud.logout();
  try{localStorage.setItem('tc_cloud_gate_skip','1');}catch(e){} /* vừa chủ động đăng xuất, không bắt đăng nhập lại ngay */
  renderCloudScreen();updateCloudMenu();
}
async function cloudManualPush(){
  if(!window.Cloud||!window.Cloud.isLoggedIn())return;
  try{await window.Cloud.pushState(buildCloudPayload());showMiniToast('✓ Đã sao lưu lên cloud');renderCloudScreen();}
  catch(e){if(e&&e.message==='CLOUD_CONFLICT')cloudShowConflict(e.meta);else alert(cloudErrMsg(e));}
}
async function cloudManualPull(){
  if(!window.Cloud||!window.Cloud.isLoggedIn())return;
  try{
    const data=await window.Cloud.pullState();
    if(!data||!Array.isArray(data.txs)){alert('Chưa có dữ liệu sao lưu nào trên cloud.');return;}
    if(!confirm('Khôi phục sẽ GHI ĐÈ toàn bộ dữ liệu hiện tại trên máy này bằng dữ liệu trên cloud. Tiếp tục?'))return;
    cloudApply(data);showMiniToast('✓ Đã khôi phục dữ liệu từ cloud');renderCloudScreen();
  }catch(e){alert(cloudErrMsg(e));}
}
/* Máy này và cloud đều có thay đổi khác nhau → hỏi giữ bản nào */
let cloudConflictOpen=false;
function cloudShowConflict(meta){
  if(cloudConflictOpen)return;cloudConflictOpen=true;
  whenUnlocked(()=>{
    const when=meta&&meta.at?cloudFmtTime(meta.at):'gần đây';
    document.getElementById('appModalBody').innerHTML='<h3>☁️ Dữ liệu khác nhau</h3>'+
      '<p class="bk-p">Dữ liệu trên cloud vừa được cập nhật từ <b>'+((meta&&meta.dev)||'thiết bị khác')+'</b> lúc <b>'+when+'</b>, trong khi máy này cũng có thay đổi chưa sao lưu.</p>'+
      '<p class="bk-p">Chọn bản muốn giữ (bản còn lại sẽ bị ghi đè):</p>'+
      '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="cloudResolve(\'cloud\')">Lấy bản cloud</button><button class="edit-modal-save" onclick="cloudResolve(\'local\')">Giữ bản máy này</button></div>';
    document.getElementById('appModal').classList.add('show');
  });
}
async function cloudResolve(which){
  closeAppModal();cloudConflictOpen=false;
  try{
    if(which==='cloud'){const d=await window.Cloud.pullState();if(d)cloudApply(d);showMiniToast('✓ Đã lấy dữ liệu từ cloud');}
    else{await window.Cloud.pushState(buildCloudPayload(),{force:true});showMiniToast('✓ Đã sao lưu bản của máy này');}
  }catch(e){alert(cloudErrMsg(e));}
  renderCloudScreen();updateCloudMenu();
}
/* Mở app / quay lại app: lấy bản mới hơn từ máy khác, hoặc đẩy thay đổi còn chờ */
let cloudLoggingIn=false,cloudLastAuto=0,cloudAutoBusy=false;
async function cloudAutoSync(force){
  const C=window.Cloud;if(!C||!C.isLoggedIn()||cloudLoggingIn||cloudAutoBusy||!navigator.onLine)return;
  if(!force&&Date.now()-cloudLastAuto<20000)return;cloudLastAuto=Date.now();cloudAutoBusy=true;
  try{
    const m=await C.readMeta();const dirty=C.isDirty();const mine=C.localRev();
    if(!m){if(dirty||txs.length||wallets.length)await C.pushState(buildCloudPayload(),{force:true});return;}
    if(m.rev&&m.rev===mine){if(dirty)await C.flushPush();return;}
    if(mine&&!dirty){const d=await C.pullState();if(d){cloudApply(d);showMiniToast('🔄 Đã đồng bộ dữ liệu mới từ '+(d.dev||'thiết bị khác'));}return;}
    cloudShowConflict(m);
  }catch(e){console.warn('cloudAutoSync',e);}
  finally{cloudAutoBusy=false;try{updateCloudMenu();if(currentScreen()==='cloud')renderCloudScreen();}catch(e){}}
}
window.addEventListener('cloud-sync-done',()=>{try{const el=document.getElementById('cloudLastSync');if(el)el.textContent=cloudFmtTime(Date.now());updateCloudMenu();}catch(e){}});
window.addEventListener('cloud-conflict',ev=>cloudShowConflict(ev.detail&&ev.detail.meta));
window.addEventListener('cloud-sync-error',ev=>{const d=ev.detail||{};if(d.error&&d.error.message==='CLOUD_TOO_BIG')showMiniToast(cloudErrMsg(d.error),true);try{updateCloudMenu();}catch(e){}});
window.addEventListener('cloud-resume',()=>cloudAutoSync());
window.addEventListener('cloud-auth-changed',()=>{try{updateOwnerUI();try{renderHome();}catch(e){}if(currentScreen()==='admin'&&!isOwner())showScreen('home');}catch(e){}try{renderProfile();}catch(e){}try{cloudGateUpdate();if(currentScreen()==='cloud')renderCloudScreen();updateCloudMenu();}catch(e){}
  let redir=null;try{redir=localStorage.getItem('tc_cloud_redirect');}catch(e){}
  if(!redir)setTimeout(()=>cloudAutoSync(true),800);});
window.addEventListener('cloud-redirect-login',async()=>{
  cloudLoggingIn=true;try{await cloudPostLogin();}finally{cloudLoggingIn=false;try{localStorage.removeItem('tc_cloud_redirect');}catch(e){}try{cloudGateUpdate();}catch(e){}}
});
window.addEventListener('cloud-login-error',ev=>{const e=ev.detail&&ev.detail.error;if(e&&!cloudIsCancel(e))alert(cloudErrMsg(e));});

/* ---------- TIỆN ÍCH: THÔNG BÁO NHỎ ---------- */
let _mtT=null;
function showMiniToast(msg,warn){const t=document.getElementById('miniToast');if(!t)return;t.textContent=msg;t.classList.toggle('warn',!!warn);t.classList.add('show');clearTimeout(_mtT);_mtT=setTimeout(()=>t.classList.remove('show'),warn?4200:2600);}

/* ---------- CẢNH BÁO NGÂN SÁCH ---------- */
function budgetWarn(tx){
  if(!tx||tx.type!=='chi')return;
  const ik=itemKey(tx.group,tx.item);
  if(budgets[ik]){const ymI=(tx.date||todayStr()).slice(0,7),bI=budgets[ik];
    const spI=txs.filter(t=>t.type==='chi'&&isCashFlow(t)&&t.group===tx.group&&t.item===tx.item&&(t.date||'').slice(0,7)===ymI).reduce((s,t)=>s+(t.amount||0),0);
    const pI=Math.round(spI/bI*100);
    if(spI>bI){showMiniToast('⚠️ Mục "'+tx.item+'" đã VƯỢT ngân sách: '+fmtShort(spI)+' / '+fmtShort(bI)+' ('+pI+'%)',true);return;}
    if(pI>=80){showMiniToast('⚠️ Mục "'+tx.item+'" đã dùng '+pI+'% ngân sách ('+fmtShort(spI)+' / '+fmtShort(bI)+')',true);return;}}
  if(!budgets[tx.group])return;
  const ym=(tx.date||todayStr()).slice(0,7),bud=budgets[tx.group];
  const spent=txs.filter(t=>t.type==='chi'&&isCashFlow(t)&&t.group===tx.group&&(t.date||'').slice(0,7)===ym).reduce((s,t)=>s+(t.amount||0),0);
  const pct=Math.round(spent/bud*100);
  if(spent>bud)showMiniToast('⚠️ "'+tx.group+'" đã VƯỢT ngân sách tháng: '+fmtShort(spent)+' / '+fmtShort(bud)+' ('+pct+'%)',true);
  else if(pct>=80)showMiniToast('⚠️ "'+tx.group+'" đã dùng '+(spent===bud?'hết ':'')+pct+'% ngân sách tháng ('+fmtShort(spent)+' / '+fmtShort(bud)+')',true);
}

/* ---------- NHẮC CÀI APP (iPhone) ---------- */
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
function isStandalone(){return !!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));}
function renderInstallTip(){
  const el=document.getElementById('installTip');if(!el)return;
  let sn=0;try{sn=+localStorage.getItem('tc_install_snooze')||0;}catch(e){}
  el.style.display=(isIOS()&&!isStandalone()&&Date.now()>sn)?'flex':'none';
}
function snoozeInstallTip(){try{localStorage.setItem('tc_install_snooze',String(Date.now()+7*864e5));}catch(e){}renderInstallTip();}

/* ---------- NHẮC HẠN (7 NGÀY TỚI) ---------- */
let remindDays={};
function renderReminders(){
  const el=document.getElementById('remindCard');if(!el)return;
  const today=todayStr(),lim=addDays(today,7),days={};
  const day=dt=>{const k=dt<today?'od':dt;return days[k]||(days[k]={p:0,i:0,rec:[],debt:[],loans:[],dates:[]});};
  loans.forEach(l=>{if(typeof ensureLoanV2==='function')ensureLoanV2(l);if(l.status==='closed'||!l.termMonths)return;
    const d=loanDueUntil(l,lim);Object.keys(d.items).forEach(dt=>{const it=d.items[dt];if(!it.p&&!it.i)return;const g=day(dt);g.p+=it.p||0;g.i+=it.i||0;
      let e=g.loans.find(x=>x.id===l.id);if(!e){e={id:l.id,name:l.name,p:0,i:0,until:dt};g.loans.push(e);}e.p+=it.p||0;e.i+=it.i||0;if(dt>e.until)e.until=dt;g.dates.push(dt);});});
  const cur=today.slice(0,7);
  recurring.forEach(r=>{
    const nom=(ym)=>{const y=+ym.slice(0,4),m=+ym.slice(5,7)-1;const dim=new Date(y,m+1,0).getDate();return ymd(new Date(y,m,Math.min(r.day,dim)));};
    /* v140: cuối tháng ghi trước kỳ tháng sau thì lastLoggedYm lớn hơn tháng này, không nhắc lại tháng này nữa */
    let dt=r.lastLoggedYm>=cur?nom(addMonths(r.lastLoggedYm+'-01',1).slice(0,7)):nom(cur);
    if(dt<=lim){const g=day(dt);g.rec.push(r);g.dates.push(dt);(g.recDt=g.recDt||{})[r.id]=dt;}
  });
  txs.forEach(t=>{if(t.type==='family'&&t.repay&&!t.settled&&!t.settleOf&&t.dueDate&&t.dueDate<=lim){const g=day(t.dueDate);(g.fam=g.fam||[]).push(t);g.dates.push(t.dueDate);}});
  /* v126: thẻ tín dụng đến hạn trả + sổ tiết kiệm sắp đáo hạn */
  wallets.forEach(w=>{
    if(isCredit(w)){const c=creditDue(w);if(c&&c.amt>0&&c.date<=lim){const g=day(c.date);(g.cards=g.cards||[]).push({w,amt:c.amt,part:c.amt<creditDebt(w)});g.dates.push(c.date);}}
    else if(w.type==='saving'&&!w.matured&&w.maturityDate&&w.maturityDate<=lim&&(w.balance||0)>0){const g=day(w.maturityDate);(g.savs=g.savs||[]).push(w);g.dates.push(w.maturityDate);}
  });
  /* cho vay / nợ người khác hiện ở thẻ "Cho vay & vay nợ" nên không nhắc lại ở đây */
  remindDays=days;
  const keys=Object.keys(days).sort((a,b)=>a==='od'?-1:b==='od'?1:a.localeCompare(b));
  if(!keys.length){el.style.display='none';return;}
  const when=d=>{const k=daysBetween(today,d);return k===0?'Hôm nay':k===1?'Ngày mai':'';};
  let week=0;
  const html=keys.map(k=>{
    const g=days[k],recChi=g.rec.filter(r=>r.type!=='thu').reduce((s,r)=>s+(r.amount||0),0);
    const famOut=(g.fam||[]).filter(t=>t.dir==='in').reduce((s,t)=>s+t.amount,0);
    const total=g.p+g.i+recChi+famOut+(g.debtOwe||0)+(g.cards||[]).reduce((s,x)=>s+x.amt,0);week+=total;
    const od=k==='od',w=od?'':when(k);
    const label=od?'⚠ Quá hạn'+(g.dates.length?' <small>(từ '+dmy(g.dates.sort()[0])+')</small>':''):dmy(k)+(w?' <small>('+w+')</small>':'');
    let lines='';
    /* v116: mỗi khoản vay một dòng, ghi rõ tên + số tiền, nút "Đã trả" riêng từng khoản */
    g.loans.forEach(x=>{const l=loans.find(y=>y.id===x.id);const parts=[];if(x.p)parts.push('gốc '+fmtShort(x.p));if(x.i)parts.push('lãi '+(l&&loanIOver(l,loanNominalOf(l,x.until))!=null?'':'≈')+fmtShort(x.i));
      lines+='<div class="rc-line"><span onclick="showScreen(\'loans\')">🏦 '+pfEsc(x.name)+': '+parts.join(' + ')+'</span><button class="rc-pay" onclick="openLoanDuePay('+x.id+',\''+x.until+'\')">Đã trả</button></div>';});
    g.rec.forEach(r=>{lines+='<div class="rc-line"><span onclick="showScreen(\'recurring\')">🔁 '+pfEsc(r.name)+': '+(r.type==='thu'?'thu ':'chi ')+fmtShort(r.amount)+'</span><button class="rc-pay" onclick="logRecurringNow('+r.id+',\''+(g.recDt&&g.recDt[r.id]||k)+'\')">'+(r.type==='thu'?'Đã nhận':'Ghi')+'</button></div>';});
    (g.fam||[]).forEach(t=>{lines+='<div class="rc-line"><span onclick="showScreen(\'family\')">🏠 '+(t.dir==='in'?'Trả lại '+t.person+' ':t.person+' hẹn trả bạn ')+fmtShort(t.amount)+'</span><button class="rc-pay" onclick="settleFam('+t.id+')">'+(t.dir==='in'?'Đã trả':'Đã nhận')+'</button></div>';});
    (g.cards||[]).forEach(x=>{lines+='<div class="rc-line"><span onclick="openWalletQuick('+x.w.id+')">💳 '+pfEsc(x.w.name)+': '+(x.part?'sao kê ':'dư nợ ')+fmtShort(x.amt)+'</span><button class="rc-pay" onclick="openCreditPay('+x.w.id+','+x.amt+')">Trả thẻ</button></div>';});
    (g.savs||[]).forEach(w=>{const due=w.maturityDate<=today;lines+='<div class="rc-line"><span onclick="openWalletQuick('+w.id+')">🐷 '+pfEsc(w.name)+' đáo hạn '+fmtShort(w.balance)+'<small class="rc-sub">'+savMatText(w)+'</small></span>'+
      (due?'<button class="rc-pay" onclick="checkMaturedSavings()">Nhận tiền</button>':'<button class="rc-pay" onclick="openWalletEdit('+w.id+')">Xem sổ</button>')+'</div>';});
    g.debt.forEach(d=>{lines+=debtIsIn(d)?'<div class="rc-line" onclick="openDebts(\'in\')"><span>💸 Trả nợ '+d.person+' '+fmtShort(d.amount)+'</span></div>':'<div class="rc-line" onclick="openDebts(\'out\')"><span>🤝 '+d.person+' hẹn trả bạn '+fmtShort(d.amount)+'</span></div>';});
    return '<div class="rc-day'+(od?' od':'')+'"><div class="rc-head"><span class="rc-date">'+label+'</span>'+
      (total?'<span class="rc-sum">Tổng phải trả <b>'+fmtShort(total)+' VND</b></span>':'')+'</div>'+lines+'</div>';
  }).join('');
  const have=getCashWallets().reduce((s,x)=>s+(x.balance||0),0); /* không trừ dư nợ thẻ ở đây: nợ thẻ đến hạn đã nằm trong "cần chuẩn bị" */
  const weekHtml=week>0?'<div class="rc-week"><div><span>Cả 7 ngày cần chuẩn bị</span><b>'+fmtShort(week)+' VND</b></div>'+
    (have<week?'<div class="rc-short">⚠ Ví chi tiêu hiện có '+fmtShort(have)+' — còn thiếu <b>'+fmtShort(week-have)+' VND</b></div>':'<div class="rc-ok">✓ Ví chi tiêu đủ tiền ('+fmtShort(have)+')</div>')+'</div>':'';
  el.innerHTML='<div class="rc-title">🔔 Sắp đến hạn (7 ngày tới)</div>'+weekHtml+html;
  /* v146: mặc định chỉ hiện khoản quá hạn + ngày gần nhất; các ngày sau thu lại (còn đúng 1 khoản thì hiện luôn) */
  const ds=[...el.querySelectorAll('.rc-day')],far=ds.slice(ds[0].classList.contains('od')?2:1),all=el.querySelectorAll('.rc-line').length;
  if(far.reduce((s,d)=>s+d.querySelectorAll('.rc-line').length,0)>1){
    far.forEach(d=>d.classList.add('rc-hide'));
    const b=document.createElement('button');b.type='button';b.className='rc-more';
    const lb=()=>{b.textContent=remindOpen?'Thu gọn ▴':'Xem cả '+all+' khoản ▾';b.setAttribute('aria-expanded',remindOpen);el.classList.toggle('open',remindOpen);};
    b.onclick=()=>{remindOpen=!remindOpen;lb();};lb();el.appendChild(b);
  }
  el.style.display='block';
}
var remindOpen=false; /* giữ trạng thái mở khi vẽ lại */
let remindPayKey=null;
function openRemindPay(k){
  const g=remindDays[k];if(!g||!g.loans.length)return;remindPayKey=k;
  const wl=getSpendableWallets();
  const tot=g.loans.reduce((s,x)=>s+x.p+x.i,0);
  document.getElementById('appModalBody').innerHTML='<h3>Xác nhận đã trả khoản vay</h3>'+
    '<div class="rp-list">'+g.loans.map(x=>'<div class="rp-row"><span>'+x.name+'</span><span>'+(x.p?'Gốc '+fmtShort(x.p):'')+(x.p&&x.i?' • ':'')+(x.i?'Lãi '+fmtShort(x.i):'')+'</span></div>').join('')+
    '<div class="rp-row rp-tot"><span>Tổng</span><b>'+fmt(tot)+'</b></div></div>'+
    '<label>Trả từ</label><select id="rpWallet" class="rp-select" onchange="rpHintUpd()">'+wl.map(x=>'<option value="'+x.id+'"'+(String(x.id)===lastPaySrc()?' selected':'')+'>'+x.name+' ('+fmtShort(x.balance)+')</option>').join('')+EXT_OPT.replace('value="__ext"','value="__ext"'+(lastPaySrc()===EXT_PAY||!wl.length?' selected':''))+'</select>'+
    '<div class="loan-hint" id="rpHint" style="margin:8px 0 4px;"></div>'+
    '<div class="loan-hint" style="margin:0 0 12px;opacity:.8">Lãi dùng số ước tính — nếu số thực tế khác, bạn sửa lại trong mục Khoản vay.</div>'+
    '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="confirmRemindPay()">Đã trả</button></div>';
  document.getElementById('appModal').classList.add('show');rpHintUpd();
}
function rpHintUpd(){const s=document.getElementById('rpWallet'),h=document.getElementById('rpHint');if(!s||!h)return;
  h.textContent=s.value===EXT_PAY?'Chỉ đánh dấu kỳ này đã trả và giảm dư nợ. Không trừ tiền ví nào, không ghi vào khoản Chi của bạn.':'App sẽ ghi khoản chi vào ví, trừ số dư và đánh dấu kỳ này đã trả.';}
function confirmRemindPay(){
  const g=remindDays[remindPayKey];if(!g)return;
  const walletId=document.getElementById('rpWallet').value;setLastPaySrc(walletId);const today=todayStr();
  g.loans.forEach(x=>{const l=loans.find(y=>y.id===x.id);if(!l)return;
    const p=Math.min(x.p,l.balance);payLoanCore(l,p,x.i,walletId,today,x.until);});
  saveAll();closeAppModal();renderHome();try{renderLoans();}catch(e){}
  showMiniToast('✓ Đã ghi nhận trả nợ '+fmtShort(g.loans.reduce((s,x)=>s+x.p+x.i,0))+' VND');
}
function closeAppModal(){document.getElementById('appModal').classList.remove('show');}

/* ---------- GHI NHANH ---------- */
let qaList=[];
function renderQuickAdd(){
  const wrap=document.getElementById('quickAddWrap');if(!wrap)return;
  const from=addDays(todayStr(),-90),map={};
  txs.forEach(t=>{if(t.type!=='chi'||!t.item||!t.group||(t.date||'')<from||t.loanId||t.debtId)return;const k=t.group+'|'+t.item;
    if(!map[k])map[k]={group:t.group,item:t.item,icon:t.icon,accent:t.accent,bg:t.bg,count:0,amount:t.amount,walletId:t.walletId,date:t.date};
    const m=map[k];m.count++;if((t.date||'')>=m.date){m.date=t.date;m.amount=t.amount;m.walletId=t.walletId;}});
  qaList=Object.values(map).sort((a,b)=>b.count-a.count||b.date.localeCompare(a.date)).slice(0,6);
  if(!qaList.length){wrap.style.display='none';return;}
  document.getElementById('quickAdd').innerHTML=qaList.map((q,i)=>'<button class="qa-chip" onclick="quickAdd('+i+')">'+icon(q.icon||'khac',q.accent||'#c29a5c',18)+'<span>'+q.item+'<small>'+fmtShort(q.amount)+'</small></span></button>').join('');
  wrap.style.display='block';
}
function quickAdd(i){
  const q=qaList[i];if(!q)return;
  const v=prompt('Ghi nhanh: '+q.item+' ('+q.group+')\nSố tiền:',fmtShort(q.amount));if(v===null)return;
  const amount=parseInt(String(v).replace(/\D/g,''))||0;if(amount<=0){alert('Số tiền không hợp lệ');return;}
  const g=GROUPS.chi.find(x=>x.name===q.group)||GROUPS.chi[GROUPS.chi.length-1];
  const sp=getSpendableWallets();let w=sp.find(x=>String(x.id)===String(q.walletId))||sp[0]||null;
  const tx={id:Date.now(),type:'chi',amount,group:g.name,item:q.item,icon:q.icon||g.icon,accent:g.accent,bg:q.bg||g.bg,walletId:w?w.id:null,person:'',note:'',receipt:null,date:todayStr(),time:nowTime()};
  txs.unshift(tx);if(w)w.balance-=amount;
  awardBaseLinhThach(tx);saveAll();renderHome();
  showMiniToast('✅ Đã ghi '+q.item+' '+fmtShort(amount)+(w?' • '+w.name:''));
  setTimeout(()=>budgetWarn(tx),2700);
}

/* ---------- BỘ SƯU TẬP NHÂN VẬT ---------- */
/* Thêm nhân vật mới: tải video + ảnh vào thư mục characters rồi thêm 1 dòng vào danh sách này */
const CHARACTERS=[
  {id:'c1',name:'Ngân Thương Tiểu Tướng',rarity:'Hiếm',need:0,video:'',poster:'icon-192.png',desc:'Người bạn đồng hành đầu tiên. Tay cầm ngân thương, luôn canh giữ túi tiền của bạn.'}
];
const RARITY_COLOR={'Thường':'#a99d8d','Hiếm':'#4fa3ff','Sử thi':'#b67cff','Huyền thoại':'#f0c24b'};
const CHAR_SLOTS=6;
function charOwned(c){return (rewardProfile.total_points||0)>=(c.need||0);}
function companionId(){let id='';try{id=localStorage.getItem('tc_companion')||'';}catch(e){}const c=CHARACTERS.find(x=>x.id===id);return c&&charOwned(c)?c.id:CHARACTERS[0].id;}
function applyCompanion(){
  if(!isTuTien())return;
  const v=document.getElementById('balChar');if(!v)return;const c=CHARACTERS.find(x=>x.id===companionId());if(!c)return;
  if(v.getAttribute('src')!==c.video){v.setAttribute('poster',c.poster);v.setAttribute('src',c.video);v.load();v.play&&v.play().catch(()=>{});}
}
function renderChars(){
  const pts=rewardProfile.total_points||0,own=CHARACTERS.filter(charOwned).length,comp=companionId();
  document.getElementById('charSum').innerHTML='<span>Đã sưu tầm <b>'+own+'/'+CHARACTERS.length+'</b></span><span>✨ Linh lực: <b>'+pts+'</b></span>';
  let html=CHARACTERS.map(c=>{const ok=charOwned(c);return '<div class="char-card'+(ok?'':' locked')+'" onclick="openCharView(\''+c.id+'\')">'+(c.id===comp?'<span class="cc-badge">Đồng hành</span>':'')+'<img src="'+c.poster+'" alt="" loading="lazy"><div class="cc-info"><div class="cc-name">'+(ok?c.name:'???')+'</div><div class="cc-rar" style="color:'+(RARITY_COLOR[c.rarity]||'#a99d8d')+'">'+(ok?c.rarity:'Cần '+c.need+' ✨')+'</div></div></div>';}).join('');
  for(let i=CHARACTERS.length;i<CHAR_SLOTS;i++)html+='<div class="char-card soon"><span>?</span>Sắp ra mắt</div>';
  document.getElementById('charGrid').innerHTML=html;
}
function openCharView(id){
  const c=CHARACTERS.find(x=>x.id===id);if(!c)return;const ok=charOwned(c),comp=companionId()===c.id;
  document.getElementById('cvSheet').innerHTML=(ok?'<video src="'+c.video+'" poster="'+c.poster+'" autoplay muted loop playsinline></video>':'<img src="'+c.poster+'" style="filter:brightness(0) drop-shadow(0 0 2px #c29a5c)">')+
    '<div class="cv-name">'+(ok?c.name:'Nhân vật bí ẩn')+'</div><div class="cc-rar" style="font-weight:700;color:'+(RARITY_COLOR[c.rarity]||'#a99d8d')+'">'+c.rarity+'</div>'+
    '<div class="cv-desc">'+(ok?c.desc:'Tích luỹ đủ <b>'+c.need+' ✨ linh lực</b> để mở khoá (hiện có '+(rewardProfile.total_points||0)+').')+'</div>'+
    (ok?(comp?'<button class="save-btn ghost-btn" disabled>✓ Đang là bạn đồng hành</button>':'<button class="save-btn" onclick="setCompanion(\''+c.id+'\')">Chọn làm bạn đồng hành</button>'):'')+
    '<button class="save-btn ghost-btn" onclick="closeCharView()">Đóng</button>';
  document.getElementById('charView').classList.add('show');
}
function closeCharView(){document.getElementById('charView').classList.remove('show');document.getElementById('cvSheet').innerHTML='';}
function setCompanion(id){try{localStorage.setItem('tc_companion',id);}catch(e){}closeCharView();renderChars();applyCompanion();showMiniToast('✅ Đã đổi bạn đồng hành');}

/* ---------- ADMIN: ai đang dùng app (chỉ chủ app) ---------- */
let adminTimer=null;
function openAdmin(){if(!isOwner()){showMiniToast('Chỉ chủ app mới mở được trang này',true);return;}showScreen('admin');renderAdmin();clearInterval(adminTimer);adminTimer=setInterval(()=>{if(currentScreen()==='admin')renderAdmin(true);else{clearInterval(adminTimer);adminTimer=null;}},30000);}
function adminAgo(ms){const s=Math.max(0,Math.round((Date.now()-ms)/1000));if(s<60)return 'vừa xong';if(s<3600)return Math.floor(s/60)+' phút trước';if(s<86400)return Math.floor(s/3600)+' giờ trước';return Math.floor(s/86400)+' ngày trước';}
async function renderAdmin(silent){
  const box=document.getElementById('adminBody');if(!box)return;
  if(!silent)box.innerHTML='<p style="color:var(--sub);font-size:13px;">Đang tải danh sách...</p>';
  let list;
  try{list=await window.Cloud.adminListUsers();}
  catch(e){
    box.innerHTML='<div class="tip" style="text-align:left;line-height:1.5;"><b>Chưa đọc được danh sách người dùng.</b><br>Hãy vào Firebase Console → Firestore Database → Rules, dán nội dung file <b>firestore.rules</b> mới rồi bấm <b>Publish</b>. Sau đó bấm Tải lại.<br><small style="color:var(--sub);">'+pfEsc((e&&e.code)||(e&&e.message)||'')+'</small></div><button class="save-btn" onclick="renderAdmin()">Tải lại</button>';
    return;
  }
  list.sort((a,b)=>(b.lastSeen||0)-(a.lastSeen||0));
  const ONLINE=6*60*1000,now=Date.now();
  const rowH=u=>{
    const on=now-(u.lastSeen||0)<ONLINE;
    const nm=u.name||String(u.email||'?').split('@')[0];
    const av=u.photo?'<img src="'+pfEsc(u.photo)+'" referrerpolicy="no-referrer" style="width:38px;height:38px;border-radius:50%;object-fit:cover;">':pfInitialHtml(nm);
    const when=u.lastSeen?new Date(u.lastSeen):null;
    const abs=when?(String(when.getHours()).padStart(2,'0')+':'+String(when.getMinutes()).padStart(2,'0')+' '+dmy(when.toISOString().slice(0,10))):'';
    return '<div class="ad-row" style="display:flex;gap:12px;align-items:center;padding:12px 4px;border-bottom:1px solid rgba(194,154,92,.18);'+(on?'':'opacity:.82;')+'">'+
      '<div style="position:relative;flex:none;width:38px;height:38px;">'+av+'<i style="position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;border:2px solid var(--bg,#0e0d0c);background:'+(on?'#4cd08a':'#6b6259')+'"></i></div>'+
      '<div style="min-width:0;flex:1;"><div style="font-weight:700;">'+pfEsc(nm)+(u.email&&u.email.toLowerCase()==='leminhdbc.hn@gmail.com'?' <small style="color:#c29a5c;">(Admin)</small>':'')+'</div>'+
      '<div style="font-size:12px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;">'+pfEsc(u.email||'')+'</div>'+
      '<div style="font-size:11.5px;color:var(--sub);margin-top:2px;">'+pfEsc(u.device||'?')+(u.standalone?' · App':' · Web')+' · v'+pfEsc(u.version||'?')+(u.firstSeen?' · dùng từ '+dmy(new Date(u.firstSeen).toISOString().slice(0,10)):'')+'</div></div>'+
      '<div style="flex:none;text-align:right;font-size:12px;line-height:1.35;color:'+(on?'#4cd08a':'var(--sub)')+';font-weight:'+(on?700:400)+'">'+(on?'● Đang online':'○ Offline<br><span style="font-size:11px;">'+adminAgo(u.lastSeen||0)+'</span><br><span style="font-size:10.5px;opacity:.8;">'+abs+'</span>')+'</div></div>';
  };
  const onl=list.filter(u=>now-(u.lastSeen||0)<ONLINE),off=list.filter(u=>now-(u.lastSeen||0)>=ONLINE);
  const sec=(title,arr,color)=>'<div style="margin:16px 2px 2px;font-weight:800;font-size:13.5px;color:'+color+';">'+title+' ('+arr.length+')</div>'+(arr.length?arr.map(rowH).join(''):'<p style="color:var(--sub);font-size:12.5px;margin:6px 4px;">Không có ai.</p>');
  box.innerHTML='<div class="total-card"><div class="tc-l">Online · Offline · Tổng người dùng</div><div class="tc-v"><span style="color:#4cd08a">'+onl.length+'</span> · '+off.length+' · '+list.length+'</div></div>'+
    '<p style="color:var(--sub);font-size:12px;margin:8px 0 0;">Gồm tất cả người từng đăng nhập Google và mở app từ bản v63 trở lên. Người bấm “Dùng thử không cần đăng nhập” không được ghi nhận. Tự làm mới mỗi 30 giây.</p>'+
    sec('🟢 Đang online',onl,'#4cd08a')+sec('⚪ Đã dùng, hiện offline',off,'var(--sub)')+
    '<button class="save-btn ghost-btn" style="margin-top:14px;" onclick="renderAdmin()">↻ Tải lại</button>';
}
/* ---------- MẬT KHẨU (PIN 6 số) ---------- */
const PIN_LEN=6;let pinBuf='',pinMode='unlock',pinFirst='',pinFails=0,pinLockUntil=0,pinHiddenAt=0,pendingUser='',userOnlyChange=false;
function userIsSet(){try{return !!localStorage.getItem('tc_user_hash');}catch(e){return false;}}
function normUser(u){return String(u||'').trim().toLowerCase().replace(/\s+/g,' ');}
async function pinUserNext(){
  const u=normUser(document.getElementById('lockUser').value);
  if(u.length<3){pinSub('Tên đăng nhập cần ít nhất 3 ký tự',true);return;}
  pendingUser=u;
  if(userOnlyChange){localStorage.setItem('tc_user_hash',await pinHash('u:'+u));profileSetLoginName(u);pendingUser='';userOnlyChange=false;pinHide();updateLockMenu();showMiniToast('✅ Đã đổi tên đăng nhập');return;}
  pinShow('set',true);
}
async function pinHash(pin){
  let salt=localStorage.getItem('tc_pin_salt');
  if(!salt){salt=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('tc_pin_salt',salt);}
  const txt=salt+':'+pin;
  if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');}
  let h=0;for(let i=0;i<txt.length;i++)h=(h*31+txt.charCodeAt(i))|0;return 'f'+h;
}
function pinIsSet(){try{return !!localStorage.getItem('tc_pin_hash');}catch(e){return false;}}
function pinRender(){
  document.getElementById('lockDots').innerHTML=Array.from({length:PIN_LEN},(_,i)=>'<i class="'+(i<pinBuf.length?'on':'')+'"></i>').join('');
}
function pinBuildPad(){
  const keys=['1','2','3','4','5','6','7','8','9','','0','⌫'];
  document.getElementById('lockPad').innerHTML=keys.map(k=>k===''?'<span></span>':'<button class="'+(k==='⌫'?'ghost':'')+'" onclick="pinKey(\''+k+'\')">'+k+'</button>').join('');
}
function pinShow(mode,keepUser){
  pinMode=mode;pinBuf='';pinFirst='';if(!keepUser&&mode!=='setUser')pendingUser='';
  const T={unlock:['Nhập mật khẩu',isTuTien()?'Linh thú đang canh giữ sổ thu chi của bạn':'Nhập mật khẩu để mở sổ thu chi'],set:['Đặt mật khẩu mới','Nhập '+PIN_LEN+' số bạn dễ nhớ'],verifyOff:['Nhập mật khẩu hiện tại','Để tắt mật khẩu'],verifyChange:['Nhập mật khẩu hiện tại','Để đổi mật khẩu'],verifyChangeUser:['Nhập mật khẩu hiện tại','Để đổi tên đăng nhập'],setUser:['Đặt tên đăng nhập','Phải nhập đúng tên này (và mật khẩu) mới mở được app']}[mode];
  if(mode==='unlock'&&userIsSet()){T[0]='Đăng nhập';T[1]='Nhập tên đăng nhập và mật khẩu';}
  const uIn=document.getElementById('lockUser'),showU=mode==='setUser'||(mode==='unlock'&&userIsSet());
  uIn.style.display=showU?'':'none';uIn.value='';
  document.getElementById('lockNext').style.display=mode==='setUser'?'':'none';
  document.getElementById('lockDots').style.display=mode==='setUser'?'none':'';
  document.getElementById('lockPad').style.display=mode==='setUser'?'none':'';
  document.getElementById('lockTitle').textContent=T[0];pinSub(T[1]);
  document.getElementById('lockForgot').style.display=mode==='unlock'?'':'none';
  document.getElementById('lockCancel').style.display=mode==='unlock'?'none':'';
  pinBuildPad();pinRender();
  document.getElementById('lockScreen').classList.add('show');
  if(mode==='unlock'&&!pinIsSet()&&bioIsSet()){
    ['lockDots','lockPad'].forEach(id=>document.getElementById(id).style.display='none');
    document.getElementById('lockTitle').textContent='Mở khoá bằng Face ID';pinSub('Chạm nút bên dưới để mở sổ thu chi');
    document.getElementById('lockForgot').textContent='Không dùng được Face ID?';
  }else document.getElementById('lockForgot').textContent='Quên mật khẩu?';
  document.getElementById('lockBio').className=(mode==='unlock'&&!pinIsSet()&&bioIsSet())?'lock-next':'';
  bioUpdateBtn();if(mode==='unlock')setTimeout(()=>bioUnlock(true),250);
}
function pinSub(t,err){const e=document.getElementById('lockSub');e.textContent=t;e.classList.toggle('err',!!err);}
function pinHide(){document.getElementById('lockScreen').classList.remove('show');document.documentElement.classList.remove('is-locked');}
function pinCancel(){pendingUser='';userOnlyChange=false;pinHide();updateLockMenu();}
function pinWrong(msg){const d=document.getElementById('lockDots');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');if(navigator.vibrate)navigator.vibrate(120);pinBuf='';pinRender();pinSub(msg,true);}
async function pinKey(k){
  if(Date.now()<pinLockUntil){pinSub('Sai nhiều lần. Thử lại sau '+Math.ceil((pinLockUntil-Date.now())/1000)+' giây',true);return;}
  if(k==='⌫'){pinBuf=pinBuf.slice(0,-1);pinRender();return;}
  if(pinBuf.length>=PIN_LEN)return;
  pinBuf+=k;pinRender();
  if(pinBuf.length<PIN_LEN)return;
  const entered=pinBuf;
  if(pinMode==='set'){
    if(!pinFirst){pinFirst=entered;pinBuf='';pinRender();document.getElementById('lockTitle').textContent='Nhập lại mật khẩu';pinSub('Xác nhận '+PIN_LEN+' số vừa nhập');return;}
    if(entered!==pinFirst){pinFirst='';document.getElementById('lockTitle').textContent='Đặt mật khẩu mới';pinWrong('Hai lần nhập không khớp, nhập lại từ đầu');return;}
    localStorage.setItem('tc_pin_hash',await pinHash(entered));
    if(pendingUser){localStorage.setItem('tc_user_hash',await pinHash('u:'+pendingUser));profileSetLoginName(pendingUser);pendingUser='';}
    pinHide();updateLockMenu();
    showRewardToast({custom:'🔒 Đã bật mật khẩu. Hãy nhớ kỹ, quên sẽ phải xoá dữ liệu!'});return;
  }
  let ok=(await pinHash(entered))===localStorage.getItem('tc_pin_hash');
  if(ok&&pinMode==='unlock'&&userIsSet()){ok=(await pinHash('u:'+normUser(document.getElementById('lockUser').value)))===localStorage.getItem('tc_user_hash');}
  if(ok&&pinMode==='unlock'&&userIsSet())profileSetLoginName(normUser(document.getElementById('lockUser').value));
  if(!ok){pinFails++;if(pinFails>=5){pinFails=0;pinLockUntil=Date.now()+30000;pinWrong('Sai 5 lần. Vui lòng đợi 30 giây');}else pinWrong((pinMode==='unlock'&&userIsSet()?'Sai tên đăng nhập hoặc mật khẩu (':'Sai mật khẩu (')+pinFails+'/5)');return;}
  pinFails=0;
  if(pinMode==='unlock'){pinHide();petPlayVideo();return;}
  if(pinMode==='verifyChangeUser'){userOnlyChange=true;pinShow('setUser');return;}
  if(pinMode==='verifyOff'){localStorage.removeItem('tc_pin_hash');localStorage.removeItem('tc_user_hash');profileSetLoginName('');pinHide();updateLockMenu();updateBioMenu();showRewardToast({custom:bioIsSet()?'🔓 Đã tắt mật khẩu (vẫn mở app bằng Face ID)':'🔓 Đã tắt đăng nhập'});return;}
  if(pinMode==='verifyChange'){pinShow('set');return;}
}
function pinForgot(){
  if(!confirm('Mật khẩu không thể khôi phục vì chỉ lưu trên máy này.\n\nCách duy nhất là XOÁ TOÀN BỘ dữ liệu trên máy (giao dịch, ví, pet...). Nếu bạn có file sao lưu JSON thì có thể khôi phục lại sau.\n\nTiếp tục?'))return;
  if(!confirm('Xác nhận lần cuối: xoá toàn bộ dữ liệu và mật khẩu?'))return;
  try{localStorage.clear();}catch(e){}location.reload();
}
function openPinSettings(){
  if(!pinIsSet()){userOnlyChange=false;pinShow('setUser');return;}
  const c=prompt('Đăng nhập đang BẬT'+(userIsSet()?'':' (chưa có tên đăng nhập)')+'.\nGõ 1 để đổi mật khẩu\nGõ 2 để '+(userIsSet()?'đổi':'đặt')+' tên đăng nhập\nGõ 3 để tắt đăng nhập','1');
  if(c==='1')pinShow('verifyChange');else if(c==='2')pinShow('verifyChangeUser');else if(c==='3')pinShow('verifyOff');
}
function lockOn(){return pinIsSet()||bioIsSet();}
/* Tự khoá (Cài đặt › Tự khoá): số phút sau khi rời app / không dùng; mặc định 1 phút như trước */
function autoLockMin(){let v=1;try{const s=localStorage.getItem('tc_autolock');if(s!==null&&s!=='')v=+s;}catch(e){}return [0,1,5,15].includes(v)?v:1;}
function autoLockMs(){return autoLockMin()*60000;}
function updateLockMenu(){const e=document.getElementById('more-lock');if(e)e.innerHTML='<span>'+icon('lock','#c29a5c',20)+'</span><span>Tên đăng nhập & mật khẩu</span><span style="margin-left:auto;font-size:12.5px;color:'+(pinIsSet()?'var(--green)':'var(--sub)')+'">'+(pinIsSet()?(userIsSet()?'Đang bật':'Chưa có tên'):'Chưa bật')+'</span>';}
function updateCloudMenu(){
  const e=document.getElementById('more-cloud');if(!e)return;
  const on=window.Cloud&&window.Cloud.isLoggedIn();
  e.innerHTML='<span>'+icon('cloudsync','#c29a5c',20)+'</span><span>Đồng bộ nhiều thiết bị (Cloud)</span><span style="margin-left:auto;font-size:12.5px;color:'+(on?'var(--green)':'var(--sub)')+'">'+(on?'Đang bật':'Chưa bật')+'</span>';
}
/* ---------- FACE ID / VÂN TAY (WebAuthn) ----------
   Chỉ là cách mở khoá NHANH thay cho gõ mật khẩu, dùng sinh trắc học của máy (Face ID trên iPhone).
   Mật khẩu PIN vẫn là chốt chính: quên/không dùng được Face ID vẫn nhập PIN như cũ.
   Khoá Face ID nằm trong chip của máy; app chỉ nhớ mã nhận dạng (tc_bio_id) trên thiết bị này. */
const BIO_KEY='tc_bio_id';let bioAvail=false,bioBusy=false;
function bioB64u(buf){let s='';new Uint8Array(buf).forEach(b=>s+=String.fromCharCode(b));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function bioFromB64u(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s);return Uint8Array.from(b,c=>c.charCodeAt(0));}
function bioIsSet(){try{return !!localStorage.getItem(BIO_KEY);}catch(e){return false;}}
function bioUpdateBtn(){const b=document.getElementById('lockBio');if(b)b.style.display=(pinMode==='unlock'&&bioIsSet())?'':'none';}
function updateBioMenu(){const e=document.getElementById('more-bio');if(!e)return;
  const on=bioIsSet();
  e.innerHTML='<span>'+icon('facescan','#c29a5c',20)+'</span><span>Mở khoá bằng Face ID</span><span style="margin-left:auto;font-size:12.5px;color:'+(on?'var(--green)':'var(--sub)')+'">'+(on?'Đang bật':(bioAvail?'Chưa bật':'Máy không hỗ trợ'))+'</span>';}
async function bioCheck(){
  try{bioAvail=!!(window.PublicKeyCredential&&PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());}catch(e){bioAvail=false;}
  updateBioMenu();bioUpdateBtn();
}
async function bioEnable(){
  if(!bioAvail){showMiniToast('Thiết bị hoặc trình duyệt này không hỗ trợ Face ID',true);return;}
  try{
    const cred=await navigator.credentials.create({publicKey:{
      challenge:crypto.getRandomValues(new Uint8Array(32)),
      rp:{name:'Sổ Thu Chi'},
      user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'so-thu-chi',displayName:'Sổ Thu Chi'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
      authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},
      timeout:60000}});
    localStorage.setItem(BIO_KEY,bioB64u(cred.rawId));
    showMiniToast('✅ Đã bật mở khoá bằng Face ID');
  }catch(e){showMiniToast('Chưa bật được Face ID (đã huỷ hoặc không xác thực được)',true);}
  updateBioMenu();bioUpdateBtn();
}
async function bioDisable(){
  if(!confirm(pinIsSet()?'Tắt mở khoá bằng Face ID? (Vẫn dùng mật khẩu như bình thường)':'Tắt Face ID sẽ TẮT LUÔN khoá app (vì bạn chưa đặt mật khẩu). Tiếp tục?'))return;
  if(!pinIsSet()){try{await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:bioFromB64u(localStorage.getItem(BIO_KEY)),transports:['internal']}],userVerification:'required',timeout:60000}});}catch(e){showMiniToast('Cần xác thực Face ID để tắt',true);return;}}
  try{localStorage.removeItem(BIO_KEY);}catch(e){}
  updateBioMenu();bioUpdateBtn();showMiniToast('Đã tắt Face ID');
}
function toggleBio(){if(bioIsSet())bioDisable();else bioEnable();}
async function bioUnlock(silent){
  if(bioBusy||!bioIsSet()||pinMode!=='unlock')return;
  bioBusy=true;
  try{
    await navigator.credentials.get({publicKey:{
      challenge:crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials:[{type:'public-key',id:bioFromB64u(localStorage.getItem(BIO_KEY)),transports:['internal']}],
      userVerification:'required',timeout:60000}});
    pinFails=0;pinHide();petPlayVideo();
  }catch(e){if(!silent)pinSub('Face ID không thành công — hãy nhập mật khẩu',true);}
  bioBusy=false;
}
bioCheck();
// Khoá lại khi rời app quá 1 phút
document.addEventListener('visibilitychange',()=>{if(!lockOn())return;if(document.hidden)pinHiddenAt=Date.now();else if(pinHiddenAt&&Date.now()-pinHiddenAt>=autoLockMs()){document.documentElement.classList.add('is-locked');pinShow('unlock');}});
if(lockOn())pinShow('unlock');
updateLockMenu();
updateCloudMenu();
try{updateOwnerUI();}catch(e){}

/* ---------- INIT ---------- */
/* ---------- TỰ CẬP NHẬT PHIÊN BẢN MỚI ---------- */
const APP_VERSION='154';window.APP_VERSION=APP_VERSION;
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{try{r.update();}catch(e){}}).catch(()=>{}));}
async function hardUpdate(){
  try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)));}}catch(e){}
  try{if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()));}}catch(e){}
  location.replace(location.pathname+'?u='+Date.now());
}
async function checkUpdate(manual){
  try{
    const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;
    const j=await r.json();
    if(String(j.v)!==APP_VERSION){
      let last=null;try{last=sessionStorage.getItem('tc_upd_to');}catch(e){}
      if(last===String(j.v)&&!manual)return; // tránh tải lại liên tục
      try{sessionStorage.setItem('tc_upd_to',String(j.v));}catch(e){}
      showMiniToast('⬇ Đang cập nhật phiên bản mới...');setTimeout(hardUpdate,600);
    }else if(manual)showMiniToast('✓ Bạn đang dùng bản mới nhất (v'+APP_VERSION+')');
  }catch(e){if(manual)showMiniToast('Không kiểm tra được — hãy thử lại khi có mạng',true);}
}
window.addEventListener('load',()=>setTimeout(()=>checkUpdate(false),1500));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate(false);});
(function(){const el=document.getElementById('more-update');if(el)el.innerHTML='<span>'+icon('appupdate','#c29a5c',20)+'</span><span>Cập nhật app<small class="more-sub">Phiên bản '+APP_VERSION+' — bấm để kiểm tra</small></span>';})();
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(e){}
populateBankSelect();
renderWTypeGrid('cash');
attachThousandFormat(document.getElementById('amountInput'));
attachThousandFormat(document.getElementById('accBalInput'));
attachThousandFormat(document.getElementById('recAmount'));
attachThousandFormat(document.getElementById('editWalletBalance'));
['loanPrincipal','loanBalanceEdit','debtAmount'].forEach(id=>{const e=document.getElementById(id);if(e)attachThousandFormat(e);});
/* thanh điều hướng: mục đang chọn = icon đặc (Bold Duotone) trên nền viên thuốc, mục khác = icon nét mảnh (Linear) */
function navIcon(name){const L=window.SOLAR_ICONS_LINE;const on=icon(name,'currentColor',30);
  return L&&L[name]?'<span class="ni-off"><svg class="si" viewBox="0 0 24 24" width="30" height="30" style="color:currentColor" aria-hidden="true">'+L[name]+'</svg></span><span class="ni-on">'+on+'</span>':on;}
document.getElementById('nav-home').innerHTML=navIcon('home');
document.getElementById('nav-accounts').innerHTML=navIcon('wallet');
document.getElementById('nav-report').innerHTML=navIcon('chart');
document.getElementById('nav-more').innerHTML=navIcon('gear');
[['nav-history','clock'],['nav-budget','chart'],['nav-recurring','repeat'],['nav-debts','handshake'],['nav-borrow','wallet'],['nav-loans','bank'],['nav-family','house'],['nav-reward','paw']].forEach(([id,ic])=>{const e=document.getElementById(id);if(e)e.innerHTML=icon(ic,'currentColor',20);});
document.getElementById('more-budget').innerHTML='<span>'+icon('chart','#c29a5c',20)+'</span><span>Ngân sách</span>';
document.getElementById('more-recur').innerHTML='<span>'+icon('calendar','#c29a5c',20)+'</span><span>Thu chi định kỳ</span>';
document.getElementById('more-acc').innerHTML='<span>'+icon('wallet','#c29a5c',20)+'</span><span>Quản lý ví tiền</span>';
document.getElementById('more-hist').innerHTML='<span>'+icon('clock','#c29a5c',20)+'</span><span>Lịch sử giao dịch</span>';
document.getElementById('more-reward').innerHTML='<span>'+icon('trophy','#7f5cff',20)+'</span><span>Phần thưởng</span>';
document.getElementById('more-exportcsv').innerHTML='<span>'+icon('filetext','#c29a5c',20)+'</span><span>Xuất dữ liệu (CSV / Excel)</span>';
updateBackupInfo();
document.getElementById('more-import').innerHTML='<span>'+icon('folder','#c29a5c',20)+'</span><span>Khôi phục dữ liệu (JSON)</span>';
document.getElementById('more-family').innerHTML='<span>'+icon('house','#c29a5c',20)+'</span><span>Tiền gia đình</span>';
document.getElementById('more-debts').innerHTML='<span>'+icon('cardout','#c29a5c',20)+'</span><span>Cho vay</span>';
document.getElementById('more-borrow').innerHTML='<span>'+icon('cardin','#c29a5c',20)+'</span><span>Vay nợ khác</span>';
document.getElementById('more-loans').innerHTML='<span>'+icon('bank','#c29a5c',20)+'</span><span>Vay ngân hàng</span>';
document.getElementById('more-reward').innerHTML='<span>'+icon('paw','#c29a5c',20)+'</span><span>Nuôi Linh Thú</span>';
document.getElementById('more-chars').innerHTML='<span>'+icon('trophy','#c29a5c',20)+'</span><span>Bộ sưu tập nhân vật</span>';
renderMoreGroups();
{const e=document.getElementById('more-iconstyle');if(e)e.innerHTML='<span>'+icon('palette','#c29a5c',20)+'</span><span>Kiểu biểu tượng<small class="more-sub">'+ICON_STYLE_NAMES[iconStyle()]+' — bấm để đổi'+'</small></span>';}
document.getElementById('more-trash').innerHTML='<span>'+icon('trash','var(--red)',20)+'</span><span>Xoá toàn bộ dữ liệu</span>';
document.querySelectorAll('.more-item').forEach(el=>el.style.gap='12px');
try{sanitizeData();}catch(e){}
renderHome();
/* qua ngày mới mà app vẫn mở: mở lại app thì kiểm tra lãi tiết kiệm đến hạn */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!bootDone)return;try{checkMaturedSavings();checkMonthlyInterestAccrual();checkNoTermAccrual();}catch(e){console.error(e);}});
let bootDone=false;
function bootChecks(){
  bootDone=true;
  checkDueRecurring();
  checkMonthlyBudgetBonus();
  checkMaturedSavings();
  checkMonthlyInterestAccrual();
  checkNoTermAccrual();
  repairLoanTxAmounts();
  checkLoanPaymentsDue();
}
/* localStorage thiếu dữ liệu (đã đầy) → chờ tải bản chính từ IndexedDB rồi mới kiểm tra định kỳ/đáo hạn */
if(lsPartial){storeInit().then(bootChecks);}
else{bootChecks();storeInit();}

/* Chặn phóng to bằng 2 ngón (iOS Safari bỏ qua user-scalable=no) */
(function(){
  ['gesturestart','gesturechange','gestureend'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
  document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1)e.preventDefault();},{passive:false});
  document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault();},{passive:false});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','-','=','0'].includes(e.key))e.preventDefault();});
})();

/* ---------- TIỀN GIA ĐÌNH (không tính vào Thu/Chi) ---------- */
let famDir='in',famPerson='Vợ';
function famPeople(){const set=['Vợ'];txs.forEach(t=>{if(t.type==='family'&&t.person&&!set.includes(t.person))set.push(t.person);});['Bố','Mẹ'].forEach(x=>{if(!set.includes(x))set.push(x);});return set;}
function renderFamFields(){
  document.getElementById('famDirIn').classList.toggle('active',famDir==='in');
  document.getElementById('famDirOut').classList.toggle('active',famDir==='out');
  document.getElementById('famWalletLbl').textContent=famDir==='in'?'Tiền vào ví':'Lấy tiền từ ví';
  document.getElementById('famRepayLbl').textContent=famDir==='in'?'Đây là tiền mượn, mình phải trả lại':'Đây là cho mượn, sẽ được trả lại';
  const ppl=famPeople();if(!ppl.includes(famPerson))ppl.unshift(famPerson);
  document.getElementById('famPeople').innerHTML=ppl.map(p=>'<div class="chip'+(p===famPerson?' active':'')+'" onclick="famPerson=\''+p.replace(/'/g,'')+'\';renderFamFields()">'+p+'</div>').join('')+'<div class="chip" onclick="addFamPerson()">+ Người khác</div>';
}
function setFamDir(d){famDir=d;renderFamFields();}
function addFamPerson(){const n=(prompt('Tên người')||'').trim();if(n){famPerson=n;renderFamFields();}}
function onFamRepay(){document.getElementById('famDueWrap').style.display=document.getElementById('famRepay').checked?'block':'none';}
function readFamForm(){
  const walletId=document.getElementById('famWallet').value;
  if(!walletId){alert('Vui lòng chọn ví');return null;}
  const repay=document.getElementById('famRepay').checked;
  const o={dir:famDir,person:famPerson,walletId,repay};
  if(repay){const d=document.getElementById('famDue').value;if(d)o.dueDate=d;}
  return o;
}
/* Cách B: hiện "Gia đình hỗ trợ" và "Còn lại sau hỗ trợ" */
function renderFamSupport(elId,list,net){
  const el=document.getElementById(elId);if(!el)return;
  const fam=list.filter(t=>t.type==='family'&&!t.repay);
  if(!fam.length){el.innerHTML='';el.style.display='none';return;}
  const inn=fam.filter(t=>t.dir==='in').reduce((s,t)=>s+t.amount,0),out=fam.filter(t=>t.dir==='out').reduce((s,t)=>s+t.amount,0);
  const sup=inn-out,after=net+sup;
  el.style.display='block';
  el.innerHTML='<div class="fs-row" onclick="showScreen(\'family\')"><span>🏠 Gia đình hỗ trợ'+(out?' <small>(nhận '+fmtShort(inn)+' − đưa '+fmtShort(out)+')</small>':'')+'</span><b class="'+(sup>=0?'pos':'neg')+'">'+(sup>=0?'+':'')+fmtShort(sup)+'</b></div>'+
    '<div class="fs-row fs-after"><span>Còn lại sau hỗ trợ</span><b class="'+(after>=0?'pos':'neg')+'">'+(after>=0?'':'')+fmtShort(after)+'</b></div>';
}
let famMonth='';
function settleFam(id){
  const t=txs.find(x=>x.id===id);if(!t)return;
  const wl=getSpendableWallets();
  document.getElementById('appModalBody').innerHTML='<h3>'+(t.dir==='in'?'Trả lại ':'Nhận lại từ ')+t.person+'</h3>'+
    '<div class="rp-list"><div class="rp-row"><span>Số tiền</span><b>'+fmt(t.amount)+'</b></div><div class="rp-row"><span>Ngày '+(t.dir==='in'?'mượn':'cho mượn')+'</span><span>'+dmy(t.date)+'</span></div></div>'+
    '<label>'+(t.dir==='in'?'Trả từ ví':'Tiền về ví')+'</label><select id="fsWallet" class="rp-select">'+wl.map(x=>'<option value="'+x.id+'"'+(String(x.id)===String(t.walletId)?' selected':'')+'>'+x.name+' ('+fmtShort(x.balance)+')</option>').join('')+'</select>'+
    '<div class="edit-modal-actions" style="margin-top:14px;"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="confirmSettleFam('+t.id+')">Xác nhận</button></div>';
  document.getElementById('appModal').classList.add('show');
}
function confirmSettleFam(id){
  const t=txs.find(x=>x.id===id);if(!t)return;const wid=document.getElementById('fsWallet').value;
  const back={id:Date.now(),type:'family',dir:t.dir==='in'?'out':'in',amount:t.amount,person:t.person,walletId:wid,repay:true,settled:true,settleOf:t.id,note:(t.dir==='in'?'Trả lại khoản mượn ':'Nhận lại khoản cho mượn ')+dmy(t.date),date:todayStr(),time:nowTime()};
  txs.unshift(back);applyTxBalance(back);t.settled=true;saveAll();closeAppModal();renderFamily();renderHome();
  showMiniToast('✓ Đã ghi nhận '+(t.dir==='in'?'trả lại ':'nhận lại ')+fmt(t.amount));
}
function renderFamily(){
  const el=document.getElementById('famList');if(!el)return;
  const all=txs.filter(t=>t.type==='family');
  const months=[...new Set(all.map(t=>t.date.slice(0,7)))].sort().reverse();
  document.getElementById('famMonth').innerHTML='<option value="">Tất cả thời gian</option>'+months.map(m=>'<option value="'+m+'"'+(famMonth===m?' selected':'')+'>Tháng '+(+m.slice(5,7))+'/'+m.slice(0,4)+'</option>').join('');
  const list=all.filter(t=>!famMonth||t.date.slice(0,7)===famMonth);
  if(!all.length){el.innerHTML='<div class="empty">Chưa có giao dịch gia đình. Bấm nút + rồi chọn tab "Gia đình" để ghi tiền vợ/chồng, bố mẹ chuyển cho mình hoặc mình đưa cho họ.</div>';document.getElementById('famPeopleSum').innerHTML='';document.getElementById('famOpen').innerHTML='';return;}
  const by={};list.forEach(t=>{const b=by[t.person]||(by[t.person]={in:0,out:0});if(t.repay)return;b[t.dir]+=t.amount;});
  document.getElementById('famPeopleSum').innerHTML=Object.keys(by).map(p=>{const b=by[p],n=b.in-b.out;
    return '<div class="fam-card"><div class="fc-name">'+p+'</div><div class="fc-grid"><div><span>Đã nhận</span><b class="pos">'+fmtShort(b.in)+'</b></div><div><span>Đã đưa</span><b class="neg">'+fmtShort(b.out)+'</b></div><div><span>Chênh lệch</span><b class="'+(n>=0?'pos':'neg')+'">'+(n>=0?'+':'')+fmtShort(n)+'</b></div></div></div>';}).join('')||'';
  const open=all.filter(t=>t.repay&&!t.settled&&!t.settleOf);
  document.getElementById('famOpen').innerHTML=open.length?'<div class="section-title">Khoản mượn / cho mượn chưa trả</div>'+open.map(t=>'<div class="fam-open"><div><b>'+(t.dir==='in'?'Mượn của ':'Cho ')+t.person+(t.dir==='out'?' mượn':'')+'</b> — '+fmt(t.amount)+'<div class="fo-sub">Từ '+dmy(t.date)+(t.dueDate?' • hẹn trả '+dmy(t.dueDate):'')+'</div></div><button class="rc-pay" onclick="settleFam('+t.id+')">'+(t.dir==='in'?'Đã trả lại':'Đã nhận lại')+'</button></div>').join(''):'';
  el.innerHTML='<div class="section-title">Lịch sử</div>'+(list.length?list.map(txItemHTML).join(''):'<div class="empty">Không có giao dịch trong tháng này.</div>');
}

/* ---------- SỬA KHOẢN CHO VAY ---------- */
let editingDebtId=null;
function openDebtEdit(id){
  const d=debts.find(x=>x.id===id);if(!d)return;editingDebtId=id;
  const wl=getSpendableWallets();
  const inn=debtIsIn(d);
  document.getElementById('appModalBody').innerHTML='<h3>'+(inn?'Sửa khoản vay nợ':'Sửa khoản cho vay')+'</h3><div class="we-form">'+
    '<label>'+(inn?'Người cho vay':'Người vay')+'</label><input id="deP" class="we-in" type="text" value="'+d.person.replace(/"/g,'&quot;')+'">'+
    '<label>Số tiền (VND)</label><input id="deA" class="we-in" type="tel" inputmode="numeric" value="'+fmtShort(d.amount)+'" oninput="fmtInput(this)">'+
    '<label>'+(inn?'Ngày vay':'Ngày cho vay')+'</label><input id="deD" class="we-in" type="date" value="'+d.date+'">'+
    '<label>Ngày hẹn trả (tuỳ chọn)</label><input id="deDue" class="we-in" type="date" value="'+debtDue(d)+'">'+
    '<label>'+(inn?'Nhận tiền vào ví':'Xuất tiền từ ví')+'</label><select id="deW" class="we-in"><option value="">'+(inn?'-- Không cộng vào ví nào --':'-- Không trừ ví nào --')+'</option>'+wl.map(x=>'<option value="'+x.id+'"'+(String(x.id)===String(d.sourceWalletId)?' selected':'')+'>'+x.name+'</option>').join('')+'</select>'+
    '<label>Ghi chú</label><input id="deN" class="we-in" type="text" value="'+(d.note||'').replace(/"/g,'&quot;')+'">'+
    '</div><div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Huỷ</button><button class="edit-modal-save" onclick="saveDebtEdit()">Lưu thay đổi</button></div>'+
    '<button class="we-del" onclick="closeAppModal();deleteDebt('+d.id+')">'+icon('trash','#e0766c',17)+(inn?' Xoá khoản vay nợ':' Xoá khoản cho vay')+'</button>';
  document.getElementById('appModal').classList.add('show');
}
function saveDebtEdit(){
  const d=debts.find(x=>x.id===editingDebtId);if(!d)return;
  const person=document.getElementById('deP').value.trim(),amount=parseInt(document.getElementById('deA').value.replace(/\D/g,''))||0;
  if(!person){alert('Vui lòng nhập tên người');return;}if(amount<=0){alert('Số tiền không hợp lệ');return;}
  const got=debtPaidSum(d);if(got&&amount<=got){alert('Đã trả dần '+fmt(got)+' nên số tiền của khoản này phải lớn hơn số đó.');return;}
  const date=document.getElementById('deD').value||d.date,dueDate=document.getElementById('deDue').value||'';
  const wid=document.getElementById('deW').value||null,note=document.getElementById('deN').value.trim();
  // cập nhật giao dịch chi "Cho vay"
  let out=d.outTxId?txs.find(x=>x.id===d.outTxId):null;
  if(out){reverseTxBalance(out);}
  if(wid){
    const tpl=debtStartTx(Object.assign({},d,{person,date,note}),wid);
    if(!out){out={id:Date.now()+Math.random(),time:nowTime()};txs.unshift(out);d.outTxId=out.id;}
    Object.assign(out,tpl,{amount});applyTxBalance(out);
  }else if(out){txs=txs.filter(x=>x!==out);d.outTxId=null;}
  // khoản đã trả: cập nhật giao dịch thu hồi
  if(d.status==='paid'&&d.inTxId){const t=txs.find(x=>x.id===d.inTxId);if(t){reverseTxBalance(t);t.amount=amount-got;t.person=person;t.note=(debtIsIn(d)?'Trả nợ: ':'Thu hồi nợ: ')+person;applyTxBalance(t);}}
  debtPays(d).forEach(p=>{const t=txs.find(x=>x.id===p.txId);if(t){t.person=person;t.note=(debtIsIn(d)?'Trả nợ: ':'Thu hồi nợ: ')+person+' (trả một phần)';}});
  Object.assign(d,{person,amount,date,dueDate,sourceWalletId:wid,note});
  saveAll();closeAppModal();renderDebts();renderHome();showMiniToast(debtIsIn(d)?'✓ Đã lưu khoản vay nợ':'✓ Đã lưu khoản cho vay');
}
function undoDebtPaid(id){
  const d=debts.find(x=>x.id===id);if(!d||d.status!=='paid')return;
  if(!confirm('Đánh dấu khoản của '+d.person+' là CHƯA trả? '+(debtIsIn(d)?'Giao dịch trả nợ sẽ bị xoá và cộng lại ví.':'Giao dịch thu hồi nợ sẽ bị xoá và trừ lại ví.')))return;
  if(d.inTxId){const t=txs.find(x=>x.id===d.inTxId);if(t){reverseTxBalance(t);txs=txs.filter(x=>x!==t);}}
  d.status='pending';d.paidDate=null;d.paidWalletId=null;d.inTxId=null;
  saveAll();renderDebts();renderHome();
}

/* Chọn tài khoản nhận tiền khi sổ tiết kiệm đáo hạn */
function whenUnlocked(fn){const l=document.getElementById('lockScreen');if(!l||getComputedStyle(l).display==='none')fn();else setTimeout(()=>whenUnlocked(fn),800);}
function askPayoutWallet(list){
  whenUnlocked(()=>{
    const wl=getSpendableWallets();
    if(!wl.length){alert('Có sổ tiết kiệm đã đáo hạn nhưng chưa có tài khoản nào để nhận tiền. Hãy thêm ví/tài khoản trước.');return;}
    document.getElementById('appModalBody').innerHTML='<h3>🏦 Sổ tiết kiệm đã đáo hạn</h3><p class="bk-p">Chọn tài khoản nhận tiền. Gốc sẽ chuyển về tài khoản này, lãi được ghi vào <b>Thu nhập › Lãi tiết kiệm</b>.</p><div class="we-form">'+
      list.map(w=>'<label>'+w.name+' — gốc '+fmt(w.balance)+' (đáo hạn '+dmy(w.maturityDate)+')</label><select class="we-in" data-sav="'+w.id+'">'+wl.map(x=>'<option value="'+x.id+'">'+x.name+' ('+fmtShort(x.balance)+')</option>').join('')+'</select>').join('')+
      '</div><div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Để sau</button><button class="edit-modal-save" onclick="confirmPayoutWallet()">Nhận tiền</button></div>';
    document.getElementById('appModal').classList.add('show');
  });
}
function confirmPayoutWallet(){
  document.querySelectorAll('#appModalBody select[data-sav]').forEach(sel=>{const w=wallets.find(x=>String(x.id)===sel.dataset.sav);if(w)w.payoutWalletId=sel.value;});
  saveAll();closeAppModal();checkMaturedSavings();renderHome();try{renderAccounts();}catch(e){}
}

/* Chi tiết Tiền sẵn dùng / Tiết kiệm */
function openAssetDetail(){
  document.getElementById('appModalBody').innerHTML='<h3>Chi tiết tài sản</h3><div class="nw-row nw-in" id="assetNet"></div>'+
    '<div class="loan-hint" style="margin-bottom:12px;">Bấm vào từng ô để xem chi tiết.</div>'+
    '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal();showScreen(\'accounts\')">Quản lý ví</button><button class="edit-modal-save" onclick="closeAppModal()">Đóng</button></div>';
  renderNetWorth('assetNet');
  document.getElementById('appModal').classList.add('show');
}
function openNwDetail(kind){
  const sav=kind==='saving';
  const list=wallets.filter(w=>sav?w.type==='saving':(w.type!=='saving'&&!(isCredit(w)&&(w.balance||0)<=0))).slice().sort((a,b)=>(b.balance||0)-(a.balance||0));
  const tot=list.reduce((s,w)=>s+Math.max(0,w.balance||0),0);
  const typeName=w=>(WTYPES.find(t=>t.id===w.type)||{}).name||'';
  const rows=list.map(w=>{
    let sub=typeName(w);
    if(sav){sub=(w.bankName?w.bankName+' • ':'')+(w.rate||0)+'%/năm • '+(w.termMonths||'?')+' tháng'+(w.maturityDate?' • đáo hạn '+dmy(w.maturityDate):'');}
    return '<div class="nd-row" onclick="closeAppModal();showScreen(\'accounts\');setTimeout(()=>openWalletEdit('+w.id+'),250)"><div class="nd-l"><b>'+w.name+'</b><small>'+sub+'</small></div><span class="'+((w.balance||0)<0?'neg':'')+'">'+(hideBal?'******':fmtShort(w.balance||0))+'</span></div>';
  }).join('');
  document.getElementById('appModalBody').innerHTML='<h3>'+(sav?'🏦 Tiết kiệm':'💳 Tiền sẵn dùng')+'</h3>'+
    '<div class="loan-hint" style="margin:-6px 0 10px;">'+(sav?'Các sổ tiết kiệm đang có':'Tiền mặt, tài khoản ngân hàng, ví điện tử — không gồm sổ tiết kiệm và dư nợ thẻ tín dụng')+'</div>'+
    (list.length?'<div class="rp-list nd-list">'+rows+'<div class="rp-row rp-tot"><span>Tổng</span><b>'+(hideBal?'******':fmt(tot))+'</b></div></div>':'<div class="empty" style="padding:14px 0;">'+(sav?'Chưa có sổ tiết kiệm nào.':'Chưa có ví nào.')+'</div>')+
    '<div class="loan-hint" style="margin:0 0 12px;opacity:.8">Bấm vào từng dòng để xem / sửa ví.</div>'+
    '<div class="edit-modal-actions"><button class="edit-modal-cancel" onclick="closeAppModal()">Đóng</button><button class="edit-modal-save" onclick="closeAppModal();showScreen(\'accounts\')">Mở Ví tiền</button></div>';
  document.getElementById('appModal').classList.add('show');
}


/* ---------- v59: HỒ SƠ NGƯỜI DÙNG (tên hiển thị + ảnh đại diện) ----------
   Tên: tên tự đặt → Gmail (phần trước @) → tên đăng nhập (mật khẩu) → "User" + số ngẫu nhiên
   Ảnh: ảnh tự chọn → ảnh tài khoản Google → chữ cái đầu trên nền màu */
function pfGet(k){try{return localStorage.getItem(k)||'';}catch(e){return '';}}
function pfSet(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k);}catch(e){}}
function pfGoogle(){try{return window.Cloud&&window.Cloud.currentUserInfo?window.Cloud.currentUserInfo():null;}catch(e){return null;}}
function profileGuestName(){let n=pfGet('tc_guest_name');if(!n){n='User'+Math.floor(100000+Math.random()*900000);pfSet('tc_guest_name',n);}return n;}
function profileAutoName(){
  const g=pfGoogle();if(g&&g.email)return g.email.split('@')[0];
  const u=pfGet('tc_user_name');if(u)return u;
  return profileGuestName();
}
function profileName(){return pfGet('tc_profile_name')||profileAutoName();}
function profileAvatar(){const a=pfGet('tc_profile_avatar');if(a)return a;const g=pfGoogle();return g&&g.photo?g.photo:'';}
function profileSetLoginName(u){pfSet('tc_user_name',u?String(u).slice(0,40):'');renderProfile();}
function pfEsc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function pfInitialHtml(name){
  const ch=(String(name).trim()[0]||'U').toUpperCase();let h=0;for(const c of String(name))h=(h*31+c.charCodeAt(0))%360;
  /* v113: tông vàng/xanh lá/xanh ngọc sáng hơn → hạ độ sáng để chữ trắng luôn đủ rõ */
  const L=h>=20&&h<=200?30:40; /* chữ trắng ≥ 4,75:1 với mọi tông */
  return '<span class="pf-ini" style="background:hsl('+h+',55%,'+L+'%)">'+pfEsc(ch)+'</span>';
}
function pfAvatarHtml(){
  const src=profileAvatar(),name=profileName();
  if(!src)return pfInitialHtml(name);
  return '<img src="'+pfEsc(src)+'" alt="" referrerpolicy="no-referrer" onerror="this.outerHTML=pfInitialHtml(profileName())">';
}
function renderProfile(){
  const av=pfAvatarHtml(),nm=profileName();
  document.querySelectorAll('[data-pf-av]').forEach(e=>{e.innerHTML=av;});
  document.querySelectorAll('[data-pf-name]').forEach(e=>{e.textContent=nm;});
}
function profileExport(){return {name:pfGet('tc_profile_name'),avatar:pfGet('tc_profile_avatar'),at:+pfGet('tc_profile_at')||0};}
function profileImport(p){
  /* chỉ nhận nếu bản trên cloud mới hơn bản đang có trên máy */
  if(!p||(+p.at||0)<(+pfGet('tc_profile_at')||0))return;
  pfSet('tc_profile_name',p.name||'');pfSet('tc_profile_avatar',p.avatar||'');pfSet('tc_profile_at',String(p.at||''));
  try{renderProfile();}catch(e){}
}
function profileChanged(){
  pfSet('tc_profile_at',String(Date.now()));renderProfile();
  try{if(window.Cloud)window.Cloud.queuePush(buildCloudPayload);}catch(e){}
}
let pfDraftAvatar=null; /* null = chưa đổi, '' = xoá ảnh, 'data:…' = ảnh mới */
function openProfileSheet(){
  pfDraftAvatar=null;renderProfileSheet();
  document.getElementById('profileView').classList.add('show');
}
function closeProfileSheet(){document.getElementById('profileView').classList.remove('show');pfDraftAvatar=null;}
function renderProfileSheet(){
  const g=pfGoogle(),custom=pfDraftAvatar!==null?pfDraftAvatar:pfGet('tc_profile_avatar');
  const src=custom||(g&&g.photo)||'',nameVal=(document.getElementById('pfNameIn')||{}).value;
  const cur=nameVal!==undefined?nameVal:pfGet('tc_profile_name');
  const src2=g?('Tài khoản Google: '+(g.email||'')):(pfGet('tc_user_name')?'Tên đăng nhập: '+pfGet('tc_user_name'):'Chưa đăng nhập Google');
  document.getElementById('pfSheet').innerHTML=
    '<div class="pf-big" onclick="document.getElementById(\'pfFile\').click()">'+(src?'<img src="'+pfEsc(src)+'" alt="" referrerpolicy="no-referrer" onerror="this.outerHTML=pfInitialHtml(profileName())">':pfInitialHtml(cur||profileAutoName()))+
    '<span class="pf-cam" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span></div>'+
    '<div class="pf-src">'+pfEsc(src2)+'</div>'+
    '<div class="pf-acts"><button onclick="document.getElementById(\'pfFile\').click()">📷 Chọn ảnh mới</button>'+
    (custom?'<button onclick="pfDraftAvatar=\'\';renderProfileSheet()">'+(g&&g.photo?'↺ Dùng ảnh Google':'✕ Xoá ảnh')+'</button>':'')+'</div>'+
    '<div class="field" style="text-align:left;margin-top:14px;"><label>Tên hiển thị</label><input id="pfNameIn" type="text" maxlength="30" placeholder="'+pfEsc(profileAutoName())+'" value="'+pfEsc(cur)+'"></div>'+
    '<div class="pf-hint">Để trống sẽ dùng tên tự động: <b>'+pfEsc(profileAutoName())+'</b></div>'+
    '<button class="save-btn" onclick="saveProfileSheet()">Lưu</button>'+
    '<button class="save-btn ghost-btn" onclick="closeProfileSheet()">Đóng</button>';
}
function onProfileFile(inp){
  const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
  if(!/^image\//.test(f.type)&&!/\.(heic|heif|jpe?g|png|webp|gif)$/i.test(f.name)){showMiniToast('Vui lòng chọn file ảnh',true);return;}
  const url=URL.createObjectURL(f),img=new Image();
  img.onload=()=>{
    const S=192,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
    const m=Math.min(img.naturalWidth,img.naturalHeight),sx=(img.naturalWidth-m)/2,sy=(img.naturalHeight-m)/2;
    x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(img,sx,sy,m,m,0,0,S,S);
    URL.revokeObjectURL(url);pfDraftAvatar=c.toDataURL('image/jpeg',0.85);renderProfileSheet();
  };
  img.onerror=()=>{URL.revokeObjectURL(url);showMiniToast('Không đọc được ảnh này, hãy thử ảnh khác',true);};
  img.src=url;
}
function saveProfileSheet(){
  const n=((document.getElementById('pfNameIn')||{}).value||'').trim().replace(/\s+/g,' ').slice(0,30);
  pfSet('tc_profile_name',n);
  if(pfDraftAvatar!==null)pfSet('tc_profile_avatar',pfDraftAvatar);
  profileChanged();closeProfileSheet();showMiniToast('✅ Đã cập nhật hồ sơ');
}
try{renderProfile();}catch(e){}
setTimeout(()=>{try{renderProfile();}catch(e){}},1500);
