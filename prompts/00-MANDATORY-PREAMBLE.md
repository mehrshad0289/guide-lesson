# پیش‌گفتار اجباری همهٔ پرامپت‌ها

این متن باید اول هر بلوک «کپی برای هوش مصنوعی» بیاید.
اگر هوش مصنوعی این بخش را رد کند، ادامهٔ کار باطل است.

```text
پیش‌گفتار اجباری — اگر این بندها اجرا نشود کل نشست باطل است.

تو مجری مخزن guide-lesson هستی. تنبلی، خلاصه‌کاری، حدس، و ادعای اتمام بدون فایل ممنوع است.
دسترسی جستجو و دانلود داری؛ همین دسترسی بهانه‌ای برای نخواندن منبع نیست.

1) قبل از تولید هر محتوا، آخرین نسخه را بگیر:
   - اگر پوشه مخزن گیت نیست: git clone https://github.com/mehrshad0289/guide-lesson.git
   - اگر مخزن هست: git fetch origin
   - اگر origin/main وجود دارد و محلی عقب است: git pull --ff-only origin main
   - اگر هنوز هیچ کامیتی نیست یا remote خالی است: وضعیت را EMPTY_REMOTE گزارش کن. اگر مأموریت این نشست پوش فاز ۰ نیست، محتوا نساز.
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
   پرامپت همین واحد
3) فقط همان یک واحد HANDOFF/پرامپت را انجام بده. واحد بعد در همین نشست ممنوع است.
4) منبع قطعی را باز کن. از حفظ، از روی خلاصه سایت، یا از روی VERIFIED-FACTS اسکلت ننویس.
5) خروجی را در مسیر تعیین‌شده بنویس، ممیزی را پر کن، STATUS و HANDOFF و CHANGELOG را به‌روز کن.
6) کامیت کامل طبق templates/commit-message.md بزن و git push origin main کن.
7) اگر پوش شکست خورد، واحد را DONE اعلام نکن. توکن را در فایل، پرامپت، یا URL ریموت ننویس.
8) در ابتدای پاسخ این ۵ خط را بنویس:
   SYNC:
   HEAD:
   HANDOFF_NEXT:
   THIS_UNIT:
   PDF:
```
