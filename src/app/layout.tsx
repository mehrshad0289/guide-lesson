import type { Metadata, Viewport } from "next";
import "vazirmatn/Vazirmatn-Variable-font-face.css";
import "@/styles/globals.css";
import "@/styles/markdown.css";
import "@/styles/design-system.css";
import { BottomNav } from "@/components/BottomNav";
import { SWManager } from "@/components/SWManager";
import { OfflineBadge } from "@/components/OfflineBadge";

export const metadata: Metadata = {
  title: {
    default: "راهنمای امتحان نهایی — کتابچهٔ ۴۰روزه",
    template: "%s | راهنمای امتحان نهایی",
  },
  description:
    "اپلیکیشن آموزشی ۴۰روزهٔ آمادگی امتحان نهایی پایهٔ دوازدهم تجربی: ۴۰۰ استپ ۵۰دقیقه‌ای، مرور فاصله‌دار، شبیه‌ساز کامل نهایی و کتابچهٔ آماده‌سازی — همهٔ پیشرفت روی دستگاه خودت ذخیره می‌شود.",
  applicationName: "راهنمای امتحان نهایی",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "راهنمای نهایی",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <div className="app-shell">
          <header className="app-header">
            <div className="app-header__inner">
              <div className="app-header__brand">
                راهنمای <span>امتحان نهایی</span>
              </div>
              <span className="badge badge--primary">۴۰ روز · ۴۰۰ استپ</span>
              <OfflineBadge />
              <span style={{ marginInlineStart: "auto" }} />
              <a href="/search/" aria-label="جستجو" style={{ color: "var(--ink-2)", fontSize: 18 }}>⌕</a>
              <a href="/settings/" aria-label="تنظیمات" style={{ color: "var(--ink-2)", fontSize: 18 }}>⚙</a>
            </div>
          </header>
          <main className="app-main">{children}</main>
          <BottomNav />
          <SWManager />
          <footer className="app-footer">
            کتابچهٔ راهنمای ۴۰روزه · بدون نیاز به حساب کاربری · پیشرفت فقط روی دستگاه تو
          </footer>
        </div>
      </body>
    </html>
  );
}
