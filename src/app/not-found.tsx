import Link from "next/link";

export default function NotFound() {
  return (
    <div className="ds-empty" style={{ marginTop: "var(--space-6)" }}>
      <div className="ds-empty__icon" aria-hidden="true">◦</div>
      <div className="ds-empty__title">این صفحه پیدا نشد</div>
      <p style={{ fontSize: 14 }}>
        آدرس را از نوار پایین دوباره انتخاب کن؛ همه‌چیز سر جایش است.
      </p>
      <Link href="/" className="ds-btn ds-btn--primary" style={{ marginTop: "var(--space-3)" }}>
        رفتن به خانه
      </Link>
    </div>
  );
}
