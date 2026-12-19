#!/usr/bin/env node
/** clean-out.mjs — پاک‌سازی کامل خروجی پیش از هر build (فاز ۱۱/QA)
 * Next 16 پوشهٔ out را به‌طور کامل نمی‌سوزاند و فایل‌های کهنه باقی می‌مانند؛
 * بقایای نسخه‌های قبلی = لینک‌های شکسته در SW و خروجی. */
import { rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "out");
rmSync(OUT, { recursive: true, force: true });
console.log("✓ out/ پاک شد");
