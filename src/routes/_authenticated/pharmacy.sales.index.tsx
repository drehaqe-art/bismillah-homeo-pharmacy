import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Receipt, RotateCcw, Printer, FileText, Wallet } from "lucide-react";
import { toast } from "sonner";
import { money, todayISO } from "@/lib/pharmacy-utils";

export const Route = createFileRoute("/_authenticated/pharmacy/sales/")({
  head: () => ({ meta: [{ title: "বিক্রয়" }] }),
  component: Sales,
});

type Patient = { id: string; name: string };
type Customer = { id: string; name: string; phone: string | null };
type Medicine = {
  id: string;
  name?: string | null;
  medicine_name?: string | null;
  deleted?: boolean | null;
  is_deleted?: boolean | null;
  deleted_at?: string | null;
};
type Batch = { id: string; medicine_id: string; selling_price: number; stock: number; batch_no: string | null; expiry_date: string | null; purchase_price: number };
type Sale = { id: string; invoice_no: string | null; sale_date: string; total: number; paid: number; due: number; customer_id: string | null; patient_id: string | null; customers: { name: string } | null; patients: { name: string } | null };
type Item = { medicine_id: string; batch_id: string; qty: number; price: number; cost_price: number };

function medicineName(medicine: Medicine) {
  return (medicine.medicine_name || medicine.name || "Unnamed medicine").trim();
}

function medicineDeleted(medicine: Medicine) {
  return Boolean(medicine.deleted || medicine.is_deleted || medicine.deleted_at);
}

function saleMedicines(medicines: Medicine[]) {
  return medicines
    .filter((medicine) => !medicineDeleted(medicine))
    .sort((a, b) => medicineName(a).localeCompare(medicineName(b), undefined, { sensitivity: "base" }));
}

function medicineStock(medicineId: string, batches: Batch[]) {
  return batches
    .filter((batch) => batch.medicine_id === medicineId)
    .reduce((sum, batch) => sum + Number(batch.stock || 0), 0);
}

function pickSaleBatch(medicineId: string, batches: Batch[]) {
  const medBatches = batches.filter((batch) => batch.medicine_id === medicineId);
  if (!medBatches.length) return null;
  const candidates = medBatches.some((batch) => Number(batch.stock) > 0)
    ? medBatches.filter((batch) => Number(batch.stock) > 0)
    : medBatches;
  return [...candidates].sort((a, b) => {
    const expiry = (a.expiry_date || "9999-12-31").localeCompare(b.expiry_date || "9999-12-31");
    if (expiry !== 0) return expiry;
    return (a.batch_no || "").localeCompare(b.batch_no || "");
  })[0] ?? null;
}

