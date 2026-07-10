import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  listAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  type AdminUser,
} from "@/lib/users-admin.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { UserPlus, Pencil, Trash2, Users as UsersIcon, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { useHasRole, useUserRoles, type AppRole } from "@/hooks/use-user-role";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/settings/users")({
  head: () => ({ meta: [{ title: "ব্যবহারকারী ব্যবস্থাপনা" }] }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: UsersAdminPage,
});

const ALL_ROLES: AppRole[] = ["admin", "pharmacist", "accountant"];
const ROLE_LABEL: Record<AppRole, string> = { admin: "এডমিন", pharmacist: "ফার্মাসিস্ট", accountant: "হিসাবরক্ষক" };

function UsersAdminPage() {
  const isAdmin = useHasRole("admin");
  const { isLoading: rolesLoading } = useUserRoles();

  if (rolesLoading) return <div className="p-6 text-sm text-muted-foreground">লোড হচ্ছে…</div>;
  if (!isAdmin) {
    return (
      <div className="p-6">
        <Card><CardContent className="p-6 flex items-center gap-3 text-destructive">
          <ShieldAlert className="h-5 w-5" /> এই পাতা শুধু এডমিনদের জন্য।
        </CardContent></Card>
      </div>
    );
  }
  return <UsersAdminInner />;
}

function UsersAdminInner() {
  const qc = useQueryClient();
  const list = useServerFn(listAdminUsers);
  const create = useServerFn(createAdminUser);
  const update = useServerFn(updateAdminUser);
  const del = useServerFn(deleteAdminUser);

  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => list(),
  });

  const [openNew, setOpenNew] = useState(false);
  const [edit, setEdit] = useState<AdminUser | null>(null);

  const createMut = useMutation({
    mutationFn: (d: { email: string; password: string; display_name?: string; roles: AppRole[] }) =>
      create({ data: d }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success("ইউজার তৈরি হয়েছে"); setOpenNew(false); },
    onError: (e: Error) => toast.error(e.message),
  });
  const updateMut = useMutation({
    mutationFn: (d: { id: string; email?: string; password?: string; display_name?: string; roles?: AppRole[] }) =>
      update({ data: d }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success("আপডেট হয়েছে"); setEdit(null); },
    onError: (e: Error) => toast.error(e.message),
  });
  const deleteMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success("মুছে ফেলা হয়েছে"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold">
            <UsersIcon className="h-4 w-4" /> ব্যবহারকারী ব্যবস্থাপনা
          </div>
          <Dialog open={openNew} onOpenChange={setOpenNew}>
            <DialogTrigger asChild>
              <Button size="sm"><UserPlus className="h-4 w-4 mr-1" /> নতুন ইউজার</Button>
            </DialogTrigger>
            <UserFormDialog
              title="নতুন ইউজার"
              submitLabel="তৈরি করুন"
              requirePassword
              busy={createMut.isPending}
              onSubmit={(v) => createMut.mutate({ email: v.email, password: v.password!, display_name: v.display_name, roles: v.roles })}
            />
          </Dialog>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ইমেইল</TableHead>
                <TableHead>নাম</TableHead>
                <TableHead>ভূমিকা</TableHead>
                <TableHead>সর্বশেষ লগইন</TableHead>
                <TableHead className="text-right">অ্যাকশন</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.isLoading && (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">লোড হচ্ছে…</TableCell></TableRow>
              )}
              {users.error && (
                <TableRow><TableCell colSpan={5} className="text-center text-destructive py-6">{(users.error as Error).message}</TableCell></TableRow>
              )}
              {(users.data ?? []).map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.email}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{u.display_name ?? "—"}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {u.roles.length === 0 && <span className="text-xs text-muted-foreground">—</span>}
                      {u.roles.map((r) => (
                        <span key={r} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{ROLE_LABEL[r]}</span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString("bn-BD") : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" onClick={() => setEdit(u)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" className="text-destructive"
                      onClick={() => { if (confirm(`${u.email} মুছে ফেলবেন?`)) deleteMut.mutate(u.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        {edit && (
          <UserFormDialog
            title="ইউজার সম্পাদনা"
            submitLabel="সংরক্ষণ"
            initial={{ email: edit.email ?? "", display_name: edit.display_name ?? "", roles: edit.roles }}
            busy={updateMut.isPending}
            onSubmit={(v) => updateMut.mutate({
              id: edit.id,
              email: v.email !== edit.email ? v.email : undefined,
              password: v.password || undefined,
              display_name: v.display_name,
              roles: v.roles,
            })}
          />
        )}
      </Dialog>
    </div>
  );
}

function UserFormDialog(props: {
  title: string;
  submitLabel: string;
  requirePassword?: boolean;
  busy?: boolean;
  initial?: { email: string; display_name: string; roles: AppRole[] };
  onSubmit: (v: { email: string; password?: string; display_name?: string; roles: AppRole[] }) => void;
}) {
  const [email, setEmail] = useState(props.initial?.email ?? "");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState(props.initial?.display_name ?? "");
  const [roles, setRoles] = useState<AppRole[]>(props.initial?.roles ?? ["pharmacist"]);
  const toggleRole = (r: AppRole) => setRoles((prev) => prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]);

  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{props.title}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div>
          <Label>ইমেইল</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <Label>পাসওয়ার্ড {props.requirePassword ? "" : "(অপরিবর্তিত রাখতে ফাঁকা)"}</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={props.requirePassword ? "" : "নতুন পাসওয়ার্ড"} />
        </div>
        <div>
          <Label>নাম</Label>
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
        <div>
          <Label className="mb-2 block">ভূমিকা</Label>
          <div className="flex flex-wrap gap-3">
            {ALL_ROLES.map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={roles.includes(r)} onCheckedChange={() => toggleRole(r)} />
                {ROLE_LABEL[r]}
              </label>
            ))}
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button
          disabled={props.busy || !email || (props.requirePassword && !password)}
          onClick={() => props.onSubmit({ email, password: password || undefined, display_name: displayName || undefined, roles })}
        >
          {props.submitLabel}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
