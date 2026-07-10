import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Pill } from "lucide-react";
import { BUILTIN_RUBRICS } from "@/data/kent-rubrics";
import { BOERICKE_RUBRICS } from "@/data/boericke-rubrics";
import { findRemedyMM } from "@/data/remedy-materia-medica";

export const Route = createFileRoute("/_authenticated/remedies/")({
  head: () => ({ meta: [{ title: "ঔষধ তালিকা — গুরুত্বপূর্ণ লক্ষণ" }] }),
  component: RemediesPage,
});

type Remedy = { name: string; grade: 1 | 2 | 3 };
type Entry = { id: string; symptom: string; category: string; remedies: Remedy[] };

function RemediesPage() {
  const [q, setQ] = useState("");

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["repertory-entries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("repertory_entries")
        .select("id, symptom, category, remedies");
      if (error) throw error;
      return (data ?? []) as unknown as Entry[];
    },
  });

  const remedies = useMemo(() => {
    const map = new Map<string, { keynotes: number; total: number; score: number }>();
    const add = (name: string, grade: number) => {
      const cur = map.get(name) ?? { keynotes: 0, total: 0, score: 0 };
      cur.total += 1;
      cur.score += grade;
      if (grade >= 3) cur.keynotes += 1;
      map.set(name, cur);
    };
    for (const e of entries) for (const r of e.remedies) add(r.name, r.grade);
    for (const e of BUILTIN_RUBRICS) for (const r of e.remedies) add(r.name, r.grade);
    for (const e of BOERICKE_RUBRICS) for (const r of e.remedies) add(r.name, r.grade);
    return [...map.entries()]
      .map(([name, v]) => ({ name, ...v, hasMM: !!findRemedyMM(name) }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }, [entries]);


  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return remedies;
    return remedies.filter((r) => r.name.toLowerCase().includes(s));
  }, [q, remedies]);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Pill className="h-7 w-7 text-primary" /> ঔষধের গুরুত্বপূর্ণ লক্ষণ
        </h1>
        <p className="text-muted-foreground mt-1">
          {remedies.length} টি ঔষধ · প্রতিটি ঔষধের কীনোট ও বৈশিষ্ট্যপূর্ণ লক্ষণ দেখুন
        </p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ঔষধের নাম লিখুন..."
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="text-center text-muted-foreground py-10">লোড হচ্ছে...</div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center space-y-3">
            <Pill className="h-12 w-12 mx-auto text-muted-foreground/50" />
            <p className="text-muted-foreground">
              {remedies.length === 0
                ? "প্রথমে রিপার্টরিতে ঔষধ যোগ করুন"
                : "কোনো ঔষধ পাওয়া যায়নি"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((r) => (
            <Link
              key={r.name}
              to="/remedies/$name"
              params={{ name: r.name }}
              className="block"
            >
              <Card className="hover:border-primary hover:bg-primary/5 transition-colors h-full">
                <CardContent className="p-4">
                  <div className="font-semibold text-lg">{r.name}</div>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <Badge variant="secondary">{r.total} লক্ষণ</Badge>
                    {r.keynotes > 0 && (
                      <Badge className="bg-primary">{r.keynotes} কীনোট</Badge>
                    )}
                    {r.hasMM && <Badge variant="outline">MM</Badge>}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
