/** @type {import('next').NextConfig} */
const nextConfig = {
  // خروجی کاملاً استاتیک؛ سازگار با Vercel و آفلاین‌سازی PWA (فاز ۱۱)
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  eslint: { dirs: ["src"] },
};

export default nextConfig;
