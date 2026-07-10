import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileDown, FileSpreadsheet, TrendingUp, PieChart as PieIcon, BarChart3, Printer } from "lucide-react";
import { money, bn, exportToExcel, exportToPDF, todayISO } from "@/lib/pharmacy-utils";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend, AreaChart, Area } from "recharts";

export const Route = createFileRoute("/_authenticated/pharmacy/reports")({
  head: () => ({ meta: [{ title: "রিপোর্ট" }] }),
  component: Reports,
});

type SaleRpt = { sale_date: string; invoice_no: string | null; total: number; paid: number; due: number; customers: { name: string } | null; patients: { name: string } | null };
type PurRpt  = { purchase_date: string; invoice_no: string | null; total: number; paid: number; due: number; suppliers: { name: string } | null };
type TxnRpt  = { txn_type: string; category: string | null; amount: number; txn_date: string; note: string | null };
type InvRpt  = { batch_no: string | null; expiry_date: string | null; purchase_price: number; selling_price: number; stock: number; medicines: { name: string; company: string | null } | null };
type SupDue  = { name: string; phone: string | null; opening_due: number };

function Reports() {
  const [from, setFrom] = useState(todayISO().slice(0, 8) + "01");
  const [to, setTo] = useState(todayISO());

  const sales = useQuery({ queryKey: ["rpt-sales", from, to], queryFn: () =>
    data.list<SaleRpt>("sales", { gte: { sale_date: from }, lte: { sale_date: to }, orderBy: { col: "sale_date", dir: "desc" }, select: { customers: "name", patients: "name" } }) });
  const purchases = useQuery({ queryKey: ["rpt-pur", from, to], queryFn: () =>
    data.list<PurRpt>("purchases", { gte: { purchase_date: from }, lte: { purchase_date: to }, orderBy: { col: "purchase_date", dir: "desc" }, select: { suppliers: "name" } }) });
  const txns = useQuery({ queryKey: ["rpt-txn", from, to], queryFn: () =>
    data.list<TxnRpt>("transactions", { gte: { txn_date: from }, lte: { txn_date: to }, orderBy: { col: "txn_date", dir: "desc" } }) });
  const inventory = useQuery({ queryKey: ["rpt-inv"], queryFn: () =>
    data.list<InvRpt>("medicine_batches", { select: { medicines: ["name", "company"] } }) });
  const supDue = useQuery({ queryKey: ["rpt-sup-due"], queryFn: () =>
    data.list<SupDue>("suppliers") });


  const meta = `${from} → ${to}`;

  const sList = sales.data ?? [];
  const pList = purchases.data ?? [];
  const tList = txns.data ?? [];
  const iList = inventory.data ?? [];

  const salesTotal = sList.reduce((s, x) => s + Number(x.total), 0);
  const purTotal = pList.reduce((s, x) => s + Number(x.total), 0);
  const purCost = pList.reduce((s, x) => s + Number(x.total), 0);
  const income = tList.filter((t) => t.txn_type === "income" || t.txn_type === "sale_receipt").reduce((s, t) => s + Number(t.amount), 0);
  const expense = tList.filter((t) => t.txn_type === "expense" || t.txn_type === "purchase_payment").reduce((s, t) => s + Number(t.amount), 0);
  const invValue = iList.reduce((s, b) => s + Number(b.stock) * Number(b.purchase_price), 0);

  // Daily timeseries
  const daily = useMemo(() => {
    const m = new Map<string, { date: string; sales: number; purchases: number; expense: number }>();
    const ensure = (d: string) => { if (!m.has(d)) m.set(d, { date: d, sales: 0, purchases: 0, expense: 0 }); return m.get(d)!; };
    sList.forEach((s) => { ensure(s.sale_date).sales += Number(s.total); });
    pList.forEach((p) => { ensure(p.purchase_date).purchases += Number(p.total); });
    tList.forEach((t) => { if (t.txn_type === "expense" || t.txn_type === "purchase_payment") ensure(t.txn_date).expense += Number(t.amount); });
    return Array.from(m.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [sList, pList, tList]);

  // Expense by category
  const expenseByCat = useMemo(() => {
    const m = new Map<string, number>();
    tList.filter((t) => t.txn_type === "expense" || t.txn_type === "purchase_payment").forEach((t) => {
      const k = t.category || "অন্যান্য"; m.set(k, (m.get(k) ?? 0) + Number(t.amount));
    });
    return Array.from(m.entries()).map(([name, value]) => ({ name, value }));
  }, [tList]);

  // Top medicines by stock value
  const topStock = useMemo(() => {
    const m = new Map<string, number>();
    iList.forEach((b) => { const k = b.medicines?.name ?? "—"; m.set(k, (m.get(k) ?? 0) + Number(b.stock) * Number(b.purchase_price)); });
    return Array.from(m.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 8);
  }, [iList]);

  const PIE_COLORS = ["#10b981", "#6366f1", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6", "#ef4444", "#84cc16"];

  return (
    <div className="space-y-4">
      <Card><CardContent className="p-3 flex flex-wrap items-end gap-3">
        <div><Label>হতে</Label><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-40" /></div>
        <div><Label>পর্যন্ত</Label><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-40" /></div>
        <div className="text-sm text-muted-foreground self-center">দ্রুত:</div>
        <Button size="sm" variant="outline" onClick={() => { setFrom(todayISO()); setTo(todayISO()); }}>আজ</Button>
        <Button size="sm" variant="outline" onClick={() => { setFrom(todayISO().slice(0, 8) + "01"); setTo(todayISO()); }}>এ মাস</Button>
        <Button size="sm" variant="outline" onClick={() => { setFrom(todayISO().slice(0, 4) + "-01-01"); setTo(todayISO()); }}>এ বছর</Button>
      </CardContent></Card>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        <Kpi label="বিক্রয়" value={money(salesTotal)} color="text-emerald-700" />
        <Kpi label="ক্রয়" value={money(purTotal)} color="text-blue-700" />
        <Kpi label="আয়" value={money(income)} color="text-teal-700" />
        <Kpi label="ব্যয়" value={money(expense)} color="text-rose-700" />
        <Kpi label="নিট লাভ" value={money(income - expense)} color="text-violet-700" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-3">
        <Card><CardContent className="p-3">
          <div className="flex items-center gap-2 text-sm font-semibold mb-2"><TrendingUp className="h-4 w-4 text-emerald-600" /> দৈনিক বিক্রয় বনাম ক্রয়</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily}>
                <defs>
                  <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.5} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                  <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="sales" name="বিক্রয়" stroke="#10b981" fill="url(#gS)" />
                <Area type="monotone" dataKey="purchases" name="ক্রয়" stroke="#6366f1" fill="url(#gP)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent></Card>

        <Card><CardContent className="p-3">
          <div className="flex items-center gap-2 text-sm font-semibold mb-2"><PieIcon className="h-4 w-4 text-rose-600" /> ব্যয় খাতওয়ারী</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {expenseByCat.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">কোনো ব্যয় নেই</div>
              ) : (
                <PieChart>
                  <Pie data={expenseByCat} dataKey="value" nameKey="name" outerRadius={80} label={(e) => e.name}>
                    {expenseByCat.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent></Card>

        <Card className="lg:col-span-2"><CardContent className="p-3">
          <div className="flex items-center gap-2 text-sm font-semibold mb-2"><BarChart3 className="h-4 w-4 text-indigo-600" /> শীর্ষ ৮ ঔষধ (স্টক মূল্য)</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStock}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" fontSize={10} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis fontSize={10} />
                <Tooltip />
                <Bar dataKey="value" name="মূল্য" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent></Card>

        <Card className="lg:col-span-2"><CardContent className="p-3">
          <div className="flex items-center gap-2 text-sm font-semibold mb-2"><TrendingUp className="h-4 w-4 text-orange-600" /> দৈনিক আয় বনাম ব্যয়</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="sales" name="বিক্রয়" stroke="#10b981" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="expense" name="ব্যয়" stroke="#ef4444" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent></Card>
      </div>


      <Tabs defaultValue="sales">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="statement">স্টেটমেন্ট</TabsTrigger>
          <TabsTrigger value="sales">বিক্রয়</TabsTrigger>
          <TabsTrigger value="purchases">ক্রয়</TabsTrigger>
          <TabsTrigger value="profit">লাভ</TabsTrigger>
          <TabsTrigger value="expense">ব্যয়</TabsTrigger>
          <TabsTrigger value="inventory">ইনভেন্টরি</TabsTrigger>
          <TabsTrigger value="due">বকেয়া</TabsTrigger>
        </TabsList>

        <TabsContent value="statement">
          <StatementTab from={from} to={to} txns={tList} />
        </TabsContent>

        <TabsContent value="sales">
          <Card><CardContent className="p-3 space-y-2">
            <div className="flex justify-between items-center"><div className="text-sm">মোট বিক্রয়: <b>{money(salesTotal)}</b></div>
              <ExportBtns
                onPdf={() => exportToPDF({ title: "বিক্রয় রিপোর্ট", filename: `sales_${from}_${to}`, meta, head: ["তারিখ", "ইনভয়েস", "ক্রেতা", "মোট", "পরিশোধ", "বকেয়া"], body: sList.map((s) => [s.sale_date, s.invoice_no ?? "—", s.customers?.name ?? s.patients?.name ?? "ক্যাশ", s.total, s.paid, s.due]) })}
                onXlsx={() => exportToExcel(sList.map((s) => ({ Date: s.sale_date, Invoice: s.invoice_no, Customer: s.customers?.name ?? s.patients?.name ?? "Cash", Total: s.total, Paid: s.paid, Due: s.due })), `sales_${from}_${to}`)}
              />
            </div>
            <SalesTable rows={sList} />
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="purchases">
          <Card><CardContent className="p-3 space-y-2">
            <div className="flex justify-between items-center"><div className="text-sm">মোট ক্রয়: <b>{money(purTotal)}</b></div>
              <ExportBtns
                onPdf={() => exportToPDF({ title: "ক্রয় রিপোর্ট", filename: `purchases_${from}_${to}`, meta, head: ["তারিখ", "ইনভয়েস", "সরবরাহকারী", "মোট", "পরিশোধ", "বকেয়া"], body: pList.map((p) => [p.purchase_date, p.invoice_no ?? "—", p.suppliers?.name ?? "—", p.total, p.paid, p.due]) })}
                onXlsx={() => exportToExcel(pList.map((p) => ({ Date: p.purchase_date, Invoice: p.invoice_no, Supplier: p.suppliers?.name, Total: p.total, Paid: p.paid, Due: p.due })), `purchases_${from}_${to}`)}
              />
            </div>
            <Table>
              <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>ইনভয়েস</TableHead><TableHead>সরবরাহকারী</TableHead><TableHead className="text-right">মোট</TableHead><TableHead className="text-right">পরিশোধ</TableHead><TableHead className="text-right">বকেয়া</TableHead></TableRow></TableHeader>
              <TableBody>{pList.map((p, i) => <TableRow key={i}><TableCell>{p.purchase_date}</TableCell><TableCell>{p.invoice_no}</TableCell><TableCell>{p.suppliers?.name}</TableCell><TableCell className="text-right">{money(p.total)}</TableCell><TableCell className="text-right">{money(p.paid)}</TableCell><TableCell className="text-right">{money(p.due)}</TableCell></TableRow>)}</TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="profit">
          <Card><CardContent className="p-3 space-y-2">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <Kpi label="বিক্রয়" value={money(salesTotal)} color="text-emerald-700" />
              <Kpi label="ক্রয় খরচ" value={money(purCost)} color="text-rose-700" />
              <Kpi label="অন্যান্য ব্যয়" value={money(expense)} color="text-orange-700" />
              <Kpi label="নিট লাভ" value={money(income - expense)} color="text-violet-700" />
            </div>
            <div className="text-sm text-muted-foreground">আয় = {money(income)} · ব্যয় = {money(expense)}</div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="expense">
          <Card><CardContent className="p-3 space-y-2">
            <div className="flex justify-between items-center"><div className="text-sm">মোট ব্যয়: <b>{money(expense)}</b></div>
              <ExportBtns
                onPdf={() => exportToPDF({ title: "ব্যয় রিপোর্ট", filename: `expense_${from}_${to}`, meta, head: ["তারিখ", "ধরন", "খাত", "মন্তব্য", "পরিমাণ"], body: tList.filter((t) => t.txn_type === "expense" || t.txn_type === "purchase_payment").map((t) => [t.txn_date, t.txn_type, t.category ?? "—", t.note ?? "—", t.amount]) })}
                onXlsx={() => exportToExcel(tList.map((t) => ({ Date: t.txn_date, Type: t.txn_type, Category: t.category, Note: t.note, Amount: t.amount })), `txns_${from}_${to}`)}
              />
            </div>
            <Table>
              <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>ধরন</TableHead><TableHead>খাত</TableHead><TableHead className="text-right">পরিমাণ</TableHead></TableRow></TableHeader>
              <TableBody>{tList.map((t, i) => <TableRow key={i}><TableCell>{t.txn_date}</TableCell><TableCell>{t.txn_type}</TableCell><TableCell>{t.category}</TableCell><TableCell className="text-right">{money(t.amount)}</TableCell></TableRow>)}</TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card><CardContent className="p-3 space-y-2">
            <div className="flex justify-between items-center"><div className="text-sm">মোট মূল্য: <b>{money(invValue)}</b></div>
              <ExportBtns
                onPdf={() => exportToPDF({ title: "ইনভেন্টরি রিপোর্ট", filename: `inventory`, head: ["ঔষধ", "কোম্পানি", "ব্যাচ", "মেয়াদ", "স্টক", "ক্রয়", "বিক্রয়", "মূল্য"], body: iList.map((b) => [b.medicines?.name ?? "", b.medicines?.company ?? "", b.batch_no ?? "", b.expiry_date ?? "", b.stock, b.purchase_price, b.selling_price, Number(b.stock) * Number(b.purchase_price)]) })}
                onXlsx={() => exportToExcel(iList.map((b) => ({ Medicine: b.medicines?.name, Company: b.medicines?.company, Batch: b.batch_no, Expiry: b.expiry_date, Stock: b.stock, Purchase: b.purchase_price, Sale: b.selling_price, Value: Number(b.stock) * Number(b.purchase_price) })), `inventory`)}
              />
            </div>
            <Table>
              <TableHeader><TableRow><TableHead>ঔষধ</TableHead><TableHead>ব্যাচ</TableHead><TableHead>মেয়াদ</TableHead><TableHead className="text-right">স্টক</TableHead><TableHead className="text-right">মূল্য</TableHead></TableRow></TableHeader>
              <TableBody>{iList.map((b, i) => <TableRow key={i}><TableCell>{b.medicines?.name}</TableCell><TableCell>{b.batch_no}</TableCell><TableCell>{b.expiry_date}</TableCell><TableCell className="text-right">{b.stock}</TableCell><TableCell className="text-right">{money(Number(b.stock) * Number(b.purchase_price))}</TableCell></TableRow>)}</TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="due">
          <Card><CardContent className="p-3 space-y-2">
            <div className="text-sm font-semibold">সরবরাহকারী বকেয়া</div>
            <Table>
              <TableHeader><TableRow><TableHead>নাম</TableHead><TableHead>ফোন</TableHead><TableHead className="text-right">প্রারম্ভিক বকেয়া</TableHead></TableRow></TableHeader>
              <TableBody>{(supDue.data ?? []).map((s, i) => <TableRow key={i}><TableCell>{s.name}</TableCell><TableCell>{s.phone ?? "—"}</TableCell><TableCell className="text-right">{money(s.opening_due)}</TableCell></TableRow>)}</TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Kpi({ label, value, color }: { label: string; value: string; color: string }) {
  return <div className="border rounded-lg p-2"><div className="text-xs text-muted-foreground">{label}</div><div className={`text-lg font-bold ${color}`}>{value}</div></div>;
}

function ExportBtns({ onPdf, onXlsx }: { onPdf: () => void; onXlsx: () => void }) {
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" onClick={onPdf}><FileDown className="h-3.5 w-3.5 mr-1" /> PDF</Button>
      <Button size="sm" variant="outline" onClick={onXlsx}><FileSpreadsheet className="h-3.5 w-3.5 mr-1" /> Excel</Button>
    </div>
  );
}

function SalesTable({ rows }: { rows: Array<{ sale_date: string; invoice_no: string | null; total: number; paid: number; due: number; customers: { name: string } | null; patients: { name: string } | null }> }) {
  return (
    <Table>
      <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>ইনভয়েস</TableHead><TableHead>ক্রেতা</TableHead><TableHead className="text-right">মোট</TableHead><TableHead className="text-right">পরিশোধ</TableHead><TableHead className="text-right">বকেয়া</TableHead></TableRow></TableHeader>
      <TableBody>{rows.map((s, i) => <TableRow key={i}><TableCell>{s.sale_date}</TableCell><TableCell>{s.invoice_no}</TableCell><TableCell>{s.customers?.name ?? s.patients?.name ?? "ক্যাশ"}</TableCell><TableCell className="text-right">{money(s.total)}</TableCell><TableCell className="text-right">{money(s.paid)}</TableCell><TableCell className="text-right">{money(s.due)}</TableCell></TableRow>)}</TableBody>
    </Table>
  );
}

type StTxn = { txn_type: string; category: string | null; amount: number; txn_date: string; note: string | null };

function StatementTab({ from, to, txns }: { from: string; to: string; txns: StTxn[] }) {
  const typeLabel = (t: string) => ({ income: "আয়", expense: "ব্যয়", sale_receipt: "বিক্রয় আদায়", purchase_payment: "ক্রয় পরিশোধ", sale_refund: "বিক্রয় ফেরত", purchase_refund: "ক্রয় ফেরত" }[t] ?? t);
  const isIncome = (t: string) => t === "income" || t === "sale_receipt" || t === "purchase_refund";

  const groupBy = (rows: StTxn[]) => {
    const m = new Map<string, { label: string; amount: number }>();
    for (const r of rows) {
      const key = `${r.txn_type}::${r.category || "—"}`;
      const label = `${typeLabel(r.txn_type)} — ${r.category || "সাধারণ"}`;
      const prev = m.get(key);
      if (prev) prev.amount += Number(r.amount);
      else m.set(key, { label, amount: Number(r.amount) });
    }
    return Array.from(m.values()).sort((a, b) => b.amount - a.amount);
  };

  const incomeRows = groupBy(txns.filter((t) => isIncome(t.txn_type)));
  const expenseRows = groupBy(txns.filter((t) => !isIncome(t.txn_type)));
  const incomeTotal = incomeRows.reduce((s, r) => s + r.amount, 0);
  const expenseTotal = expenseRows.reduce((s, r) => s + r.amount, 0);
  const net = incomeTotal - expenseTotal;

  const printStatement = () => {
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style')).map((n) => n.outerHTML).join("\n");
    const row = (label: string, amt: number) =>
      `<tr><td>${label}</td><td style="text-align:right">${money(amt)}</td></tr>`;
    const incHtml = incomeRows.map((r) => row(r.label, r.amount)).join("") || `<tr><td colspan="2" style="text-align:center;color:#888">কোনো আয় নেই</td></tr>`;
    const expHtml = expenseRows.map((r) => row(r.label, r.amount)).join("") || `<tr><td colspan="2" style="text-align:center;color:#888">কোনো ব্যয় নেই</td></tr>`;
    const html = `<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>আয়-ব্যয় স্টেটমেন্ট</title>
${styles}
<style>
  @page { size: A4 portrait; margin: 12mm; }
  html, body { font-family: "Noto Sans Bengali", "SolaimanLipi", "Kalpurush", "Siyam Rupali", "Nirmala UI", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color:#111; }
  h1 { font-size: 16pt; margin: 0 0 4px; text-align:center; }
  .meta { font-size: 10pt; color:#555; margin-bottom: 12px; text-align:center; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 10.5pt; }
  th, td { border: 1px solid #cbd5e1; padding: 5px 8px; }
  thead th { background: #eef2ff; text-align:left; }
  tfoot td { background:#f8fafc; font-weight:700; }
  .net { margin-top: 14px; border: 2px solid #1e293b; padding: 8px 12px; display:flex; justify-content:space-between; font-size: 12pt; font-weight:700; }
  .net.pos { background:#ecfdf5; color:#065f46; }
  .net.neg { background:#fef2f2; color:#991b1b; }
</style></head><body>
<h1>আয়-ব্যয় স্টেটমেন্ট</h1>
<div class="meta">সময়কাল: ${from} → ${to}</div>
<div class="grid">
  <div><table>
    <thead><tr><th>আয়ের খাত</th><th style="text-align:right">পরিমাণ</th></tr></thead>
    <tbody>${incHtml}</tbody>
    <tfoot><tr><td>মোট আয়</td><td style="text-align:right">${money(incomeTotal)}</td></tr></tfoot>
  </table></div>
  <div><table>
    <thead><tr><th>ব্যয়ের খাত</th><th style="text-align:right">পরিমাণ</th></tr></thead>
    <tbody>${expHtml}</tbody>
    <tfoot><tr><td>মোট ব্যয়</td><td style="text-align:right">${money(expenseTotal)}</td></tr></tfoot>
  </table></div>
</div>
<div class="net ${net >= 0 ? "pos" : "neg"}"><span>${net >= 0 ? "নিট লাভ" : "নিট ক্ষতি"}</span><span>${money(Math.abs(net))}</span></div>
</body></html>`;

    const iframe = document.createElement("iframe");
    iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
    document.body.appendChild(iframe);
    let cleaned = false;
    const cleanup = () => { if (cleaned) return; cleaned = true; try { iframe.remove(); } catch { /**/ } };
    setTimeout(cleanup, 15000);
    iframe.onload = async () => {
      const win = iframe.contentWindow; const doc = iframe.contentDocument;
      if (!win || !doc) { cleanup(); return; }
      try {
        if (doc.fonts && doc.fonts.ready) { try { await doc.fonts.ready; } catch { /**/ } }
        win.onafterprint = () => setTimeout(cleanup, 300);
        setTimeout(() => { try { win.focus(); win.print(); } catch { cleanup(); } }, 250);
      } catch { cleanup(); }
    };
    try { const d = iframe.contentDocument; if (d) { d.open(); d.write(html); d.close(); } } catch { cleanup(); }
  };

  const exportPdf = () => {
    const body: (string | number)[][] = [];
    body.push(["আয়", "", ""]);
    incomeRows.forEach((r) => body.push(["", r.label, r.amount]));
    body.push(["", "মোট আয়", incomeTotal]);
    body.push(["ব্যয়", "", ""]);
    expenseRows.forEach((r) => body.push(["", r.label, r.amount]));
    body.push(["", "মোট ব্যয়", expenseTotal]);
    body.push(["", net >= 0 ? "নিট লাভ" : "নিট ক্ষতি", Math.abs(net)]);
    exportToPDF({ title: "আয়-ব্যয় স্টেটমেন্ট", filename: `statement_${from}_${to}`, meta: `${from} → ${to}`, head: ["বিভাগ", "খাত", "পরিমাণ"], body });
  };

  const exportXlsx = () => {
    const rows: Record<string, unknown>[] = [];
    incomeRows.forEach((r) => rows.push({ Section: "Income", Category: r.label, Amount: r.amount }));
    rows.push({ Section: "Income", Category: "Total", Amount: incomeTotal });
    expenseRows.forEach((r) => rows.push({ Section: "Expense", Category: r.label, Amount: r.amount }));
    rows.push({ Section: "Expense", Category: "Total", Amount: expenseTotal });
    rows.push({ Section: "Net", Category: net >= 0 ? "Profit" : "Loss", Amount: Math.abs(net) });
    exportToExcel(rows, `statement_${from}_${to}`);
  };

  return (
    <Card><CardContent className="p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-base font-bold">আয়-ব্যয় স্টেটমেন্ট</div>
          <div className="text-xs text-muted-foreground">সময়কাল: {from} → {to} · মোট এন্ট্রি: {bn(txns.length)}</div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={printStatement}><Printer className="h-3.5 w-3.5 mr-1" /> প্রিন্ট</Button>
          <Button size="sm" variant="outline" onClick={exportPdf}><FileDown className="h-3.5 w-3.5 mr-1" /> PDF</Button>
          <Button size="sm" variant="outline" onClick={exportXlsx}><FileSpreadsheet className="h-3.5 w-3.5 mr-1" /> Excel</Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div className="border rounded-lg overflow-hidden">
          <div className="bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">আয়ের খাত</div>
          <Table>
            <TableHeader><TableRow><TableHead>খাত</TableHead><TableHead className="text-right">পরিমাণ</TableHead></TableRow></TableHeader>
            <TableBody>
              {incomeRows.map((r, i) => (
                <TableRow key={i}><TableCell>{r.label}</TableCell><TableCell className="text-right">{money(r.amount)}</TableCell></TableRow>
              ))}
              {incomeRows.length === 0 && <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground py-4">কোনো আয় নেই</TableCell></TableRow>}
              <TableRow className="bg-emerald-50 font-bold"><TableCell>মোট আয়</TableCell><TableCell className="text-right text-emerald-700">{money(incomeTotal)}</TableCell></TableRow>
            </TableBody>
          </Table>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <div className="bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800">ব্যয়ের খাত</div>
          <Table>
            <TableHeader><TableRow><TableHead>খাত</TableHead><TableHead className="text-right">পরিমাণ</TableHead></TableRow></TableHeader>
            <TableBody>
              {expenseRows.map((r, i) => (
                <TableRow key={i}><TableCell>{r.label}</TableCell><TableCell className="text-right">{money(r.amount)}</TableCell></TableRow>
              ))}
              {expenseRows.length === 0 && <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground py-4">কোনো ব্যয় নেই</TableCell></TableRow>}
              <TableRow className="bg-rose-50 font-bold"><TableCell>মোট ব্যয়</TableCell><TableCell className="text-right text-rose-700">{money(expenseTotal)}</TableCell></TableRow>
            </TableBody>
          </Table>
        </div>
      </div>

      <div className={`rounded-lg border-2 px-4 py-3 flex justify-between items-center font-bold text-lg ${net >= 0 ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-rose-50 border-rose-300 text-rose-800"}`}>
        <span>{net >= 0 ? "নিট লাভ" : "নিট ক্ষতি"}</span>
        <span>{money(Math.abs(net))}</span>
      </div>
    </CardContent></Card>
  );
}
