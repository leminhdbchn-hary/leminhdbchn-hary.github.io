/* Bộ test Đồ Để Đâu.
   Chạy từ thư mục gốc repo:  python3 -m http.server 8765  rồi  node do-de-dau/tests/run.js
   (đặt BASE=http://localhost:PORT/do-de-dau/ nếu dùng cổng khác) */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const BASE = process.env.BASE || 'http://localhost:8765/do-de-dau/';
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0; const fails = [];
const ok = (cond, name) => { if (cond) { pass++; console.log('  ✓ ' + name); } else { fail++; fails.push(name); console.log('  ✗ ' + name); } };
const shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + '.png') }); };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVQI12P8z8DwnwEJMDEgAWwcAPQkAwFDvuJqAAAAAElFTkSuQmCC', 'base64');
const imgPath = path.join(os.tmpdir(), 'ddd-test.png'); fs.writeFileSync(imgPath, PNG);

async function fresh(browser, opts = {}) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], acceptDownloads: true, ...opts });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errors.push(m.text()); });
  await p.goto(BASE); await p.waitForSelector('#list');
  return { ctx, p };
}
const items = p => p.evaluate(() => JSON.parse(localStorage.getItem('dodedau.items.v1') || '[]'));
const toastText = p => p.textContent('#toastHost').catch(() => '');
const sheetOpen = p => p.evaluate(() => !document.getElementById('sheet').hidden);

