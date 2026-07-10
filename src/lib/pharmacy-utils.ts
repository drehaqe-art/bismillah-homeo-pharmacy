import * as XLSX from "xlsx";

export const bn = (n: number | string | null | undefined) => {
  if (n === null || n === undefined || n === "") return "০";
  const s = String(n);
  return s.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
};

export const money = (n: number | null | undefined) => {
  const v = Number(n ?? 0);
  return `৳${bn(v.toFixed(2))}`;
};

// Local-date ISO (YYYY-MM-DD) in the browser's timezone (Bangladesh = Asia/Dhaka).
// Never use `new Date().toISOString().slice(0,10)` for date-only columns —
// that returns UTC and drifts by a day around midnight local time.
export const localDateISO = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const todayISO = () => localDateISO();

export function exportToExcel<T extends Record<string, unknown>>(rows: T[], filename: string, sheetName = "Sheet1") {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

function esc(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

/**
 * Bangla-safe PDF export via a hidden iframe using the browser's print engine.
 * User chooses "Save as PDF" in the native print dialog. This preserves Bangla
 * glyphs (jsPDF's built-in fonts cannot).
 */
export function exportToPDF(opts: {
  title: string;
  filename: string;
  head: string[];
  body: (string | number)[][];
  meta?: string;
}) {
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((n) => n.outerHTML)
    .join("\n");

  const rowsHtml = opts.body
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
    .join("");
  const headHtml = opts.head.map((h) => `<th>${esc(h)}</th>`).join("");

  const html = `<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>${esc(opts.filename)}</title>
${styles}
<style>
  @page { size: A4 portrait; margin: 12mm; }
  html, body { font-family: "Noto Sans Bengali", "SolaimanLipi", "Kalpurush", "Siyam Rupali", "Nirmala UI", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color:#111; }
  h1 { font-size: 16pt; margin: 0 0 4px; }
  .meta { font-size: 10pt; color:#555; margin-bottom: 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 10pt; }
  th, td { border: 1px solid #cbd5e1; padding: 4px 6px; text-align: left; vertical-align: top; }
  thead th { background: #eef2ff; color:#1e293b; }
  tr { page-break-inside: avoid; }
  #print-root { page-break-after: avoid; }
  #print-root :last-child { page-break-after: avoid; }
</style>
</head><body>
<div id="print-root">
  <h1>${esc(opts.title)}</h1>
  ${opts.meta ? `<div class="meta">${esc(opts.meta)}</div>` : ""}
  <table><thead><tr>${headHtml}</tr></thead><tbody>${rowsHtml}</tbody></table>
</div>
</body></html>`;

  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(iframe);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try { iframe.remove(); } catch { /* noop */ }
    window.removeEventListener("focus", onFocusBack);
  };
  const onFocusBack = () => setTimeout(cleanup, 500);
  window.addEventListener("focus", onFocusBack);
  setTimeout(cleanup, 15000);

  iframe.onload = async () => {
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    if (!win || !doc) { cleanup(); return; }
    try {
      const imgs = Array.from(doc.images);
      await Promise.all(imgs.map((img) => img.complete ? null : new Promise((res) => { img.onload = img.onerror = () => res(null); })));
      if (doc.fonts && doc.fonts.ready) { try { await doc.fonts.ready; } catch { /* noop */ } }
      win.onafterprint = () => setTimeout(cleanup, 200);
      setTimeout(() => { try { win.focus(); win.print(); } catch (e) { console.error(e); cleanup(); } }, 200);
    } catch (e) {
      console.error("PDF print failed:", e);
      cleanup();
    }
  };

  try {
    const doc = iframe.contentDocument;
    if (doc) { doc.open(); doc.write(html); doc.close(); }
  } catch (e) {
    console.error("PDF iframe write failed:", e);
    cleanup();
  }
}

