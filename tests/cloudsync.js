/* Kiểm thử v116: ĐỒNG BỘ GOOGLE giữa 2 máy (Firebase giả lập dùng chung 1 "đám mây" trong Node).
   Đăng nhập → sao lưu; máy 2 đăng nhập → khôi phục; máy 1 sửa → tự đẩy lên; máy 2 mở lại → tự lấy về;
   hai máy cùng sửa → hỏi giữ bản nào; đăng xuất. Chạy: python3 -m http.server 8765  rồi  node tests/cloudsync.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/index.html';
let pass = 0, fail = 0; const fails = [];
function ok(c, n, x) { if (c) pass++; else { fail++; fails.push(n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 700) : '')); } }
const STORE = {}; /* "đám mây" dùng chung cho 2 máy */
function fsCall(op, a, b, c) {
  const cp = x => JSON.parse(JSON.stringify(x));
  if (op === 'get') return STORE[a] ? cp(STORE[a]) : null;
  if (op === 'set') { STORE[a] = Object.assign(c && c.merge ? (STORE[a] || {}) : {}, cp(b)); return true; }
  if (op === 'batch') { a.forEach(([p, d]) => { STORE[p] = cp(d); }); return true; }
  if (op === 'list') { const pre = a + '/'; return Object.keys(STORE).filter(k => k.startsWith(pre) && !k.slice(pre.length).includes('/')).map(k => ({ id: k.slice(pre.length), d: cp(STORE[k]) })); }
}
const MOCK = {
  'firebase-app.js': `export function initializeApp(){return {};}`,
  'firebase-auth.js': `const L=[];let U=null;const fire=()=>L.forEach(f=>f(U));
    export function getAuth(){return {};}
    export class GoogleAuthProvider{setCustomParameters(){}}
    export async function signInWithPopup(){U={uid:'u1',email:'nguoidung@example.com',displayName:'Người dùng',emailVerified:true};fire();return {user:U};}
    export async function signInWithRedirect(){} export async function getRedirectResult(){return null;}
    export async function signOut(){U=null;fire();}
    export function onAuthStateChanged(a,cb){L.push(cb);setTimeout(()=>cb(U),0);}`,
  'firebase-firestore.js': `export function getFirestore(){return {};}
    export function doc(db,...p){return {path:p.join('/')};}
    export function collection(db,...p){return {path:p.join('/')};}
    export async function getDoc(r){const d=await window.__fs('get',r.path);return {exists:()=>!!d,data:()=>d};}
    export async function setDoc(r,d,o){await window.__fs('set',r.path,d,o||null);}
    export function writeBatch(){const ops=[];return {set(r,d){ops.push([r.path,d]);},async commit(){await window.__fs('batch',ops);}};}
    export async function getDocs(c){const ds=(await window.__fs('list',c.path)).map(x=>({id:x.id,data:()=>x.d}));return {forEach:f=>ds.forEach(f),docs:ds};}`
};
async function device(browser, name, seed) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.exposeFunction('__fs', fsCall);
  await ctx.route('https://www.gstatic.com/firebasejs/**', route => { const f = Object.keys(MOCK).find(k => route.request().url().endsWith(k)); route.fulfill({ status: 200, contentType: 'application/javascript', body: f ? MOCK[f] : '' }); });
  const p = await ctx.newPage(); p.errs = []; p.dialogs = [];
  p.on('pageerror', e => p.errs.push(name + ': ' + e.message)); p.on('dialog', d => { p.dialogs.push(d.message().slice(0, 90)); d.accept(); });
  await p.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); ['tc_cloud_gate_skip', 'tc_onboarded', 'tc_swipe_hint'].forEach(k => localStorage.setItem(k, '1')); localStorage.setItem('tc_last_backup', String(Date.now()));
    Object.entries(s || {}).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))); }, seed);
  await p.goto(BASE); await p.waitForTimeout(1500); return p;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch();
  const A = await device(browser, 'Máy A', { tc_wallets: [{ id: 1, name: 'Tiền mặt', type: 'cash', balance: 2000000 }], tc_txs: [{ id: 11, type: 'chi', amount: 35000, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: '2026-12-20', time: '08:00' }],
    tc_loans: [{ v: 2, id: 5, type: 'overdraft', name: 'Vay 2,45 tỷ', principal: 2450000000, paidBefore: 0, balance: 2450000000, startDate: '2026-11-27', termMonths: 12, rate: 4.8, interestDay: 28, dayIncl: true, autoPay: '', iOver: { '2027-01-28': 9999999 }, history: [], status: 'active', iPaid: 0 }] });
  const B = await device(browser, 'Máy B', {});
  ok(await A.evaluate(() => !!window.Cloud && !Cloud.isLoggedIn()), '1 Máy A: dịch vụ cloud sẵn sàng, chưa đăng nhập');
  /* 2. A đăng nhập → cloud chưa có gì → sao lưu dữ liệu máy A */
  await A.evaluate(() => cloudDoGoogleLogin()); await wait(600);
  const meta1 = fsCall('get', 'users/u1');
  ok(meta1 && meta1.n >= 1 && meta1.rev && await A.evaluate(r => Cloud.isLoggedIn() && Cloud.localRev() === r, meta1.rev), '2 Máy A đăng nhập Google → tự sao lưu lên cloud', meta1 && { n: meta1.n, dev: meta1.dev });
  /* 3. B (máy trống) đăng nhập → khôi phục đủ dữ liệu của A */
  await B.evaluate(() => cloudDoGoogleLogin()); await wait(800);
  const b1 = await B.evaluate(() => ({ tx: txs.map(t => t.id), w: wallets.map(w => w.name + ':' + w.balance), l: loans[0] && [loans[0].name, loans[0].dayIncl, loans[0].autoPay, loans[0].iOver && loans[0].iOver['2027-01-28']], rev: Cloud.localRev() }));
  ok(JSON.stringify(b1.tx) === '[11]' && b1.w[0] === 'Tiền mặt:2000000' && b1.rev === meta1.rev, '3 Máy B (trống) đăng nhập → khôi phục giao dịch, ví của máy A', b1);
  ok(b1.l && b1.l[0] === 'Vay 2,45 tỷ' && b1.l[1] === true && b1.l[2] === '' && b1.l[3] === 9999999, '4 khoản vay sang máy B giữ đủ tuỳ chọn mới (gồm cả ngày trả, tự thu, lãi tự sửa)', b1.l);
  /* 5. A thêm giao dịch → tự đẩy lên cloud (không xung đột) */
  await A.evaluate(async () => { txs.unshift({ id: 12, type: 'chi', amount: 50000, group: 'Đi lại', item: 'Xăng xe', walletId: 1, date: '2026-12-21', time: '09:00' }); saveAll(); await Cloud.flushPush(); });
  const meta2 = fsCall('get', 'users/u1');
  ok(meta2.rev !== meta1.rev && await A.evaluate(r => Cloud.localRev() === r && !Cloud.isDirty(), meta2.rev), '5 Máy A ghi thêm → tự sao lưu lên cloud', { r1: meta1.rev, r2: meta2.rev });
  /* 6. B mở lại app → tự lấy bản mới của A */
  await B.evaluate(async () => { await cloudAutoSync(true); });
  await wait(300);
  const b2 = await B.evaluate(() => ({ tx: txs.map(t => t.id).sort(), toast: document.getElementById('miniToast').innerText }));
  ok(JSON.stringify(b2.tx) === '[11,12]' && /Đã đồng bộ dữ liệu mới/.test(b2.toast), '6 Máy B mở lại app → tự đồng bộ giao dịch mới từ máy A', b2);
  /* 7. Cả hai cùng sửa: A đẩy trước, B có thay đổi chưa sao lưu → B hỏi giữ bản nào, không âm thầm ghi đè */
  await A.evaluate(async () => { txs.unshift({ id: 13, type: 'thu', amount: 1000000, group: 'Thưởng', item: 'Thưởng', walletId: 1, date: '2026-12-22', time: '10:00' }); saveAll(); await Cloud.flushPush(); });
  const metaA = fsCall('get', 'users/u1');
  await B.evaluate(async () => { txs.unshift({ id: 14, type: 'chi', amount: 20000, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: '2026-12-22', time: '11:00' }); saveAll(); await Cloud.flushPush(); });
  await wait(400);
  const c = await B.evaluate(() => ({ modal: document.getElementById('appModal').classList.contains('show'), txt: document.getElementById('appModalBody').innerText }));
  ok(c.modal && /Dữ liệu khác nhau/.test(c.txt) && fsCall('get', 'users/u1').rev === metaA.rev, '7 Hai máy cùng sửa → máy B hỏi "Dữ liệu khác nhau", cloud không bị ghi đè âm thầm', c.txt.slice(0, 120));
  /* 8. B chọn "Lấy bản cloud" → có giao dịch của A (13), bỏ bản nháp của B (14) */
  await B.evaluate(async () => { await cloudResolve('cloud'); }); await wait(300);
  const b3 = await B.evaluate(() => txs.map(t => t.id).sort());
  ok(JSON.stringify(b3) === '[11,12,13]', '8 B chọn "Lấy bản cloud" → nhận đúng dữ liệu của A', b3);
  /* 9. B sửa tiếp (không xung đột) → A mở lại nhận được */
  await B.evaluate(async () => { txs.unshift({ id: 15, type: 'chi', amount: 15000, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: '2026-12-23', time: '07:00' }); saveAll(); await Cloud.flushPush(); });
  await A.evaluate(async () => { await cloudAutoSync(true); }); await wait(300);
  const a2 = await A.evaluate(() => txs.map(t => t.id).sort());
  ok(JSON.stringify(a2) === '[11,12,13,15]', '9 Máy B ghi → máy A mở lại nhận được', a2);
  /* 10. Đăng xuất: không còn đẩy lên cloud */
  await A.evaluate(() => { window.confirm = () => true; cloudLogoutUI(); }); await wait(200);
  const before = fsCall('get', 'users/u1').rev;
  await A.evaluate(async () => { txs.unshift({ id: 16, type: 'chi', amount: 1000, group: 'Ăn uống', item: 'Cafe', walletId: 1, date: '2026-12-24', time: '07:00' }); saveAll(); await Cloud.flushPush(); });
  ok(await A.evaluate(() => !Cloud.isLoggedIn()) && fsCall('get', 'users/u1').rev === before, '10 Đăng xuất → máy A không còn đẩy dữ liệu lên cloud');
  ok(fsCall('get', 'presence/u1') && fsCall('get', 'presence/u1').version, '11 ghi "có mặt" (phiên bản app) cho tài khoản đã đăng nhập');
  ok(A.errs.length === 0 && B.errs.length === 0, '12 không lỗi JS trên cả 2 máy', A.errs.concat(B.errs));
  await browser.close();
  console.log('✔ Đạt: ' + pass + '   ✘ Lỗi: ' + fail); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
