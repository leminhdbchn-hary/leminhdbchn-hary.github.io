# Sổ Thu Chi – hướng dẫn cho Claude

App web tĩnh (GitHub Pages), không có bước build. Nhánh chính: `main` – đẩy lên `main` là app cập nhật sau 1–2 phút.

## Sau MỖI thay đổi
1. Tăng số phiên bản (ví dụ 70 → 71) ở TẤT CẢ các chỗ:
   - `version.json` → `{"v":"71"}`
   - `app.js` → `const APP_VERSION='71'`
   - `sw.js` → `const CACHE='stc-v71'` và mọi `?v=70` → `?v=71`
   - `index.html` → mọi `?v=70` → `?v=71`
2. Chạy kiểm thử nếu có Node + Playwright: `python -m http.server 8765` rồi `node tests/run.js` – phải đạt hết.
3. `git add -A`, commit với lời nhắn tiếng Việt bắt đầu bằng `vXX: ...`, rồi `git push origin main`.
4. Trả lời người dùng bằng tiếng Việt, ngắn gọn.

## Cấu trúc
- `index.html` – giao diện; `app.js` – logic chính; `features.js` – tính năng mở rộng (Nhập nhanh `qeParse`: v104 nhận ra ví theo tên/mã ngân hàng/loại – `QE_BANK_ALIAS` vcb, tcb, vikki…, "thẻ td", "tm"; bấm Xong khi đủ số tiền + hạng mục là lưu luôn, có Hoàn tác; `tests/qewallet.js`; v114 `qeAnalyze` = qeParse + TỰ HỌC từ giao dịch 180 ngày: ví hay dùng, hạng mục theo thói quen (ưu tiên hơn từ điển), số tiền lặp lại; `tests/qelearn.js`)
- Vay ngân hàng (app.js): v105 thêm `firstIDate` (ngày trả lãi đầu tiên) và `firstPDate` (ngày trả gốc đầu tiên, chỉ vay tiêu dùng); `loanSchedule` = lịch lãi, `loanPSchedule` = lịch gốc, kỳ sau mỗi tháng một lần, kỳ cuối = ngày đáo hạn; để trống thì như cũ; v107 thêm `pDayM` (ngày trả gốc hàng tháng – KHÔNG dùng tên `principalDay`, đó là trường dữ liệu cũ); v108 lịch gốc: kỳ thường rơi cùng tháng với ngày đáo hạn thì gộp vào kỳ đáo hạn (người dùng chọn); mọi kỳ gốc/lãi rơi T7/CN/lễ (cả Tết, nghỉ bù) lùi sang ngày làm việc kế tiếp qua `nextWorkday`; `tests/loanfirst.js`. v109: số ngày tính lãi theo NGÀY HỢP ĐỒNG (`nominal`), không theo ngày thu đã dời (`due`) – khớp ngân hàng (1 tỷ × 5,4% × 31/365 = 4.586.301); `matDate` = ngày đáo hạn theo hợp đồng (tuỳ chọn); `loanAccrued` lãi cộng dồn; nút "Đã trả" ở ô tổng kỳ tiếp theo + lịch trả nợ (`openLoanDuePay`, nguồn `__mark` = chỉ đánh dấu, không trừ ví); v110 `l.autoPay` "ngân hàng tự thu khi đến hạn" (undefined/`__mark` = tự đánh dấu – MẶC ĐỊNH, id ví = tự trừ ví + tạo giao dịch, '' = tắt): `loansCatchUp()` tự ghi nhận các kỳ đã qua ngày thu, nên ô kỳ tiếp theo luôn là kỳ sắp tới; ô tổng hiện ngày hợp đồng + "thu dd/mm"; kiểm thử cố ý để quá hạn phải đặt `autoPay:''`; v111 `l.iOver` {ngày hợp đồng: tiền lãi} – nút "Sửa" cạnh "Kỳ trả lãi tiếp theo" để nhập đúng số ngân hàng (`editLoanInterest`); v112 `l.dayIncl` "tính lãi gồm cả ngày trả lãi" (tuỳ ngân hàng): kỳ đầu [giải ngân, hết ngày trả], kỳ sau [ngày sau ngày trả trước, hết ngày trả] – `loanPeriodRange`; mặc định tắt (ngày trả không tính); v113 Tổng quan "Dư nợ vay ngân hàng" hiện tiền của ngày gần nhất (không cộng gộp) + "tổng kỳ tới", lịch trả nợ hiện lãi dự tính từng kỳ; ảnh đại diện chữ cái tự hạ độ sáng nền cho chữ trắng đủ rõ; `tests/loanpaid.js`
- `skin.js` – giao diện màu (gold, sky, red, mono = Tối giản); `app.css` – style
- `more.js` – mẫu ghi nhanh, gợi ý hạng mục, tạm ứng chờ thu, lọc báo cáo theo ví, tỷ lệ tiết kiệm, nhắc vay, nhắc sao lưu, tìm kiếm giao dịch
- `ux2.js` – màn Thêm gọn (số tiền lên đầu, gợi ý số tiền, Lưu & ghi tiếp, giữ nháp), vuốt để xoá, thanh ngân sách tháng
- `ux3.js` – báo cáo bấm được + ▲▼ kỳ trước, ví dạng danh sách + xem nhanh, cài đặt chia nhóm, chọn nhiều giao dịch, dòng "Hôm nay"
- `icons.js` + `icons3d/` – bộ biểu tượng (Fluent Emoji phẳng & 3D – MIT, Solar – CC BY 4.0), xem ICONS-LICENSE.md; Cài đặt › Kiểu biểu tượng hạng mục: Emoji của máy (mặc định) / Phẳng / 3D; icon giao diện luôn là Solar
- `pro.js` – hộp thông báo/xác nhận của app, màn chào người mới, kéo xuống làm mới, màn trống có hướng dẫn, số tiền "chạy", tự khoá, Giới thiệu & Bảo mật, màn khởi động
- Giao diện màu thêm `apple` (phong cách iOS) trong `skin.js`; `tests/contrast.js [skin...]` quét độ rõ chữ ở mọi màn hình
- v102: đã BỎ chế độ Tu tiên (isTuTien() luôn false, gỡ công tắc ở Cài đặt; mã linh thú/nhân vật còn nằm im, ẩn bằng class `tt-only`); v115 đã XOÁ thư mục `pets/`, `characters/` (7,4 MB) – mã cũ trỏ sang `icon-192.png`; `tests/tuclean.js`
- v101: đã BỎ hẳn tính năng tin ngân hàng (bank.js, sms.js, hộp thư tự động Firebase, nút Dán SMS) theo yêu cầu người dùng – không thêm lại nếu không được yêu cầu
- `mascot.js` + `mascot/*.webp` – linh vật Mèo Xu (ảnh người dùng gửi đã tách nền: coin, hug, wave, bag, hold): v103 `coin` (mèo ôm đồng xu) là linh vật chính – trang trí góc thẻ chào ở Tổng quan (không chữ) và làm icon app (icon-*.png, apple-touch-icon, favicon); màn trống dùng các tư thế còn lại.; `tests/mascot.js`
- `kaizen.js` (v116) – thẻ "Chi phí lãi vay" ở màn Vay (`loanCostData`: lãi đã trả theo tháng/năm từ lịch sử trả nợ + "Trả lãi vay" tự ghi, dự báo lãi còn lại đến đáo hạn) và thẻ "Chi tiêu tăng bất thường" ở Tổng quan (`spendAnomalies`: nhóm chi tháng này ≥1,3× TB 3 tháng trước và +≥300k, cần ≥2 tháng dữ liệu, "Đã biết" ẩn trong tháng); `tests/kaizen.js`
- Thẻ "Sắp đến hạn" (app.js `renderReminders`): v116 mỗi khoản vay một dòng + nút Đã trả riêng (`openLoanDuePay`); khoản định kỳ có nút "Ghi" một chạm (`logRecurringNow` → `logRecurring`); thông báo nhắc nợ (more.js `checkLoanNotify`) mỗi khoản một dòng "dd/mm · tên: lãi x đ"
- v117 giao diện: biểu đồ Thu–Chi 6 tháng (app.js `renderReport`) cột `.tb-t` Thu xanh / `.tb-c` Chi đỏ, chú thích `<i>` cùng class nên luôn đúng màu, số chi trên cột (`moneyShort`: 950k · 9,7tr · 13tr · 1,2 tỷ), `.trend-sum` tóm tắt tháng đang xem; "Chi tiêu lớn nhất" (`#topSpendList .ts-card`) thanh tỷ lệ theo màu nhóm + số giao dịch; ví dạng danh sách (ux3.js `walletBadge`/`wbColors`) – ngân hàng: mã + màu thương hiệu, loại khác: màu riêng, chữ/biểu tượng tự chọn trắng/tối cho đủ ≥4,5:1; `tests/ui117.js`
- `cloud.js` – đăng nhập Google / Firestore; `store.js` – IndexedDB; `sw.js` – chạy offline. Kiểm thử đồng bộ dùng Firebase giả (chặn gstatic bằng `ctx.route`): `tests/cloudsync.js` (2 máy dùng chung 1 đám mây giả), `tests/storage-cloud.js`
- `tools/bundle-sothuchi.py <thư_mục> <tệp.html>` – gộp app thành 1 tệp HTML (nhúng CSS, JS, icon, Mèo Xu, 143 biểu tượng 3D); `tests/bundle.js`
