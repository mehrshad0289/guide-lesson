/**
 * markdown.ts — پارسر Markdown سبک خودنویس برای محتوای فارسی پروژه
 * (فاز ۹ / واحد ۴)
 *
 * سینتکس‌های موردنیاز مخزن (بررسی‌شده روی کل فایل‌های مرجع):
 *   # تا #### سرتیتر، پاراگراف، لیست مرتب/نامرتب با تودرتو،
 *   چک‌باکس - [ ] / - [x]، جدول |...|، متمایزکننده ---، بولد **text**
 *
 * خروجی: درخت بلاکِ تایپ‌دار؛ رندر JSX در components/Markdown.tsx انجام
 * می‌شود. عمداً هیچ HTML خامی تولید نمی‌شود (ایمنی؛ React متن را escape
 * می‌کند).
 */

export type Inline = Array<{ bold: boolean; text: string }>;

export type ListItem = {
  /** شمارهٔ اصلی همان‌طور که در منبع آمده (برای مرتب)؛ برای نامرتب null */
  marker: string | null;
  inline: Inline;
  /** برای چک‌باکس: true/false؛ برای بدون چک‌باکس null */
  checked: boolean | null;
  children: ListItem[];
};

export type Block =
  | { kind: "heading"; level: number; inline: Inline }
  | { kind: "paragraph"; inline: Inline }
  | { kind: "list"; ordered: boolean; items: ListItem[] }
  | { kind: "table"; header: Inline[]; rows: Inline[][]; wide: number }
  | { kind: "hr" };

/** تجزیهٔ متن درون‌خطی: فقط بولد؛ بقیه متن ساده */
export function parseInline(text: string): Inline {
  const out: Inline = [];
  const parts = text.split("**");
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === "") continue;
    out.push({ bold: i % 2 === 1, text: parts[i] });
  }
  return out.length ? out : [{ bold: false, text: "" }];
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  // ۱) پایپ escape‌شدهٔ \| یعنی پایپِ متنی داخل سلول (استاندارد Markdown)
  s = s.replace(/\\\|/g, "\u0003");
  // ۲) پایپ شرطی داخل پرانتز مثل P(B|Aᵢ) — متن ریاضی است نه ساختاری
  s = s.replace(/\(([^()|]*)\|([^()|]*)\)/g, "($1\u0003$2)");
  // ۳) محافظت از نماد قدر مطلق چسبیده مثل |x| و |x²−۱| (بدون فاصله)؛
  //    پایپ ساختاری در این مخزن همیشه با فاصله نوشته می‌شود.
  s = s.replace(/\|([A-Za-z][A-Za-z0-9۰-۹²³⁴⁵⁶⁷⁸⁹⁰₁₂₃₄₅₆₇₈₉−–—_]{0,7})\|/g, "\u0001$1\u0002");
  return s
    .split("|")
    .map((c) =>
      c
        .trim()
        .replace(/\u0001([^\u0002]*)\u0002/g, "|$1|")
        .replace(/\u0003/g, "|"),
    );
}

type ListBuild = { ordered: boolean; items: ListItem[] };

function insertListItem(items: ListItem[], depth: number, item: ListItem): void {
  if (depth <= 0 || items.length === 0) {
    items.push(item);
    return;
  }
  const parent = items[items.length - 1];
  insertListItem(parent.children, depth - 1, item);
}

/** شناسایی آیتم لیست: برگرداندن عمق، مارکر، برچسب چک‌باکس و متن */
function matchListItem(line: string): {
  depth: number;
  ordered: boolean;
  marker: string;
  checked: boolean | null;
  text: string;
} | null {
  const m = line.match(/^(\s*)([-*]|\d{1,3}[.،]|[۰-۹]{1,3}[.،])\s+(.*)$/);
  if (!m) return null;
  const indent = m[1].replace(/\t/g, "  ");
  const depth = Math.floor(indent.length / 2);
  let rest = m[3];
  let checked: boolean | null = null;
  const cb = rest.match(/^\[([ xX])\]\s*/);
  if (cb) {
    checked = cb[1].toLowerCase() === "x";
    rest = rest.slice(cb[0].length);
  }
  const marker = m[2];
  const ordered = /\d|۰|۱|۲|۳|۴|۵|۶|۷|۸|۹/.test(marker) && marker.trim().endsWith(".");
  return { depth, ordered, marker: marker.trim(), checked, text: rest.trim() };
}

/** پارسر اصلی: متن کامل به بلاک‌ها */
export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];

  let para: string[] = [];
  let list: ListBuild | null = null;
  let tableLines: string[] | null = null;

  const flushPara = () => {
    if (para.length) {
      blocks.push({ kind: "paragraph", inline: parseInline(para.join(" ").trim()) });
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      blocks.push({ kind: "list", ordered: list.ordered, items: list.items });
      list = null;
    }
  };
  const flushTable = () => {
    if (tableLines) {
      const rawHeader = splitRow(tableLines[0]);
      const rawRows: string[][] = [];
      for (let i = 2; i < tableLines.length; i++) rawRows.push(splitRow(tableLines[i]));
      if (rawHeader.length === 0) return;
      // شمارش ردیف‌های پهن‌تر از سرتیتر (ردیف خراب ثبت‌شده در منبع) —
      // برای قفل شمارش در تست؛ هیچ متنی حذف نمی‌شود.
      const wide = rawRows.filter((r) => r.length > rawHeader.length).length;
      // نرمال‌سازی به حداکثر تعداد ستون؛ هیچ متنی حذف نمی‌شود (روی چند ردیف
      // خرابِ ثبت‌شده در منبع، ستون اضافه نمایش داده می‌شود نه افت محتوا).
      const colCount = Math.max(rawHeader.length, ...rawRows.map((r) => r.length));
      const pad = (cells: Inline[]): Inline[] => {
        const out = cells.slice();
        while (out.length < colCount) out.push([{ bold: false, text: "" }]);
        return out;
      };
      blocks.push({
        kind: "table",
        header: pad(rawHeader.map(parseInline)),
        rows: rawRows.map((r) => pad(r.map(parseInline))),
        wide,
      });
      tableLines = null;
    }
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushTable();
  };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, "");

    // جدول
    if (line.startsWith("|")) {
      flushPara();
      flushList();
      if (tableLines === null) tableLines = [];
      tableLines.push(line);
      continue;
    }
    flushTable();

    // خط خالی
    if (line.trim() === "") {
      flushAll();
      continue;
    }

    // متمایزکننده
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      flushAll();
      blocks.push({ kind: "hr" });
      continue;
    }

    // سرتیتر
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      flushAll();
      blocks.push({ kind: "heading", level: h[1].length, inline: parseInline(h[2].trim()) });
      continue;
    }

    // آیتم لیست
    const li = matchListItem(line);
    if (li) {
      flushPara();
      const item: ListItem = {
        marker: li.ordered ? li.marker : null,
        inline: parseInline(li.text),
        checked: li.checked,
        children: [],
      };
      if (list === null) {
        list = { ordered: li.ordered, items: [] };
      } else if (list.ordered !== li.ordered && li.depth === 0) {
        flushList();
        list = { ordered: li.ordered, items: [] };
      }
      insertListItem(list.items, li.depth, item);
      continue;
    }

    // متن ساده → پاراگراف
    flushList();
    para.push(line.trim());
  }

  flushAll();
  return blocks;
}
