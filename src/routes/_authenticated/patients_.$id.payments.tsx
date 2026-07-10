import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { data } from "@/lib/data-adapter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft, Wallet, Plus, Pencil, Trash2, FileText, User as UserIcon, Printer,
  Receipt, Calendar, Coins, HandCoins, AlertCircle, Gift,
} from "lucide-react";
import { toast } from "sonner";
import { bn, money, todayISO } from "@/lib/pharmacy-utils";
import { useAppLogo } from "@/hooks/use-app-logo";
import { useSettings } from "@/hooks/use-settings";

export const Route = createFileRoute("/_authenticated/patients_/$id/payments")({
  head: () => ({ meta: [{ title: "রোগীর পেমেন্ট ও বকেয়া — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  component: PatientPayments,
});

type Patient = {
  id: string;
  name: string;
  phone: string | null;
  age: number | null;
  gender: string | null;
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

type Kind = "charge" | "payment";

type FormValues = {
  kind: Kind;
  amount: string;
  txn_date: string;
  category: string;
  note: string;
  paymentAmount?: string;
  paymentCategory?: string;
};

const CHARGE_CATEGORIES = ["আজকের ভিজিট বিল", "পরামর্শ ফি", "ঔষধ মূল্য", "চিকিৎসা ফি", "অন্যান্য চার্জ"];
const PAYMENT_CATEGORIES = ["নগদ পরিশোধ", "বকেয়া আদায়", "অগ্রিম", "অন্যান্য"];

function emptyForm(kind: Kind = "payment"): FormValues {
  return {
    kind,
    amount: "",
    txn_date: todayISO(),
    category: kind === "charge" ? CHARGE_CATEGORIES[0] : PAYMENT_CATEGORIES[0],
    note: "",
    paymentAmount: "",
    paymentCategory: PAYMENT_CATEGORIES[0],
  };
}

function PatientPayments() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const appLogo = useAppLogo();
  const { settings } = useSettings();
  const [editing, setEditing] = useState<Txn | null>(null);
  const [addKind, setAddKind] = useState<Kind | null>(null);

  const { data: patient, isLoading: loadingPatient } = useQuery({
    queryKey: ["patient", id],
    queryFn: () => data.get<Patient>("patients", id),
  });

  const { data: txns = [], isLoading: loadingTxns } = useQuery({
    queryKey: ["patient-payments", id],
    queryFn: () =>
      data.list<Txn>("transactions", {
        filter: { ref_table: "patients", ref_id: id },
        orderBy: { col: "txn_date", dir: "desc" },
      }),
  });

  const summary = useMemo(() => {
    const today = todayISO();
    let chargesBefore = 0, paidBefore = 0;
    let chargesToday = 0, paidToday = 0;
    for (const t of txns) {
      const amt = Number(t.amount) || 0;
      const isCharge = t.txn_type === "charge";
      if (t.txn_date < today) {
        if (isCharge) chargesBefore += amt; else paidBefore += amt;
      } else if (t.txn_date === today) {
        if (isCharge) chargesToday += amt; else paidToday += amt;
      } else {
        // future-dated: treat as today for safety
        if (isCharge) chargesToday += amt; else paidToday += amt;
      }
    }
    const previousBalance = chargesBefore - paidBefore; // + due, - credit
    const previousDue = Math.max(0, previousBalance);
    const previousCredit = Math.max(0, -previousBalance);
    const todaysBill = chargesToday;
    const totalPayable = Math.max(0, previousDue + todaysBill - previousCredit);
    const receivedToday = paidToday;
    const balance = totalPayable - receivedToday;
    const currentDue = Math.max(0, balance);
    const patientCredit = Math.max(0, -balance) + (previousCredit > previousDue + todaysBill ? 0 : 0);
    // If patient had leftover credit not consumed by bills, add it
    const leftoverCredit = Math.max(0, previousCredit - previousDue - todaysBill);
    return {
      previousDue,
      previousCredit,
      todaysBill,
      totalPayable,
      receivedToday,
      currentDue,
      currentCredit: patientCredit + leftoverCredit,
    };
  }, [txns]);

  // Rows in ascending date order with running balance for "due after / credit after"
  const rows = useMemo(() => {
    const asc = [...txns].sort((a, b) =>
      a.txn_date === b.txn_date ? a.id.localeCompare(b.id) : a.txn_date.localeCompare(b.txn_date)
    );
    let running = 0; // + due, - credit
    const enriched = asc.map((t) => {
      const amt = Number(t.amount) || 0;
      const isCharge = t.txn_type === "charge";
      running += isCharge ? amt : -amt;
      return {
        t,
        isCharge,
        dueAfter: Math.max(0, running),
        creditAfter: Math.max(0, -running),
      };
    });
    return enriched.reverse(); // newest first for display
  }, [txns]);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["patient-payments", id] });
    qc.invalidateQueries({ queryKey: ["patient-transactions"] });
    qc.invalidateQueries({ queryKey: ["txns"] });
    qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
  };

  const add = useMutation({
    mutationFn: async (v: FormValues) => {
      const uid = await data.currentUserId();
      if (!uid) throw new Error("লগইন প্রয়োজন");
      const chargeAmt = Number(v.amount) || 0;
      const payAmt = Number(v.paymentAmount || "") || 0;
      if (v.kind === "charge") {
        if (chargeAmt <= 0 && payAmt <= 0) throw new Error("বিল অথবা পরিশোধ — কমপক্ষে একটি দিন");
      } else {
        if (payAmt <= 0 && chargeAmt <= 0) throw new Error("পরিমাণ ঠিক নয়");
      }
      const baseNote = v.note?.trim() ? `${patient?.name ?? ""} — ${v.note.trim()}` : (patient?.name ?? "");
      if (v.kind === "charge" && chargeAmt > 0) {
        await data.insert("transactions", {
          user_id: uid,
          txn_type: "charge",
          category: v.category || "চার্জ",
          amount: chargeAmt,
          txn_date: v.txn_date,
          note: baseNote,
          ref_table: "patients",
          ref_id: id,
        });
      }
      // Payment part (works for both dialogs)
      const finalPayAmt = v.kind === "payment" ? chargeAmt : payAmt;
      if (finalPayAmt > 0) {
        await data.insert("transactions", {
          user_id: uid,
          txn_type: "income",
          category: v.paymentCategory || (v.kind === "payment" ? v.category : PAYMENT_CATEGORIES[0]) || "পেমেন্ট",
          amount: finalPayAmt,
          txn_date: v.txn_date,
          note: baseNote,
          ref_table: "patients",
          ref_id: id,
        });
      }
    },
    onSuccess: (_d, v) => {
      const both = v.kind === "charge" && Number(v.paymentAmount || "") > 0;
      toast.success(both ? "বিল ও পেমেন্ট সংরক্ষিত" : v.kind === "charge" ? "আজকের বিল যোগ হয়েছে" : "পেমেন্ট গ্রহণ হয়েছে");
      invalidate();
      setAddKind(null);
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const update = useMutation({
    mutationFn: async (v: { row: Txn; values: FormValues }) => {
      const amt = Number(v.values.amount);
      if (!amt || amt <= 0) throw new Error("পরিমাণ ঠিক নয়");
      await data.update("transactions", v.row.id, {
        txn_type: v.values.kind === "charge" ? "charge" : "income",
        amount: amt,
        txn_date: v.values.txn_date,
        category: v.values.category,
        note: v.values.note?.trim() ? v.values.note.trim() : (patient?.name ?? ""),
      });
    },
    onSuccess: () => { toast.success("আপডেট হয়েছে"); invalidate(); setEditing(null); },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const del = useMutation({
    mutationFn: (rowId: string) => data.remove("transactions", rowId),
    onSuccess: () => { toast.success("মুছে ফেলা হয়েছে"); invalidate(); },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const totals = useMemo(() => {
    let charges = 0, paid = 0;
    for (const t of txns) {
      const a = Number(t.amount) || 0;
      if (t.txn_type === "charge") charges += a; else paid += a;
    }
    const bal = charges - paid;
    return { charges, paid, due: Math.max(0, bal), credit: Math.max(0, -bal) };
  }, [txns]);

  if (loadingPatient) return <div className="p-8 text-center text-muted-foreground">লোড হচ্ছে...</div>;
  if (!patient) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground mb-4">রোগী পাওয়া যায়নি</p>
        <Button asChild><Link to="/patients">তালিকায় ফিরুন</Link></Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-4">
      <style>{`@page { size: A4; margin: 10mm; } @media print { html, body { margin: 0 !important; } }`}</style>
      <div className="flex items-center justify-between flex-wrap gap-2 print:hidden">
        <Button asChild variant="ghost" size="sm">
          <Link to="/patients"><ArrowLeft className="h-4 w-4 mr-1" /> তালিকা</Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/patients/$id" params={{ id }}>
              <UserIcon className="h-4 w-4 mr-1" /> রোগীর তথ্য
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/prescriptions"><FileText className="h-4 w-4 mr-1" /> প্রেসক্রিপশন</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-1" /> প্রিন্ট
          </Button>
        </div>
      </div>

      {/* Print-only header */}
      <div className="hidden print:block border-b pb-3 mb-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={appLogo} alt="logo" className="h-12 w-12 object-contain" />
            <div>
              <div className="font-bold text-lg">বিসমিল্লাহ হোমিও ফার্মেসী</div>
              <div className="text-xs">{settings.clinic.address || ""}</div>
            </div>
          </div>
          <div className="text-right text-xs leading-tight">
            <div className="font-bold text-sm">{settings.profile.name || ""}</div>
            <div>{settings.profile.degree || ""}</div>
            {settings.profile.phone && <div>{settings.profile.phone}</div>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm border rounded p-2">
          <div><b>রোগী:</b> {patient.name}</div>
          {patient.age != null && <div><b>বয়স:</b> {bn(patient.age)} বছর</div>}
          {patient.phone && <div><b>মোবাইল:</b> {patient.phone}</div>}
          <div className="ml-auto"><b>মুদ্রণ তারিখ:</b> {todayISO()}</div>
        </div>
        <div className="mt-2 text-center font-semibold text-sm">লেনদেন বিবরণী (সকল পেমেন্ট)</div>
      </div>


      {/* Patient header */}
      <Card className="print:hidden">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              {patient.name}
            </span>
            <span className="text-sm font-normal text-muted-foreground">
              {patient.age ? `${bn(patient.age)} বছর` : "—"}
              {patient.phone ? ` · ${patient.phone}` : ""}
            </span>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Summary tiles — 5 cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 print:hidden">
        <SummaryTile
          label="পূর্বের বকেয়া"
          value={money(summary.previousDue)}
          hint={summary.previousCredit > 0 ? `জমা: ${money(summary.previousCredit)}` : "আগের অপরিশোধ"}
          Icon={AlertCircle}
          tone="slate"
        />
        <SummaryTile
          label="আজকের বিল"
          value={money(summary.todaysBill)}
          hint="আজকের ভিজিটের চার্জ"
          Icon={Calendar}
          tone="indigo"
        />
        <SummaryTile
          label="মোট প্রদেয়"
          value={money(summary.totalPayable)}
          hint="পূর্বের বকেয়া + আজকের বিল"
          Icon={Coins}
          tone="amber"
        />
        <SummaryTile
          label="আজ গৃহীত"
          value={money(summary.receivedToday)}
          hint="রোগী আজ পরিশোধ করেছেন"
          Icon={HandCoins}
          tone="emerald"
        />
        {summary.currentCredit > 0 && summary.currentDue === 0 ? (
          <SummaryTile
            label="রোগীর জমা (ক্রেডিট)"
            value={money(summary.currentCredit)}
            hint="পরবর্তী বিল থেকে কাটা যাবে"
            Icon={Gift}
            tone="green"
          />
        ) : (
          <SummaryTile
            label="বর্তমান বকেয়া"
            value={money(summary.currentDue)}
            hint="মোট প্রদেয় − আজ গৃহীত"
            Icon={AlertCircle}
            tone="red"
          />
        )}
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/30 p-3 print:hidden">
        <div className="text-sm text-muted-foreground">
          সবকিছু স্বয়ংক্রিয়ভাবে গণনা হবে — আপনি শুধু আজকের বিল ও গৃহীত টাকা দিন।
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setAddKind("charge")}>
            <Plus className="h-4 w-4 mr-1" /> আজকের বিল যোগ
          </Button>
          <Button size="sm" onClick={() => setAddKind("payment")}>
            <Plus className="h-4 w-4 mr-1" /> টাকা গ্রহণ
          </Button>
        </div>
      </div>

      {/* Ledger */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Receipt className="h-4 w-4" /> লেনদেন বিবরণী
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[110px]">তারিখ</TableHead>
                  <TableHead className="text-right">বিল</TableHead>
                  <TableHead className="text-right">পরিশোধ</TableHead>
                  <TableHead className="text-right">পরবর্তী বকেয়া</TableHead>
                  <TableHead className="text-right">জমা (ক্রেডিট)</TableHead>
                  <TableHead>মন্তব্য</TableHead>
                  <TableHead className="w-[90px] text-right print:hidden">ক্রিয়া</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingTxns ? (
                  <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">লোড হচ্ছে...</TableCell></TableRow>
                ) : rows.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">কোনো লেনদেন নেই</TableCell></TableRow>
                ) : (
                  rows.map(({ t, isCharge, dueAfter, creditAfter }) => (
                    <TableRow key={t.id}>
                      <TableCell className="whitespace-nowrap text-xs">{t.txn_date}</TableCell>
                      <TableCell className="text-right font-semibold text-slate-700 dark:text-slate-300">
                        {isCharge ? money(t.amount) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        {!isCharge ? money(t.amount) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-bold text-red-600 dark:text-red-400">
                        {dueAfter > 0 ? money(dueAfter) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-bold text-green-600 dark:text-green-400">
                        {creditAfter > 0 ? money(creditAfter) : "—"}
                      </TableCell>
                      <TableCell className="max-w-[240px]">
                        <div className="text-xs">
                          <Badge variant="outline" className="mr-1.5 text-[10px]">{t.category ?? "—"}</Badge>
                        </div>
                        {(() => {
                          const pname = patient.name ?? "";
                          let n = (t.note ?? "").trim();
                          if (pname && n.startsWith(pname)) n = n.slice(pname.length).replace(/^\s*[—-]\s*/, "").trim();
                          if (!n || n === pname) return null;
                          return <div className="text-xs text-muted-foreground truncate mt-1" title={n}>{n}</div>;
                        })()}
                      </TableCell>
                      <TableCell className="text-right print:hidden">
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditing(t)} title="এডিট">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive" title="মুছুন">
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>লেনদেন মুছবেন?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {money(t.amount)} — {t.txn_date} এর লেনদেনটি স্থায়ীভাবে মুছে যাবে।
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>বাতিল</AlertDialogCancel>
                                <AlertDialogAction onClick={() => del.mutate(t.id)}>মুছে ফেলুন</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {rows.length > 0 && (
                  <TableRow className="bg-muted/60 font-bold">
                    <TableCell>মোট</TableCell>
                    <TableCell className="text-right text-slate-700 dark:text-slate-300">{money(totals.charges)}</TableCell>
                    <TableCell className="text-right text-emerald-700 dark:text-emerald-400">{money(totals.paid)}</TableCell>
                    <TableCell className="text-right text-red-600 dark:text-red-400">{totals.due > 0 ? money(totals.due) : "—"}</TableCell>
                    <TableCell className="text-right text-green-600 dark:text-green-400">{totals.credit > 0 ? money(totals.credit) : "—"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">সর্বমোট সংক্ষেপ</TableCell>
                    <TableCell className="print:hidden" />
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <PaymentFormDialog
        open={!!addKind}
        title={addKind === "charge" ? "আজকের বিল ও পেমেন্ট" : "রোগীর কাছ থেকে টাকা গ্রহণ"}
        initial={emptyForm(addKind ?? "payment")}
        payableHint={addKind === "payment" ? summary.totalPayable : null}
        previousDue={addKind === "charge" ? summary.previousDue : null}
        previousCredit={addKind === "charge" ? summary.previousCredit : null}
        saving={add.isPending}
        onClose={() => setAddKind(null)}
        onSave={(v) => add.mutate(v)}
      />
      <PaymentFormDialog
        open={!!editing}
        title="লেনদেন এডিট"
        initial={editing ? {
          kind: editing.txn_type === "charge" ? "charge" : "payment",
          amount: String(editing.amount),
          txn_date: editing.txn_date,
          category: editing.category ?? "",
          note: editing.note ?? "",
        } : emptyForm()}
        payableHint={null}
        saving={update.isPending}
        onClose={() => setEditing(null)}
        onSave={(v) => editing && update.mutate({ row: editing, values: v })}
      />
    </div>
  );
}

function SummaryTile({
  label, value, hint, Icon, tone,
}: {
  label: string;
  value: string;
  hint: string;
  Icon: React.ComponentType<{ className?: string }>;
  tone: "slate" | "indigo" | "amber" | "emerald" | "red" | "green";
}) {
  const styles: Record<string, { bg: string; text: string; icon: string; hint: string }> = {
    slate:   { bg: "bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800",   text: "text-slate-800 dark:text-slate-100",   icon: "text-slate-500",   hint: "text-slate-500" },
    indigo:  { bg: "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900", text: "text-indigo-800 dark:text-indigo-100", icon: "text-indigo-500",  hint: "text-indigo-600/70 dark:text-indigo-400/70" },
    amber:   { bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900",   text: "text-amber-800 dark:text-amber-100",   icon: "text-amber-500",   hint: "text-amber-700/70 dark:text-amber-400/70" },
    emerald: { bg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900", text: "text-emerald-800 dark:text-emerald-100", icon: "text-emerald-500", hint: "text-emerald-700/70 dark:text-emerald-400/70" },
    red:     { bg: "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900",           text: "text-red-700 dark:text-red-200",       icon: "text-red-500",     hint: "text-red-600/70 dark:text-red-400/70" },
    green:   { bg: "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-900",   text: "text-green-700 dark:text-green-200",   icon: "text-green-500",   hint: "text-green-600/70 dark:text-green-400/70" },
  };
  const s = styles[tone];
  return (
    <div className={`group rounded-lg border p-2.5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 ${s.bg}`}>
      <div className={`flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide ${s.hint}`}>
        <Icon className={`h-3 w-3 ${s.icon}`} />
        <span className="truncate">{label}</span>
      </div>
      <div className={`text-base md:text-lg font-bold leading-tight mt-1 tabular-nums ${s.text}`}>{value}</div>
      <div className={`text-[9px] mt-0.5 truncate ${s.hint}`}>{hint}</div>
    </div>
  );
}

function PaymentFormDialog({
  open, title, initial, payableHint, previousDue, previousCredit, saving, onClose, onSave,
}: {
  open: boolean;
  title: string;
  initial: FormValues;
  payableHint: number | null;
  previousDue?: number | null;
  previousCredit?: number | null;
  saving: boolean;
  onClose: () => void;
  onSave: (v: FormValues) => void;
}) {
  const [v, setV] = useState<FormValues>(initial);

  const [openedKey, setOpenedKey] = useState("");
  const key = `${open}-${initial.kind}-${initial.amount}-${initial.txn_date}-${initial.category}-${initial.note}`;
  if (open && openedKey !== key) {
    setOpenedKey(key);
    setV(initial);
  }

  const categories = v.kind === "charge" ? CHARGE_CATEGORIES : PAYMENT_CATEGORIES;
  const amt = Number(v.amount) || 0;
  const afterPayment = payableHint != null ? payableHint - amt : null;

  // Charge dialog live preview: previousDue + charge - payment
  const chargeAmt = v.kind === "charge" ? amt : 0;
  const payInCharge = v.kind === "charge" ? (Number(v.paymentAmount || "") || 0) : 0;
  const prevDue = previousDue ?? 0;
  const prevCredit = previousCredit ?? 0;
  const totalPayableInCharge = Math.max(0, prevDue + chargeAmt - prevCredit);
  const remainingAfter = totalPayableInCharge - payInCharge;

  const canSave = v.kind === "charge"
    ? (chargeAmt > 0 || payInCharge > 0)
    : amt > 0;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-sm p-4 gap-3">
        <DialogHeader className="space-y-0"><DialogTitle className="text-base">{title}</DialogTitle></DialogHeader>

        {payableHint != null && (
          <div className="rounded-md border bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 px-2.5 py-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-amber-800 dark:text-amber-200 font-medium flex items-center gap-1">
                <Coins className="h-3.5 w-3.5" /> মোট প্রদেয়
              </span>
              <span className="font-bold text-amber-900 dark:text-amber-100">{money(payableHint)}</span>
            </div>
            {amt > 0 && (
              <div className="flex items-center justify-between mt-1 pt-1 border-t border-amber-200 dark:border-amber-900">
                <span className="text-muted-foreground">
                  {(afterPayment ?? 0) >= 0 ? "পরিশোধের পর বকেয়া" : "অতিরিক্ত (জমা)"}
                </span>
                <span className={`font-bold ${
                  (afterPayment ?? 0) > 0 ? "text-red-600 dark:text-red-400"
                  : (afterPayment ?? 0) < 0 ? "text-green-600 dark:text-green-400"
                  : "text-emerald-700 dark:text-emerald-300"
                }`}>
                  {money(Math.abs(afterPayment ?? 0))}
                </span>
              </div>
            )}
            {payableHint > 0 && (
              <button
                type="button"
                onClick={() => setV({ ...v, amount: String(payableHint) })}
                className="mt-1 text-[11px] font-medium text-amber-800 dark:text-amber-200 underline hover:no-underline"
              >
                সম্পূর্ণ প্রদেয় বসান
              </button>
            )}
          </div>
        )}

        {v.kind === "charge" && previousDue != null && (prevDue > 0 || prevCredit > 0) && (
          <div className="rounded-md border bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs flex items-center justify-between">
            <span className="text-slate-700 dark:text-slate-200 font-medium flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5" /> পূর্বের বকেয়া
            </span>
            <span className="font-bold text-red-600 dark:text-red-400">
              {money(prevDue)}
              {prevCredit > 0 && (
                <span className="ml-1.5 text-green-600 dark:text-green-400">(জমা: {money(prevCredit)})</span>
              )}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div className="col-span-2">
            <Label className="text-xs">তারিখ</Label>
            <Input className="h-8 text-sm" type="date" value={v.txn_date} onChange={(e) => setV({ ...v, txn_date: e.target.value })} />
          </div>
          <div>
            <Label className="text-xs">{v.kind === "charge" ? "চার্জ / ফি (৳)" : "পরিমাণ (৳)"}</Label>
            <Input className="h-8 text-sm" type="number" min="0" step="0.01" value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value })} autoFocus />
          </div>
          <div>
            <Label className="text-xs">খাত</Label>
            <select
              value={v.category}
              onChange={(e) => setV({ ...v, category: e.target.value })}
              className="h-8 w-full rounded-md border bg-background px-2 text-sm"
            >
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {v.kind === "charge" && (
            <>
              <div>
                <Label className="text-xs text-emerald-700 dark:text-emerald-400">পেমেন্ট (৳)</Label>
                <Input
                  className="h-8 text-sm"
                  type="number" min="0" step="0.01"
                  value={v.paymentAmount ?? ""}
                  onChange={(e) => setV({ ...v, paymentAmount: e.target.value })}
                  placeholder="ঐচ্ছিক"
                />
              </div>
              <div>
                <Label className="text-xs">পেমেন্ট খাত</Label>
                <select
                  value={v.paymentCategory ?? PAYMENT_CATEGORIES[0]}
                  onChange={(e) => setV({ ...v, paymentCategory: e.target.value })}
                  className="h-8 w-full rounded-md border bg-background px-2 text-sm"
                >
                  {PAYMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-span-2 rounded-md border bg-muted/40 px-2.5 py-1.5 text-xs flex items-center justify-between">
                <span className="text-muted-foreground">
                  {money(prevDue)} + {money(chargeAmt)}{prevCredit > 0 ? ` − ${money(prevCredit)}` : ""} − {money(payInCharge)} =
                </span>
                <span className={`font-bold ${remainingAfter > 0 ? "text-red-600" : remainingAfter < 0 ? "text-green-600" : "text-emerald-700"}`}>
                  {money(Math.abs(remainingAfter))} {remainingAfter >= 0 ? "বকেয়া" : "জমা"}
                </span>
              </div>
            </>
          )}

          <div className="col-span-2">
            <Label className="text-xs">মন্তব্য</Label>
            <Input className="h-8 text-sm" value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} placeholder="ঐচ্ছিক" />
          </div>
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button size="sm" variant="outline" onClick={onClose}>বাতিল</Button>
          <Button size="sm" disabled={!canSave || saving} onClick={() => onSave(v)}>
            {saving ? "সংরক্ষণ..." : "সংরক্ষণ"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

