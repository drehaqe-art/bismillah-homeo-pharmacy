import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Package, Layers } from "lucide-react";
import { toast } from "sonner";
import { bn, money } from "@/lib/pharmacy-utils";

export const Route = createFileRoute("/_authenticated/pharmacy/medicines")({
  head: () => ({ meta: [{ title: "ঔষধ ও ব্যাচ" }] }),
  component: Medicines,
});

type Med = { id: string; name: string; generic_name: string | null; company: string | null; unit: string | null; low_stock_threshold: number; description: string | null };
type Batch = { id: string; medicine_id: string; batch_no: string | null; expiry_date: string | null; purchase_price: number; selling_price: number; stock: number };

function Medicines() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [medOpen, setMedOpen] = useState(false);
  const [editMed, setEditMed] = useState<Med | null>(null);
  const [batchFor, setBatchFor] = useState<Med | null>(null);
  const [batchOpen, setBatchOpen] = useState(false);
  const [editBatch, setEditBatch] = useState<Batch | null>(null);
  const [adjFor, setAdjFor] = useState<Batch | null>(null);

  const meds = useQuery({
    queryKey: ["meds"],
    queryFn: () => data.list<Med>("medicines", { orderBy: { col: "name", dir: "asc" } }),
  });
  const batches = useQuery({
    queryKey: ["batches"],
    queryFn: () => data.list<Batch>("medicine_batches", { orderBy: { col: "expiry_date", dir: "asc" } }),
  });

  const filtered = (meds.data ?? []).filter((m) => !q || m.name.toLowerCase().includes(q.toLowerCase()) || m.generic_name?.toLowerCase().includes(q.toLowerCase()));

  const saveMed = useMutation({
    mutationFn: async (m: Partial<Med>) => {
      const uid = await data.currentUserId();
      if (!uid) throw new Error("Not logged in");
      const payload = { ...m, user_id: uid };
      if (m.id) await data.update<Med>("medicines", m.id, payload);
      else await data.insert<Med>("medicines", payload);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meds"] }); toast.success("সংরক্ষিত"); setMedOpen(false); setEditMed(null); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delMed = useMutation({
    mutationFn: async (id: string) => {
      const meds = (batches.data ?? []).filter((b) => b.medicine_id === id).map((b) => b.id);
      if (meds.length) {
        // Check if any batch is referenced by sales/purchases
        const [saleRefs, purRefs] = await Promise.all([
          data.list<{ id: string }>("sale_items", { filter: {} }).then((rows) => rows.filter((r) => meds.includes((r as unknown as { batch_id: string }).batch_id))),
          data.list<{ id: string }>("purchase_items", { filter: {} }).then((rows) => rows.filter((r) => meds.includes((r as unknown as { batch_id: string }).batch_id))),
        ]);
        if (saleRefs.length || purRefs.length) {
          throw new Error("এই ঔষধের ব্যাচ বিক্রয়/ক্রয়ে ব্যবহৃত হয়েছে — মুছে ফেলা যাবে না");
        }
        // Delete batches first (stock_adjustments cascade)
        for (const bid of meds) await data.remove("medicine_batches", bid);
      }
      await data.remove("medicines", id);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meds"] }); qc.invalidateQueries({ queryKey: ["batches"] }); toast.success("মুছে ফেলা হয়েছে"); },
    onError: (e: Error) => toast.error(e.message || "মুছতে ব্যর্থ"),
  });
  const saveBatch = useMutation({
    mutationFn: async (b: Partial<Batch> & { medicine_id: string }) => {
      const uid = await data.currentUserId();
      if (!uid) throw new Error("Not logged in");
      const payload = { ...b, user_id: uid };
      if (b.id) {
        const { stock: _drop, ...rest } = payload; void _drop;
        await data.update<Batch>("medicine_batches", b.id, rest);
      } else {
        await data.insert<Batch>("medicine_batches", payload);
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["batches"] }); toast.success("সংরক্ষিত"); setBatchOpen(false); setEditBatch(null); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delBatch = useMutation({
    mutationFn: (id: string) => data.remove("medicine_batches", id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["batches"] }); toast.success("মুছে ফেলা হয়েছে"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const adjust = useMutation({
    mutationFn: async (vars: { batch_id: string; delta: number; reason: string }) => {
      const uid = await data.currentUserId();
      if (!uid) throw new Error("Not logged in");
      await data.insert("stock_adjustments", { ...vars, user_id: uid });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["batches"] }); toast.success("স্টক সমন্বয় হয়েছে"); setAdjFor(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const batchesFor = (medId: string) => (batches.data ?? []).filter((b) => b.medicine_id === medId);
  const stockOf = (medId: string) => batchesFor(medId).reduce((s, b) => s + Number(b.stock), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <Input placeholder="ঔষধ খুঁজুন..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        <div className="flex-1" />
        <Dialog open={medOpen} onOpenChange={(o) => { setMedOpen(o); if (!o) setEditMed(null); }}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditMed(null)}><Plus className="h-4 w-4 mr-1" /> নতুন ঔষধ</Button>
          </DialogTrigger>
          <MedDialog initial={editMed} onSave={(m) => saveMed.mutate(m)} />
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>নাম</TableHead>
                <TableHead>জেনেরিক</TableHead>
                <TableHead>কোম্পানি</TableHead>
                <TableHead className="text-right">স্টক</TableHead>
                <TableHead className="text-right">সীমা</TableHead>
                <TableHead className="text-right">কার্য</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => {
                const total = stockOf(m.id);
                const low = total <= m.low_stock_threshold;
                return (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{m.generic_name || "—"}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{m.company || "—"}</TableCell>
                    <TableCell className={`text-right font-semibold ${low ? "text-orange-600" : ""}`}>{bn(total)} {m.unit}</TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">{bn(m.low_stock_threshold)}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => { setBatchFor(m); }}><Layers className="h-4 w-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => { setEditMed(m); setMedOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("নিশ্চিত?")) delMed.mutate(m.id); }}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">কোনো ঔষধ নেই</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!batchFor} onOpenChange={(o) => !o && setBatchFor(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle><Package className="h-4 w-4 inline mr-1" /> {batchFor?.name} — ব্যাচসমূহ</DialogTitle></DialogHeader>
          <div className="flex justify-end mb-2"><Button size="sm" onClick={() => { setEditBatch(null); setBatchOpen(true); }}><Plus className="h-3 w-3 mr-1" /> নতুন ব্যাচ</Button></div>
          <div className="max-h-[60vh] overflow-auto">
            <Table>
              <TableHeader><TableRow><TableHead>ব্যাচ নং</TableHead><TableHead>মেয়াদ</TableHead><TableHead className="text-right">ক্রয়</TableHead><TableHead className="text-right">বিক্রয়</TableHead><TableHead className="text-right">স্টক</TableHead><TableHead></TableHead></TableRow></TableHeader>
              <TableBody>
                {batchFor && batchesFor(batchFor.id).map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>{b.batch_no || "—"}</TableCell>
                    <TableCell>{b.expiry_date || "—"}</TableCell>
                    <TableCell className="text-right">{money(b.purchase_price)}</TableCell>
                    <TableCell className="text-right">{money(b.selling_price)}</TableCell>
                    <TableCell className="text-right font-semibold">{bn(b.stock)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" onClick={() => setAdjFor(b)}>সমন্বয়</Button>
                      <Button size="sm" variant="ghost" onClick={() => { setEditBatch(b); setBatchOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("মুছবেন?")) delBatch.mutate(b.id); }}><Trash2 className="h-3 w-3" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {batchFor && batchesFor(batchFor.id).length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-4 text-muted-foreground">কোনো ব্যাচ নেই</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={batchOpen} onOpenChange={(o) => { setBatchOpen(o); if (!o) setEditBatch(null); }}>
        <BatchDialog initial={editBatch} medicineId={batchFor?.id} onSave={(b) => batchFor && saveBatch.mutate({ ...b, medicine_id: batchFor.id })} />
      </Dialog>

      <Dialog open={!!adjFor} onOpenChange={(o) => !o && setAdjFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>স্টক সমন্বয় — বর্তমান: {bn(adjFor?.stock ?? 0)}</DialogTitle></DialogHeader>
          {adjFor && <AdjForm onSubmit={(delta, reason) => adjust.mutate({ batch_id: adjFor.id, delta, reason })} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MedDialog({ initial, onSave }: { initial: Med | null; onSave: (m: Partial<Med>) => void }) {
  const [f, setF] = useState<Partial<Med>>(initial ?? { name: "", low_stock_threshold: 10, unit: "piece" });
  const qc = useQueryClient();
  const allMeds = qc.getQueryData<Med[]>(["meds"]) ?? [];
  const nameOptions = Array.from(new Set(allMeds.map((m) => m.name).filter(Boolean))).sort();
  const genericOptions = Array.from(new Set(allMeds.map((m) => m.generic_name).filter((v): v is string => !!v))).sort();
  const companyOptions = Array.from(new Set(allMeds.map((m) => m.company).filter((v): v is string => !!v))).sort();
  const unitOptions = Array.from(new Set(allMeds.map((m) => m.unit).filter((v): v is string => !!v))).sort();
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{initial ? "ঔষধ এডিট" : "নতুন ঔষধ"}</DialogTitle></DialogHeader>
      <div className="grid gap-3">
        <div>
          <Label>নাম *</Label>
          <Input list="med-name-options" value={f.name ?? ""} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <datalist id="med-name-options">{nameOptions.map((n) => <option key={n} value={n} />)}</datalist>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>জেনেরিক</Label>
            <Input list="med-generic-options" value={f.generic_name ?? ""} onChange={(e) => setF({ ...f, generic_name: e.target.value })} />
            <datalist id="med-generic-options">{genericOptions.map((n) => <option key={n} value={n} />)}</datalist>
          </div>
          <div>
            <Label>কোম্পানি</Label>
            <Input list="med-company-options" value={f.company ?? ""} onChange={(e) => setF({ ...f, company: e.target.value })} />
            <datalist id="med-company-options">{companyOptions.map((n) => <option key={n} value={n} />)}</datalist>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>একক</Label>
            <Input list="med-unit-options" value={f.unit ?? ""} onChange={(e) => setF({ ...f, unit: e.target.value })} placeholder="piece / bottle / ml" />
            <datalist id="med-unit-options">{unitOptions.map((n) => <option key={n} value={n} />)}</datalist>
          </div>
          <div><Label>লো-স্টক সীমা</Label><Input type="number" value={f.low_stock_threshold ?? 10} onChange={(e) => setF({ ...f, low_stock_threshold: Number(e.target.value) })} /></div>
        </div>
      </div>
      <DialogFooter><Button onClick={() => onSave({ ...initial, ...f })} disabled={!f.name}>সংরক্ষণ</Button></DialogFooter>
    </DialogContent>
  );
}

function BatchDialog({ initial, medicineId, onSave }: { initial: Batch | null; medicineId: string | undefined; onSave: (b: Partial<Batch>) => void }) {
  const [f, setF] = useState<Partial<Batch>>(initial ?? { purchase_price: 0, selling_price: 0, stock: 0 });
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{initial ? "ব্যাচ এডিট" : "নতুন ব্যাচ"}</DialogTitle></DialogHeader>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div><Label>ব্যাচ নম্বর</Label><Input value={f.batch_no ?? ""} onChange={(e) => setF({ ...f, batch_no: e.target.value })} /></div>
          <div><Label>মেয়াদ</Label><Input type="date" value={f.expiry_date ?? ""} onChange={(e) => setF({ ...f, expiry_date: e.target.value })} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>ক্রয়মূল্য</Label><Input type="number" step="0.01" value={f.purchase_price ?? 0} onChange={(e) => setF({ ...f, purchase_price: Number(e.target.value) })} /></div>
          <div><Label>বিক্রয়মূল্য</Label><Input type="number" step="0.01" value={f.selling_price ?? 0} onChange={(e) => setF({ ...f, selling_price: Number(e.target.value) })} /></div>
        </div>
        {!initial && <div><Label>প্রাথমিক স্টক</Label><Input type="number" value={f.stock ?? 0} onChange={(e) => setF({ ...f, stock: Number(e.target.value) })} /></div>}
      </div>
      <DialogFooter><Button onClick={() => onSave({ ...initial, ...f, medicine_id: medicineId })} disabled={!medicineId}>সংরক্ষণ</Button></DialogFooter>
    </DialogContent>
  );
}

function AdjForm({ onSubmit }: { onSubmit: (delta: number, reason: string) => void }) {
  const [delta, setDelta] = useState(0);
  const [reason, setReason] = useState("");
  return (
    <div className="space-y-3">
      <div><Label>পরিমাণ (+/-)</Label><Input type="number" value={delta} onChange={(e) => setDelta(Number(e.target.value))} placeholder="যেমন: -2 বা 5" /></div>
      <div><Label>কারণ</Label><Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="ক্ষতি / ফিরিয়ে দেওয়া / সংশোধন" /></div>
      <Button onClick={() => onSubmit(delta, reason)} disabled={!delta}>প্রয়োগ করুন</Button>
    </div>
  );
}
