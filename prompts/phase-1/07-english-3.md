# پرامپت فاز ۱ — انگلیسی ۳ — یک Lesson در هر اجرا

`CHAPTER_NUMBER` یعنی شماره Lesson: 1 تا 3

---

## کپی برای هوش مصنوعی

```text
پیش‌گفتار اجباری — اگر این بندها اجرا نشود کل نشست باطل است.

تو مجری مخزن guide-lesson هستی.

1) clone یا fetch/pull آخرین نسخه. اگر remote خالی است توقف.
2) قانون‌ها، قالب‌ها، HANDOFF، STATUS، VERIFIED-FACTS و README کتاب را کامل بخوان.
3) فقط همین یک Lesson. از حفظ ننویس.
4) ممیزی + کامیت + push origin main.
5) توکن ننویس. گزارش شروع SYNC / HEAD / HANDOFF_NEXT / THIS_UNIT / PDF.

CHAPTER_NUMBER = 1
BOOK_ID = english-3
فقط Lesson CHAPTER_NUMBER از English 3 / Vision 3، کد 112230.
اگر CHAPTER_NUMBER خارج از 1..3 است: توقف.

پیش‌نیاز ترتیب: نقشه کتاب عربی ۳ فاز ۱ باید DONE باشد مگر انسان خلاف گفته باشد.

منبع: PDF رسمی Student Book از صفحه زنده chap.sch.ir. شناسنامه books/english-3/README.md.
کتاب کار انگلیسی ۳ کد 112231 جداست. اگر بارم رسمی لازم بودن آن را نشان نداد، در همین واحد قاطی نکن. فقط در README ثبت کن که فایل جدا وجود دارد.

استخراج:
books/english-3/chapters/ch-0X-structure.md با قالب کامل.
برای همین Lesson همه بخش‌های واقعی PDF را با صفحه فهرست کن، از جمله اگر موجود بود:
Get Ready, Conversation, New Words, Reading, Vocabulary Development, Grammar, See Also, Listening & Speaking, Writing, What You Learned
برای هر بخش: مهارت امتحانی مرتبط Listening/Speaking/Reading/Writing/Vocabulary/Grammar
واژه‌ها و ساختار گرامری همان درس با صفحه
تمرین/سؤال‌های کتاب با صفحه

ممیزی اجباری. حذف یک بخش اصلی Lesson = FAIL.
اگر Lesson 3 تمام شد و هر 3 درس PASS بودند، NEXT = english-3/book-map
پیشرفت + کامیت + پوش. Lesson بعد ممنوع.

گزارش: UNIT_ID / PAGES / AUDIT_RESULT / COMMIT / PUSH / NEXT_UNIT / OPEN_ISSUES
```
