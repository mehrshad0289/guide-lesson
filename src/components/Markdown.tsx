import type { Block, Inline, ListItem } from "@/lib/markdown";

/**
 * Markdown.tsx — رندر بلاک‌های پارسر به JSX با کلاس‌های استایل فارسی.
 * هیچ innerHTML استفاده نمی‌شود؛ همه‌چیز متن امن React است.
 * عنوان‌های h2 با پیش‌شمارهٔ فارسی یک id پایدار می‌گیرند (`sec-N`) تا ابزارهای درون‌اپی
 * (مثل پرش به پاسخ تشریحی در واحد 13-4) به همان بخش برگه اشاره کنند.
 */

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** «۱۶. پاسخ تشریحی…» → sec-16؛ بدون شماره → null */
function sectionAnchorId(inline: Inline): string | null {
  const text = inline.map((p) => p.text).join("").trim();
  const m = text.match(/^([۰-۹]+)\s*\./);
  if (!m) return null;
  const en = m[1].replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
  const n = Number(en);
  return Number.isFinite(n) && n > 0 ? `sec-${n}` : null;
}

function TInline({ parts }: { parts: Inline }) {
  return (
    <>
      {parts.map((p, i) =>
        p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>,
      )}
    </>
  );
}

function ItemLine({ item }: { item: ListItem }) {
  return (
    <>
      {item.checked !== null && (
        <span className={`md-check${item.checked ? " md-check--on" : ""}`} aria-hidden="true" />
      )}
      {item.marker !== null && <span className="md-marker">{item.marker}</span>}
      <span className="md-itemtext">
        <TInline parts={item.inline} />
      </span>
    </>
  );
}

function ItemTree({ items, ordered }: { items: ListItem[]; ordered: boolean }) {
  return (
    <ul className={`md-list${ordered ? " md-list--ordered" : ""}`}>
      {items.map((it, i) => (
        <li key={i}>
          <ItemLine item={it} />
          {it.children.length > 0 && <ItemTree items={it.children} ordered={ordered} />}
        </li>
      ))}
    </ul>
  );
}

export function Markdown({ blocks }: { blocks: Block[] }) {
  return (
    <div className="md">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "heading": {
            const cls =
              b.level === 1 ? "md-h1" : b.level === 2 ? "md-h2" : "md-h3";
            const inner = <TInline parts={b.inline} />;
            const anchorId = b.level === 2 ? sectionAnchorId(b.inline) : null;
            if (b.level === 1)
              return (
                <h1 key={i} className={cls}>
                  {inner}
                </h1>
              );
            if (b.level === 2)
              return (
                <h2 key={i} className={cls} id={anchorId ?? undefined}>
                  {inner}
                </h2>
              );
            if (b.level === 3)
              return (
                <h3 key={i} className={cls}>
                  {inner}
                </h3>
              );
            return (
              <h4 key={i} className={cls}>
                {inner}
              </h4>
            );
          }
          case "paragraph":
            return (
              <p key={i} className="md-p">
                <TInline parts={b.inline} />
              </p>
            );
          case "list":
            return <ItemTree key={i} items={b.items} ordered={b.ordered} />;
          case "table":
            return (
              <div key={i} className="md-tablewrap">
                <table className="md-table">
                  <thead>
                    <tr>
                      {b.header.map((c, j) => (
                        <th key={j}>
                          <TInline parts={c} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>
                        {r.map((c, k) => (
                          <td key={k}>
                            <TInline parts={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "hr":
            return <hr key={i} className="md-hr" />;
        }
      })}
    </div>
  );
}
