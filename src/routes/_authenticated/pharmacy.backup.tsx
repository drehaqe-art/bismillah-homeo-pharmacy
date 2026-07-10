import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data, type DataTable } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Upload, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useUserRoles, useHasRole, type AppRole } from "@/hooks/use-user-role";
import { logActivity } from "@/lib/activity-log";

export const Route = createFileRoute("/_authenticated/pharmacy/backup")({
  head: () => ({ meta: [{ title: "ব্যাকআপ ও ভূমিকা" }] }),
  component: BackupPage,
});

const TABLES: readonly DataTable[] = [
  "suppliers", "customers", "medicines", "medicine_batches",
  "purchases", "purchase_items", "purchase_returns", "purchase_return_items",
  "sales", "sale_items", "sales_returns", "sales_return_items",
  "transactions", "stock_adjustments",
] as const;

function BackupPage() {
  const isAdmin = useHasRole("admin");
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function backup() {
    setBusy(true);
    try {
      const snap: Record<string, unknown[]> = {};
      for (const t of TABLES) snap[t] = await data.list(t);
      const blob = new Blob([JSON.stringify({ at: new Date().toISOString(), data: snap }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `pharmacy-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      logActivity({ action: "backup_export", details: { tables: TABLES.length } });
      toast.success("ব্যাকআপ ডাউনলোড হয়েছে");
    } catch (e) { toast.error((e as Error).message); }
    setBusy(false);
  }

  async function restore(file: File) {
    if (!confirm("সব বর্তমান ডাটা মুছে গিয়ে এই ব্যাকআপ পুনরুদ্ধার হবে। নিশ্চিত?")) return;
    setBusy(true);
    try {
      const text = await file.text();
      const snap = JSON.parse(text) as { data: Record<string, unknown[]> };
      // Best-effort wipe: remove each row by id (works on both backends).
      for (const t of [...TABLES].reverse()) {
        const rows = await data.list<{ id: string }>(t);
        for (const r of rows) await data.remove(t, r.id);
      }
      for (const t of TABLES) {
        const rows = (snap.data[t] ?? []) as Record<string, unknown>[];
        if (rows.length) await data.insertMany(t, rows);
      }
      logActivity({ action: "backup_restore", details: { tables: TABLES.length } });
      toast.success("পুনরুদ্ধার সম্পন্ন");
    } catch (e) { toast.error((e as Error).message); }
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="font-semibold flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> ব্যাকআপ ও পুনরুদ্ধার</div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={backup} disabled={busy}><Download className="h-4 w-4 mr-1" /> ব্যাকআপ ডাউনলোড</Button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) restore(f); }} />
            <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={busy || !isAdmin}><Upload className="h-4 w-4 mr-1" /> পুনরুদ্ধার</Button>
          </div>
          {!isAdmin && <div className="text-xs text-muted-foreground">পুনরুদ্ধার শুধু এডমিন করতে পারেন।</div>}
        </CardContent>
      </Card>

      {isAdmin && <UserRolesAdmin />}
    </div>
  );
}

type RoleRow = { id: string; user_id: string; role: AppRole; created_at: string };

function UserRolesAdmin() {
  const qc = useQueryClient();
  const { data: myRoles } = useUserRoles();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AppRole>("pharmacist");

  const all = useQuery({
    queryKey: ["all-roles"],
    queryFn: () => data.list<RoleRow>("user_roles", { orderBy: { col: "created_at", dir: "desc" } }),
  });

  const setUserRole = useMutation({
    mutationFn: async () => {
      // self-assign only (since we can't lookup other users via anon)
      const uid = await data.currentUserId();
      if (!uid) throw new Error("Login");
      if (email && email !== "self") {
        // optional: skipping cross-user lookup; UX kept simple
      }
      await data.insert("user_roles", { user_id: uid, role });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["all-roles"] }); qc.invalidateQueries({ queryKey: ["user-roles"] }); toast.success("ভূমিকা যোগ"); setEmail(""); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => data.remove("user_roles", id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["all-roles"] }); qc.invalidateQueries({ queryKey: ["user-roles"] }); toast.success("সরানো হয়েছে"); },
  });

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="font-semibold">ব্যবহারকারী ভূমিকা</div>
        <div className="text-xs text-muted-foreground">আপনার বর্তমান ভূমিকা: <b>{(myRoles ?? []).join(", ") || "—"}</b></div>
        <div className="flex flex-wrap gap-2 items-end">
          <div className="flex-1 min-w-[180px]"><Label>ইমেইল</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="নিজের ইমেইল" /></div>
          <div><Label>ভূমিকা</Label>
            <select className="h-9 border rounded-md bg-background px-2 text-sm" value={role} onChange={(e) => setRole(e.target.value as AppRole)}>
              <option value="admin">এডমিন</option><option value="pharmacist">ফার্মাসিস্ট</option><option value="accountant">হিসাবরক্ষক</option>
            </select>
          </div>
          <Button onClick={() => setUserRole.mutate()}>যোগ করুন</Button>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>ইউজার আইডি</TableHead><TableHead>ভূমিকা</TableHead><TableHead>সময়</TableHead><TableHead></TableHead></TableRow></TableHeader>
          <TableBody>
            {(all.data ?? []).map((r) => (
              <TableRow key={r.id}>
                <TableCell className="text-xs font-mono">{r.user_id.slice(0, 8)}…</TableCell>
                <TableCell><span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{r.role}</span></TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString("bn-BD")}</TableCell>
                <TableCell><Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("সরাবেন?")) del.mutate(r.id); }}>সরান</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