(async () => {
  const browser = await chromium.launch();

  console.log('1. Màn đầu tiên');
  let { ctx, p } = await fresh(browser);
  ok(await p.isVisible('.welcome'), 'có màn chào khi chưa có đồ');
  ok((await p.$$('[data-preset]')).length === 10, 'có 10 món gợi ý');
  ok(await p.isHidden('#searchBox'), 'ẩn ô tìm khi chưa có đồ');
  ok((await p.textContent('#hello')).startsWith('Chào buổi'), 'có lời chào theo giờ');
  await shot(p, '01-welcome');

  console.log('2. Thêm nhanh từ món gợi ý');
  await p.click('[data-preset="Ví"]');
  ok(await sheetOpen(p), 'mở ngay bảng “Vừa để”');
  ok((await p.textContent('#sheetTitle')).includes('Ví'), 'tiêu đề nêu tên món');
  ok(await p.evaluate(() => document.activeElement.tagName !== 'INPUT'), 'trên điện thoại không tự bật bàn phím');
  await shot(p, '02-place');
  await p.click('#sugChips [data-fill="Bàn làm việc"]');
  ok(!(await sheetOpen(p)), 'chạm một chỗ là lưu và đóng');
  let d = await items(p);
  ok(d.length === 1 && d[0].location === 'Bàn làm việc' && d[0].status === 'placed', 'đã lưu Ví ở Bàn làm việc');
  ok(d[0].pinned === true, 'Ví tự được đánh dấu quan trọng');
  ok((await toastText(p)).includes('Đã lưu: Ví ở Bàn làm việc'), 'có thông báo đã lưu');
  ok(await p.isVisible('.tile'), 'đồ quan trọng hiện thành ô lớn');
  ok((await p.textContent('.tile .tile-loc')).includes('Bàn làm việc'), 'ô lớn hiện chỗ để');

  console.log('3. Thêm đồ bằng nút “Thêm đồ”');
  await p.click('#addBtn');
  ok(!(await p.$('#presetChips [data-n="Ví"]')), 'gợi ý không lặp lại món đã có');
  await p.click('#iSave');
  ok(await p.isVisible('#iErr'), 'báo lỗi khi chưa đặt tên');
  await p.click('#presetChips [data-n="Chìa khóa xe"]');
  ok(await p.isChecked('#ic-key'), 'chọn món gợi ý thì đổi biểu tượng');
  ok(await p.isChecked('#iPin'), 'chìa khóa tự đánh dấu quan trọng');
  await p.fill('#iLoc', '  Móc   treo cạnh cửa ');
  await p.click('#iSave');
  d = await items(p);
  const key = d.find(i => i.name === 'Chìa khóa xe');
  ok(key && key.location === 'Móc treo cạnh cửa' && key.history.length === 1, 'thêm có chỗ để, tự gọn khoảng trắng');
  await p.click('#addBtn');
  await p.fill('#iName', 'Ô gấp màu xanh');
  await p.click('label[for="ic-bag"]');
  ok(!(await p.isChecked('#iPin')), 'món thường không tự đánh dấu quan trọng');
  await p.setInputFiles('#iPhoto', imgPath);
  await p.waitForSelector('#iPhotoPrev:not([hidden])');
  ok(await p.isVisible('#iDel') === false && await p.isVisible('#iPhotoDel'), 'chọn ảnh thì hiện ảnh xem trước');
  await p.click('#iSave');
  ok(await sheetOpen(p) && (await p.textContent('#sheetTitle')).includes('Ô gấp'), 'thêm không có chỗ để thì hỏi luôn chỗ để');
  await p.fill('#pLoc', 'Giá để giày');
  await p.click('#pSave');
  d = await items(p);
  const um = d.find(i => i.name === 'Ô gấp màu xanh');
  ok(um && um.photo && um.photo.startsWith('data:image/jpeg') && um.icon === 'bag' && um.location === 'Giá để giày', 'lưu ảnh, biểu tượng và chỗ gõ tay');

  console.log('4. Vừa để: kiểm tra lỗi, mang theo, không thấy, thấy rồi');
  await p.click(`[data-card="${um.id}"] [data-place]`);
  ok(await p.isVisible('#sugChips .chip.same'), 'có nút “chỗ cũ” ở đầu');
  await p.click('#pSave');
  ok(await p.isVisible('#pErr'), 'báo lỗi khi chưa chọn chỗ');
  await p.click('label[for="st-carrying"]');
  ok((await p.textContent('#pSave')).includes('mang theo'), 'nút lưu đổi theo tình trạng');
  await p.fill('#pLoc', 'Balo');
  await p.click('#pSave');
  d = await items(p);
  ok(d.find(i => i.id === um.id).status === 'carrying' && d.find(i => i.id === um.id).carryWith === 'Balo', 'lưu “đang mang theo trong Balo”');
  ok(await p.isVisible('[data-filter="carrying"]'), 'hiện bộ lọc “Đang mang theo”');
  await p.click(`[data-card="${key.id}"] [data-place]`);
  await p.click('label[for="st-missing"]');
  ok(await p.isVisible('#missBox') && await p.isHidden('#locBox'), 'chế độ không thấy ẩn ô chỗ để');
  await p.click('#pSave');
  d = await items(p);
  ok(d.find(i => i.id === key.id).status === 'missing' && d.find(i => i.id === key.id).location === 'Móc treo cạnh cửa', 'đánh dấu đang tìm, giữ chỗ cuối');
  ok(await p.isVisible(`.tile.missing[data-card="${key.id}"]`), 'ô lớn chuyển màu cảnh báo');
  ok((await p.textContent(`[data-card="${key.id}"] [data-place]`)).includes('Thấy rồi'), 'nút đổi thành “Thấy rồi”');
  await p.click('[data-filter="missing"]');
  ok((await p.$$('#list .card')).length === 1, 'lọc “Đang tìm” chỉ còn 1 món');
  await p.click('[data-filter="all"]');
  await shot(p, '03-list');
  await p.click(`[data-card="${key.id}"] [data-place]`);
  ok((await p.textContent('#sheetTitle')).includes('Thấy'), 'tiêu đề hỏi thấy ở đâu');
  await p.click('#moreT');
  await p.fill('#pNote', 'trong túi áo mưa');
  await p.click('#sugChips [data-fill="Cốp xe máy"]');
  ok(await sheetOpen(p), 'khi mở ghi chú, chạm chỗ không tự lưu');
  ok(await p.inputValue('#pLoc') === 'Cốp xe máy', 'chạm chỗ điền vào ô');
  await p.setInputFiles('#pPhoto', imgPath);
  await p.waitForSelector('#pPhotoPrev:not([hidden])');
  await p.click('#pSave');
  d = await items(p);
  let k2 = d.find(i => i.id === key.id);
  ok(k2.status === 'placed' && k2.location === 'Cốp xe máy' && k2.note === 'trong túi áo mưa' && k2.spotPhoto, 'lưu chỗ mới, ghi chú và ảnh chỗ để');
  ok(k2.history.length === 3 && k2.history[0].loc === 'Cốp xe máy', 'lịch sử ghi đủ, mới nhất ở đầu');

  console.log('5. Hoàn tác');
  await p.click(`[data-card="${key.id}"] [data-place]`);
  await p.click('#sugChips .chip.same');
  await p.click('#undoBtn');
  d = await items(p);
  ok(d.find(i => i.id === key.id).history.length === 3, 'hoàn tác bỏ lần lưu vừa rồi');

  console.log('6. Tìm kiếm');
  await p.fill('#q', 'vi');
  ok((await p.$$('#list .card')).length === 1 && (await p.textContent('#list')).includes('Ví'), 'gõ không dấu “vi” ra Ví');
  await p.fill('#q', 'moc treo');
  ok((await p.textContent('#list')).includes('Từng để ở') && (await p.innerHTML('#list')).includes('<mark>Móc treo</mark>'), 'tìm theo chỗ từng để, tô đúng chữ có dấu');
  await p.fill('#q', 'BALO');
  ok((await p.textContent('#list')).includes('Ô gấp'), 'tìm không phân biệt hoa thường, theo chỗ mang theo');
  await p.fill('#q', 'bút bi');
  ok(await p.isVisible('[data-add-named]'), 'không thấy thì gợi ý thêm món mới');
  await p.click('[data-add-named]');
  ok(await p.inputValue('#iName') === 'bút bi', 'điền sẵn tên đã gõ');
  await p.click('.sheet-head [data-close]');
  ok(await p.inputValue('#q') === '', 'ô tìm được xóa');

  console.log('7. Chi tiết món đồ');
  await p.click(`[data-card="${key.id}"] [data-open]`);
  ok((await p.textContent('.d-now .v')).includes('Cốp xe máy'), 'hiện chỗ đang để');
  ok(await p.isVisible('.spot'), 'hiện ảnh chỗ để');
  ok((await p.$$('.tl li')).length === 3, 'hiện đủ 3 dòng lịch sử');
  ok((await p.textContent('.d-sec')).includes('Hay để ở'), 'có mục chỗ hay để');
  await shot(p, '04-detail');
  await p.click('.actions [data-missing]');
  ok(await p.isChecked('#st-missing'), 'nút “Không thấy” mở sẵn chế độ đang tìm');
  await p.keyboard.press('Escape');
  ok(!(await sheetOpen(p)), 'phím Esc đóng bảng');

  console.log('8. Sửa, xóa, khôi phục');
  await p.click(`[data-card="${um.id}"] [data-open]`);
  await p.click('.actions [data-edit]');
  await p.fill('#iName', 'Ô gấp');
  await p.click('#iPin');
  await p.click('#iPhotoDel');
  await p.click('#iSave');
  d = await items(p);
  ok(d.find(i => i.id === um.id).name === 'Ô gấp' && d.find(i => i.id === um.id).pinned && !d.find(i => i.id === um.id).photo, 'đổi tên, đánh dấu quan trọng, bỏ ảnh');
  await p.click(`[data-card="${um.id}"] [data-open]`);
  await p.click('.actions [data-edit]');
  await p.click('#iDel');
  ok(await sheetOpen(p) && (await p.textContent('#iDel')).includes('lần nữa'), 'xóa cần bấm 2 lần');
  await p.click('#iDel');
  ok((await items(p)).length === 2, 'đã xóa món');
  await p.click('#undoBtn');
  ok((await items(p)).length === 3, 'hoàn tác xóa thì món quay lại');

  console.log('9. Đóng bảng bằng chạm nền và vuốt xuống');
  await p.click('#addBtn');
  await p.mouse.click(200, 40);
  ok(!(await sheetOpen(p)), 'chạm nền tối để đóng');
  await p.click('#addBtn');
  const g = await p.$('#sheetGrab'); const b = await g.boundingBox();
  await p.mouse.move(b.x + b.width / 2, b.y + 8); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2, b.y + 220, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(100);
  ok(!(await sheetOpen(p)), 'vuốt xuống để đóng');

  console.log('10. Cài đặt: giao diện, sao lưu, chỗ để, xóa hết');
  await p.click('#menuBtn');
  await shot(p, '05-settings');
  await p.click('label[for="th-dark"]');
  ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'chuyển giao diện tối');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bExport')]);
  const dlPath = await dl.path(); const backup = JSON.parse(fs.readFileSync(dlPath, 'utf8'));
  ok(dl.suggestedFilename().startsWith('do-de-dau-') && backup.app === 'do-de-dau' && backup.items.length === 3, 'tải file sao lưu đúng định dạng, đủ 3 món');
  ok(await p.evaluate(() => !!localStorage.getItem('dodedau.lastBackup')), 'ghi nhớ lần sao lưu');
  await shot(p, '06-settings-dark');
  // đổi tên chỗ để
  await p.click('#placeRows .row[data-loc="Bàn làm việc"] [data-rename]');
  await p.fill('#placeRows .row input', 'Bàn làm việc phòng ngủ');
  await p.click('#placeRows [data-ok]');
  d = await items(p);
  ok(d.find(i => i.name === 'Ví').location === 'Bàn làm việc phòng ngủ' && d.find(i => i.name === 'Ví').history[0].loc === 'Bàn làm việc phòng ngủ', 'đổi tên chỗ để sửa cả lịch sử');
  // ẩn gợi ý
  await p.click('#placeRows .row[data-loc="Giá để giày"] [data-hide]');
  ok((await p.textContent('#placeRows')).includes('đã ẩn khỏi gợi ý'), 'ẩn chỗ để khỏi gợi ý');
  await p.click('.sheet-head [data-close]');
  await p.click(`[data-card="${key.id}"] [data-place]`);
  ok(!(await p.$('#sugChips [data-fill="Giá để giày"]')), 'chỗ đã ẩn không còn trong gợi ý');
  await p.click('.sheet-head [data-close]');
  // khôi phục: sửa 1 món mới hơn + 1 món cũ hơn + 1 món mới
  const imp = JSON.parse(JSON.stringify(backup));
  imp.items[0].location = 'CŨ HƠN'; imp.items[0].updatedAt = 1;
  imp.items[1].location = 'MỚI HƠN'; imp.items[1].updatedAt = Date.now() + 99999;
  imp.items.push({ id: 'ixtest', name: 'Đồng hồ', icon: 'watch', status: 'placed', location: 'Tủ', history: [], createdAt: 5, updatedAt: 5 });
  imp.items.push({ name: '' }); imp.items.push({ id: '../bad', name: '<img src=x onerror=alert(1)>', icon: 'nope' });
  await p.click('#menuBtn');
  await p.click('#bPasteT');
  await p.fill('#bPaste', JSON.stringify(imp));
  await p.click('#bImport');
  d = await items(p);
  ok(d.length === 5, 'khôi phục thêm món mới, bỏ món không tên');
  ok(d.find(i => i.id === imp.items[1].id).location === 'MỚI HƠN' && d.find(i => i.id === imp.items[0].id).location !== 'CŨ HƠN', 'giữ bản mới hơn của từng món');
  ok(!(await p.$('#list img[src="x"]')) && (await p.textContent('#list')).includes('<img'), 'tên lạ hiện như chữ, không chạy mã');
  ok(d.find(i => i.name.startsWith('<img')).icon === 'box', 'biểu tượng lạ thành “Đồ khác”');
  await p.click('#menuBtn');
  await p.setInputFiles('#bFile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('không phải json') });
  await p.waitForTimeout(200);
  ok((await toastText(p)).includes('không đọc được'), 'file hỏng thì báo rõ');
  await p.click('#wipe'); await p.click('#wipe');
  ok((await items(p)).length === 0 && await p.isVisible('.welcome'), 'xóa toàn bộ cần bấm 2 lần');
  await p.click('#undoBtn');
  ok((await items(p)).length === 5, 'hoàn tác xóa toàn bộ');

  console.log('11. Lưu lại sau khi tải lại trang');
  await p.reload(); await p.waitForSelector('#list .tile');
  ok((await p.$$('[data-card]')).length === 5, 'còn đủ 5 món sau khi tải lại');
  ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'nhớ giao diện tối');
  await shot(p, '07-list-dark');
  ok(p.errors.length === 0, 'không có lỗi JavaScript' + (p.errors.length ? ': ' + p.errors.join(' | ') : ''));
  await ctx.close();

  console.log('12. Đọc dữ liệu của bản cũ (phiên bản 1)');
  ({ ctx, p } = await fresh(browser));
  await p.evaluate(() => localStorage.setItem('dodedau.items.v1', JSON.stringify([
    { id: 'iold1', name: 'Ví', icon: 'wallet', pinned: true, photo: null, status: 'placed', location: 'Đầu giường', carryWith: '', note: '', spotPhoto: null, createdAt: Date.now() - 86400000 * 3, updatedAt: Date.now() - 86400000 * 3, history: [{ s: 'placed', loc: 'Đầu giường', note: '', at: Date.now() - 86400000 * 3 }] },
    { id: 'iold2', name: 'Kính', icon: 'glasses', pinned: false, status: 'missing', location: 'Bàn phòng khách', history: [{ s: 'missing', loc: 'Bàn phòng khách', at: Date.now() }] },
    { id: 'iold3', name: 'Sạc', icon: 'charger', status: 'none', history: [] }
  ])));
  await p.reload(); await p.waitForSelector('[data-card]');
  ok((await p.$$('[data-card]')).length === 3, 'đọc được dữ liệu cũ');
  ok((await p.textContent('.tile')).includes('Đầu giường') && (await p.textContent('.tile')).includes('3 ngày trước'), 'hiện đúng chỗ và thời gian');
  ok((await p.textContent('#hello')).includes('1 đang tìm'), 'lời chào tóm tắt số món đang tìm');
  await p.click('[data-card="iold3"] [data-place]');
  ok(!(await p.$('#sugChips .chip.same')), 'món chưa ghi thì không có “chỗ cũ”');
  await p.click('.sheet-head [data-close]');
  ok(p.errors.length === 0, 'không có lỗi với dữ liệu cũ');
  await ctx.close();

  console.log('13. Hướng dẫn thêm vào màn hình chính (iPhone, Safari)');
  ({ ctx, p } = await fresh(browser, { userAgent: devices['iPhone 13'].userAgent }));
  ok(await p.isVisible('#installBanner'), 'hiện hướng dẫn trên Safari iPhone');
  await p.click('[data-dismiss="install"]');
  await p.reload(); await p.waitForSelector('#list');
  ok(await p.isHidden('#installBanner').catch(() => true), 'ẩn rồi thì không hiện lại');
  await ctx.close();

  console.log('14. Nhắc sao lưu');
  ({ ctx, p } = await fresh(browser));
  await p.evaluate(() => {
    const t = Date.now() - 20 * 86400000;
    localStorage.setItem('dodedau.firstUse', String(t));
    localStorage.setItem('dodedau.installDismissed', '1');
    localStorage.setItem('dodedau.items.v1', JSON.stringify([1, 2, 3].map(n => ({ id: 'b' + n, name: 'Món ' + n, icon: 'box', status: 'placed', location: 'Tủ', history: [], createdAt: t, updatedAt: t }))));
  });
  await p.reload(); await p.waitForSelector('#list');
  ok(await p.isVisible('#backupBanner'), 'quá 14 ngày chưa sao lưu thì nhắc');
  await p.click('[data-backup-now]');
  ok(await sheetOpen(p) && (await p.textContent('#sheetTitle')) === 'Cài đặt', 'bấm nhắc thì mở phần sao lưu');
  await ctx.close();

  console.log('15. Chạy khi mất mạng');
  ({ ctx, p } = await fresh(browser));
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(600);
  await p.click('[data-preset="Điện thoại"]'); await p.click('#sugChips [data-fill="Đầu giường"]');
  await ctx.setOffline(true);
  await p.reload(); await p.waitForSelector('[data-card]');
  ok((await p.textContent('#list')).includes('Đầu giường'), 'mất mạng vẫn mở được và còn dữ liệu');
  await ctx.setOffline(false);
  await ctx.close();

  console.log('16. Không tràn ngang trên màn nhỏ');
  for (const w of [320, 375, 430, 1024]) {
    const c = await browser.newContext({ viewport: { width: w, height: 800 } }); const pg = await c.newPage();
    await pg.goto(BASE); await pg.evaluate(() => localStorage.setItem('dodedau.items.v1', JSON.stringify([
      { id: 'w1', name: 'Một món đồ có cái tên rất là dài để thử xuống dòng', icon: 'box', pinned: true, status: 'placed', location: 'Một chỗ để có tên rất dài ở tận cuối hành lang tầng hai', history: [], createdAt: 1, updatedAt: Date.now() },
      { id: 'w2', name: 'Kính', icon: 'glasses', status: 'missing', location: 'Bàn', history: [], createdAt: 1, updatedAt: Date.now() }])));
    await pg.reload(); await pg.waitForSelector('[data-card]');
    const sw = await pg.evaluate(() => document.documentElement.scrollWidth);
    await pg.click('[data-card="w1"] [data-open]');
    const sw2 = await pg.evaluate(w => Math.max(document.documentElement.scrollWidth, document.getElementById('sheetPanel').scrollWidth - document.getElementById('sheetPanel').clientWidth + w), w);
    ok(sw <= w && sw2 <= w, `rộng ${w}px không tràn ngang`);
    await c.close();
  }

  await browser.close();
  console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`);
  if (fail) { console.log('Lỗi:\n - ' + fails.join('\n - ')); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
