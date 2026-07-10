import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import { money, todayISO } from "@/lib/pharmacy-utils";

export const Route = createFileRoute("/_authenticated/pharmacy/accounts")({
  head: () => ({ meta: [{ title: "আয় ও ব্যয়" }] }),
  component: Accounts,
});

type Txn = { id: string; txn_type: string; category: string | null; amount: number; txn_date: string; note: string | null };

function Accounts() {
  const qc = useQueryClient();
  const [from, setFrom] = useState(todayISO().slice(0, 8) + "01");
  const [to, setTo] = useState(todayISO());
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<"income" | "expense">("income");

  const txns = useQuery({
    queryKey: ["txns", from, to],
    queryFn: async () => {
      const rows = await data.list<Txn & { ref_table: string | null }>("transactions", {
        gte: { txn_date: from }, lte: { txn_date: to },
        orderBy: { col: "txn_date", dir: "desc" },
      });
      return rows.filter((r) => r.ref_table !== "personal_finance");
    },
  });

  const save = useMutation({
    mutationFn: async (t: Partial<Txn>) => {
      const uid = await data.currentUserId(); if (!uid) throw new Error("Login");
      await data.insert("transactions", { ...t, user_id: uid });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["txns"] }); toast.success("সংরক্ষিত"); setOpen(false); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => data.remove("transactions", id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["txns"] }); toast.success("মুছে ফেলা হয়েছে"); },
  });

  const list = txns.data ?? [];
  const income = list.filter((t) => t.txn_type === "income" || t.txn_type === "sale_receipt").reduce((s, t) => s + Number(t.amount), 0);
  const expense = list.filter((t) => t.txn_type === "expense" || t.txn_type === "purchase_payment").reduce((s, t) => s + Number(t.amount), 0);

  const typeLabel = (t: string) => ({ income: "আয়", expense: "ব্যয়", sale_receipt: "বিক্রয় আদায়", purchase_payment: "ক্রয় পরিশোধ", sale_refund: "বিক্রয় ফেরত", purchase_refund: "ক্রয় ফেরত" }[t] ?? t);
  const isIncome = (t: string) => t === "income" || t === "sale_receipt";

  return (
    <div className="space-y-4 max-w-6xl mx-auto w-full">
      <Card className="w-full"><CardContent className="p-3 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1"><Label className="text-xs">হতে</Label><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-40 text-sm" /></div>
        <div className="flex flex-col gap-1"><Label className="text-xs">পর্যন্ত</Label><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-40 text-sm" /></div>
        <div className="flex-1" />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button variant="outline" className="h-9" onClick={() => setType("income")}><TrendingUp className="h-4 w-4 mr-1 text-emerald-600" /> আয় যোগ</Button></DialogTrigger>
          <TxnDialog type={type} onSave={(t) => save.mutate({ ...t, txn_type: type })} />
        </Dialog>
        <Dialog>
          <DialogTrigger asChild><Button variant="outline" className="h-9" onClick={() => { setType("expense"); setOpen(true); }}><TrendingDown className="h-4 w-4 mr-1 text-rose-600" /> ব্যয় যোগ</Button></DialogTrigger>
        </Dialog>
      </CardContent></Card>

      <div className="grid grid-cols-3 gap-3 w-full">
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50"><CardContent className="p-3"><div className="text-xs">মোট আয়</div><div className="text-xl font-bold text-emerald-700">{money(income)}</div></CardContent></Card>
        <Card className="bg-gradient-to-br from-rose-50 to-orange-50"><CardContent className="p-3"><div className="text-xs">মোট ব্যয়</div><div className="text-xl font-bold text-rose-700">{money(expense)}</div></CardContent></Card>
        <Card className="bg-gradient-to-br from-violet-50 to-fuchsia-50"><CardContent className="p-3"><div className="text-xs">নিট লাভ</div><div className="text-xl font-bold text-violet-700">{money(income - expense)}</div></CardContent></Card>
      </div>

      <Card className="w-full">
        <CardContent className="p-0 overflow-x-auto">
          <Table className="text-xs">
            <TableHeader><TableRow>
              <TableHead className="h-8 px-2 w-24">তারিখ</TableHead>
              <TableHead className="h-8 px-2 w-24">ধরন</TableHead>
              <TableHead className="h-8 px-2 w-28">খাত</TableHead>
              <TableHead className="h-8 px-2">মন্তব্য</TableHead>
              <TableHead className="h-8 px-2 text-right w-24">পরিমাণ</TableHead>
              <TableHead className="h-8 px-2 w-10"></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {list.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="px-2 py-1.5 whitespace-nowrap">{t.txn_date}</TableCell>
                  <TableCell className="px-2 py-1.5"><span className={`inline-block whitespace-nowrap text-[10px] px-1.5 py-0.5 rounded-full ${isIncome(t.txn_type) ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{typeLabel(t.txn_type)}</span></TableCell>
                  <TableCell className="px-2 py-1.5 truncate max-w-[7rem]">{t.category || "—"}</TableCell>
                  <TableCell className="px-2 py-1.5 text-muted-foreground truncate max-w-[14rem]">{t.note || "—"}</TableCell>
                  <TableCell className={`px-2 py-1.5 text-right font-semibold whitespace-nowrap ${isIncome(t.txn_type) ? "text-emerald-700" : "text-rose-700"}`}>{money(t.amount)}</TableCell>
                  <TableCell className="px-1 py-1.5"><Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive" onClick={() => { if (confirm("মুছবেন?")) del.mutate(t.id); }}><Trash2 className="h-3 w-3" /></Button></TableCell>
                </TableRow>
              ))}
              {list.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-6 text-muted-foreground">কোনো লেনদেন নেই</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function TxnDialog({ type, onSave }: { type: "income" | "expense"; onSave: (t: Partial<Txn>) => void }) {
  const [f, setF] = useState<Partial<Txn>>({ amount: 0, txn_date: todayISO(), category: "", note: "" });
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{type === "income" ? "আয়" : "ব্যয়"} যোগ করুন</DialogTitle></DialogHeader>
      <div className="grid gap-3">
        <div><Label>তারিখ</Label><Input type="date" value={f.txn_date ?? ""} onChange={(e) => setF({ ...f, txn_date: e.target.value })} /></div>
        <div><Label>পরিমাণ</Label><Input type="number" value={f.amount ?? 0} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></div>
        <div><Label>খাত</Label><Input value={f.category ?? ""} onChange={(e) => setF({ ...f, category: e.target.value })} placeholder={type === "income" ? "পরামর্শ ফি / অন্যান্য" : "ভাড়া / বিদ্যুৎ / বেতন"} /></div>
        <div><Label>মন্তব্য</Label><Input value={f.note ?? ""} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
      </div>
      <DialogFooter><Button onClick={() => onSave(f)} disabled={!f.amount}>সংরক্ষণ</Button></DialogFooter>
    </DialogContent>
  );
}
