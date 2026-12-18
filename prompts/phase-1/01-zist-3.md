# پرامپت فاز ۱ — زیست‌شناسی ۳ — یک فصل در هر اجرا

قبل از ارسال، `CHAPTER_NUMBER` را عوض کن: 1 تا 8

---

## کپی برای هوش مصنوعی

```text
پیش‌گفتار اجباری — اگر این بندها اجرا نشود کل نشست باطل است.

تو مجری مخزن guide-lesson هستی. تنبلی، خلاصه‌کاری، حدس، و ادعای اتمام بدون فایل ممنوع است.
دسترسی جستجو و دانلود داری؛ همین دسترسی بهانه‌ای برای نخواندن منبع نیست.

1) قبل از تولید هر محتوا، آخرین نسخه را بگیر:
   - اگر پوشه مخزن گیت نیست: git clone https://github.com/mehrshad0289/guide-lesson.git
   - اگر مخزن هست: git fetch origin
   - اگر origin/main وجود دارد و محلی عقب است: git pull --ff-only origin main
   - اگر هنوز هیچ کامیتی نیست یا remote خالی است: EMPTY_REMOTE. محتوا نساز. فاز ۰ هنوز پوش نشده است.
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
   templates/chapter-structure.md
   templates/chapter-audit.md
   templates/book-readme.md
   templates/commit-message.md
   progress/STATUS.md
   progress/HANDOFF.md
   sources/VERIFIED-FACTS.md
   books/zist-3/README.md
   پرامپت همین واحد
3) فقط همان یک واحد را انجام بده. واحد بعد در همین نشست ممنوع است.
4) منبع قطعی را باز کن. از حفظ، از روی خلاصه سایت، یا از روی VERIFIED-FACTS اسکلت ننویس.
5) خروجی را بنویس، ممیزی را پر کن، STATUS و HANDOFF و CHANGELOG را به‌روز کن.
6) کامیت کامل بزن و git push origin main کن.
7) اگر پوش شکست خورد، واحد را DONE اعلام نکن. توکن ننویس.
8) در ابتدای پاسخ SYNC / HEAD / HANDOFF_NEXT / THIS_UNIT / PDF را بنویس.

CHAPTER_NUMBER = 1
BOOK_ID = zist-3
UNIT_ID = zist-3/ch-0X   با X = CHAPTER_NUMBER به صورت دو رقمی

ماموریت این نشست فقط همین است:
اسکلت کامل فقط فصل شماره CHAPTER_NUMBER از کتاب رسمی «زیست‌شناسی ۳» پایه دوازدهم تجربی را از روی PDF استخراج کن، در پوشه همین کتاب ذخیره کن، ممیزی کن، کامیت کن، پوش کن، HANDOFF را برای واحد بعد بنویس.

اگر CHAPTER_NUMBER خارج از 1..8 است: توقف و گزارش خطا.
اگر فاز ۰ پوش نشده: توقف.
اگر HANDOFF واحد دیگری غیر از این فصل را NEXT کرده، تناقض را گزارش کن.
اگر فصل قبلی همین کتاب PASS و پوش نشده، اول باید آن تعیین تکلیف شود.

منبع:
1) کتاب باید دقیقاً زیست‌شناسی ۳ دوازدهم تجربی با کد 112216 باشد.
2) اگر PDF در sources/pdfs نیست، صفحه زنده کتاب را در chap.sch.ir باز کن و لینک فایل کامل را از همان صفحه بگیر. لینک سال قدیمی را بدون چک زنده استفاده نکن.
3) دانلود را در sources/pdfs/DOWNLOAD-LOG.md ثبت کن. خود PDF را git add نکن.
4) صفحه شناسنامه را بخوان و books/zist-3/README.md را با قالب templates/book-readme.md پر/به‌روز کن.
5) فهرست کتاب را از خود PDF بردار. جدول registry فقط برای مقایسه است. اگر اختلاف بود، PDF برنده است.
6) اگر PDF باز نشد یا صفحه ناخوانا بود: UNIT را BLOCKED کن، حدس نزن، همان وضعیت را کامیت/پوش کن.

استخراج:
فصل را از صفحه شروع تا صفحه پایان، صفحه به صفحه بخوان.
خروجی اصلی: books/zist-3/chapters/ch-0X-structure.md
قالب اجباری: templates/chapter-structure.md
هیچ بخش قالب را حذف نکن. اگر بخشی در این فصل مصداق ندارد، بنویس «در این فصل مورد ندارد» و صفحه شاهد بده.

باید استخراج شود:
- عنوان دقیق فصل از PDF
- بازه صفحه
- همه گفتارها با بازه صفحه
- همه موضوع‌های داخلی هر گفتار با بازه صفحه
- پوشش صفحه‌به‌صفحه: هیچ صفحه‌ای جا نیفتد
- همه شکل‌ها، نمودارها، جدول‌ها با شماره/عنوان و صفحه
- همه فعالیت‌ها، آزمایش‌ها، بیشتر بدانیدها اگر در چاپ فعلی هستند، پرسش‌ها
- پرسش‌ها و تمرین‌های پایان فصل با شماره و صفحه و موضوع مرتبط
- واژه‌های کلیدی و تعریف‌های جعبه‌ای
- پیش‌نیاز فصل قبل داخل همین کتاب
- نوع سؤال نهایی که جنس محتوای این فصل می‌سازد. در فاز ۱ درصد جعلی ننویس.

نکته زیست: زیرنویس شکل و خود شکل منبع سؤال نهایی است. شکل بدون توضیح استخراج، ممیزی را FAIL می‌کند.

ممیزی:
فایل books/zist-3/chapters/ch-0X-audit.md را با templates/chapter-audit.md پر کن.
اگر حتی یک صفحه فصل در جدول صفحه‌به‌صفحه نیست، نتیجه FAIL است.
اگر FAIL است، حق پوشِ «کامل» نداری؛ اصلاح کن تا PASS شود یا BLOCKED واقعی اعلام کن.
سپس دروازه protocols/04-quality-gate.md را اجرا کن.

پیشرفت:
- books/zist-3/README.md : ردیف همین فصل = PASS یا BLOCKED
- progress/STATUS.md : شمارنده زیست را به‌روز کن
- progress/CHANGELOG.md : یک بند برای همین واحد
- progress/HANDOFF.md :
  اگر این فصل 8 نبود، NEXT = zist-3/ch-(بعدی)
  اگر این فصل 8 بود و همه 8 فصل PASS بودند، NEXT = zist-3/book-map
  دستور دقیق به هوش مصنوعی بعدی را بنویس
  هش کامیت را بعد از پوش در HANDOFF ثبت کن

گیت:
کامیت فقط برای همین فصل + فایل‌های پیشرفت.
پیام کامیت طبق templates/commit-message.md
سپس: git push origin main
اگر پوش شکست خورد، نگو کار تمام است. وضعیت DONE_LOCAL_NOT_PUSHED.
توکن ننویس. force push نکن.

خروجی پایانی فقط بعد از PASS و تلاش پوش:
UNIT_ID
PAGES
STRUCTURE_FILE
AUDIT_RESULT
COMMIT
PUSH
NEXT_UNIT
OPEN_ISSUES

شروع فصل بعد در همین نشست ممنوع است.
```
