import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Printer } from "lucide-react";
import { toast } from "sonner";
import { money, todayISO } from "@/lib/pharmacy-utils";
import { z } from "zod";

const supplierSchema = z.object({
  name: z.string().trim().min(1, "নাম আবশ্যক").max(100, "নাম সর্বোচ্চ ১০০ অক্ষর"),
  phone: z.string().trim().max(20, "ফোন সর্বোচ্চ ২০ অক্ষর").regex(/^[0-9+\-\s]*$/, "ফোনে শুধু সংখ্যা, +, - ব্যবহার করুন").optional().or(z.literal("")),
  address: z.string().trim().max(200, "ঠিকানা সর্বোচ্চ ২০০ অক্ষর").optional().or(z.literal("")),
  prevDue: z.number({ invalid_type_error: "সংখ্যা দিন" }).finite("সঠিক সংখ্যা দিন").min(0, "ঋণাত্মক হতে পারবে না"),
  todayBill: z.number({ invalid_type_error: "সংখ্যা দিন" }).finite("সঠিক সংখ্যা দিন").min(0, "ঋণাত্মক হতে পারবে না"),
  paid: z.number({ invalid_type_error: "সংখ্যা দিন" }).finite("সঠিক সংখ্যা দিন").min(0, "ঋণাত্মক হতে পারবে না"),
});

export const Route = createFileRoute("/_authenticated/pharmacy/suppliers")({
  head: () => ({ meta: [{ title: "সরবরাহকারী" }] }),
  component: Suppliers,
});

type Supplier = { id: string; name: string; phone: string | null; address: string | null; opening_due: number; note: string | null };


