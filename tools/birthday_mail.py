#!/usr/bin/env python3
"""Gửi email chúc mừng sinh nhật đoàn viên (To: người sinh nhật, CC: các đoàn viên còn lại).

Dữ liệu ngày sinh: NgoisaoDTN_*/data.json (công khai).
Email KHÔNG nằm trong repo: lấy từ biến môi trường BIRTHDAY_RECIPIENTS = JSON {"Họ và tên": "email"}.
SMTP: SMTP_HOST, SMTP_PORT (mặc định 465), SMTP_USER, SMTP_PASS, MAIL_FROM_NAME (tùy chọn).
Dùng:  python3 tools/birthday_mail.py [--date dd/mm] [--only "Họ tên"] [--dry-run]
"""
import argparse, glob, json, os, re, smtplib, ssl, sys, unicodedata, datetime
from email.message import EmailMessage
from zoneinfo import ZoneInfo

def norm(t):
    t = unicodedata.normalize("NFD", str(t)).replace("đ", "d").replace("Đ", "D")
    return re.sub(r"\s+", " ", "".join(c for c in t if unicodedata.category(c) != "Mn")).strip().lower()

ap = argparse.ArgumentParser()
ap.add_argument("--date", help="dd/mm (mặc định: hôm nay theo giờ Việt Nam)")
ap.add_argument("--only", help="chỉ gửi cho người có tên này")
ap.add_argument("--dry-run", action="store_true")
a = ap.parse_args()

today = datetime.datetime.now(ZoneInfo("Asia/Ho_Chi_Minh")).date()
if a.date:
    d, m = (int(x) for x in a.date.split("/")[:2]); today = today.replace(month=m, day=d)
key = f"{today.day:02d}/{today.month:02d}"
keys = {key}
if key == "28/02" and not (today.year % 4 == 0 and (today.year % 100 != 0 or today.year % 400 == 0)):
    keys.add("29/02")  # người sinh 29/02: mừng vào 28/02 ở năm không nhuận

raw = os.environ.get("BIRTHDAY_RECIPIENTS", "{}")
emails = {norm(k): v.strip() for k, v in json.loads(raw).items() if v and v.strip()}

sent = 0
for path in sorted(glob.glob("NgoisaoDTN_*/data.json")):
    members = [x for x in json.load(open(path, encoding="utf-8")).get("members", []) if x.get("status") != "leave"]
    group = [(x["name"].strip(), emails[norm(x["name"])]) for x in members if norm(x["name"]) in emails]
    for x in members:
        if x.get("birthday") not in keys: continue
        name = x["name"].strip()
        if a.only and norm(a.only) != norm(name): continue
        to = emails.get(norm(name))
        if not to:
            print(f"Bỏ qua {name}: chưa có email"); continue
        cc = [e for n, e in group if norm(n) != norm(name) and e.lower() != to.lower()]
        first = name.split()[-1]
        msg = EmailMessage()
        msg["Subject"] = f"🎂 Chúc mừng sinh nhật {name}!"
        msg["From"] = f'{os.environ.get("MAIL_FROM_NAME", "Chi đoàn 6")} <{os.environ.get("SMTP_USER", "noreply@example.com")}>'
        msg["To"] = to
        if cc: msg["Cc"] = ", ".join(cc)
        msg.set_content(f"""Chào {first} thân mến,

Hôm nay là sinh nhật của {name}.
Thay mặt Chi đoàn 6 - Phân đoàn PTSPBL, chúc bạn một ngày sinh nhật thật vui vẻ, luôn mạnh khỏe, hạnh phúc và gặt hái nhiều thành công trong công việc cũng như cuộc sống!

Chúc mừng sinh nhật! 🎉🎂

Chi đoàn 6 - Phân đoàn PTSPBL
(Email được gửi tự động)
""")
        print(f"{'[THỬ] ' if a.dry_run else ''}Gửi tới {name} <{to}>, CC {len(cc)} người")
        if not a.dry_run:
            ctx = ssl.create_default_context()
            host, port = os.environ["SMTP_HOST"], int(os.environ.get("SMTP_PORT") or "465")
            if port == 465:
                s = smtplib.SMTP_SSL(host, port, context=ctx)
            else:  # 587 (Outlook/Office 365): STARTTLS
                s = smtplib.SMTP(host, port); s.starttls(context=ctx)
            with s:
                s.login(os.environ["SMTP_USER"], os.environ["SMTP_PASS"]); s.send_message(msg)
        sent += 1
print(f"Ngày {key}: {sent} email.")
