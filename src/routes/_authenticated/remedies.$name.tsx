import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pill, Star, Sparkles, Brain, Heart, Activity, TrendingUp, TrendingDown, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { findRemedyMM } from "@/data/remedy-materia-medica";

export const Route = createFileRoute("/_authenticated/remedies/$name")({
  head: ({ params }) => ({
    meta: [{ title: `${params.name} — গুরুত্বপূর্ণ লক্ষণ` }],
  }),
  component: RemedyDetail,
  errorComponent: ({ error, reset }) => (
    <div className="p-8 text-center">
      <p className="text-destructive mb-3">{error.message}</p>
      <Button onClick={reset}>আবার চেষ্টা করুন</Button>
    </div>
  ),
  notFoundComponent: () => <div className="p-8 text-center">পাওয়া যায়নি</div>,
});

type Remedy = { name: string; grade: 1 | 2 | 3 };
type Entry = { id: string; symptom: string; category: string; remedies: Remedy[] };

function RemedyDetail() {
  const { name } = Route.useParams();
  const router = useRouter();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["remedy-symptoms", name],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("repertory_entries")
        .select("id, symptom, category, remedies");
      if (error) throw error;
      return ((data ?? []) as unknown as Entry[]).filter((e) =>
        e.remedies.some((r) => r.name === name)
      );
    },
  });

  const groups = useMemo(() => {
    const items = entries.map((e) => {
      const grade = e.remedies.find((r) => r.name === name)?.grade ?? 1;
      return { ...e, grade };
    });
    const byCat = new Map<string, typeof items>();
    for (const it of items) {
      const arr = byCat.get(it.category) ?? [];
      arr.push(it);
      byCat.set(it.category, arr);
    }
    return [...byCat.entries()]
      .map(([cat, list]) => ({
        category: cat,
        items: list.sort((a, b) => b.grade - a.grade),
      }))
      .sort((a, b) => a.category.localeCompare(b.category));
  }, [entries, name]);

  const keynotes = useMemo(
    () =>
      entries
        .map((e) => ({
          ...e,
          grade: e.remedies.find((r) => r.name === name)?.grade ?? 1,
        }))
        .filter((e) => e.grade === 3),
    [entries, name]
  );

  const mm = useMemo(() => findRemedyMM(name), [name]);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => router.history.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" /> ফিরে যান
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to="/remedies">সব ঔষধ</Link>
        </Button>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/15 via-primary/5 to-transparent p-6 md:p-8">
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative flex items-start gap-5 flex-wrap">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shrink-0">
            <Pill className="h-8 w-8 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-[240px]">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              {name}
              {mm?.bangla && (
                <span className="text-xl font-normal text-muted-foreground ml-2">({mm.bangla})</span>
              )}
            </h1>
            {mm?.description && (
              <p className="text-muted-foreground mt-2 max-w-2xl">{mm.description}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-4">
              <Badge variant="secondary" className="gap-1"><BookOpen className="h-3 w-3" /> {entries.length} রিপার্টরি লক্ষণ</Badge>
              <Badge variant="secondary" className="gap-1"><Sparkles className="h-3 w-3" /> {keynotes.length} কীনোট</Badge>
              {mm && <Badge variant="secondary" className="gap-1"><Star className="h-3 w-3" /> {mm.keynotes.length} MM কীনোট</Badge>}
            </div>
          </div>
        </div>
      </div>

      {mm && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="md:col-span-2 border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="border-b border-primary/10">
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                মেটেরিয়া মেডিকা — কীনোট লক্ষণ
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <ul className="grid sm:grid-cols-2 gap-3">
                {mm.keynotes.map((k, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm rounded-lg p-2.5 bg-primary/5 hover:bg-primary/10 transition-colors">
                    <Star className="h-4 w-4 text-primary mt-0.5 shrink-0 fill-primary" />
                    <span>{k}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {mm.mental && mm.mental.length > 0 && (
            <Card className="border-l-4 border-l-primary/60 hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
                    <Brain className="h-4 w-4 text-primary" />
                  </div>
                  মানসিক লক্ষণ
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {mm.mental.map((m, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {mm.physical && mm.physical.length > 0 && (
            <Card className="border-l-4 border-l-emerald-500/60 hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                    <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  শারীরিক লক্ষণ
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {mm.physical.map((p, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {mm.modalities && (mm.modalities.better?.length || mm.modalities.worse?.length) && (
            <Card className="md:col-span-2 hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <div className="h-8 w-8 rounded-lg bg-rose-500/15 flex items-center justify-center">
                    <Heart className="h-4 w-4 text-rose-500" />
                  </div>
                  মোডালিটিজ (বৃদ্ধি / হ্রাস)
                </CardTitle>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-4">
                {mm.modalities.worse && mm.modalities.worse.length > 0 && (
                  <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-destructive mb-3">
                      <TrendingUp className="h-4 w-4" /> বৃদ্ধি (Worse)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {mm.modalities.worse.map((w, i) => (
                        <Badge key={i} variant="outline" className="border-destructive/40 text-destructive bg-background">
                          {w}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {mm.modalities.better && mm.modalities.better.length > 0 && (
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-3">
                      <TrendingDown className="h-4 w-4" /> হ্রাস (Better)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {mm.modalities.better.map((b, i) => (
                        <Badge key={i} variant="outline" className="border-emerald-500/40 text-emerald-700 dark:text-emerald-400 bg-background">
                          {b}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {mm.relations && mm.relations.length > 0 && (
            <Card className="md:col-span-2 hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <div className="h-8 w-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  সম্পর্কিত ঔষধ
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {mm.relations.map((r, i) => (
                  <Badge key={i} variant="secondary" className="hover:bg-primary/15 transition-colors cursor-default">{r}</Badge>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="text-center text-muted-foreground py-10">লোড হচ্ছে...</div>
      ) : entries.length === 0 ? (
        !mm && (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              এই ঔষধের জন্য কোনো রিপার্টরি লক্ষণ পাওয়া যায়নি
            </CardContent>
          </Card>
        )
      ) : (
        <>
          {keynotes.length > 0 && (
            <Card className="border-primary/40 bg-gradient-to-br from-primary/10 via-card to-card shadow-sm">
              <CardHeader className="border-b border-primary/10">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-primary" />
                  </div>
                  কীনোট লক্ষণ (Keynotes)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-5">
                <ul className="grid sm:grid-cols-2 gap-2">
                  {keynotes.map((k) => (
                    <li key={k.id} className="flex items-start gap-2 rounded-lg p-2.5 bg-primary/5 hover:bg-primary/10 transition-colors">
                      <Star className="h-4 w-4 text-primary mt-0.5 shrink-0 fill-primary" />
                      <div className="min-w-0">
                        <div className="font-medium text-sm">{k.symptom}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{k.category}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              বিভাগ অনুসারে সকল লক্ষণ
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {groups.map((g) => (
                <Card key={g.category} className="hover:shadow-md transition-shadow border-t-4 border-t-primary/40">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span>{g.category}</span>
                      <Badge variant="secondary">{g.items.length}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5">
                      {g.items.map((it) => (
                        <li key={it.id} className="flex items-center gap-2 text-sm rounded-md px-2 py-1.5 hover:bg-muted/50 transition-colors">
                          <span
                            className={cn(
                              "inline-block w-2 h-2 rounded-full shrink-0",
                              it.grade === 3 && "bg-primary ring-2 ring-primary/30",
                              it.grade === 2 && "bg-accent-foreground/60",
                              it.grade === 1 && "bg-muted-foreground/40"
                            )}
                          />
                          <span
                            className={cn(
                              "flex-1",
                              it.grade === 3 && "font-semibold",
                              it.grade === 2 && "font-medium"
                            )}
                          >
                            {it.symptom}
                          </span>
                          <Badge
                            variant={it.grade === 3 ? "default" : "outline"}
                            className="text-[10px] h-5"
                          >
                            গ্রেড {it.grade}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