function Sales() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [stmt, setStmt] = useState<Sale | null>(null);
  const [payFor, setPayFor] = useState<Sale | null>(null);

  const sales = useQuery({
    queryKey: ["sales"],
    queryFn: () => data.list<Sale>("sales", {
      orderBy: { col: "sale_date", dir: "desc" }, limit: 100,
      select: { customers: "name", patients: "name" },
    }),
  });
  const patients = useQuery({ queryKey: ["patients-mini"], queryFn: () => data.list<Patient>("patients", { orderBy: { col: "name", dir: "asc" } }) });
  const customers = useQuery({ queryKey: ["customers-mini"], queryFn: () => data.list<Customer>("customers", { orderBy: { col: "name", dir: "asc" } }) });
  const medicinesQuery = useQuery({
    queryKey: ["sales-medicines"],
    queryFn: () => data.list<Medicine>("medicines"),
  });
  const batches = useQuery({
    queryKey: ["batches-sale"],
    queryFn: () => data.list<Batch>("medicine_batches", {
      orderBy: { col: "expiry_date", dir: "asc" },
    }),
  });

  const medicines = saleMedicines(medicinesQuery.data ?? []);

  const ret = useMutation({
    mutationFn: async (s: Sale) => {
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      const items = await data.list<{ batch_id: string; qty: number; price: number }>("sale_items", { filter: { sale_id: s.id } });
      const r = await data.insert<{ id: string; [k: string]: unknown }>("sales_returns", { user_id: uid, sale_id: s.id, total: s.total });
      const rows = items.map((it) => ({ user_id: uid, return_id: r.id, batch_id: it.batch_id, qty: it.qty, price: it.price, total: it.qty * it.price }));
      if (rows.length) await data.insertMany("sales_return_items", rows);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["sales"] }); qc.invalidateQueries({ queryKey: ["batches-sale"] }); toast.success("বিক্রয় ফেরত হয়েছে"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={(next) => {
          setOpen(next);
          if (next) {
            void medicinesQuery.refetch();
            void batches.refetch();
          }
        }}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> নতুন বিক্রয়</Button></DialogTrigger>
          <NewSale patients={patients.data ?? []} customers={customers.data ?? []} medicines={medicines} batches={batches.data ?? []} onDone={() => { setOpen(false); qc.invalidateQueries({ queryKey: ["sales"] }); qc.invalidateQueries({ queryKey: ["batches-sale"] }); qc.invalidateQueries({ queryKey: ["sales-medicines"] }); }} />
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>ইনভয়েস</TableHead><TableHead>ক্রেতা/রোগী</TableHead><TableHead className="text-right">বকেয়া</TableHead><TableHead></TableHead></TableRow></TableHeader>
            <TableBody>
              {(sales.data ?? []).map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.sale_date}</TableCell>
                  <TableCell className="font-medium">{s.invoice_no || "—"}</TableCell>
                  <TableCell>{s.customers?.name || s.patients?.name || "ক্যাশ"}</TableCell>
                  <TableCell className={`text-right font-semibold ${s.due > 0 ? "text-rose-600" : "text-muted-foreground"}`}>
                    <div className="inline-flex items-center gap-1 justify-end">
                      <span>{money(s.due)}</span>
                      {s.due > 0 && (
                        <Button size="icon" variant="ghost" className="h-7 w-7" title="বকেয়া পরিশোধ" onClick={() => setPayFor(s)}>
                          <Wallet className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" title="স্টেটমেন্ট" onClick={() => setStmt(s)}><FileText className="h-4 w-4" /></Button>
                    <Button asChild size="sm" variant="ghost" title="ইনভয়েস প্রিন্ট"><Link to="/pharmacy/sales/$id" params={{ id: s.id }}><Printer className="h-4 w-4" /></Link></Button>
                    <Button size="sm" variant="ghost" title="ফেরত" onClick={() => { if (confirm("ফেরত নিশ্চিত?")) ret.mutate(s); }}><RotateCcw className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {(sales.data ?? []).length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">কোনো বিক্রয় নেই</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <StatementDialog sale={stmt} onClose={() => setStmt(null)} />
      <PayDialog sale={payFor} onClose={() => setPayFor(null)} onPaid={() => {
        qc.invalidateQueries({ queryKey: ["sales"] });
        qc.invalidateQueries({ queryKey: ["patient-payments"] });
        qc.invalidateQueries({ queryKey: ["patient-transactions"] });
        qc.invalidateQueries({ queryKey: ["txns"] });
        qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
      }} />
    </div>
  );
}

function StatementDialog({ sale, onClose }: { sale: Sale | null; onClose: () => void }) {
  const itemsQ = useQuery({
    queryKey: ["sale-statement", sale?.id],
    queryFn: async () => {
      if (!sale) return [];
      return data.list<{ id: string; qty: number; price: number; total: number; batch_id: string; medicine_batches: { expiry_date: string | null; medicines: { name: string } | null } | null }>("sale_items", {
        filter: { sale_id: sale.id },
        select: { medicine_batches: { cols: ["expiry_date"], medicines: "name" } },
      });
    },
    enabled: !!sale,
  });
  return (
    <Dialog open={!!sale} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle><FileText className="inline h-4 w-4 mr-1" /> বিক্রয় স্টেটমেন্ট</DialogTitle></DialogHeader>
        {sale && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div><span className="text-muted-foreground">ইনভয়েস:</span> <span className="font-medium">{sale.invoice_no || "—"}</span></div>
              <div><span className="text-muted-foreground">তারিখ:</span> {sale.sale_date}</div>
              <div className="col-span-2"><span className="text-muted-foreground">ক্রেতা/রোগী:</span> {sale.customers?.name || sale.patients?.name || "ক্যাশ"}</div>
            </div>
            <div className="border rounded-md overflow-hidden">
              <Table>
                <TableHeader><TableRow><TableHead>ঔষধ</TableHead><TableHead>তারিখ</TableHead><TableHead className="text-right">পরিমাণ</TableHead><TableHead className="text-right">দাম</TableHead><TableHead className="text-right">মোট</TableHead></TableRow></TableHeader>
                <TableBody>
                  {(itemsQ.data ?? []).map((it) => (
                    <TableRow key={it.id}>
                      <TableCell>{it.medicine_batches?.medicines?.name || "—"}</TableCell>
                      <TableCell className="text-xs">{it.medicine_batches?.expiry_date || sale.sale_date}</TableCell>
                      <TableCell className="text-right">{it.qty}</TableCell>
                      <TableCell className="text-right">{money(it.price)}</TableCell>
                      <TableCell className="text-right">{money(it.total)}</TableCell>
                    </TableRow>
                  ))}
                  {(itemsQ.data ?? []).length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">আইটেম নেই</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
            <div className="space-y-1 border-t pt-2">
              <div className="flex justify-between"><span>মোট:</span><span className="font-semibold">{money(sale.total)}</span></div>
              <div className="flex justify-between text-emerald-700"><span>পরিশোধ:</span><span>{money(sale.paid)}</span></div>
              <div className="flex justify-between text-rose-600 font-bold text-base"><span>বকেয়া:</span><span>{money(sale.due)}</span></div>
            </div>
          </div>
        )}
        <DialogFooter>
          {sale && <Button asChild variant="outline"><Link to="/pharmacy/sales/$id" params={{ id: sale.id }}><Printer className="h-4 w-4 mr-1" /> ইনভয়েস প্রিন্ট</Link></Button>}
          <Button onClick={onClose}>বন্ধ</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewSale({ patients, customers, medicines, batches, onDone }: { patients: Patient[]; customers: Customer[]; medicines: Medicine[]; batches: Batch[]; onDone: () => void }) {
  const [patientId, setPatientId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [date, setDate] = useState(todayISO());
  const [paid, setPaid] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState<Item[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [lastInvoice, setLastInvoice] = useState<{ id: string; invoice_no: string | null } | null>(null);
  const navigate = useNavigate();

  const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
  const total = Math.max(0, subtotal - discount);
  const due = Math.max(0, total - paid);

  const save = useMutation({
    mutationFn: async () => {
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      const inv = invoiceNo || `INV-${Date.now()}`;
      const s = await data.insert<{ id: string; invoice_no: string | null; [k: string]: unknown }>("sales", {
        user_id: uid, patient_id: patientId || null, customer_id: customerId || null,
        invoice_no: inv, sale_date: date, subtotal, discount, total, paid, due, payment_method: paymentMethod,
      });
      if (items.length) {
        const rows = items.map((it) => ({ user_id: uid, sale_id: s.id, batch_id: it.batch_id, qty: it.qty, price: it.price, cost_price: it.cost_price, total: it.qty * it.price }));
        await data.insertMany("sale_items", rows);
      }
      return s;
    },
    onSuccess: (s) => { toast.success("বিক্রয় সংরক্ষিত"); setLastInvoice(s); onDone(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <DialogContent className="max-w-4xl">
      <DialogHeader><DialogTitle><Receipt className="inline h-4 w-4 mr-1" /> নতুন বিক্রয় ইনভয়েস</DialogTitle></DialogHeader>
      <div className="grid sm:grid-cols-4 gap-3">
        <div><Label>রোগী</Label>
          <div className="flex gap-1">
            <select className="flex-1 min-w-0 h-9 border rounded-md bg-background px-2 text-sm" value={patientId} onChange={(e) => { setPatientId(e.target.value); if (e.target.value) setCustomerId(""); }}>
              <option value="">—</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {patientId && (
              <Button asChild size="icon" variant="outline" title="রোগীর লেনদেন সম্পাদনা">
                <Link to="/patients_/$id/payments" params={{ id: patientId }} target="_blank"><FileText className="h-4 w-4" /></Link>
              </Button>
            )}
          </div>
        </div>
        <div><Label>ক্রেতা</Label>
          <select className="w-full h-9 border rounded-md bg-background px-2 text-sm" value={customerId} onChange={(e) => { setCustomerId(e.target.value); if (e.target.value) setPatientId(""); }}>
            <option value="">ক্যাশ</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div><Label>ইনভয়েস</Label><Input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} placeholder="auto" /></div>
        <div><Label>তারিখ</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      </div>

      <div className="border rounded-lg p-2 mt-2 max-h-[55vh] overflow-y-auto overflow-x-hidden">
        <div className="flex justify-between mb-2"><span className="font-semibold text-sm">আইটেম</span>
          <Button size="sm" variant="outline" disabled={medicines.length === 0} onClick={() => setItems([...items, { medicine_id: "", batch_id: "", qty: 1, price: 0, cost_price: 0 }])}><Plus className="h-3 w-3 mr-1" /> যোগ</Button>
        </div>
        {medicines.length === 0 && (
          <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md p-3 mb-2">
            No medicines found. Please add medicines first.
          </div>
        )}
        {items.map((it, idx) => {
          const b = batches.find((x) => x.id === it.batch_id);
          const selectedStock = it.medicine_id ? medicineStock(it.medicine_id, batches) : 0;
          return (
            <div key={idx} className="grid grid-cols-[1fr_70px_90px_90px_30px] gap-2 mb-2">
              <select
                aria-label="Medicine"
                className="h-9 min-w-0 rounded-md border bg-background px-2 text-sm"
                value={it.medicine_id}
                onChange={(e) => {
                  const medicineId = e.target.value;
                  const bb = medicineId ? pickSaleBatch(medicineId, batches) : null;
                  const ni = [...items];
                  ni[idx] = {
                    ...it,
                    medicine_id: medicineId,
                    batch_id: bb?.id ?? "",
                    price: bb?.selling_price ?? 0,
                    cost_price: bb?.purchase_price ?? 0,
                  };
                  setItems(ni);
                }}
              >
                <option value="">— Select Medicine —</option>
                {medicines.map((medicine) => {
                  const stock = medicineStock(medicine.id, batches);
                  return (
                    <option key={medicine.id} value={medicine.id}>
                      {medicineName(medicine)}{stock <= 0 ? " (Out of Stock)" : ""}
                    </option>
                  );
                })}
              </select>
              <Input type="number" min={1} max={b?.stock} value={it.qty} onChange={(e) => { const ni = [...items]; ni[idx] = { ...it, qty: Number(e.target.value) }; setItems(ni); }} />
              <Input type="number" step="0.01" value={it.price} onChange={(e) => { const ni = [...items]; ni[idx] = { ...it, price: Number(e.target.value) }; setItems(ni); }} />
              <div className="text-right self-center text-sm font-semibold" title={it.medicine_id ? `Stock: ${selectedStock}` : undefined}>{money(it.qty * it.price)}</div>
              <Button size="icon" variant="ghost" onClick={() => setItems(items.filter((_, i) => i !== idx))}><Trash2 className="h-3 w-3 text-destructive" /></Button>
            </div>
          );
        })}
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mt-2">
        <div className="space-y-2">
          <div><Label>ছাড়</Label><Input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} /></div>
          <div><Label>পরিশোধিত</Label><Input type="number" value={paid} onChange={(e) => setPaid(Number(e.target.value))} /></div>
          <div><Label>পদ্ধতি</Label>
            <select className="w-full h-9 border rounded-md bg-background px-2 text-sm" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="cash">নগদ</option><option value="bkash">বিকাশ</option><option value="nagad">নগদ অ্যাপ</option><option value="bank">ব্যাংক</option>
            </select>
          </div>
        </div>
        <div className="space-y-1 text-sm self-end">
          <div className="flex justify-between"><span>উপমোট:</span><span>{money(subtotal)}</span></div>
          <div className="flex justify-between"><span>ছাড়:</span><span>{money(discount)}</span></div>
          <div className="flex justify-between font-bold text-base"><span>মোট:</span><span>{money(total)}</span></div>
          <div className="flex justify-between text-emerald-700"><span>পরিশোধ:</span><span>{money(paid)}</span></div>
          <div className="flex justify-between text-rose-600 font-semibold"><span>বকেয়া:</span><span>{money(due)}</span></div>
        </div>
      </div>
      <DialogFooter className="gap-2">
        {lastInvoice && <Button variant="outline" onClick={() => navigate({ to: "/pharmacy/sales/$id", params: { id: lastInvoice.id } })}><Printer className="h-4 w-4 mr-1" /> প্রিন্ট</Button>}
        <Button onClick={() => save.mutate()} disabled={!items.length || items.some((i) => {
          const batch = batches.find((b) => b.id === i.batch_id);
          return !i.medicine_id || !i.batch_id || !i.qty || i.qty <= 0 || !batch || i.qty > Number(batch.stock);
        })}>সংরক্ষণ</Button>
      </DialogFooter>
    </DialogContent>
  );
}

function PayDialog({ sale, onClose, onPaid }: { sale: Sale | null; onClose: () => void; onPaid: () => void }) {
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState("cash");

  const pay = useMutation({
    mutationFn: async () => {
      if (!sale) return;
      const amt = Number(amount);
      if (!amt || amt <= 0) throw new Error("সঠিক পরিমাণ দিন");
      if (amt > Number(sale.due)) throw new Error("বকেয়ার চেয়ে বেশি হতে পারবে না");
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      const newPaid = Number(sale.paid) + amt;
      const newDue = Math.max(0, Number(sale.total) - newPaid);
      await data.update("sales", sale.id, { paid: newPaid, due: newDue });
      const noteBase = `বকেয়া পরিশোধ - ইনভয়েস ${sale.invoice_no || sale.id} (${method})`;
      // Always log to general accounts ledger against the sale
      await data.insert("transactions", {
        user_id: uid,
        txn_type: "sale_receipt",
        category: "বিক্রয়",
        amount: amt,
        txn_date: todayISO(),
        note: noteBase,
        ref_table: "sales",
        ref_id: sale.id,
      });
      // If linked to a patient, also add to the patient's ledger so it shows in their statement
      if (sale.patient_id) {
        await data.insert("transactions", {
          user_id: uid,
          txn_type: "income",
          category: "বিক্রয় পরিশোধ",
          amount: amt,
          txn_date: todayISO(),
          note: `${sale.patients?.name ?? ""} — ${noteBase}`,
          ref_table: "patients",
          ref_id: sale.patient_id,
        });
      }
      // If linked to a customer, tag the ledger entry with the customer as well
      if (sale.customer_id) {
        await data.insert("transactions", {
          user_id: uid,
          txn_type: "income",
          category: "বিক্রয় পরিশোধ",
          amount: amt,
          txn_date: todayISO(),
          note: `${sale.customers?.name ?? ""} — ${noteBase}`,
          ref_table: "customers",
          ref_id: sale.customer_id,
        });
      }
    },
    onSuccess: () => { toast.success("পরিশোধ সম্পন্ন"); setAmount(0); onPaid(); onClose(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={!!sale} onOpenChange={(v) => { if (!v) { setAmount(0); onClose(); } }}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle><Wallet className="inline h-4 w-4 mr-1" /> বকেয়া পরিশোধ</DialogTitle></DialogHeader>
        {sale && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div><span className="text-muted-foreground">ইনভয়েস:</span> <span className="font-medium">{sale.invoice_no || "—"}</span></div>
              <div><span className="text-muted-foreground">ক্রেতা/রোগী:</span> {sale.customers?.name || sale.patients?.name || "ক্যাশ"}</div>
            </div>
            <div className="space-y-1 border-y py-2">
              <div className="flex justify-between"><span>মোট:</span><span className="font-semibold">{money(sale.total)}</span></div>
              <div className="flex justify-between text-emerald-700"><span>পরিশোধিত:</span><span>{money(sale.paid)}</span></div>
              <div className="flex justify-between text-rose-600 font-bold text-base"><span>বর্তমান বকেয়া:</span><span>{money(sale.due)}</span></div>
            </div>
            <div>
              <Label>পরিশোধের পরিমাণ</Label>
              <Input type="number" min={0} max={sale.due} step="0.01" value={amount || ""} onChange={(e) => setAmount(Number(e.target.value))} autoFocus />
            </div>
            <div>
              <Label>পদ্ধতি</Label>
              <select className="w-full h-9 border rounded-md bg-background px-2 text-sm" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="cash">নগদ</option><option value="bkash">বিকাশ</option><option value="nagad">নগদ অ্যাপ</option><option value="bank">ব্যাংক</option>
              </select>
            </div>
            <div className="flex justify-between text-sm bg-muted/40 rounded-md px-3 py-2">
              <span>পরিশোধের পর বকেয়া:</span>
              <span className="font-bold">{money(Math.max(0, Number(sale.due) - Number(amount || 0)))}</span>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>বাতিল</Button>
          <Button onClick={() => pay.mutate()} disabled={pay.isPending || !amount || amount <= 0}>পরিশোধ করুন</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
