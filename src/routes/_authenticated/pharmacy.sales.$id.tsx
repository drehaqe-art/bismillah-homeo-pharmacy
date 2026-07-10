import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { data } from "@/lib/data-adapter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer, FileDown } from "lucide-react";
import { bn, money } from "@/lib/pharmacy-utils";
import { useSettings } from "@/hooks/use-settings";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import { toast } from "sonner";


export const Route = createFileRoute("/_authenticated/pharmacy/sales/$id")({
  head: () => ({ meta: [{ title: "ইনভয়েস" }] }),
  component: InvoicePrint,
});

type Sale = {
  id: string; invoice_no: string | null; sale_date: string;
  subtotal: number; discount: number; total: number; paid: number; due: number;
  payment_method: string | null;
  customers: { name: string; phone: string | null; address: string | null } | null;
  patients: { name: string; phone: string | null; address: string | null } | null;
};
type Item = { qty: number; price: number; total: number; medicine_batches: { batch_no: string | null; expiry_date: string | null; medicines: { name: string } | null } | null };

function InvoicePrint() {
  const { id } = Route.useParams();
  const { settings } = useSettings();
  const [exporting, setExporting] = useState(false);
  const [printing, setPrinting] = useState(false);

  const sale = useQuery({
    queryKey: ["sale", id],
    queryFn: () => data.get<Sale>("sales", id, {
      customers: ["name", "phone", "address"],
      patients: ["name", "phone", "address"],
    }),
  });
  const items = useQuery({
    queryKey: ["sale-items", id],
    queryFn: () => data.list<Item>("sale_items", {
      filter: { sale_id: id },
      select: { medicine_batches: { cols: ["batch_no", "expiry_date"], medicines: "name" } },
    }),
  });

  if (sale.isLoading) return <div className="p-6 text-center text-muted-foreground">লোড হচ্ছে…</div>;
  if (!sale.data) return <div className="p-6 text-center text-muted-foreground">ইনভয়েস পাওয়া যায়নি</div>;

  const s = sale.data;
  const buyer = s.customers ?? s.patients;
  const clinic = settings.clinic;

  async function exportPDF() {
    const el = document.getElementById("invoice-print-area");
    if (!el) return;
    try {
      setExporting(true);
      const canvas = await html2canvas(el, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ unit: "mm", format: "a5", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const availW = pageW - margin * 2;
      const imgH = (canvas.height * availW) / canvas.width;
      let y = margin;
      let remaining = imgH;
      // simple multi-page split
      if (imgH <= pageH - margin * 2) {
        pdf.addImage(img, "PNG", margin, y, availW, imgH);
      } else {
        let sY = 0;
        const pxPerMm = canvas.width / availW;
        const pageChunkMm = pageH - margin * 2;
        const pageChunkPx = pageChunkMm * pxPerMm;
        while (remaining > 0) {
          const c = document.createElement("canvas");
          c.width = canvas.width;
          c.height = Math.min(pageChunkPx, canvas.height - sY);
          const ctx = c.getContext("2d")!;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(canvas, 0, sY, c.width, c.height, 0, 0, c.width, c.height);
          const chunkImg = c.toDataURL("image/png");
          const chunkH = (c.height * availW) / c.width;
          pdf.addImage(chunkImg, "PNG", margin, margin, availW, chunkH);
          sY += c.height;
          remaining -= chunkH;
          if (remaining > 0) pdf.addPage();
        }
      }
      pdf.save(`invoice-${s.invoice_no || s.id}.pdf`);
    } catch (e) {
      toast.error((e as Error).message || "PDF তৈরি ব্যর্থ");
    } finally {
      setExporting(false);
    }
  }

  async function printInvoice() {
    const el = document.getElementById("invoice-print-area");
    if (!el) { toast.error("প্রিন্ট করার মতো ইনভয়েস পাওয়া যায়নি"); return; }
    if (printing) return;
    setPrinting(true);

    try {
      const imageWaits = Array.from(el.querySelectorAll("img")).map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        });
      });
      const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
      if (fonts?.ready) {
        try { await fonts.ready; } catch { /* ignore font readiness failures */ }
      }
      await Promise.all(imageWaits);
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

      const electronPrint = window.clinic?.print?.current;
      if (electronPrint) {
        const result = await electronPrint();
        if (!result?.ok) throw new Error(result?.error || "প্রিন্ট চালু করা যায়নি");
        setPrinting(false);
        return;
      }

      let cleaned = false;
      let fallbackTimer: number | undefined;
      let focusTimer: number | undefined;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        if (focusTimer) window.clearTimeout(focusTimer);
        window.removeEventListener("afterprint", cleanup);
        window.removeEventListener("focus", onFocusBack);
        setPrinting(false);
      };
      const onFocusBack = () => { focusTimer = window.setTimeout(cleanup, 500); };

      window.addEventListener("focus", onFocusBack);
      window.addEventListener("afterprint", cleanup, { once: true });
      fallbackTimer = window.setTimeout(cleanup, 15000);
      window.focus();
      window.print();
    } catch (err) {
      setPrinting(false);
      toast.error("প্রিন্ট চালু করা যায়নি: " + ((err as Error).message || "অজানা ত্রুটি"));
    }
  }

  return (
    <div className="max-w-3xl mx-auto invoice-wrapper">
      <div className="flex justify-between mb-4 print:hidden">
        <Button asChild variant="outline" size="sm"><Link to="/pharmacy/sales"><ArrowLeft className="h-4 w-4 mr-1" /> ফিরে যান</Link></Button>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={exportPDF} disabled={exporting}><FileDown className="h-4 w-4 mr-1" /> {exporting ? "তৈরি হচ্ছে…" : "PDF ডাউনলোড"}</Button>
          <Button size="sm" onClick={printInvoice} disabled={printing}><Printer className="h-4 w-4 mr-1" /> {printing ? "প্রস্তুত হচ্ছে…" : "প্রিন্ট"}</Button>
        </div>
      </div>


      <div id="invoice-print-area" className="bg-white text-black border rounded-lg shadow-sm print:shadow-none print:border-0 p-6 print:p-0">
        <div className="flex items-start justify-between border-b-2 border-emerald-600 pb-3 mb-4">
          <div>
            <div className="text-2xl font-bold text-emerald-700">{clinic.name || "বিসমিল্লাহ হোমিও ফার্মেসী"}</div>
            {clinic.address && <div className="text-xs mt-1">{clinic.address}</div>}
            {clinic.phone && <div className="text-xs">ফোন: {clinic.phone}</div>}
          </div>
          <div className="text-right">
            <div className="inline-block bg-emerald-600 text-white px-3 py-1 rounded text-sm font-bold">ক্যাশ মেমো</div>
            <div className="text-xs mt-2">ইনভয়েস: <b>{s.invoice_no || "—"}</b></div>
            <div className="text-xs">তারিখ: {s.sale_date}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide">ক্রেতা</div>
            <div className="font-semibold">{buyer?.name || "ক্যাশ"}</div>
            {buyer?.phone && <div className="text-xs">ফোন: {buyer.phone}</div>}
            {buyer?.address && <div className="text-xs">{buyer.address}</div>}
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500 uppercase tracking-wide">পদ্ধতি</div>
            <div className="font-semibold capitalize">{s.payment_method || "নগদ"}</div>
          </div>
        </div>

        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-emerald-50 border-y border-emerald-200">
              <th className="text-left p-2 w-10">#</th>
              <th className="text-left p-2">ঔষধ / ব্যাচ</th>
              <th className="text-right p-2 w-16">পরিমাণ</th>
              <th className="text-right p-2 w-24">দর</th>
              <th className="text-right p-2 w-28">মোট</th>
            </tr>
          </thead>
          <tbody>
            {(items.data ?? []).map((it, i) => (
              <tr key={i} className="border-b">
                <td className="p-2">{bn(i + 1)}</td>
                <td className="p-2">
                  <div className="font-medium">{it.medicine_batches?.medicines?.name ?? "—"}</div>
                  {it.medicine_batches?.batch_no && <div className="text-xs text-gray-500">ব্যাচ: {it.medicine_batches.batch_no}{it.medicine_batches.expiry_date ? ` · মেয়াদ ${it.medicine_batches.expiry_date}` : ""}</div>}
                </td>
                <td className="p-2 text-right">{bn(it.qty)}</td>
                <td className="p-2 text-right">{money(it.price)}</td>
                <td className="p-2 text-right font-semibold">{money(it.total)}</td>
              </tr>
            ))}
            {(items.data ?? []).length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">কোনো আইটেম নেই</td></tr>
            )}
          </tbody>
        </table>

        <div className="flex justify-end mt-4">
          <div className="w-64 space-y-1 text-sm">
            <Row label="উপমোট" value={money(s.subtotal)} />
            <Row label="ছাড়" value={money(s.discount)} />
            <div className="flex justify-between border-t-2 border-emerald-600 pt-1 font-bold text-base"><span>মোট</span><span>{money(s.total)}</span></div>
            <Row label="পরিশোধিত" value={money(s.paid)} className="text-emerald-700" />
            {s.due > 0 && <Row label="বকেয়া" value={money(s.due)} className="text-rose-600 font-semibold" />}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-12 pt-4 text-xs">
          <div className="border-t pt-2 text-center">ক্রেতার স্বাক্ষর</div>
          <div className="border-t pt-2 text-center">বিক্রেতার স্বাক্ষর</div>
        </div>
        <div className="text-center text-xs text-gray-500 mt-4 italic">ক্রয়কৃত ঔষধ ফেরতযোগ্য নয় — ধন্যবাদ</div>
      </div>

      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 12mm; }
          html, body { background: white !important; margin: 0 !important; padding: 0 !important; height: auto !important; overflow: visible !important; }
          body * { visibility: hidden !important; }
          #invoice-print-area, #invoice-print-area * { visibility: visible !important; }
          #invoice-print-area {
            position: absolute !important;
            left: 0; top: 0;
            width: 100% !important;
            max-width: none !important;
            box-shadow: none !important;
            border: 0 !important;
            padding: 0 !important;
            margin: 0 !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #invoice-print-area, #invoice-print-area * { break-inside: avoid-page; }
          #invoice-print-area :last-child { page-break-after: avoid !important; break-after: avoid !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
    </div>
  );
}

function Row({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return <div className={`flex justify-between ${className}`}><span>{label}:</span><span>{value}</span></div>;
}
