import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, ShoppingCart, RotateCcw, Info, Pencil } from "lucide-react";
import { toast } from "sonner";
import { bn, money, todayISO } from "@/lib/pharmacy-utils";

export const Route = createFileRoute("/_authenticated/pharmacy/purchases")({
  head: () => ({ meta: [{ title: "ক্রয়" }] }),
  component: Purchases,
});

type Supplier = { id: string; name: string };
type Medicine = { id: string; name: string };
type Batch = { id: string; medicine_id: string; batch_no: string | null; purchase_price: number; selling_price: number; stock: number; medicines: { name: string } | null };
type Purchase = { id: string; invoice_no: string | null; purchase_date: string; total: number; paid: number; due: number; supplier_id: string | null; suppliers: { name: string } | null };

// New-purchase form item: user picks a medicine and enters batch + qty/price.
// A new batch is created on save (or stock added to an existing batch if selected).
type FormItem = {
  medicine_id: string;
  batch_id: string; // "" = create new batch; else add stock to existing
  batch_no: string;
  expiry_date: string;
  qty: number;
  purchase_price: number;
  selling_price: number;
};

function Purchases() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const purchases = useQuery({
    queryKey: ["purchases"],
    queryFn: () => data.list<Purchase>("purchases", {
      orderBy: { col: "purchase_date", dir: "desc" }, limit: 100,
      select: { suppliers: "name" },
    }),
  });
  const suppliers = useQuery({
    queryKey: ["suppliers-mini"],
    queryFn: () => data.list<Supplier>("suppliers", { orderBy: { col: "name", dir: "asc" } }),
  });
  const medicines = useQuery({
    queryKey: ["medicines-mini"],
    queryFn: () => data.list<Medicine>("medicines", { orderBy: { col: "name", dir: "asc" } }),
  });
  const batches = useQuery({
    queryKey: ["batches-mini"],
    queryFn: () => data.list<Batch>("medicine_batches", {
      orderBy: { col: "created_at", dir: "desc" },
      select: { medicines: "name" },
    }),
  });

  const ret = useMutation({
    mutationFn: async (p: Purchase) => {
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      const items = await data.list<{ batch_id: string; qty: number; price: number }>("purchase_items", { filter: { purchase_id: p.id } });
      const r = await data.insert<{ id: string; [k: string]: unknown }>("purchase_returns", { user_id: uid, purchase_id: p.id, supplier_id: p.supplier_id, total: p.total });
      const rows = items.map((it) => ({ user_id: uid, return_id: r.id, batch_id: it.batch_id, qty: it.qty, price: it.price, total: it.qty * it.price }));
      if (rows.length) await data.insertMany("purchase_return_items", rows);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["purchases"] }); qc.invalidateQueries({ queryKey: ["batches-mini"] }); toast.success("ক্রয় ফেরত হয়েছে"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const [editing, setEditing] = useState<Purchase | null>(null);

  const del = useMutation({
    mutationFn: async (p: Purchase) => {
      // purchase_items removal triggers stock reversal via DB trigger.
      const items = await data.list<{ id: string }>("purchase_items", { filter: { purchase_id: p.id } });
      for (const it of items) await data.remove("purchase_items", it.id);
      // Remove auto-created payment transaction (from trg_purchase_txn).
      await data.removeWhere("transactions", { ref_table: "purchases", ref_id: p.id });
      await data.remove("purchases", p.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["purchases"] });
      qc.invalidateQueries({ queryKey: ["batches-mini"] });
      toast.success("ক্রয় মুছে ফেলা হয়েছে");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> নতুন ক্রয় ইনভয়েস</Button></DialogTrigger>
          <NewPurchase
            suppliers={suppliers.data ?? []}
            medicines={medicines.data ?? []}
            batches={batches.data ?? []}
            onDone={() => {
              setOpen(false);
              qc.invalidateQueries({ queryKey: ["purchases"] });
              qc.invalidateQueries({ queryKey: ["batches-mini"] });
              qc.invalidateQueries({ queryKey: ["medicines-mini"] });
            }}
          />
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>ইনভয়েস</TableHead><TableHead>সরবরাহকারী</TableHead><TableHead className="text-right">মোট</TableHead><TableHead className="text-right">পরিশোধ</TableHead><TableHead className="text-right">বকেয়া</TableHead><TableHead></TableHead></TableRow></TableHeader>
            <TableBody>
              {(purchases.data ?? []).map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.purchase_date}</TableCell>
                  <TableCell className="font-medium">{p.invoice_no || "—"}</TableCell>
                  <TableCell>{p.suppliers?.name || "—"}</TableCell>
                  <TableCell className="text-right">{money(p.total)}</TableCell>
                  <TableCell className="text-right text-emerald-700">{money(p.paid)}</TableCell>
                  <TableCell className={`text-right ${p.due > 0 ? "text-rose-600" : ""}`}>{money(p.due)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" title="সম্পাদনা" onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" title="ক্রয় ফেরত" onClick={() => { if (confirm("ক্রয় ফেরত নিশ্চিত?")) ret.mutate(p); }}><RotateCcw className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" title="মুছুন" onClick={() => { if (confirm("এই ক্রয় মুছে ফেলবেন? স্টক সমন্বয় স্বয়ংক্রিয় হবে।")) del.mutate(p); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(purchases.data ?? []).length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">কোনো ক্রয় নেই</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
    {editing && (
      <EditPurchase
        purchase={editing}
        suppliers={suppliers.data ?? []}
        medicines={medicines.data ?? []}
        batches={batches.data ?? []}
        onClose={() => setEditing(null)}
        onDone={() => {
          setEditing(null);
          qc.invalidateQueries({ queryKey: ["purchases"] });
          qc.invalidateQueries({ queryKey: ["batches-mini"] });
        }}
      />
    )}
    </>
  );
}

function emptyItem(): FormItem {
  return { medicine_id: "", batch_id: "", batch_no: "", expiry_date: "", qty: 1, purchase_price: 0, selling_price: 0 };
}

function NewPurchase({ suppliers, medicines, batches, onDone }: { suppliers: Supplier[]; medicines: Medicine[]; batches: Batch[]; onDone: () => void }) {
  const [supplierId, setSupplierId] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [date, setDate] = useState(todayISO());
  const [paid, setPaid] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState<FormItem[]>([emptyItem()]);
  const [quickOpen, setQuickOpen] = useState(false);

  const subtotal = items.reduce((s, it) => s + it.qty * it.purchase_price, 0);
  const total = Math.max(0, subtotal - discount);
  const due = Math.max(0, total - paid);

  const update = (idx: number, patch: Partial<FormItem>) => {
    const ni = [...items]; ni[idx] = { ...ni[idx], ...patch }; setItems(ni);
  };

  const save = useMutation({
    mutationFn: async () => {
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      // 1) resolve each item to a batch_id (create batch or add to existing).
      const resolved: { batch_id: string; qty: number; price: number }[] = [];
      for (const it of items) {
        if (!it.medicine_id) throw new Error("ঔষধ নির্বাচন করুন");
        if (!it.qty || it.qty <= 0) throw new Error("পরিমাণ দিন");
        if (it.batch_id) {
          const existing = batches.find((b) => b.id === it.batch_id);
          const newStock = (existing?.stock ?? 0) + it.qty;
          await data.update("medicine_batches", it.batch_id, {
            stock: newStock,
            purchase_price: it.purchase_price,
            selling_price: it.selling_price || existing?.selling_price || it.purchase_price,
          });
          resolved.push({ batch_id: it.batch_id, qty: it.qty, price: it.purchase_price });
        } else {
          const b = await data.insert<{ id: string; [k: string]: unknown }>("medicine_batches", {
            user_id: uid,
            medicine_id: it.medicine_id,
            batch_no: it.batch_no || null,
            expiry_date: it.expiry_date || null,
            purchase_price: it.purchase_price,
            selling_price: it.selling_price || it.purchase_price,
            stock: it.qty,
          });
          resolved.push({ batch_id: b.id, qty: it.qty, price: it.purchase_price });
        }
      }
      // 2) create the purchase header
      const p = await data.insert<{ id: string; [k: string]: unknown }>("purchases", {
        user_id: uid, supplier_id: supplierId || null, invoice_no: invoiceNo || null, purchase_date: date,
        subtotal, discount, total, paid, due,
      });
      // 3) purchase_items
      const rows = resolved.map((r) => ({ user_id: uid, purchase_id: p.id, batch_id: r.batch_id, qty: r.qty, price: r.price, total: r.qty * r.price }));
      if (rows.length) await data.insertMany("purchase_items", rows);
    },
    onSuccess: () => { toast.success("ক্রয় সংরক্ষিত"); onDone(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const canSave = items.length > 0 && items.every((i) => i.medicine_id && i.qty > 0);

  return (
    <DialogContent className="max-w-5xl">
      <DialogHeader><DialogTitle><ShoppingCart className="inline h-4 w-4 mr-1" /> নতুন ক্রয় ইনভয়েস</DialogTitle></DialogHeader>

      <div className="grid sm:grid-cols-3 gap-3">
        <div><Label>সরবরাহকারী</Label>
          <select className="w-full h-9 border rounded-md bg-background px-2 text-sm" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            <option value="">— বাছাই করুন —</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div><Label>ইনভয়েস নং</Label><Input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} /></div>
        <div><Label>তারিখ</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      </div>

      {medicines.length === 0 && (
        <div className="mt-2 flex items-start gap-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-2">
          <Info className="h-4 w-4 mt-0.5 shrink-0" />
          <div>প্রথমে অন্তত একটি ঔষধ যোগ করুন — নিচের <b>“নতুন ঔষধ”</b> বাটনে ক্লিক করুন অথবা <b>ঔষধ</b> পেজ থেকে যোগ করুন।</div>
        </div>
      )}

      <div className="border rounded-lg p-2 mt-2 max-h-[50vh] overflow-auto">
        <div className="flex items-center justify-between mb-2">
          <span className="font-semibold text-sm">আইটেম</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setQuickOpen(true)}><Plus className="h-3 w-3 mr-1" /> নতুন ঔষধ</Button>
            <Button size="sm" variant="outline" onClick={() => setItems([...items, emptyItem()])}><Plus className="h-3 w-3 mr-1" /> আইটেম যোগ</Button>
          </div>
        </div>

        <div className="hidden md:grid grid-cols-[1.4fr_1.2fr_110px_70px_90px_90px_90px_30px] gap-2 text-xs text-muted-foreground px-1 pb-1">
          <div>ঔষধ</div><div>ব্যাচ</div><div>মেয়াদ</div><div>পরিমাণ</div><div>ক্রয়মূল্য</div><div>বিক্রয়মূল্য</div><div className="text-right">মোট</div><div></div>
        </div>

        {items.map((it, idx) => {
          const medBatches = batches.filter((b) => b.medicine_id === it.medicine_id);
          return (
            <div key={idx} className="grid md:grid-cols-[1.4fr_1.2fr_110px_70px_90px_90px_90px_30px] grid-cols-2 gap-2 mb-2 items-center">
              <select
                className="h-9 border rounded-md bg-background px-2 text-sm"
                value={it.medicine_id}
                onChange={(e) => update(idx, { medicine_id: e.target.value, batch_id: "" })}
              >
                <option value="">— ঔষধ বাছাই —</option>
                {medicines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>

              <select
                className="h-9 border rounded-md bg-background px-2 text-sm"
                value={it.batch_id}
                onChange={(e) => {
                  const b = medBatches.find((x) => x.id === e.target.value);
                  update(idx, {
                    batch_id: e.target.value,
                    batch_no: b?.batch_no ?? it.batch_no,
                    purchase_price: b?.purchase_price ?? it.purchase_price,
                    selling_price: b?.selling_price ?? it.selling_price,
                  });
                }}
                disabled={!it.medicine_id}
              >
                <option value="">+ নতুন ব্যাচ</option>
                {medBatches.map((b) => <option key={b.id} value={b.id}>{b.batch_no || "ব্যাচ"} (স্টক {bn(b.stock)})</option>)}
              </select>

              {!it.batch_id ? (
                <Input type="date" value={it.expiry_date} onChange={(e) => update(idx, { expiry_date: e.target.value })} />
              ) : (
                <Input value={it.batch_no} onChange={(e) => update(idx, { batch_no: e.target.value })} placeholder="ব্যাচ নং" />
              )}

              <Input type="number" min={1} value={it.qty} onChange={(e) => update(idx, { qty: Number(e.target.value) })} />
              <Input type="number" step="0.01" value={it.purchase_price} onChange={(e) => update(idx, { purchase_price: Number(e.target.value) })} placeholder="ক্রয়" />
              <Input type="number" step="0.01" value={it.selling_price} onChange={(e) => update(idx, { selling_price: Number(e.target.value) })} placeholder="বিক্রয়" />
              <div className="text-right self-center text-sm font-semibold">{money(it.qty * it.purchase_price)}</div>
              <Button size="icon" variant="ghost" onClick={() => setItems(items.length > 1 ? items.filter((_, i) => i !== idx) : [emptyItem()])}><Trash2 className="h-3 w-3 text-destructive" /></Button>
            </div>
          );
        })}
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mt-2">
        <div className="space-y-2">
          <div><Label>ছাড়</Label><Input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} /></div>
          <div><Label>পরিশোধিত</Label><Input type="number" value={paid} onChange={(e) => setPaid(Number(e.target.value))} /></div>
        </div>
        <div className="space-y-1 text-sm self-end">
          <div className="flex justify-between"><span>উপমোট:</span><span>{money(subtotal)}</span></div>
          <div className="flex justify-between"><span>ছাড়:</span><span>{money(discount)}</span></div>
          <div className="flex justify-between font-bold"><span>মোট:</span><span>{money(total)}</span></div>
          <div className="flex justify-between text-emerald-700"><span>পরিশোধ:</span><span>{money(paid)}</span></div>
          <div className="flex justify-between text-rose-600 font-semibold"><span>বকেয়া:</span><span>{money(due)}</span></div>
        </div>
      </div>
      <DialogFooter>
        <Button onClick={() => save.mutate()} disabled={!canSave || save.isPending}>সংরক্ষণ ({bn(items.length)} আইটেম)</Button>
      </DialogFooter>

      <QuickMedicine open={quickOpen} onOpenChange={setQuickOpen} onCreated={(m) => {
        // add the new medicine to the last empty row or append a new row using it
        const target = items.findIndex((i) => !i.medicine_id);
        if (target >= 0) update(target, { medicine_id: m.id });
        else setItems([...items, { ...emptyItem(), medicine_id: m.id }]);
      }} />
    </DialogContent>
  );
}

function QuickMedicine({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (v: boolean) => void; onCreated: (m: Medicine) => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [unit, setUnit] = useState("");
  const save = useMutation({
    mutationFn: async () => {
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      return data.insert<Medicine & { [k: string]: unknown }>("medicines", { user_id: uid, name, company: company || null, unit: unit || null });
    },
    onSuccess: (m) => {
      toast.success("ঔষধ যোগ হয়েছে");
      qc.invalidateQueries({ queryKey: ["medicines-mini"] });
      onCreated(m);
      setName(""); setCompany(""); setUnit("");
      onOpenChange(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>নতুন ঔষধ</DialogTitle></DialogHeader>
        <div className="space-y-2">
          <div><Label>নাম *</Label><Input value={name} onChange={(e) => setName(e.target.value)} autoFocus /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>কোম্পানি</Label><Input value={company} onChange={(e) => setCompany(e.target.value)} /></div>
            <div><Label>একক</Label><Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="ml / pcs" /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>বাতিল</Button>
          <Button onClick={() => save.mutate()} disabled={!name.trim() || save.isPending}>সংরক্ষণ</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditPurchase({ purchase, suppliers, medicines, batches, onClose, onDone }: { purchase: Purchase; suppliers: Supplier[]; medicines: Medicine[]; batches: Batch[]; onClose: () => void; onDone: () => void }) {
  const [supplierId, setSupplierId] = useState(purchase.supplier_id ?? "");
  const [invoiceNo, setInvoiceNo] = useState(purchase.invoice_no ?? "");
  const [date, setDate] = useState(purchase.purchase_date);
  const [paid, setPaid] = useState(purchase.paid);
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState<FormItem[] | null>(null);
  const [quickOpen, setQuickOpen] = useState(false);

  // Load original items ONCE and hydrate the editable rows.
  const existing = useQuery({
    queryKey: ["purchase-items-full", purchase.id],
    queryFn: () => data.list<{ id: string; batch_id: string; qty: number; price: number }>("purchase_items", { filter: { purchase_id: purchase.id } }),
  });

  useEffect(() => {
    if (!existing.data || items !== null) return;
    const originalSubtotal = existing.data.reduce((s, it) => s + it.qty * it.price, 0);
    setDiscount(Math.max(0, originalSubtotal - purchase.total));
    setItems(
      existing.data.map((it) => {
        const b = batches.find((x) => x.id === it.batch_id);
        return {
          medicine_id: b?.medicine_id ?? "",
          batch_id: it.batch_id,
          batch_no: b?.batch_no ?? "",
          expiry_date: "",
          qty: it.qty,
          purchase_price: it.price,
          selling_price: b?.selling_price ?? it.price,
        };
      }),
    );
  }, [existing.data, items, batches, purchase.total]);

  const rows = items ?? [];
  const subtotal = rows.reduce((s, it) => s + it.qty * it.purchase_price, 0);
  const total = Math.max(0, subtotal - discount);
  const due = Math.max(0, total - paid);

  const update = (idx: number, patch: Partial<FormItem>) => {
    if (!items) return;
    const ni = [...items]; ni[idx] = { ...ni[idx], ...patch }; setItems(ni);
  };

  const save = useMutation({
    mutationFn: async () => {
      if (!items || !existing.data) throw new Error("লোড হচ্ছে…");
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      for (const it of items) {
        if (!it.medicine_id) throw new Error("ঔষধ নির্বাচন করুন");
        if (!it.qty || it.qty <= 0) throw new Error("পরিমাণ দিন");
      }

      // 1) Reverse old stock by deleting old purchase_items (trigger handles delta).
      for (const it of existing.data) await data.remove("purchase_items", it.id);

      // 2) Resolve new items → batch_id (create batch or add stock to existing).
      const resolved: { batch_id: string; qty: number; price: number }[] = [];
      for (const it of items) {
        if (it.batch_id) {
          // Update batch pricing; stock is adjusted by the insert trigger below.
          const existingBatch = batches.find((b) => b.id === it.batch_id);
          await data.update("medicine_batches", it.batch_id, {
            purchase_price: it.purchase_price,
            selling_price: it.selling_price || existingBatch?.selling_price || it.purchase_price,
          });
          resolved.push({ batch_id: it.batch_id, qty: it.qty, price: it.purchase_price });
        } else {
          const b = await data.insert<{ id: string; [k: string]: unknown }>("medicine_batches", {
            user_id: uid,
            medicine_id: it.medicine_id,
            batch_no: it.batch_no || null,
            expiry_date: it.expiry_date || null,
            purchase_price: it.purchase_price,
            selling_price: it.selling_price || it.purchase_price,
            stock: 0, // trigger below adds it.qty
          });
          resolved.push({ batch_id: b.id, qty: it.qty, price: it.purchase_price });
        }
      }

      // 3) Update purchase header with new totals.
      await data.update("purchases", purchase.id, {
        supplier_id: supplierId || null,
        invoice_no: invoiceNo || null,
        purchase_date: date,
        subtotal, discount, total, paid, due,
      });

      // 4) Insert new purchase_items (triggers add stock).
      const newRows = resolved.map((r) => ({ user_id: uid, purchase_id: purchase.id, batch_id: r.batch_id, qty: r.qty, price: r.price, total: r.qty * r.price }));
      if (newRows.length) await data.insertMany("purchase_items", newRows);

      // 5) Recalculate auto-transactions: remove old, insert new one if paid > 0.
      const oldTxns = await data.list<{ id: string }>("transactions", { filter: { ref_table: "purchases", ref_id: purchase.id } });
      for (const t of oldTxns) await data.remove("transactions", t.id);
      if (paid > 0) {
        await data.insert("transactions", {
          user_id: uid,
          txn_type: "purchase_payment",
          category: "ক্রয়",
          amount: paid,
          txn_date: date,
          note: invoiceNo ? `ইনভয়েস ${invoiceNo}` : "",
          ref_table: "purchases",
          ref_id: purchase.id,
        });
      }
    },
    onSuccess: () => { toast.success("সম্পাদনা সংরক্ষিত"); onDone(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const canSave = !!items && items.length > 0 && items.every((i) => i.medicine_id && i.qty > 0);

  return (
    <Dialog open onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-5xl">
        <DialogHeader><DialogTitle>ক্রয় সম্পাদনা</DialogTitle></DialogHeader>

        <div className="grid sm:grid-cols-3 gap-3">
          <div><Label>সরবরাহকারী</Label>
            <select className="w-full h-9 border rounded-md bg-background px-2 text-sm" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">— বাছাই করুন —</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div><Label>ইনভয়েস নং</Label><Input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} /></div>
          <div><Label>তারিখ</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        </div>

        <div className="border rounded-lg p-2 mt-2 max-h-[50vh] overflow-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm">আইটেম</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setQuickOpen(true)}><Plus className="h-3 w-3 mr-1" /> নতুন ঔষধ</Button>
              <Button size="sm" variant="outline" onClick={() => setItems([...(items ?? []), emptyItem()])}><Plus className="h-3 w-3 mr-1" /> আইটেম যোগ</Button>
            </div>
          </div>

          <div className="hidden md:grid grid-cols-[1.4fr_1.2fr_110px_70px_90px_90px_90px_30px] gap-2 text-xs text-muted-foreground px-1 pb-1">
            <div>ঔষধ</div><div>ব্যাচ</div><div>মেয়াদ</div><div>পরিমাণ</div><div>ক্রয়মূল্য</div><div>বিক্রয়মূল্য</div><div className="text-right">মোট</div><div></div>
          </div>

          {!items && <div className="text-center py-4 text-sm text-muted-foreground">লোড হচ্ছে…</div>}

          {rows.map((it, idx) => {
            const medBatches = batches.filter((b) => b.medicine_id === it.medicine_id);
            return (
              <div key={idx} className="grid md:grid-cols-[1.4fr_1.2fr_110px_70px_90px_90px_90px_30px] grid-cols-2 gap-2 mb-2 items-center">
                <select className="h-9 border rounded-md bg-background px-2 text-sm" value={it.medicine_id}
                  onChange={(e) => update(idx, { medicine_id: e.target.value, batch_id: "" })}>
                  <option value="">— ঔষধ বাছাই —</option>
                  {medicines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <select className="h-9 border rounded-md bg-background px-2 text-sm" value={it.batch_id}
                  onChange={(e) => {
                    const b = medBatches.find((x) => x.id === e.target.value);
                    update(idx, {
                      batch_id: e.target.value,
                      batch_no: b?.batch_no ?? it.batch_no,
                      purchase_price: b?.purchase_price ?? it.purchase_price,
                      selling_price: b?.selling_price ?? it.selling_price,
                    });
                  }} disabled={!it.medicine_id}>
                  <option value="">+ নতুন ব্যাচ</option>
                  {medBatches.map((b) => <option key={b.id} value={b.id}>{b.batch_no || "ব্যাচ"} (স্টক {bn(b.stock)})</option>)}
                </select>
                {!it.batch_id ? (
                  <Input type="date" value={it.expiry_date} onChange={(e) => update(idx, { expiry_date: e.target.value })} />
                ) : (
                  <Input value={it.batch_no} onChange={(e) => update(idx, { batch_no: e.target.value })} placeholder="ব্যাচ নং" />
                )}
                <Input type="number" min={1} value={it.qty} onChange={(e) => update(idx, { qty: Number(e.target.value) })} />
                <Input type="number" step="0.01" value={it.purchase_price} onChange={(e) => update(idx, { purchase_price: Number(e.target.value) })} />
                <Input type="number" step="0.01" value={it.selling_price} onChange={(e) => update(idx, { selling_price: Number(e.target.value) })} />
                <div className="text-right self-center text-sm font-semibold">{money(it.qty * it.purchase_price)}</div>
                <Button size="icon" variant="ghost" onClick={() => setItems(rows.length > 1 ? rows.filter((_, i) => i !== idx) : [emptyItem()])}><Trash2 className="h-3 w-3 text-destructive" /></Button>
              </div>
            );
          })}
        </div>

        <div className="grid sm:grid-cols-2 gap-3 mt-2">
          <div className="space-y-2">
            <div><Label>ছাড়</Label><Input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} /></div>
            <div><Label>পরিশোধিত</Label><Input type="number" value={paid} onChange={(e) => setPaid(Number(e.target.value))} /></div>
          </div>
          <div className="space-y-1 text-sm self-end">
            <div className="flex justify-between"><span>উপমোট:</span><span>{money(subtotal)}</span></div>
            <div className="flex justify-between"><span>ছাড়:</span><span>{money(discount)}</span></div>
            <div className="flex justify-between font-bold"><span>মোট:</span><span>{money(total)}</span></div>
            <div className="flex justify-between text-emerald-700"><span>পরিশোধ:</span><span>{money(paid)}</span></div>
            <div className="flex justify-between text-rose-600 font-semibold"><span>বকেয়া:</span><span>{money(due)}</span></div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">সংরক্ষণ করলে সব আইটেমের স্টক এবং লেনদেন নতুন মান অনুযায়ী পুনরায় সমন্বয় হবে।</div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>বাতিল</Button>
          <Button onClick={() => save.mutate()} disabled={!canSave || save.isPending}>সংরক্ষণ</Button>
        </DialogFooter>

        <QuickMedicine open={quickOpen} onOpenChange={setQuickOpen} onCreated={(m) => {
          const target = rows.findIndex((i) => !i.medicine_id);
          if (target >= 0) update(target, { medicine_id: m.id });
          else setItems([...rows, { ...emptyItem(), medicine_id: m.id }]);
        }} />
      </DialogContent>
    </Dialog>
  );
}
