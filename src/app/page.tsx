import Link from "next/link";

const SECTIONS = [
  {
    href: "/plan/",
    title: "برنامهٔ ۴۰روزه",
    desc: "تقویم کامل: چهل روز، هر روز ده استپ، با درس و فصل و صفحهٔ دقیق هر استپ.",
  },
  {
    href: "/review/",
    title: "مرور فاصله‌دار",
    desc: "سه دور مرور بعد از روز ۴۰: مسیر فصل‌به‌فصل، دور دفتر غلط، فرمول‌برگ و واژه‌برگ.",
  },
  {
    href: "/mock/",
    title: "شبیه‌ساز کامل نهایی",
    desc: "برگهٔ آزمون کامل هر نُه درس بر پایهٔ دفترچهٔ خرداد ۱۴۰۴ با نقشهٔ سؤال و زمان‌بندی.",
  },
  {
    href: "/check/",
    title: "آماده‌سازی نهایی",
    desc: "نمایهٔ چاپی ۴۰۰ استپ، بانک ۴۲۰ شکل، راهنمای دفتر غلط و پروتکل روز امتحان.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="card">
        <h1>سلام! برنامهٔ امروزت اینجاست.</h1>
        <p style={{ color: "var(--ink-2)" }}>
          این اپلیکیشن، کتابچهٔ کامل ۴۰روزهٔ توست: هر روز ۱۰ استپ ۵۰دقیقه‌ای،
          بعد از هر استپ ۱۰ دقیقه استراحت. داشبورد روزانه، تایمر و ثبت پیشرفت
          در ادامهٔ ساخت کامل می‌شود و همه‌چیز بدون اینترنت هم کار می‌کند.
        </p>
        <p className="badge badge--primary">
          شروع مطالعه: بعد از اتمام کتابچه — طبق تیک کارفرما
        </p>
      </section>

      <section className="card">
        <h2 className="card__title">بخش‌های کتابچه</h2>
        <div style={{ display: "grid", gap: "var(--space-3)" }}>
          {SECTIONS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              style={{
                display: "block",
                padding: "var(--space-3)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border)",
                background: "var(--surface-2)",
              }}
            >
              <strong>{s.title}</strong>
              <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>{s.desc}</div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
