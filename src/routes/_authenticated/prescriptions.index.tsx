import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Pill } from "lucide-react";

export const Route = createFileRoute("/_authenticated/prescriptions/")({
  head: () => ({ meta: [{ title: "প্রেসক্রিপশন তালিকা — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  component: PrescriptionsList,
});

type Rx = {
  id: string;
  created_at: string;
  potency: string | null;
  remedies: unknown;
  patient_id: string | null;
};
type Pt = { id: string; name: string; age: number | null };

function PrescriptionsList() {
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["prescriptions-list"],
    queryFn: async () => {
      const rows = await data.list<Rx>("prescriptions", {
        orderBy: { col: "created_at", dir: "desc" },
      });
      const ids = Array.from(new Set(rows.map((r) => r.patient_id).filter(Boolean) as string[]));
      const patients = await Promise.all(ids.map((id) => data.get<Pt>("patients", id)));
      const byId = new Map<string, Pt>();
      patients.forEach((p) => p && byId.set(p.id, p));
      return rows.map((r) => ({ ...r, patient: r.patient_id ? byId.get(r.patient_id) ?? null : null }));
    },
  });

  // Group by patient (unknown patients grouped under a synthetic key per row)
  const groups = (() => {
    const map = new Map<string, { name: string; rows: typeof items }>();
    for (const it of items) {
      const key = it.patient_id ?? `__unknown_${it.id}`;
      const name = it.patient?.name ?? "অজানা রোগী";
      if (!map.has(key)) map.set(key, { name, rows: [] });
      map.get(key)!.rows.push(it);
    }
    return Array.from(map.entries()).map(([key, v]) => ({ key, ...v }));
  })();

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <FileText className="h-7 w-7 text-primary" /> প্রেসক্রিপশন তালিকা
        </h1>
        <p className="text-muted-foreground mt-1">
          {items.length} টি প্রেসক্রিপশন · {groups.length} জন রোগী
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">লোড হচ্ছে...</div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground">এখনো কোনো প্রেসক্রিপশন তৈরি হয়নি</p>
            <Link to="/repertory" className="text-primary hover:underline text-sm mt-2 inline-block">
              রিপার্টরি থেকে প্রেসক্রিপশন তৈরি করুন →
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {groups.map((g) => (
            <Card key={g.key} className="overflow-hidden">
              <div className="px-3 py-2 bg-muted/40 border-b flex items-center justify-between">
                <div className="font-semibold text-sm truncate">{g.name}</div>
                <div className="text-[11px] text-muted-foreground shrink-0">
                  {g.rows.length} টি প্রেসক্রিপশন
                </div>
              </div>
              <div className="divide-y">
                {g.rows.map((p) => {
                  const remedies = Array.isArray(p.remedies)
                    ? (p.remedies as Array<{ name: string }>)
                    : [];
                  const top = remedies[0]?.name;
                  return (
                    <Link
                      key={p.id}
                      to="/prescriptions/$id"
                      params={{ id: p.id }}
                      className="flex items-center justify-between gap-3 px-3 py-1.5 text-sm hover:bg-accent/50 transition-colors"
                    >
                      <div className="text-xs text-muted-foreground shrink-0 w-24">
                        {new Date(p.created_at).toLocaleDateString("bn-BD")}
                      </div>
                      {top ? (
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                          <Pill className="h-3.5 w-3.5 text-primary shrink-0" />
                          <span className="font-medium truncate">{top}</span>
                          {p.potency && (
                            <span className="text-muted-foreground truncate">— {p.potency}</span>
                          )}
                        </div>
                      ) : (
                        <div className="flex-1 text-muted-foreground">—</div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

