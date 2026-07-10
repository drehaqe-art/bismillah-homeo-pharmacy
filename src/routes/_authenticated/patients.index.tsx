import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  UserPlus, Search, Phone, Trash2, Pencil, ChevronLeft, ChevronRight, ChevronDown,
  Pill, FileText, Wallet, Printer, Plus,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { bn, money, todayISO } from "@/lib/pharmacy-utils";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/patients/")({
  head: () => ({ meta: [{ title: "রোগী তালিকা — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  component: PatientsList,
});

type PatientRow = {
  id: string;
  name: string;
  age: number | null;
  gender: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
};

type Rx = {
  id: string;
  created_at: string;
  potency: string | null;
  remedies: unknown;
  patient_id: string | null;
};

type Txn = {
  id: string;
  amount: number;
  txn_date: string;
  txn_type: string;
  category: string | null;
  note: string | null;
  ref_table: string | null;
  ref_id: string | null;
};

const PAGE_SIZE = 40;

function genderBn(g: string | null) {
  if (!g) return "—";
  return g === "male" ? "পুরুষ" : g === "female" ? "মহিলা" : "অন্যান্য";
}

function PatientsList() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [genderFilter, setGenderFilter] = useState<"" | "male" | "female" | "other">("");
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [payFor, setPayFor] = useState<PatientRow | null>(null);

  const search = q.trim() ? { columns: ["name", "phone"], value: q.trim() } : undefined;
  const filter = genderFilter ? { gender: genderFilter } : undefined;

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ["patients", q, genderFilter, page],
    queryFn: () =>
      data.list<PatientRow>("patients", {
        filter, search,
        orderBy: { col: "created_at", dir: "desc" },
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      }),
  });

  const { data: total = 0 } = useQuery({
    queryKey: ["patients-count", q, genderFilter],
    queryFn: () => data.count("patients", { filter, search }),
  });

  const { data: allRx = [] } = useQuery({
    queryKey: ["prescriptions-all-for-patients"],
    queryFn: () => data.list<Rx>("prescriptions", { orderBy: { col: "created_at", dir: "desc" } }),
    staleTime: 60_000,
  });

  const { data: patientTxns = [] } = useQuery({
    queryKey: ["patient-transactions"],
    queryFn: () => data.list<Txn>("transactions", {
      filter: { ref_table: "patients" },
      orderBy: { col: "txn_date", dir: "desc" },
    }),
    staleTime: 30_000,
  });

  const rxByPatient = useMemo(() => {
    const m = new Map<string, Rx[]>();
    for (const r of allRx) {
      if (!r.patient_id) continue;
      const arr = m.get(r.patient_id) ?? [];
      arr.push(r);
      m.set(r.patient_id, arr);
    }
    return m;
  }, [allRx]);

  const txnsByPatient = useMemo(() => {
    const m = new Map<string, Txn[]>();
    for (const t of patientTxns) {
      if (!t.ref_id) continue;
      const arr = m.get(t.ref_id) ?? [];
      arr.push(t);
      m.set(t.ref_id, arr);
    }
    return m;
  }, [patientTxns]);

  const del = useMutation({
    mutationFn: (id: string) => data.remove("patients", id),
    onSuccess: () => {
      toast.success("রোগী মুছে ফেলা হয়েছে");
      qc.invalidateQueries({ queryKey: ["patients"] });
      qc.invalidateQueries({ queryKey: ["patients-count"] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const savePayment = useMutation({
    mutationFn: async (v: { patient: PatientRow; amount: number; txn_date: string; category: string; note: string }) => {
      const uid = await data.currentUserId();
      if (!uid) throw new Error("লগইন প্রয়োজন");
      if (!v.amount || v.amount <= 0) throw new Error("পরিমাণ ঠিক নয়");
      await data.insert("transactions", {
        user_id: uid,
        txn_type: "income",
        category: v.category || "রোগী ফি",
        amount: v.amount,
        txn_date: v.txn_date,
        note: v.note ? `${v.patient.name} — ${v.note}` : v.patient.name,
        ref_table: "patients",
        ref_id: v.patient.id,
      });
    },
    onSuccess: () => {
      toast.success("পেমেন্ট সংরক্ষিত");
      qc.invalidateQueries({ queryKey: ["patient-transactions"] });
      qc.invalidateQueries({ queryKey: ["txns"] });
      setPayFor(null);
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const printPatient = (p: PatientRow) => {
    const rxList = rxByPatient.get(p.id) ?? [];
    const txnList = txnsByPatient.get(p.id) ?? [];
    const paidTotal = txnList.reduce((s, t) => s + Number(t.amount), 0);
    const fmtDate = (d: string) => new Date(d).toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" });

    const rxRows = rxList.map((rx) => {
      const remedies = Array.isArray(rx.remedies)
        ? (rx.remedies as Array<{ name?: string; potency?: string }>)
        : [];
      const names = remedies.map((r) => r.name).filter(Boolean).join(", ") || "—";
      return `<tr><td>${fmtDate(rx.created_at)}</td><td>${escapeHtml(names)}</td><td>${escapeHtml(rx.potency ?? "—")}</td></tr>`;
    }).join("") || `<tr><td colspan="3" style="text-align:center;color:#888;padding:10px">কোনো প্রেসক্রিপশন নেই</td></tr>`;

    const txnRows = txnList.map((t) =>
      `<tr><td>${t.txn_date}</td><td>${escapeHtml(t.category ?? "—")}</td><td>${escapeHtml(t.note ?? "—")}</td><td style="text-align:right">${money(t.amount)}</td></tr>`
    ).join("") || `<tr><td colspan="4" style="text-align:center;color:#888;padding:10px">কোনো পেমেন্ট নেই</td></tr>`;

    const html = `<!doctype html><html lang="bn"><head><meta charset="utf-8"/>
      <title>রোগী রিপোর্ট — ${escapeHtml(p.name)}</title>
      <style>
        body{font-family:'SolaimanLipi','Noto Sans Bengali',system-ui,sans-serif;padding:24px;color:#111;font-size:13px}
        h1{margin:0 0 4px;font-size:20px}
        h2{margin:18px 0 6px;font-size:15px;border-bottom:1px solid #ddd;padding-bottom:4px}
        .info{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px;margin-top:8px;font-size:13px}
        .info div span{color:#666;margin-right:4px}
        table{width:100%;border-collapse:collapse;margin-top:6px;font-size:12px}
        th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}
        th{background:#f3f4f6}
        .total{text-align:right;font-weight:700;font-size:14px;margin-top:8px}
        .foot{margin-top:24px;color:#888;font-size:11px;text-align:center;border-top:1px dashed #ccc;padding-top:8px}
        @media print{@page{margin:12mm}}
      </style></head><body>
      <h1>বিসমিল্লাহ হোমিও ফার্মেসী</h1>
      <div style="color:#666;font-size:12px">রোগী রিপোর্ট · প্রিন্ট তারিখ: ${fmtDate(todayISO())}</div>
      <div class="info">
        <div><span>নাম:</span><b>${escapeHtml(p.name)}</b></div>
        <div><span>বয়স:</span>${p.age ? bn(p.age) + " বছর" : "—"}</div>
        <div><span>লিঙ্গ:</span>${genderBn(p.gender)}</div>
        <div><span>ফোন:</span>${escapeHtml(p.phone ?? "—")}</div>
        <div style="grid-column:1/-1"><span>ঠিকানা:</span>${escapeHtml(p.address ?? "—")}</div>
      </div>
      <h2>প্রেসক্রিপশন (${bn(rxList.length)})</h2>
      <table><thead><tr><th>তারিখ</th><th>ঔষধ</th><th>পোটেন্সি</th></tr></thead><tbody>${rxRows}</tbody></table>
      <h2>পেমেন্ট (${bn(txnList.length)})</h2>
      <table><thead><tr><th>তারিখ</th><th>খাত</th><th>মন্তব্য</th><th style="text-align:right">পরিমাণ</th></tr></thead><tbody>${txnRows}</tbody></table>
      <div class="total">মোট আদায়: ${money(paidTotal)}</div>
      <div class="foot">পিডিএফ হিসেবে সংরক্ষণ করতে প্রিন্ট উইন্ডো থেকে "Save as PDF" নির্বাচন করুন</div>
      <script>window.onload=()=>{setTimeout(()=>window.print(),200)}</script>
      </body></html>`;
    const w = window.open("", "_blank", "width=800,height=900");
    if (!w) { toast.error("পপ-আপ ব্লক করা হয়েছে"); return; }
    w.document.write(html);
    w.document.close();
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">রোগী তালিকা</h1>
          <p className="text-muted-foreground text-sm mt-0.5">মোট {total} জন রোগী</p>
        </div>
        <Button asChild size="sm">
          <Link to="/patients/new">
            <UserPlus className="h-4 w-4 mr-1" /> নতুন রোগী
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative max-w-md flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(0); }}
            placeholder="নাম বা ফোন দিয়ে খুঁজুন..."
            className="pl-9 h-9"
          />
        </div>
        <select
          value={genderFilter}
          onChange={(e) => { setGenderFilter(e.target.value as typeof genderFilter); setPage(0); }}
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">সব লিঙ্গ</option>
          <option value="male">পুরুষ</option>
          <option value="female">মহিলা</option>
          <option value="other">অন্যান্য</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">লোড হচ্ছে...</div>
      ) : patients.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <UserPlus className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground mb-4">কোনো রোগী পাওয়া যায়নি</p>
            <Button asChild>
              <Link to="/patients/new">প্রথম রোগী যোগ করুন</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="rounded-lg border bg-card divide-y">
            {patients.map((p) => {
              const rxList = rxByPatient.get(p.id) ?? [];
              const txnList = txnsByPatient.get(p.id) ?? [];
              const paidTotal = txnList.reduce((s, t) => s + Number(t.amount), 0);
              const isOpen = expanded.has(p.id);
              const canExpand = rxList.length > 0 || txnList.length > 0;
              return (
                <div key={p.id} className="group">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 hover:bg-muted/40 transition-colors">
                    <button
                      onClick={() => toggle(p.id)}
                      className="h-7 w-7 shrink-0 inline-flex items-center justify-center rounded-md hover:bg-muted disabled:opacity-30"
                      disabled={!canExpand}
                      title={canExpand ? "বিস্তারিত দেখুন" : "কোনো তথ্য নেই"}
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-0" : "-rotate-90"}`} />
                    </button>
                    <Link
                      to="/patients/$id"
                      params={{ id: p.id }}
                      className="min-w-0 grid grid-cols-[minmax(0,1.5fr)_auto_auto_minmax(0,1fr)] items-center gap-3"
                    >
                      <span className="font-medium text-sm truncate">{p.name}</span>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {p.age ? `${p.age} বছর` : "—"} · {genderBn(p.gender)}
                      </span>
                      <span className="text-xs inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 whitespace-nowrap">
                        <FileText className="h-3 w-3" /> {rxList.length}
                      </span>
                      <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground truncate">
                        {p.phone ? (<><Phone className="h-3 w-3 shrink-0" /> {p.phone}</>) : null}
                      </span>
                    </Link>
                    <div className="flex items-center gap-1">
                      <Button
                        asChild size="sm" variant="outline"
                        className="h-7 px-2 gap-1 border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                        title="পেমেন্ট ও বকেয়া ব্যবস্থাপনা"
                      >
                        <Link to="/patients/$id/payments" params={{ id: p.id }}>
                          <Wallet className="h-3.5 w-3.5" />
                          <span className="text-xs font-medium">পেমেন্ট / বকেয়া</span>
                        </Link>
                      </Button>
                      <Button
                        size="icon" variant="ghost"
                        className="h-7 w-7"
                        title="প্রিন্ট / পিডিএফ"
                        onClick={() => printPatient(p)}
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </Button>
                      <Button asChild size="icon" variant="ghost" className="h-7 w-7">
                        <Link to="/patients/$id" params={{ id: p.id }}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>রোগী মুছবেন?</AlertDialogTitle>
                            <AlertDialogDescription>
                              "{p.name}" এর সমস্ত তথ্য স্থায়ীভাবে মুছে যাবে।
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>বাতিল</AlertDialogCancel>
                            <AlertDialogAction onClick={() => del.mutate(p.id)}>
                              মুছে ফেলুন
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  {isOpen && canExpand && (
                    <div className="bg-muted/30 border-t px-3 py-2 space-y-2">
                      {rxList.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-semibold text-muted-foreground uppercase">প্রেসক্রিপশন</div>
                          {rxList.map((rx) => {
                            const remedies = Array.isArray(rx.remedies)
                              ? (rx.remedies as Array<{ name?: string; potency?: string }>)
                              : [];
                            const names = remedies.map((r) => r.name).filter(Boolean).join(", ");
                            return (
                              <Link
                                key={rx.id}
                                to="/prescriptions/$id"
                                params={{ id: rx.id }}
                                className="flex items-center gap-2 text-xs px-2 py-1 rounded hover:bg-background transition-colors"
                              >
                                <Pill className="h-3 w-3 text-primary shrink-0" />
                                <span className="font-medium truncate flex-1">
                                  {names || "ঔষধ নির্ধারিত নয়"}
                                  {rx.potency && <span className="text-muted-foreground"> — {rx.potency}</span>}
                                </span>
                                <span className="text-muted-foreground whitespace-nowrap">
                                  {new Date(rx.created_at).toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" })}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="h-4 w-4" /> পূর্ববর্তী
              </Button>
              <span className="text-sm text-muted-foreground px-2">
                পৃষ্ঠা {page + 1} / {totalPages}
              </span>
              <Button variant="outline" size="sm" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>
                পরবর্তী <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}

      <PaymentDialog
        patient={payFor}
        onClose={() => setPayFor(null)}
        onSave={(v) => payFor && savePayment.mutate({ patient: payFor, ...v })}
        saving={savePayment.isPending}
      />
    </div>
  );
}

function PaymentDialog({
  patient, onClose, onSave, saving,
}: {
  patient: PatientRow | null;
  onClose: () => void;
  onSave: (v: { amount: number; txn_date: string; category: string; note: string }) => void;
  saving: boolean;
}) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [category, setCategory] = useState("পরামর্শ ফি");
  const [note, setNote] = useState("");

  const reset = () => { setAmount(""); setDate(todayISO()); setCategory("পরামর্শ ফি"); setNote(""); };

  return (
    <Dialog open={!!patient} onOpenChange={(o) => { if (!o) { onClose(); reset(); } }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>পেমেন্ট যোগ করুন{patient ? ` — ${patient.name}` : ""}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <div><Label>তারিখ</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div><Label>পরিমাণ (৳)</Label><Input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus /></div>
          <div>
            <Label>খাত</Label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 w-full rounded-md border bg-background px-2 text-sm"
            >
              <option>পরামর্শ ফি</option>
              <option>ঔষধ বিক্রয়</option>
              <option>বকেয়া আদায়</option>
              <option>অন্যান্য</option>
            </select>
          </div>
          <div><Label>মন্তব্য</Label><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="ঐচ্ছিক" /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { onClose(); reset(); }}>বাতিল</Button>
          <Button
            disabled={!amount || Number(amount) <= 0 || saving}
            onClick={() => { onSave({ amount: Number(amount), txn_date: date, category, note }); reset(); }}
          >
            {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}
