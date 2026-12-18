# پروتکل گیت — کامیت و پوش بعد از هر واحد

هدف: اگر هوش مصنوعی وسط کار خاموش شد، هوش مصنوعی بعدی از روی GitHub ادامه بدهد.

## بعد از اتمام موفق واحد

1. فقط فایل‌های همین واحد و فایل‌های پیشرفت را stage کن.
2. PDF کتاب را stage نکن.
3. هیچ توکن، رمز، یا `.env` را stage نکن.
4. کامیت را با قالب `templates/commit-message.md` بنویس.
5. پوش کن.
6. هش کامیت را در `progress/HANDOFF.md` بنویس.
7. یک بار دیگر `git status` بگیر. باید working tree تمیز باشد یا فقط فایل‌های خارج از این واحد باقی مانده باشد.

فرمان‌های نمونه:

```powershell
git add books/<book-id>/chapters/ch-XX-structure.md
git add books/<book-id>/chapters/ch-XX-audit.md
git add books/<book-id>/README.md
git add progress/STATUS.md progress/HANDOFF.md progress/CHANGELOG.md
git add sources/pdfs/DOWNLOAD-LOG.md
git status
git commit -m "<title>" -m "<body>"
git push origin main
git rev-parse HEAD
git status
```

در PowerShell اگر heredoc یونیکس کار نکرد، پیام را در فایل موقت خارج از مخزن بنویس یا از چند `-m` استفاده کن. پیام باید کامل باشد.

## اگر هنوز هیچ کامیتی وجود ندارد

اولین کامیت مال فاز ۰ است و همهٔ فایل‌های اسکلت مخزن را می‌گیرد، به‌جز PDF و رازها.
تا این کامیت پوش نشده، فاز ۱ شروع نمی‌شود.

## اگر پوش شکست خورد

- خروجی خطا را در `HANDOFF` بخش مانع بنویس.
- وضعیت واحد را `DONE_LOCAL_NOT_PUSHED` بگذار.
- به انسان بگو احراز هویت GitHub لازم است.
- واحد را `DONE` اعلام نکن.
- توکن را داخل فایل یا URL ریموت ننویس.

روش درست احراز هویت: Git Credential Manager یا توکن در محیط امن سیستم. توکن داخل ریپوی عمومی ممنوع است.

## پیام کامیت باید شامل این‌ها باشد

- فاز
- شناسه کتاب
- شماره فصل/استپ
- کار انجام‌شده
- فایل‌های اصلی
- منبع PDF و سال چاپ
- واحد بعدی
- هشدار اگر مورد بازی مانده

نمونه عنوان:

```text
phase-1 zist-3 ch-01: extract official chapter structure
```

## ممنوع

- `git push --force`
- `git reset --hard` مگر انسان صریحاً بخواهد
- عوض کردن `git config`
- کامیت پیام خالی یا کلی
- قاطی کردن چند فصل در یک کامیت فاز ۱
