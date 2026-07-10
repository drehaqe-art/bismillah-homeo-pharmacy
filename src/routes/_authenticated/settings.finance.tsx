import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet, Printer, Download, Tags, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { money, todayISO } from "@/lib/pharmacy-utils";

type Cat = { id: string; kind: "income" | "expense"; name: string };

export const Route = createFileRoute("/_authenticated/settings/finance")({
  head: () => ({ meta: [{ title: "ব্যক্তিগত আয়-ব্যয়" }] }),
  component: PersonalFinance,
});

type Txn = {
  id: string;
  txn_type: string;
  category: string | null;
  amount: number;
  txn_date: string;
  note: string | null;
  ref_table: string | null;
};

const REF = "personal_finance";
const DEFAULT_INCOME_CATS = ["বেতন", "ব্যবসা", "উপহার", "ভাড়া আয়", "অন্যান্য"];
const DEFAULT_EXPENSE_CATS = ["খাদ্য", "যাতায়াত", "বিদ্যুৎ বিল", "বাসা ভাড়া", "চিকিৎসা", "শিক্ষা", "পোশাক", "বিনোদন", "অন্যান্য"];

function PersonalFinance() {
  const qc = useQueryClient();
  const monthStart = todayISO().slice(0, 8) + "01";
  const [from, setFrom] = useState(monthStart);
  const [to, setTo] = useState(todayISO());
  const [tab, setTab] = useState("summary");
  const [dlg, setDlg] = useState<null | "income" | "expense">(null);

  const txns = useQuery({
    queryKey: ["personal-finance", from, to],
    queryFn: () => data.list<Txn>("transactions", {
      filter: { ref_table: REF },
      gte: { txn_date: from }, lte: { txn_date: to },
      orderBy: { col: "txn_date", dir: "desc" },
    }),
  });

  const cats = useQuery({
    queryKey: ["finance-categories"],
    queryFn: () => data.list<Cat>("finance_categories", { orderBy: { col: "name", dir: "asc" } }),
  });
  const incomeCats = (cats.data ?? []).filter((c) => c.kind === "income").map((c) => c.name);
  const expenseCats = (cats.data ?? []).filter((c) => c.kind === "expense").map((c) => c.name);
  const effIncomeCats = incomeCats.length ? incomeCats : DEFAULT_INCOME_CATS;
  const effExpenseCats = expenseCats.length ? expenseCats : DEFAULT_EXPENSE_CATS;

  const save = useMutation({
    mutationFn: async (t: Partial<Txn>) => {
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      await data.insert("transactions", { ...t, user_id: uid, ref_table: REF });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["personal-finance"] }); toast.success("সংরক্ষিত"); setDlg(null); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => data.remove("transactions", id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["personal-finance"] }); toast.success("মুছে ফেলা হয়েছে"); },
  });

  const list = txns.data ?? [];
  const isIncome = (t: string) => t === "income";
  const income = list.filter((t) => isIncome(t.txn_type)).reduce((s, t) => s + Number(t.amount), 0);
  const expense = list.filter((t) => t.txn_type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const net = income - expense;

  const byCategory = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const t of list) {
      const k = (t.category || "অশ্রেণীবদ্ধ").trim();
      const cur = map.get(k) ?? { income: 0, expense: 0 };
      if (isIncome(t.txn_type)) cur.income += Number(t.amount);
      else cur.expense += Number(t.amount);
      map.set(k, cur);
    }
    return Array.from(map.entries()).map(([cat, v]) => ({ cat, ...v })).sort((a, b) => (b.income + b.expense) - (a.income + a.expense));
  }, [list]);

  const byMonth = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const t of list) {
      const k = (t.txn_date || "").slice(0, 7);
      const cur = map.get(k) ?? { income: 0, expense: 0 };
      if (isIncome(t.txn_type)) cur.income += Number(t.amount);
      else cur.expense += Number(t.amount);
      map.set(k, cur);
    }
    return Array.from(map.entries()).map(([m, v]) => ({ m, ...v, net: v.income - v.expense })).sort((a, b) => a.m.localeCompare(b.m));
  }, [list]);

  const income_list = list.filter((t) => isIncome(t.txn_type));
  const expense_list = list.filter((t) => t.txn_type === "personal_expense");

  function exportCSV() {
    const rows = [["তারিখ", "ধরন", "খাত", "মন্তব্য", "পরিমাণ"]];
    for (const t of list) {
      rows.push([t.txn_date, isIncome(t.txn_type) ? "আয়" : "ব্যয়", t.category ?? "", t.note ?? "", String(t.amount)]);
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `personal-finance-${from}_${to}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-4 space-y-4 max-w-6xl mx-auto">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold">ব্যক্তিগত আয়-ব্যয়</h1>
          <p className="text-sm text-muted-foreground">আপনার ব্যক্তিগত হিসাব-নিকাশ</p>
        </div>
      </div>

      <Card className="print:hidden">
        <CardContent className="p-3 flex flex-wrap items-end gap-3">
          <div><Label>হতে</Label><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-40" /></div>
          <div><Label>পর্যন্ত</Label><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-40" /></div>
          <div className="flex-1" />
          <Dialog open={dlg === "income"} onOpenChange={(o) => setDlg(o ? "income" : null)}>
            <DialogTrigger asChild>
              <Button className="h-9 px-3 border-0 rounded-full text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <TrendingUp className="h-4 w-4 mr-1.5" /> আয় যোগ
              </Button>
            </DialogTrigger>
            <TxnDialog kind="income" cats={effIncomeCats} onSave={(t) => save.mutate({ ...t, txn_type: "income" })} />
          </Dialog>
          <Dialog open={dlg === "expense"} onOpenChange={(o) => setDlg(o ? "expense" : null)}>
            <DialogTrigger asChild>
              <Button className="h-9 px-3 border-0 rounded-full text-white bg-gradient-to-r from-rose-500 via-pink-500 to-orange-500 hover:from-rose-600 hover:via-pink-600 hover:to-orange-600 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <TrendingDown className="h-4 w-4 mr-1.5" /> ব্যয় যোগ
              </Button>
            </DialogTrigger>
            <TxnDialog kind="expense" cats={effExpenseCats} onSave={(t) => save.mutate({ ...t, txn_type: "expense" })} />
          </Dialog>
          <CategoryManager />
          <Button onClick={exportCSV} className="h-9 px-3 border-0 rounded-full text-white bg-gradient-to-r from-indigo-500 via-blue-500 to-sky-500 hover:from-indigo-600 hover:via-blue-600 hover:to-sky-600 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <Download className="h-4 w-4 mr-1.5" /> CSV
          </Button>
          <Button onClick={() => window.print()} className="h-9 px-3 border-0 rounded-full text-white bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-600 hover:via-purple-600 hover:to-fuchsia-600 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <Printer className="h-4 w-4 mr-1.5" /> প্রিন্ট
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-emerald-700"><TrendingUp className="h-4 w-4" /><span className="text-xs font-medium">মোট আয়</span></div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">{money(income)}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-rose-50 to-orange-50 border-rose-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-rose-700"><TrendingDown className="h-4 w-4" /><span className="text-xs font-medium">মোট ব্যয়</span></div>
            <div className="text-2xl font-bold text-rose-700 mt-1">{money(expense)}</div>
          </CardContent>
        </Card>
        <Card className={`bg-gradient-to-br ${net >= 0 ? "from-violet-50 to-fuchsia-50 border-violet-200" : "from-amber-50 to-red-50 border-amber-200"}`}>
          <CardContent className="p-4">
            <div className={`flex items-center gap-2 ${net >= 0 ? "text-violet-700" : "text-amber-700"}`}><Wallet className="h-4 w-4" /><span className="text-xs font-medium">নিট সঞ্চয়</span></div>
            <div className={`text-2xl font-bold mt-1 ${net >= 0 ? "text-violet-700" : "text-amber-700"}`}>{money(net)}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="print:hidden bg-gradient-to-r from-sky-50 via-violet-50 to-rose-50 border border-border/60 rounded-full p-1 h-auto gap-1 shadow-sm">
          <TabsTrigger value="summary" className="rounded-full px-4 py-1.5 text-xs font-medium text-slate-600 data-[state=active]:bg-gradient-to-r data-[state=active]:from-sky-200 data-[state=active]:to-cyan-200 data-[state=active]:text-sky-900 data-[state=active]:shadow-sm transition-all">সামারী</TabsTrigger>
          <TabsTrigger value="income" className="rounded-full px-4 py-1.5 text-xs font-medium text-slate-600 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-200 data-[state=active]:to-teal-200 data-[state=active]:text-emerald-900 data-[state=active]:shadow-sm transition-all">আয়ের বিবরণ</TabsTrigger>
          <TabsTrigger value="expense" className="rounded-full px-4 py-1.5 text-xs font-medium text-slate-600 data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-200 data-[state=active]:to-pink-200 data-[state=active]:text-rose-900 data-[state=active]:shadow-sm transition-all">ব্যয়ের বিবরণ</TabsTrigger>
          <TabsTrigger value="statement" className="rounded-full px-4 py-1.5 text-xs font-medium text-slate-600 data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-200 data-[state=active]:to-fuchsia-200 data-[state=active]:text-violet-900 data-[state=active]:shadow-sm transition-all">স্টেটমেন্ট</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-4">
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <div className="px-4 py-2 font-semibold border-b">খাত অনুযায়ী সারসংক্ষেপ</div>
              <Table>
                <TableHeader><TableRow><TableHead>খাত</TableHead><TableHead className="text-right">আয়</TableHead><TableHead className="text-right">ব্যয়</TableHead><TableHead className="text-right">নিট</TableHead></TableRow></TableHeader>
                <TableBody>
                  {byCategory.map((r) => (
                    <TableRow key={r.cat}>
                      <TableCell>{r.cat}</TableCell>
                      <TableCell className="text-right text-emerald-700">{money(r.income)}</TableCell>
                      <TableCell className="text-right text-rose-700">{money(r.expense)}</TableCell>
                      <TableCell className="text-right font-semibold">{money(r.income - r.expense)}</TableCell>
                    </TableRow>
                  ))}
                  {byCategory.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">কোনো তথ্য নেই</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <div className="px-4 py-2 font-semibold border-b">মাস অনুযায়ী</div>
              <Table>
                <TableHeader><TableRow><TableHead>মাস</TableHead><TableHead className="text-right">আয়</TableHead><TableHead className="text-right">ব্যয়</TableHead><TableHead className="text-right">সঞ্চয়</TableHead></TableRow></TableHeader>
                <TableBody>
                  {byMonth.map((r) => (
                    <TableRow key={r.m}>
                      <TableCell>{r.m}</TableCell>
                      <TableCell className="text-right text-emerald-700">{money(r.income)}</TableCell>
                      <TableCell className="text-right text-rose-700">{money(r.expense)}</TableCell>
                      <TableCell className={`text-right font-semibold ${r.net >= 0 ? "text-violet-700" : "text-amber-700"}`}>{money(r.net)}</TableCell>
                    </TableRow>
                  ))}
                  {byMonth.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">কোনো তথ্য নেই</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="income">
          <TxnList rows={income_list} kind="income" onDelete={(id) => del.mutate(id)} />
        </TabsContent>
        <TabsContent value="expense">
          <TxnList rows={expense_list} kind="expense" onDelete={(id) => del.mutate(id)} />
        </TabsContent>
        <TabsContent value="statement">
          <Statement rows={list} from={from} to={to} income={income} expense={expense} onDelete={(id) => del.mutate(id)} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TxnList({ rows, kind, onDelete }: { rows: Txn[]; kind: "income" | "expense"; onDelete: (id: string) => void }) {
  const color = kind === "income" ? "text-emerald-700" : "text-rose-700";
  const total = rows.reduce((s, r) => s + Number(r.amount), 0);
  return (
    <Card>
      <CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>খাত</TableHead><TableHead>মন্তব্য</TableHead><TableHead className="text-right">পরিমাণ</TableHead><TableHead className="w-12 print:hidden"></TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.map((t) => (
              <TableRow key={t.id}>
                <TableCell>{t.txn_date}</TableCell>
                <TableCell>{t.category || "—"}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{t.note || "—"}</TableCell>
                <TableCell className={`text-right font-semibold ${color}`}>{money(t.amount)}</TableCell>
                <TableCell className="print:hidden"><Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("মুছবেন?")) onDelete(t.id); }}><Trash2 className="h-3 w-3" /></Button></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">কোনো এন্ট্রি নেই</TableCell></TableRow>}
            {rows.length > 0 && (
              <TableRow className="bg-muted/40 font-semibold">
                <TableCell colSpan={3} className="text-right">মোট</TableCell>
                <TableCell className={`text-right ${color}`}>{money(total)}</TableCell>
                <TableCell className="print:hidden"></TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function Statement({ rows, from, to, income, expense, onDelete }: { rows: Txn[]; from: string; to: string; income: number; expense: number; onDelete: (id: string) => void }) {
  const asc = [...rows].sort((a, b) => a.txn_date.localeCompare(b.txn_date) || a.id.localeCompare(b.id));
  let running = 0;
  return (
    <Card>
      <CardContent className="p-0 overflow-x-auto">
        <div className="px-4 py-3 border-b">
          <div className="font-bold text-lg">ব্যক্তিগত লেনদেন স্টেটমেন্ট</div>
          <div className="text-xs text-muted-foreground">তারিখ: {from} হতে {to}</div>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>বিবরণ</TableHead><TableHead>খাত</TableHead><TableHead className="text-right">আয়</TableHead><TableHead className="text-right">ব্যয়</TableHead><TableHead className="text-right">ব্যালেন্স</TableHead><TableHead className="w-12 print:hidden"></TableHead></TableRow></TableHeader>
          <TableBody>
            {asc.map((t) => {
              const inc = t.txn_type === "income" ? Number(t.amount) : 0;
              const exp = t.txn_type === "expense" ? Number(t.amount) : 0;
              running += inc - exp;
              return (
                <TableRow key={t.id}>
                  <TableCell className="whitespace-nowrap">{t.txn_date}</TableCell>
                  <TableCell className="text-sm">{t.note || "—"}</TableCell>
                  <TableCell className="text-sm">{t.category || "—"}</TableCell>
                  <TableCell className="text-right text-emerald-700">{inc ? money(inc) : "—"}</TableCell>
                  <TableCell className="text-right text-rose-700">{exp ? money(exp) : "—"}</TableCell>
                  <TableCell className={`text-right font-semibold ${running >= 0 ? "text-violet-700" : "text-amber-700"}`}>{money(running)}</TableCell>
                  <TableCell className="print:hidden"><Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("মুছবেন?")) onDelete(t.id); }}><Trash2 className="h-3 w-3" /></Button></TableCell>
                </TableRow>
              );
            })}
            {asc.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">কোনো লেনদেন নেই</TableCell></TableRow>}
            {asc.length > 0 && (
              <TableRow className="bg-muted/40 font-bold">
                <TableCell colSpan={3} className="text-right">সর্বমোট</TableCell>
                <TableCell className="text-right text-emerald-700">{money(income)}</TableCell>
                <TableCell className="text-right text-rose-700">{money(expense)}</TableCell>
                <TableCell className={`text-right ${income - expense >= 0 ? "text-violet-700" : "text-amber-700"}`}>{money(income - expense)}</TableCell>
                <TableCell className="print:hidden"></TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function TxnDialog({ kind, cats, onSave }: { kind: "income" | "expense"; cats: string[]; onSave: (t: Partial<Txn>) => void }) {
  const [f, setF] = useState<Partial<Txn>>({ amount: 0, txn_date: todayISO(), category: "", note: "" });
  const [customMode, setCustomMode] = useState(false);
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{kind === "income" ? "আয়" : "ব্যয়"} যোগ করুন</DialogTitle></DialogHeader>
      <div className="grid gap-3">
        <div><Label>তারিখ</Label><Input type="date" value={f.txn_date ?? ""} onChange={(e) => setF({ ...f, txn_date: e.target.value })} /></div>
        <div><Label>পরিমাণ (৳)</Label><Input type="number" value={f.amount ?? 0} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></div>
        <div>
          <Label>খাত</Label>
          {customMode ? (
            <div className="flex gap-2">
              <Input value={f.category ?? ""} onChange={(e) => setF({ ...f, category: e.target.value })} placeholder="নতুন খাতের নাম" autoFocus />
              <Button type="button" variant="ghost" size="sm" onClick={() => { setCustomMode(false); setF({ ...f, category: "" }); }}><X className="h-4 w-4" /></Button>
            </div>
          ) : (
            <Select
              value={f.category || undefined}
              onValueChange={(v) => { if (v === "__custom__") { setCustomMode(true); setF({ ...f, category: "" }); } else setF({ ...f, category: v }); }}
            >
              <SelectTrigger><SelectValue placeholder="খাত নির্বাচন করুন" /></SelectTrigger>
              <SelectContent>
                {cats.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                <SelectItem value="__custom__" className="text-primary font-medium">+ কাস্টম খাত লিখুন</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
        <div><Label>মন্তব্য</Label><Input value={f.note ?? ""} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="বিস্তারিত বিবরণ" /></div>
      </div>
      <DialogFooter><Button onClick={() => onSave(f)} disabled={!f.amount}><Plus className="h-4 w-4 mr-1" /> সংরক্ষণ</Button></DialogFooter>
    </DialogContent>
  );
}

function CategoryManager() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"income" | "expense">("income");
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const cats = useQuery({
    queryKey: ["finance-categories"],
    queryFn: () => data.list<Cat>("finance_categories", { orderBy: { col: "name", dir: "asc" } }),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["finance-categories"] });

  const add = useMutation({
    mutationFn: async () => {
      const name = newName.trim();
      if (!name) throw new Error("নাম দিন");
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      await data.insert("finance_categories", { user_id: uid, kind, name });
    },
    onSuccess: () => { invalidate(); setNewName(""); toast.success("যোগ হয়েছে"); },
    onError: (e: Error) => toast.error(e.message.includes("duplicate") ? "এই নামে খাত আছে" : e.message),
  });
  const upd = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      await data.update("finance_categories", id, { name: name.trim() });
    },
    onSuccess: () => { invalidate(); setEditId(null); toast.success("সম্পাদিত"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => data.remove("finance_categories", id),
    onSuccess: () => { invalidate(); toast.success("মুছে ফেলা হয়েছে"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = (cats.data ?? []).filter((c) => c.kind === kind);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-9 px-3 border-0 rounded-full text-white bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"><Tags className="h-4 w-4 mr-1.5" /> খাত ব্যবস্থাপনা</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>খাত (ক্যাটাগরি) ব্যবস্থাপনা</DialogTitle></DialogHeader>
        <Tabs value={kind} onValueChange={(v) => setKind(v as "income" | "expense")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="income"><TrendingUp className="h-3 w-3 mr-1 text-emerald-600" /> আয়ের খাত</TabsTrigger>
            <TabsTrigger value="expense"><TrendingDown className="h-3 w-3 mr-1 text-rose-600" /> ব্যয়ের খাত</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex gap-2">
          <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={kind === "income" ? "যেমন: ওষুধ বিক্রি" : "যেমন: বাসা ভাড়া"} onKeyDown={(e) => { if (e.key === "Enter") add.mutate(); }} />
          <Button onClick={() => add.mutate()} disabled={!newName.trim()}><Plus className="h-4 w-4" /></Button>
        </div>
        <div className="max-h-80 overflow-y-auto border rounded-md">
          <Table>
            <TableHeader><TableRow><TableHead>নাম</TableHead><TableHead className="w-28 text-right">কাজ</TableHead></TableRow></TableHeader>
            <TableBody>
              {list.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    {editId === c.id ? (
                      <Input value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") upd.mutate({ id: c.id, name: editName }); }} autoFocus />
                    ) : (
                      c.name
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {editId === c.id ? (
                      <div className="flex gap-1 justify-end">
                        <Button size="sm" variant="ghost" onClick={() => upd.mutate({ id: c.id, name: editName })}><Check className="h-3 w-3 text-emerald-600" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditId(null)}><X className="h-3 w-3" /></Button>
                      </div>
                    ) : (
                      <div className="flex gap-1 justify-end">
                        <Button size="sm" variant="ghost" onClick={() => { setEditId(c.id); setEditName(c.name); }}><Pencil className="h-3 w-3" /></Button>
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm(`"${c.name}" মুছবেন?`)) del.mutate(c.id); }}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {list.length === 0 && <TableRow><TableCell colSpan={2} className="text-center py-6 text-muted-foreground text-sm">কোনো খাত নেই — উপরে যোগ করুন</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
