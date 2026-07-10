import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Users, Search, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";
import { money } from "@/lib/pharmacy-utils";

export const Route = createFileRoute("/_authenticated/pharmacy/customers")({
  head: () => ({ meta: [{ title: "ক্রেতা" }] }),
  component: Customers,
});

type Customer = { id: string; name: string; phone: string | null; address: string | null; opening_due: number };
type SaleRow = { customer_id: string | null; total: number; paid: number; due: number };

function Customers() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Customer | null>(null);

  const customers = useQuery({
    queryKey: ["customers-full"],
    queryFn: () => data.list<Customer>("customers", { orderBy: { col: "name", dir: "asc" } }),
  });
  const sales = useQuery({
    queryKey: ["customers-sales-agg"],
    queryFn: () => data.list<SaleRow>("sales"),
  });

  const agg = useMemo(() => {
    const m = new Map<string, { total: number; paid: number; due: number; count: number }>();
    (sales.data ?? []).forEach((s) => {
      if (!s.customer_id) return;
      const cur = m.get(s.customer_id) ?? { total: 0, paid: 0, due: 0, count: 0 };
      cur.total += Number(s.total);
      cur.paid += Number(s.paid);
      cur.due += Number(s.due);
      cur.count++;
      m.set(s.customer_id, cur);
    });
    return m;
  }, [sales.data]);

  const filtered = (customers.data ?? []).filter((c) =>
    !q || c.name.toLowerCase().includes(q.toLowerCase()) || (c.phone ?? "").includes(q)
  );

  const del = useMutation({
    mutationFn: (id: string) => data.remove("customers", id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["customers-full"] }); qc.invalidateQueries({ queryKey: ["customers-mini"] }); toast.success("মুছে ফেলা হয়েছে"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="নাম বা ফোন দিয়ে খুঁজুন" value={q} onChange={(e) => setQ(e.target.value)} className="pl-8" />
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEdit(null); }}>
          <DialogTrigger asChild>
            <Button onClick={() => setEdit(null)}><Plus className="h-4 w-4 mr-1" /> নতুন ক্রেতা</Button>
          </DialogTrigger>
          <CustomerForm edit={edit} onDone={() => { setOpen(false); setEdit(null); qc.invalidateQueries({ queryKey: ["customers-full"] }); qc.invalidateQueries({ queryKey: ["customers-mini"] }); }} />
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>নাম</TableHead>
                <TableHead>যোগাযোগ</TableHead>
                <TableHead className="text-right">ইনভয়েস</TableHead>
                <TableHead className="text-right">মোট কেনা</TableHead>
                <TableHead className="text-right">পরিশোধিত</TableHead>
                <TableHead className="text-right">বকেয়া</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => {
                const a = agg.get(c.id) ?? { total: 0, paid: 0, due: 0, count: 0 };
                const totalDue = Number(c.opening_due) + a.due;
                return (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div className="font-medium flex items-center gap-2"><Users className="h-3.5 w-3.5 text-muted-foreground" />{c.name}</div>
                      {c.address && <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="h-3 w-3" />{c.address}</div>}
                    </TableCell>
                    <TableCell>{c.phone ? <span className="inline-flex items-center gap-1 text-sm"><Phone className="h-3 w-3" />{c.phone}</span> : "—"}</TableCell>
                    <TableCell className="text-right">{a.count}</TableCell>
                    <TableCell className="text-right">{money(a.total)}</TableCell>
                    <TableCell className="text-right text-emerald-700">{money(a.paid)}</TableCell>
                    <TableCell className={`text-right font-semibold ${totalDue > 0 ? "text-rose-600" : "text-muted-foreground"}`}>{money(totalDue)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="icon" variant="ghost" onClick={() => { setEdit(c); setOpen(true); }}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => { if (confirm("মুছবেন?")) del.mutate(c.id); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">কোনো ক্রেতা নেই</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function CustomerForm({ edit, onDone }: { edit: Customer | null; onDone: () => void }) {
  const [name, setName] = useState(edit?.name ?? "");
  const [phone, setPhone] = useState(edit?.phone ?? "");
  const [address, setAddress] = useState(edit?.address ?? "");
  const [openingDue, setOpeningDue] = useState(edit?.opening_due ?? 0);

  const save = useMutation({
    mutationFn: async () => {
      const uid = await data.currentUserId();
      if (!uid) throw new Error("Login");
      const payload = { user_id: uid, name, phone: phone || null, address: address || null, opening_due: Number(openingDue) || 0 };
      if (edit) await data.update<Customer>("customers", edit.id, payload);
      else await data.insert<Customer>("customers", payload);
    },
    onSuccess: () => { toast.success("সংরক্ষিত"); onDone(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{edit ? "ক্রেতা সম্পাদনা" : "নতুন ক্রেতা"}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div><Label>নাম *</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>ফোন</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div><Label>প্রারম্ভিক বকেয়া</Label><Input type="number" value={openingDue} onChange={(e) => setOpeningDue(Number(e.target.value))} /></div>
        </div>
        <div><Label>ঠিকানা</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} /></div>
      </div>
      <DialogFooter>
        <Button onClick={() => save.mutate()} disabled={!name}>সংরক্ষণ</Button>
      </DialogFooter>
    </DialogContent>
  );
}
