# پروتکل شروع نشست — اجباری قبل از هر کار

اگر این پروتکل اجرا نشود، کل خروجی نشست باطل است.

## گام ۱ — محل کار

مسیر محلی مورد انتظار:

```text
C:\Users\Asus\Desktop\guide lesson
```

اگر هوش مصنوعی روی ماشین دیگری است، ریشهٔ مخزن `guide-lesson` را پیدا کند. اگر ریشه پیدا نشد، کلون کند.

## گام ۲ — کلون یا پول

این فرمان‌ها را اجرا کن و خروجی را در گزارش نشست نقل کن.

اگر پوشه اصلاً مخزن گیت نیست:

```powershell
git clone https://github.com/mehrshad0289/guide-lesson.git "C:\Users\Asus\Desktop\guide lesson"
```

اگر مخزن هست:

```powershell
git rev-parse --is-inside-work-tree
git remote -v
git fetch origin
git status
git log -1 --oneline
git rev-parse HEAD
git rev-parse origin/main
```

سپس:

- اگر هنوز هیچ کامیت محلی نیست و remote هم خالی است: وضعیت `EMPTY_REMOTE`. فقط پرامپت فاز ۰ حق ادامه دارد تا اسکلت پوش شود. فاز ۱ شروع نشود.
- اگر `origin/main` وجود ندارد ولی فایل محلی هست: وضعیت `EMPTY_REMOTE`. محتوا نساز مگر مأموریت همین نشست پوش فاز ۰ باشد.
- اگر `HEAD` با `origin/main` یکی است: ادامه بده.
- اگر محلی عقب است: `git pull --ff-only origin main`
- اگر محلی جلو است ولی پوش نشده: اول تلاش کن پوش کنی؛ اگر نشد `BLOCKED` بنویس و محتوا نساز.
- اگر تاریخچه دو شاخه شده: `BLOCKED`. ادغام خودسرانه و `force push` ممنوع است.
- اگر `origin` ست نشده:

```powershell
git remote add origin https://github.com/mehrshad0289/guide-lesson.git
git fetch origin
```

اگر ریپوی remote خالی بود و فایل محلی فاز ۰ موجود است، بعد از ساخت فایل‌ها پوش اولیه انجام شود.

## گام ۳ — خواندن پرونده‌های زنده

به همین ترتیب کامل بخوان:

1. `MASTER-GUIDE.md`
2. `config/plan-config.md`
3. `config/books-registry.md`
4. `progress/STATUS.md`
5. `progress/HANDOFF.md`
6. `sources/VERIFIED-FACTS.md`
7. `prompts/00-MANDATORY-PREAMBLE.md`
8. پرامپت همان واحدی که انسان داده است

اگر `HANDOFF` واحد دیگری را «بعدی» اعلام کرده و انسان همان را نداده، اول تناقض را گزارش کن. اگر انسان صریحاً همان واحد HANDOFF را خواسته، اجرا کن. اگر انسان واحد دیگری خواسته، فقط وقتی جلو برو که واحد قبلی `DONE` و پوش شده باشد؛ وگرنه واحد قبلی را تمام کن.

## گام ۴ — قفل دامنه

در این نشست فقط همان یک واحد کار انجام شود.
شروع فصل بعد، کتاب بعد، یا فاز بعد در همان نشست ممنوع است؛ مگر پرامپت همان واحد صریحاً اجازه داده باشد.

## گام ۵ — گزارش شروع

در ابتدای پاسخ برای انسان این ۵ خط را بنویس:

```text
SYNC: cloned | pulled | already-up-to-date | empty-remote | blocked
HEAD: <hash>
HANDOFF_NEXT: <unit-id>
THIS_UNIT: <unit-id>
PDF: found-local | downloaded | missing
```

اگر `PDF: missing` و دانلود هم شکست خورد، واحد `BLOCKED` است.
