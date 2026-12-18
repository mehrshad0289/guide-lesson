# قالب پیام کامیت

عنوان خط اول، حداکثر حدود ۷۲ نویسه، انگلیسیِ شناسه‌دار:

```text
phase-<n> <book-id> <unit>: <verb phrase>
```

بدنه:

```text
Unit: <unit-id>
Phase: <n>
Book: <official name> | code <code> | print <year>
Source PDF: <local filename> | <url>
Pages covered: <start>-<end>
Files:
- <path1>
- <path2>
Audit: PASS | FAIL | BLOCKED
Next unit: <unit-id>
Handoff notes: <one or two sentences for the next AI>
```

نمونه:

```text
phase-1 zist-3 ch-01: extract official chapter structure

Unit: zist-3/ch-01
Phase: 1
Book: زیست‌شناسی ۳ | code 112216 | print 1405
Source PDF: sources/pdfs/zist-3-112216-1405.pdf | chap.sch.ir
Pages covered: 1-20
Files:
- books/zist-3/README.md
- books/zist-3/chapters/ch-01-structure.md
- books/zist-3/chapters/ch-01-audit.md
- progress/HANDOFF.md
Audit: PASS
Next unit: zist-3/ch-02
Handoff notes: Chapter 1 structure extracted from official PDF. Next run must do chapter 2 only.
```