function Suppliers() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Supplier | null>(null);
  const [history, setHistory] = useState<Supplier | null>(null);

  const list = useQuery({
    queryKey: ["suppliers"],
    queryFn: () => data.list<Supplier>("suppliers", { orderBy: { col: "name", dir: "asc" } }),
  });

  // Per supplier: previous due (opening_due + past purchase dues), today's bill, today's paid, remaining.
  const dues = useQuery({
    queryKey: ["supplier-dues-statement"],
    queryFn: async () => {
      const rows = await data.list<{ supplier_id: string | null; purchase_date: string; total: number; paid: number; due: number }>("purchases");
      const today = todayISO();
      const m: Record<string, { prevDue: number; todayTotal: number; todayPaid: number; todayDue: number }> = {};
      rows.forEach((p) => {
        if (!p.supplier_id) return;
        const cur = m[p.supplier_id] ?? { prevDue: 0, todayTotal: 0, todayPaid: 0, todayDue: 0 };
        const d = String(p.purchase_date).slice(0, 10);
        if (d === today) {
          cur.todayTotal += Number(p.total);
          cur.todayPaid += Number(p.paid);
          cur.todayDue += Number(p.due);
        } else {
          cur.prevDue += Number(p.due);
        }
        m[p.supplier_id] = cur;
      });
      return m;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });

  // Realtime: any change to purchases or suppliers refreshes totals live.
  useEffect(() => {
    let attempt = 0;
    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let toastId: string | number | undefined;

    const connect = () => {
      if (cancelled) return;
      channel = supabase
        .channel(`suppliers-dues-live-${Date.now()}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "purchases" }, () => {
          qc.invalidateQueries({ queryKey: ["supplier-dues-statement"] });
          qc.invalidateQueries({ queryKey: ["supplier-history"] });
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "suppliers" }, () => {
          qc.invalidateQueries({ queryKey: ["suppliers"] });
          qc.invalidateQueries({ queryKey: ["supplier-dues-statement"] });
        })
        .subscribe((status) => {
          if (cancelled) return;
          if (status === "SUBSCRIBED") {
            attempt = 0;
            if (toastId !== undefined) { toast.dismiss(toastId); toastId = undefined; }
            // Force a fresh fetch once realtime is (re)connected.
            qc.invalidateQueries({ queryKey: ["supplier-dues-statement"] });
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
            const delay = Math.min(30000, 1000 * Math.pow(2, attempt));
            attempt += 1;
            toastId = toast.error("রিয়েল-টাইম সংযোগ বিচ্ছিন্ন — পুনরায় চেষ্টা চলছে…", {
              id: "suppliers-realtime",
              description: `${Math.round(delay / 1000)} সেকেন্ড পর আবার চেষ্টা করা হবে (প্রয়াস ${attempt})`,
              action: { label: "এখনই চেষ্টা", onClick: () => { if (retryTimer) clearTimeout(retryTimer); reconnect(); } },
            });
            if (channel) supabase.removeChannel(channel);
            channel = null;
            if (retryTimer) clearTimeout(retryTimer);
            retryTimer = setTimeout(reconnect, delay);
          }
        });
    };

    const reconnect = () => {
      if (cancelled) return;
      if (channel) { supabase.removeChannel(channel); channel = null; }
      connect();
    };

    connect();
    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      if (channel) supabase.removeChannel(channel);
      if (toastId !== undefined) toast.dismiss(toastId);
    };
  }, [qc]);


  const save = useMutation({
    mutationFn: async (s: Partial<Supplier>) => {
      const uid = await data.currentUserId();
      if (!uid) throw new Error("Not logged in");
      const payload = { ...s, user_id: uid };
      if (s.id) await data.update<Supplier>("suppliers", s.id, payload);
      else await data.insert<Supplier>("suppliers", payload);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["suppliers"] }); toast.success("সংরক্ষিত"); setOpen(false); setEdit(null); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => data.remove("suppliers", id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["suppliers"] }); toast.success("মুছে ফেলা হয়েছে"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const [sortBy, setSortBy] = useState<"name" | "due-desc" | "due-asc">("name");
  const [onlyDue, setOnlyDue] = useState(false);

  const rows = (list.data ?? []).map((s) => {
    const d = dues.data?.[s.id] ?? { prevDue: 0, todayTotal: 0, todayPaid: 0, todayDue: 0 };
    const totalDue = Number(s.opening_due) + d.prevDue + d.todayDue;
    return { s, d, totalDue };
  });
  const filtered = onlyDue ? rows.filter((r) => r.totalDue > 0) : rows;
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "due-desc") return b.totalDue - a.totalDue;
    if (sortBy === "due-asc") return a.totalDue - b.totalDue;
    return a.s.name.localeCompare(b.s.name);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Label className="text-sm">সাজান:</Label>
          <select className="h-9 rounded-md border bg-background px-2 text-sm" value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
            <option value="name">নাম (A→Z)</option>
            <option value="due-desc">মোট বকেয়া (বেশি→কম)</option>
            <option value="due-asc">মোট বকেয়া (কম→বেশি)</option>
          </select>
          <label className="flex items-center gap-2 text-sm ml-2 cursor-pointer">
            <input type="checkbox" checked={onlyDue} onChange={(e) => setOnlyDue(e.target.checked)} />
            শুধু বকেয়া আছে এমন
          </label>
          <span className="text-xs text-muted-foreground ml-1">({sorted.length}/{rows.length})</span>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEdit(null); }}>
          <DialogTrigger asChild><Button onClick={() => setEdit(null)}><Plus className="h-4 w-4 mr-1" /> নতুন সরবরাহকারী</Button></DialogTrigger>
          <SupplierDialog key={edit?.id ?? "new"} initial={edit} initialPrevDue={edit ? Number(edit.opening_due) + (dues.data?.[edit.id]?.prevDue ?? 0) : 0} onSave={(s) => save.mutate(s)} />
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>নাম</TableHead><TableHead>ফোন</TableHead><TableHead className="text-right">মোট বকেয়া</TableHead><TableHead></TableHead></TableRow></TableHeader>
            <TableBody>
              {sorted.map(({ s, totalDue }) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="text-sm">{s.phone || "—"}</TableCell>
                    <TableCell className={`text-right font-semibold ${totalDue > 0 ? "text-rose-600" : ""}`}>
                      <button type="button" className="underline underline-offset-2 hover:opacity-80" onClick={() => setHistory(s)}>{money(totalDue)}</button>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" onClick={() => { setEdit(s); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("নিশ্চিত?")) del.mutate(s.id); }}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
              ))}
              {sorted.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">{onlyDue ? "বকেয়াসহ কোনো সরবরাহকারী নেই" : "কোনো সরবরাহকারী নেই"}</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={!!history} onOpenChange={(o) => { if (!o) setHistory(null); }}>
        {history && <SupplierHistoryDialog supplier={history} openingDue={Number(history.opening_due)} />}
      </Dialog>
    </div>
  );
}

type HistEntry = { id: string; date: string; source: "ক্রয়" | "ক্রয় ফেরত"; ref: string; bill: number; paid: number; due: number };

function SupplierHistoryDialog({ supplier, openingDue }: { supplier: Supplier; openingDue: number }) {
  const q = useQuery({
    queryKey: ["supplier-history", supplier.id],
    queryFn: async (): Promise<HistEntry[]> => {
      const [purchases, returns] = await Promise.all([
        data.list<{ id: string; supplier_id: string | null; purchase_date: string; invoice_no: string | null; total: number; paid: number; due: number }>("purchases"),
        data.list<{ id: string; supplier_id: string | null; return_date: string; total: number; note: string | null }>("purchase_returns"),
      ]);
      const p: HistEntry[] = purchases
        .filter((r) => r.supplier_id === supplier.id)
        .map((r) => ({ id: `p-${r.id}`, date: String(r.purchase_date).slice(0, 10), source: "ক্রয়", ref: r.invoice_no || "—", bill: Number(r.total), paid: Number(r.paid), due: Number(r.due) }));
      const rr: HistEntry[] = returns
        .filter((r) => r.supplier_id === supplier.id)
        .map((r) => ({ id: `r-${r.id}`, date: String(r.return_date).slice(0, 10), source: "ক্রয় ফেরত", ref: r.note || "ফেরত", bill: -Number(r.total), paid: 0, due: -Number(r.total) }));
      return [...p, ...rr].sort((a, b) => a.date.localeCompare(b.date));
    },
  });
  const today = todayISO();
  const rows = q.data ?? [];
  const past = rows.filter((r) => r.date !== today);
  const todays = rows.filter((r) => r.date === today);
  const prevDue = openingDue + past.reduce((s, r) => s + r.due, 0);
  const todayBill = todays.reduce((s, r) => s + r.bill, 0);
  const todayPaid = todays.reduce((s, r) => s + r.paid, 0);
  const totalDue = prevDue + todays.reduce((s, r) => s + r.due, 0);
  const exportPdf = () => {
    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) { toast.error("পপ-আপ ব্লক করা হয়েছে"); return; }
    const fmt = (n: number) => new Intl.NumberFormat("bn-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
    const rowsHtml = [
      openingDue > 0 ? `<tr><td>—</td><td>প্রারম্ভিক</td><td>প্রারম্ভিক বকেয়া</td><td class="r">—</td><td class="r">—</td><td class="r due">${fmt(openingDue)}</td></tr>` : "",
      ...rows.map((r) => `<tr><td>${r.date}</td><td>${r.source}</td><td>${(r.ref || "").replace(/</g,"&lt;")}</td><td class="r">${fmt(r.bill)}</td><td class="r paid">${fmt(r.paid)}</td><td class="r ${r.due>0?"due":r.due<0?"paid":""}">${fmt(r.due)}</td></tr>`),
    ].join("");
    w.document.write(`<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>${supplier.name} — লেনদেন হিস্ট্রি</title>
      <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap" rel="stylesheet">
      <style>
        *{box-sizing:border-box}
        body{font-family:'Noto Sans Bengali',sans-serif;margin:24px;color:#111;font-size:12px}
        h1{font-size:18px;margin:0 0 4px} .sub{color:#555;margin-bottom:12px;font-size:11px}
        .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}
        .box{border:1px solid #ddd;border-radius:6px;padding:8px}
        .box .lbl{color:#666;font-size:11px} .box .val{font-weight:700;margin-top:2px;font-size:13px}
        table{width:100%;border-collapse:collapse;margin-top:8px}
        th,td{border:1px solid #ddd;padding:6px 8px;text-align:left;font-size:11px}
        th{background:#f5f5f5}
        .r{text-align:right} .due{color:#dc2626} .paid{color:#059669}
        .foot{margin-top:16px;font-size:10px;color:#666;text-align:right}
        @media print{@page{size:A4;margin:12mm}}
      </style></head><body>
      <h1>${supplier.name} — লেনদেন হিস্ট্রি</h1>
      <div class="sub">${supplier.phone ? "ফোন: "+supplier.phone+" · " : ""}${supplier.address ? "ঠিকানা: "+supplier.address : ""}</div>
      <div class="grid">
        <div class="box"><div class="lbl">পূর্বের বকেয়া</div><div class="val due">${fmt(prevDue)}</div></div>
        <div class="box"><div class="lbl">আজকের বিল</div><div class="val">${fmt(todayBill)}</div></div>
        <div class="box"><div class="lbl">আজকের প্রদান</div><div class="val paid">${fmt(todayPaid)}</div></div>
        <div class="box"><div class="lbl">মোট বকেয়া</div><div class="val ${totalDue>0?"due":""}">${fmt(totalDue)}</div></div>
      </div>
      <table><thead><tr><th>তারিখ</th><th>উৎস</th><th>বিবরণ</th><th class="r">বিল</th><th class="r">প্রদান</th><th class="r">বাকী</th></tr></thead>
      <tbody>${rowsHtml || `<tr><td colspan="6" style="text-align:center;padding:16px;color:#666">কোনো লেনদেন নেই</td></tr>`}</tbody></table>
      <div class="foot">প্রিন্ট তারিখ: ${today}</div>
      <script>window.addEventListener('load',()=>{setTimeout(()=>{window.focus();window.print();},600);});</script>
      </body></html>`);
    w.document.close();
  };
  return (
    <DialogContent className="max-w-3xl">
      <DialogHeader>
        <DialogTitle className="flex items-center justify-between gap-2">
          <span>{supplier.name} — লেনদেন হিস্ট্রি</span>
          <Button size="sm" variant="outline" onClick={exportPdf} className="mr-6"><Printer className="h-4 w-4 mr-1" /> PDF এক্সপোর্ট</Button>
        </DialogTitle>
      </DialogHeader>
      <div className="grid grid-cols-4 gap-1.5 text-xs sm:text-sm sm:gap-2">
        <div className="min-w-0 rounded-md border p-1.5 sm:p-2"><div className="truncate text-[10px] sm:text-xs text-muted-foreground">পূর্বের বকেয়া</div><div className="truncate font-semibold text-rose-600">{money(prevDue)}</div></div>
        <div className="min-w-0 rounded-md border p-1.5 sm:p-2"><div className="truncate text-[10px] sm:text-xs text-muted-foreground">আজকের বিল</div><div className="truncate font-semibold">{money(todayBill)}</div></div>
        <div className="min-w-0 rounded-md border p-1.5 sm:p-2"><div className="truncate text-[10px] sm:text-xs text-muted-foreground">আজকের প্রদান</div><div className="truncate font-semibold text-emerald-700">{money(todayPaid)}</div></div>
        <div className="min-w-0 rounded-md border p-1.5 sm:p-2"><div className="truncate text-[10px] sm:text-xs text-muted-foreground">মোট বকেয়া</div><div className={`truncate font-bold ${totalDue > 0 ? "text-rose-600" : ""}`}>{money(totalDue)}</div></div>
      </div>
      <div className="max-h-[50vh] overflow-auto border rounded-md">
        <Table>
          <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>উৎস</TableHead><TableHead>বিবরণ</TableHead><TableHead className="text-right">বিল</TableHead><TableHead className="text-right">প্রদান</TableHead><TableHead className="text-right">বাকী</TableHead></TableRow></TableHeader>
          <TableBody>
            {openingDue > 0 && (
              <TableRow><TableCell className="text-muted-foreground">—</TableCell><TableCell><span className="inline-block rounded bg-muted px-1.5 py-0.5 text-xs">প্রারম্ভিক</span></TableCell><TableCell className="text-muted-foreground">প্রারম্ভিক বকেয়া</TableCell><TableCell className="text-right">—</TableCell><TableCell className="text-right">—</TableCell><TableCell className="text-right text-rose-600">{money(openingDue)}</TableCell></TableRow>
            )}
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.date}</TableCell>
                <TableCell><span className={`inline-block rounded px-1.5 py-0.5 text-xs ${r.source === "ক্রয়" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"}`}>{r.source}</span></TableCell>
                <TableCell className="text-sm">{r.ref}</TableCell>
                <TableCell className="text-right">{money(r.bill)}</TableCell>
                <TableCell className="text-right text-emerald-700">{money(r.paid)}</TableCell>
                <TableCell className={`text-right ${r.due > 0 ? "text-rose-600" : r.due < 0 ? "text-emerald-700" : ""}`}>{money(r.due)}</TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && openingDue === 0 && <TableRow><TableCell colSpan={6} className="text-center py-6 text-muted-foreground">কোনো লেনদেন নেই</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </DialogContent>
  );
}

function SupplierDialog({ initial, initialPrevDue = 0, onSave }: { initial: Supplier | null; initialPrevDue?: number; onSave: (s: Partial<Supplier>) => void }) {
  const [f, setF] = useState<Partial<Supplier>>(initial ?? { name: "", opening_due: 0 });
  const [prevDue, setPrevDue] = useState<number>(initial ? initialPrevDue : 0);
  const [todayBill, setTodayBill] = useState<number>(0);
  const [paid, setPaid] = useState<number>(0);
  const remaining = Number(prevDue || 0) + Number(todayBill || 0) - Number(paid || 0);
  const qc = useQueryClient();
  const all = qc.getQueryData<Supplier[]>(["suppliers"]) ?? [];
  const nameOptions = Array.from(new Set(all.map((s) => s.name).filter(Boolean))).sort();
  const phoneOptions = Array.from(new Set(all.map((s) => s.phone).filter((v): v is string => !!v))).sort();
  const addressOptions = Array.from(new Set(all.map((s) => s.address).filter((v): v is string => !!v))).sort();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const err = (k: string) => errors[k] ? <p className="text-xs text-rose-600 mt-1">{errors[k]}</p> : null;
  const handleSave = () => {
    const parsed = supplierSchema.safeParse({
      name: f.name ?? "",
      phone: f.phone ?? "",
      address: f.address ?? "",
      prevDue, todayBill, paid,
    });
    if (!parsed.success) {
      const es: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { es[String(i.path[0])] = i.message; });
      setErrors(es);
      toast.error("ইনপুট সঠিক নয়");
      return;
    }
    setErrors({});
    const v = parsed.data;
    const norm = v.name.toLowerCase();
    const dup = all.some((s) => s.name.trim().toLowerCase() === norm && s.id !== initial?.id);
    if (dup) {
      setErrors({ name: "এই নামে সরবরাহকারী ইতিমধ্যে আছে" });
      toast.error("ডুপ্লিকেট নাম — সংরক্ষণ করা যাবে না");
      return;
    }
    onSave({ ...initial, ...f, name: v.name, phone: v.phone || null, address: v.address || null, opening_due: remaining });
  };
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{initial ? "এডিট" : "নতুন সরবরাহকারী"}</DialogTitle></DialogHeader>
      <div className="grid gap-3">
        <div>
          <Label>নাম *</Label>
          <Input list="sup-name-options" maxLength={100} value={f.name ?? ""} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <datalist id="sup-name-options">{nameOptions.map((n) => <option key={n} value={n} />)}</datalist>
          {err("name")}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>ফোন</Label>
            <Input list="sup-phone-options" maxLength={20} inputMode="tel" value={f.phone ?? ""} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            <datalist id="sup-phone-options">{phoneOptions.map((n) => <option key={n} value={n} />)}</datalist>
            {err("phone")}
          </div>
          <div>
            <Label>ঠিকানা</Label>
            <Input list="sup-address-options" maxLength={200} value={f.address ?? ""} onChange={(e) => setF({ ...f, address: e.target.value })} />
            <datalist id="sup-address-options">{addressOptions.map((n) => <option key={n} value={n} />)}</datalist>
            {err("address")}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t">
          <div><Label>পূর্বের বকেয়া</Label><Input type="number" min={0} step="0.01" value={prevDue} onChange={(e) => setPrevDue(Number(e.target.value) || 0)} />{err("prevDue")}</div>
          <div><Label>আজকের বিল</Label><Input type="number" min={0} step="0.01" value={todayBill} onChange={(e) => setTodayBill(Number(e.target.value) || 0)} />{err("todayBill")}</div>
          <div><Label>পরিশোধিত</Label><Input type="number" min={0} step="0.01" value={paid} onChange={(e) => setPaid(Number(e.target.value) || 0)} />{err("paid")}</div>
          <div>
            <Label>বাকী (অটো)</Label>
            <Input type="number" value={remaining} readOnly tabIndex={-1} className={`bg-muted ${remaining > 0 ? "text-rose-600 font-bold" : "font-bold"}`} />
          </div>
        </div>
        <div className="rounded-md bg-muted/50 px-3 py-2 text-sm">
          <span className="text-muted-foreground">হিসাব: </span>
          <span>{money(prevDue)} + {money(todayBill)} − {money(paid)} = </span>
          <span className={`font-bold ${remaining > 0 ? "text-rose-600" : "text-emerald-700"}`}>{money(remaining)}</span>
        </div>
        <div><Label>মন্তব্য</Label><Input maxLength={500} value={f.note ?? ""} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
      </div>
      <DialogFooter><Button onClick={handleSave}>সংরক্ষণ</Button></DialogFooter>
    </DialogContent>
  );
}
