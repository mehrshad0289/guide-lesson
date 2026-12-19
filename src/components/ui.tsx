import Link from "next/link";
import type { ReactNode } from "react";

/**
 * ui.tsx — کامپوننت‌های پایهٔ سیستم طراحی (بدون state؛ در هر محیطی رندر می‌شوند)
 * تعاملی‌ها (تایمر، چک‌لیست) در فاز ۱۰ به‌صورت client جدا می‌شوند.
 */

/* ---------- نشان نوع استپ ---------- */
function stepTone(type: string): string {
  if (type.startsWith("یادگیری")) return "ds-badge--learn";
  if (type.startsWith("مرور")) return "ds-badge--review";
  if (type.startsWith("تمرین") || type.startsWith("آزمونک")) return "ds-badge--drill";
  if (type.startsWith("شبیه")) return "ds-badge--mock";
  return "";
}

export function TypeBadge({ type }: { type: string }) {
  return <span className={`ds-badge ${stepTone(type)}`}>{type}</span>;
}

export function Badge({
  tone = "",
  children,
}: {
  tone?: string;
  children: ReactNode;
}) {
  return <span className={`ds-badge ${tone}`}>{children}</span>;
}

/* ---------- کارت ---------- */
export function Card({
  title,
  headExtra,
  children,
  flat = false,
}: {
  title?: ReactNode;
  headExtra?: ReactNode;
  children: ReactNode;
  flat?: boolean;
}) {
  return (
    <section className={`ds-card${flat ? " ds-card--flat" : ""}`}>
      {(title || headExtra) && (
        <div className="ds-card__head">
          <div className="ds-card__title">{title}</div>
          {headExtra}
        </div>
      )}
      {children}
    </section>
  );
}

/* ---------- عنوان بخش ---------- */
export function SectionTitle({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="ds-section">
      <h2>{children}</h2>
      {hint && <span className="ds-hint">{hint}</span>}
    </div>
  );
}

/* ---------- نوار پیشرفت ---------- */
export function ProgressBar({
  value,
  max,
  caption,
}: {
  value: number;
  max: number;
  caption?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      <div
        className="ds-progress"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="ds-progress__bar" style={{ width: `${pct}%` }} />
      </div>
      <div className="ds-progress__meta">
        <span>{caption}</span>
        <span>{`${pct}٪`}</span>
      </div>
    </div>
  );
}

/* ---------- حلقهٔ پیشرفت ---------- */
export function ProgressRing({
  percent,
  size = 108,
  stroke = 10,
  label,
  sub,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  label?: string;
  sub?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, Math.round(percent)));
  const offset = c - (pct / 100) * c;
  return (
    <div className="ds-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          className="ds-ring__circle"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
        />
        <circle
          className="ds-ring__value"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ds-ring__label" style={{ fontSize: size / 5.2 }}>
        {label ?? `${pct}٪`}
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

/* ---------- ردیف استپ ---------- */
export function StepRow({
  href,
  num,
  title,
  type,
  meta,
  done = false,
}: {
  href: string;
  num: string;
  title: string;
  type: string;
  meta?: string;
  done?: boolean;
}) {
  return (
    <Link href={href} className={`ds-steprow${done ? " ds-steprow--done" : ""}`}>
      <span className="ds-steprow__num">{num}</span>
      <span className="ds-steprow__body">
        <span className="ds-steprow__title">{title}</span>
        <span className="ds-steprow__meta">
          <TypeBadge type={type} />
          {meta && <span>{meta}</span>}
        </span>
      </span>
      <span className="ds-steprow__arrow" aria-hidden="true">
        ‹
      </span>
    </Link>
  );
}

/* ---------- آمار ---------- */
export function Stat({
  value,
  label,
}: {
  value: ReactNode;
  label: string;
}) {
  return (
    <div className="ds-stat">
      <div className="ds-stat__value">{value}</div>
      <div className="ds-stat__label">{label}</div>
    </div>
  );
}

/* ---------- حالت خالی ---------- */
export function EmptyState({
  icon = "◦",
  title,
  desc,
  action,
}: {
  icon?: string;
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="ds-empty">
      <div className="ds-empty__icon" aria-hidden="true">
        {icon}
      </div>
      <div className="ds-empty__title">{title}</div>
      {desc && <div>{desc}</div>}
      {action && <div style={{ marginTop: "var(--space-3)" }}>{action}</div>}
    </div>
  );
}
