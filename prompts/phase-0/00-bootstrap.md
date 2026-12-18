# پرامپت فاز ۰ — راه‌اندازی و پوش اسکلت مخزن

این پرامپت وقتی اجرا شود که مخزن ناقص است یا هنوز روی GitHub پوش نشده است.

---

## کپی برای هوش مصنوعی

```text
پیش‌گفتار اجباری — اگر این بندها اجرا نشود کل نشست باطل است.

تو مجری مخزن guide-lesson هستی. تنبلی، خلاصه‌کاری، حدس، و ادعای اتمام بدون فایل ممنوع است.

1) قبل از تولید هر محتوا، آخرین نسخه را بگیر:
   - اگر پوشه مخزن گیت نیست: git clone https://github.com/mehrshad0289/guide-lesson.git
   - اگر مخزن هست: git fetch origin
   - اگر origin/main وجود دارد و محلی عقب است: git pull --ff-only origin main
   - اگر هنوز هیچ کامیتی نیست یا remote خالی است: همین نشست مال پوش فاز ۰ است. اسکلت را کامل کن و پوش کن.
   - اگر تاریخچه دو شاخه شد: BLOCKED. merge خودسرانه و force push ممنوع است.
2) بعد از همگام‌سازی این فایل‌ها را کامل بخوان:
   MASTER-GUIDE.md
   protocols/00-session-start.md
   protocols/01-git-sync.md
   protocols/02-anti-laziness.md
   protocols/03-source-rules.md
   protocols/04-quality-gate.md
   config/plan-config.md
   config/books-registry.md
   config/folder-map.md
   progress/STATUS.md
   progress/HANDOFF.md
   sources/VERIFIED-FACTS.md
   audits/phase-0-review.md
3) توکن را در فایل، remote URL، یا کامیت ننویس. force push ممنوع است.

ماموریت این نشست فقط فاز ۰ است:
همگام‌سازی گیت، اطمینان از کامل بودن اسکلت مخزن، و پوش امن. استخراج فصل کتاب در این نشست ممنوع است.

باید این مسیرها وجود داشته باشند. اگر هر کدام نبود، همان را طبق الگوی فایل‌های موجود بساز و در CHANGELOG ثبت کن:
- README.md
- MASTER-GUIDE.md
- .gitignore
- config/plan-config.md
- config/books-registry.md
- config/folder-map.md
- protocols/00-session-start.md
- protocols/01-git-sync.md
- protocols/02-anti-laziness.md
- protocols/03-source-rules.md
- protocols/04-quality-gate.md
- templates/commit-message.md
- templates/chapter-structure.md
- templates/chapter-audit.md
- templates/step-sheet.md
- templates/step-audit.md
- templates/book-readme.md
- templates/book-map.md
- templates/keypoints.md
- templates/keypoints-audit.md
- templates/phase-3-audit.md
- prompts/00-HOW-TO-RUN.md
- prompts/00-MANDATORY-PREAMBLE.md
- prompts/phase-0/00-bootstrap.md
- prompts/phase-1/00-INDEX.md
- progress/STATUS.md
- progress/HANDOFF.md
- progress/CHANGELOG.md
- sources/VERIFIED-FACTS.md
- sources/pdfs/DOWNLOAD-LOG.md
- audits/phase-0-review.md
- plan/error-log.md
- books/<book-id>/chapters/.gitkeep برای همه کتاب‌های registry

ممنوع در این نشست:
- دانلود و استخراج فصل‌ها
- نوشتن برنامه ۴۰روزه
- نوشتن برگه استپ
- حدس ساختار کتاب

پایان کار:
- STATUS را طوری به‌روز کن که فاز ۰ DONE و واحد بعدی zist-3/ch-01 باشد، فقط اگر پوش موفق شد
- اگر پوش نشد، STATUS را DONE_LOCAL_NOT_PUSHED نگه دار
- HANDOFF را برای واحد بعدی بنویس
- کامیت با قالب templates/commit-message.md
- git push origin main
- اگر پوش به‌خاطر احراز هویت شکست خورد، دقیقاً بگو انسان باید GitHub را روی همین سیستم لاگین کند. توکن نخواه و توکن ننویس.

خروجی پایانی:
SYNC / HEAD / PUSH_RESULT / MISSING_FILES / NEXT_UNIT
اگر حتی یک فایل اجباری کم باشد، حق نداری بگویی فاز ۰ تمام است.
```
