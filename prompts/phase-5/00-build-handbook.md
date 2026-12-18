# پرامپت فاز ۵ — ساخت کتابچهٔ نهایی

هر اجرا فقط یک واحد فاز ۵ است:
- how-to-use
- day-01 تا day-40
- full-handbook
- phase-5-audit

---

## کپی برای هوش مصنوعی

```text
پیش‌گفتار اجباری — اگر این بندها اجرا نشود کل نشست باطل است.

تو مجری مخزن guide-lesson هستی.
اگر همه برگه‌های استپ PASS و پوش نشده: کار نکن.

1) clone یا fetch/pull.
2) فقط همان واحدی که HANDOFF گفته.
3) هیچ بخش حیاتی برگه استپ را حذف نکن.
4) کامیت + پوش بعد از همین واحد. توکن ننویس.

PHASE5_UNIT = how-to-use
مقادیر مجاز: how-to-use | day-01 تا day-40 | full-handbook | phase-5-audit

اگر PHASE5_UNIT = how-to-use:
handbook/00-how-to-use.md را بنویس:
قبل از استپ برگه را بخوان، ۵۰ دقیقه کار کن، چک‌لیست بزن، ۱۰ دقیقه استراحت کن.
تعداد استپ روزانه را از plan-config بردار.

اگر PHASE5_UNIT = day-XX:
handbook/day-XX.md را بساز و همه استپ‌های همان روز را پشت سر هم و بدون حذف بخش‌های حیاتی بیاور.
اگر حتی یک استپ همان روز PASS نیست: توقف.

اگر PHASE5_UNIT = full-handbook:
handbook/FULL-HANDBOOK.md را از روی فایل‌های day بساز، نه از حفظ.

اگر PHASE5_UNIT = phase-5-audit:
handbook/phase-5-audit.md باید ثابت کند همه استپ‌ها در کتابچه هستند و هیچ روزی کم نیست.

HANDOFF را برای واحد بعد بنویس.
در پایان هر واحد پوش اجباری است.

گزارش: PHASE5_UNIT / AUDIT_RESULT / COMMIT / PUSH / NEXT_UNIT
```
