import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useHasRole, useUserRoles } from "@/hooks/use-user-role";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Activity, RefreshCw, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings/activity-log")({
  head: () => ({ meta: [{ title: "অ্যাক্টিভিটি লগ — এডমিন" }] }),
  component: ActivityLogPage,
});

interface LogRow {
  id: string;
  user_id: string | null;
  user_email: string | null;
  action: string;
  entity: string | null;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}

const ACTION_LABEL: Record<string, string> = {
  login_success: "লগইন",
  login_failed: "লগইন ব্যর্থ",
  logout: "লগআউট",
  signup: "নিবন্ধন",
  create: "যোগ",
  update: "সম্পাদনা",
  delete: "ডিলিট",
  backup_export: "ব্যাকআপ ডাউনলোড",
  backup_restore: "ব্যাকআপ পুনরুদ্ধার",
  settings_update: "সেটিংস পরিবর্তন",
};

const ENTITY_LABEL: Record<string, string> = {
  patients: "রোগী",
  prescriptions: "প্রেসক্রিপশন",
  medicines: "ওষুধ",
  medicine_batches: "ওষুধ ব্যাচ",
  sales: "বিক্রয়/বিল",
  sale_items: "বিক্রয় আইটেম",
  sales_returns: "বিক্রয় ফেরত",
  purchases: "ক্রয়",
  purchase_returns: "ক্রয় ফেরত",
  suppliers: "সরবরাহকারী",
  customers: "কাস্টমার",
  finance_categories: "ফিনান্স ক্যাটেগরি",
  transactions: "লেনদেন",
  app_branding: "ব্র্যান্ডিং",
  stock_adjustments: "স্টক অ্যাডজাস্টমেন্ট",
  user_roles: "ব্যবহারকারী ভূমিকা",
};

const ACTION_STYLE: Record<string, string> = {
  login_success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  login_failed: "bg-destructive/10 text-destructive",
  logout: "bg-muted text-muted-foreground",
  signup: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  create: "bg-primary/10 text-primary",
  update: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  delete: "bg-destructive/10 text-destructive",
  backup_export: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  backup_restore: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  settings_update: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
};

function ActivityLogPage() {
  const isAdmin = useHasRole("admin");
  const { isLoading: rolesLoading } = useUserRoles();
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [entityFilter, setEntityFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(200);

  const { data: rows, isFetching, refetch } = useQuery({
    queryKey: ["activity-log", actionFilter, entityFilter, limit],
    enabled: isAdmin,
    queryFn: async () => {
      let q = supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (actionFilter !== "all") q = q.eq("action", actionFilter);
      if (entityFilter !== "all") q = q.eq("entity", entityFilter);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as LogRow[];
    },
    staleTime: 15_000,
  });

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return rows ?? [];
    return (rows ?? []).filter((r) =>
      (r.user_email ?? "").toLowerCase().includes(s) ||
      (r.entity ?? "").toLowerCase().includes(s) ||
      (r.action ?? "").toLowerCase().includes(s) ||
      JSON.stringify(r.details ?? {}).toLowerCase().includes(s),
    );
  }, [rows, search]);

  if (rolesLoading) {
    return <div className="p-6 text-sm text-muted-foreground">অনুমতি যাচাই…</div>;
  }
  if (!isAdmin) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-destructive mt-0.5" />
            <div>
              <div className="font-semibold">প্রবেশাধিকার নেই</div>
              <div className="text-sm text-muted-foreground">
                অ্যাক্টিভিটি লগ শুধু এডমিন দেখতে পারেন।
              </div>
              <Button asChild variant="link" className="px-0 mt-2">
                <Link to="/dashboard">ড্যাশবোর্ডে ফিরে যান</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold">অ্যাক্টিভিটি লগ</h1>
            <p className="text-xs text-muted-foreground">কে কখন কী করেছে — সম্পূর্ণ রেকর্ড</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={"h-4 w-4 mr-1 " + (isFetching ? "animate-spin" : "")} />
          রিফ্রেশ
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 grid gap-3 md:grid-cols-4">
          <div>
            <Label className="text-xs">খুঁজুন</Label>
            <Input placeholder="ইমেইল / বিবরণ" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div>
            <Label className="text-xs">অ্যাকশন</Label>
            <select
              className="h-9 w-full border rounded-md bg-background px-2 text-sm"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              <option value="all">সব</option>
              {Object.entries(ACTION_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <Label className="text-xs">বিভাগ</Label>
            <select
              className="h-9 w-full border rounded-md bg-background px-2 text-sm"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="all">সব</option>
              {Object.entries(ENTITY_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <Label className="text-xs">লিমিট</Label>
            <select
              className="h-9 w-full border rounded-md bg-background px-2 text-sm"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            >
              <option value={100}>১০০</option>
              <option value={200}>২০০</option>
              <option value={500}>৫০০</option>
              <option value={1000}>১০০০</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">সময়</TableHead>
                  <TableHead>ব্যবহারকারী</TableHead>
                  <TableHead>অ্যাকশন</TableHead>
                  <TableHead>বিভাগ</TableHead>
                  <TableHead>বিবরণ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">
                      {isFetching ? "লোড হচ্ছে…" : "কোনো রেকর্ড পাওয়া যায়নি"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((r) => {
                    const style = ACTION_STYLE[r.action] ?? "bg-muted text-muted-foreground";
                    const actionLabel = ACTION_LABEL[r.action] ?? r.action;
                    const entityLabel = r.entity ? (ENTITY_LABEL[r.entity] ?? r.entity) : "—";
                    return (
                      <TableRow key={r.id}>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {new Date(r.created_at).toLocaleString("bn-BD")}
                        </TableCell>
                        <TableCell className="text-sm">
                          {r.user_email ?? <span className="text-muted-foreground italic">অজানা</span>}
                        </TableCell>
                        <TableCell>
                          <span className={"inline-block text-xs px-2 py-0.5 rounded-full " + style}>
                            {actionLabel}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm">{entityLabel}</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-md">
                          <div className="flex flex-col gap-0.5">
                            {r.entity_id && (
                              <span className="font-mono">#{r.entity_id.slice(0, 8)}</span>
                            )}
                            {r.details && Object.keys(r.details).length > 0 && (
                              <span className="truncate" title={JSON.stringify(r.details)}>
                                {Object.entries(r.details)
                                  .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
                                  .join(" · ")}
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        মোট {filtered.length} টি রেকর্ড দেখানো হচ্ছে {rows && rows.length !== filtered.length ? `(ফিল্টার আগে ${rows.length})` : ""}
      </p>
    </div>
  );
}
