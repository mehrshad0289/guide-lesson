"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * BottomNav — ناوبری پایین موبایل‌فرست (فاز ۹/واحد ۶)
 * آیکون‌های SVG خطی یکدست؛ بدون ایموجی؛ حالت فعال با رنگ اصلی.
 */

const ITEMS = [
  { href: "/", label: "خانه", d: "M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" },
  { href: "/plan", label: "برنامه", d: "M4 6h16M4 6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm4-4v4m8-4v4M8 12h2m4 0h2M8 16h2m4 0h2" },
  { href: "/review", label: "مرور", d: "M4 12a8 8 0 1 1 2.3 5.6M4 12V7m0 5h5M12 8v4l3 2" },
  { href: "/mock", label: "آزمون", d: "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm3 5h6M9 12h6m-6 4h4" },
  { href: "/check", label: "آماده", d: "M4 12l4 4L20 6M4 18h9" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottomnav" aria-label="ناوبری اصلی">
      {ITEMS.map((it) => {
        const active = isActive(pathname, it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`bottomnav__item${active ? " bottomnav__item--active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                d={it.d}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
