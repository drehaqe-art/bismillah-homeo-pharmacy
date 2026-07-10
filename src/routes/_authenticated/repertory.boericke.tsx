import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, BookMarked, Crown, Trophy, Medal, Award, X, ExternalLink, ListChecks, Sparkles, Check, Trash2, FileText, User, Pill, Brain, BookOpen } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { data } from "@/lib/data-adapter";
import { BOERICKE_RUBRICS, type BoerickeEntry, type BoerickeGrade } from "@/data/boericke-rubrics";

export const Route = createFileRoute("/_authenticated/repertory/boericke")({
  head: () => ({ meta: [{ title: "Boericke Repertory — বোরিক রিপার্টরি" }] }),
  component: BoerickePage,
});

const CHAPTERS = Array.from(new Set(BOERICKE_RUBRICS.map((e) => e.category)));

const gradeIcon = (g: BoerickeGrade) =>
  g === 4 ? Crown : g === 3 ? Trophy : g === 2 ? Medal : Award;

const gradeClass = (g: BoerickeGrade) =>
  g === 4
    ? "bg-amber-100 text-amber-800 border-amber-300"
    : g === 3
    ? "bg-violet-100 text-violet-800 border-violet-300"
    : g === 2
    ? "bg-sky-100 text-sky-800 border-sky-300"
    : "bg-slate-100 text-slate-700 border-slate-300";

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-amber-200/80 text-amber-950 rounded px-0.5">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

const STORAGE_KEY = "boericke-repertory-state-v1";

type PersistedState = {
  query: string;
  activeChapter: string | null;
  selectedIds: string[];
  showSelectedOnly: boolean;
  potency: string;
  dosage: string;
};

function loadPersisted(): Partial<PersistedState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<PersistedState>) : {};
  } catch {
    return {};
  }
}

function BoerickePage() {
  const navigate = useNavigate();
  const [hydrated, setHydrated] = useState(false);
  const [query, setQuery] = useState("");
  const [activeChapter, setActiveChapter] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [patientId, setPatientId] = useState<string>("");
  const [potency, setPotency] = useState<string>("30");
  const [dosage, setDosage] = useState<string>("দিনে ৩ বার, ৪ ফোঁটা করে");
  const [rxRemedy, setRxRemedy] = useState<{ name: string; score: number; hits: number; grade: number } | null>(null);

  // Load persisted state once on mount
  useEffect(() => {
    const p = loadPersisted();
    if (p.query !== undefined) setQuery(p.query);
    if (p.activeChapter !== undefined) setActiveChapter(p.activeChapter);
    if (p.selectedIds) setSelectedIds(new Set(p.selectedIds));
    if (p.showSelectedOnly !== undefined) setShowSelectedOnly(p.showSelectedOnly);
    if (p.potency) setPotency(p.potency);
    if (p.dosage) setDosage(p.dosage);
    setHydrated(true);
  }, []);

  // Persist on any change after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          query,
          activeChapter,
          selectedIds: Array.from(selectedIds),
          showSelectedOnly,
          potency,
          dosage,
        }),
      );
    } catch {
      // ignore quota errors
    }
  }, [hydrated, query, activeChapter, selectedIds, showSelectedOnly, potency, dosage]);


  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const filtered: BoerickeEntry[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (showSelectedOnly) {
      return BOERICKE_RUBRICS.filter((e) => selectedIds.has(e.id));
    }
    if (!q && !activeChapter) return [];
    return BOERICKE_RUBRICS.filter((e) => {
      if (activeChapter && e.category !== activeChapter) return false;
      if (!q) return true;
      return (
        e.symptom.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.remedies.some((r) => r.name.toLowerCase().includes(q))
      );
    });
  }, [query, activeChapter, showSelectedOnly, selectedIds]);

  const selectedEntries = useMemo(
    () => BOERICKE_RUBRICS.filter((e) => selectedIds.has(e.id)),
    [selectedIds],
  );

  const analysis = useMemo(() => {
    const map = new Map<string, { name: string; hits: number; score: number; grades: BoerickeGrade[] }>();
    for (const e of selectedEntries) {
      for (const r of e.remedies) {
        const cur = map.get(r.name) ?? { name: r.name, hits: 0, score: 0, grades: [] };
        cur.hits += 1;
        cur.score += r.grade;
        cur.grades.push(r.grade);
        map.set(r.name, cur);
      }
    }
    return [...map.values()].sort(
      (a, b) => b.hits - a.hits || b.score - a.score || a.name.localeCompare(b.name),
    );
  }, [selectedEntries]);

  const maxHits = analysis[0]?.hits ?? 0;
  const maxScore = analysis[0]?.score ?? 0;

  const { data: patients = [] } = useQuery({
    queryKey: ["patients-list-min"],
    queryFn: async () =>
      await data.list<{ id: string; name: string; age: number | null }>("patients", {
        orderBy: { col: "created_at", dir: "desc" },
        limit: 200,
      }),
  });

  const createRx = useMutation({
    mutationFn: async () => {
      if (!rxRemedy) throw new Error("ঔষধ বাছুন");
      if (!patientId) throw new Error("প্রথমে রোগী বাছুন");
      const userId = await data.currentUserId();
      if (!userId) throw new Error("লগইন প্রয়োজন");
      const symptoms = selectedEntries.map((e) => ({
        symptom: e.symptom,
        category: e.category,
      }));
      const inserted = await data.insert<{ id: string }>("prescriptions", {
        user_id: userId,
        patient_id: patientId,
        symptoms,
        remedies: [rxRemedy],
        potency,
        dosage,
      } as never);
      return inserted;
    },
    onSuccess: (d) => {
      toast.success("প্রেসক্রিপশন তৈরি হয়েছে");
      setRxRemedy(null);
      setSelectedIds(new Set());
      setShowSelectedOnly(false);
      try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
      navigate({ to: "/prescriptions/$id", params: { id: d.id } });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });


  return (
    <div className="container mx-auto px-3 md:px-6 py-6 max-w-7xl space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-emerald-100 via-teal-50 to-cyan-50 p-5 md:p-7 shadow-sm">
        <div className="absolute -top-12 -right-12 h-44 w-44 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute -bottom-12 -left-10 h-44 w-44 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative flex items-start justify-between flex-wrap gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/70 backdrop-blur px-3 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
              <BookMarked className="h-3.5 w-3.5" /> Boericke's Pocket Manual
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">বোরিক রিপার্টরি</h1>
            <p className="text-muted-foreground text-sm">
              {BOERICKE_RUBRICS.length}টি রুব্রিক · {CHAPTERS.length}টি অধ্যায়
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button asChild size="sm" className="bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white shadow-md border-0">
              <Link to="/repertory/kent"><Brain className="h-4 w-4 mr-1.5" /> Kent ইঞ্জিন</Link>
            </Button>
            <Button asChild size="sm" className="bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white shadow-md border-0">
              <Link to="/repertory/bangla"><BookOpen className="h-4 w-4 mr-1.5" /> বাংলা ব্যবহারিক</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Chapter selection */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
          <CardTitle className="text-base">অধ্যায় নির্বাচন</CardTitle>
          <div className="relative w-full md:w-[28rem]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="লক্ষণ বা ঔষধ খুঁজুন…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveChapter(null)}
              className={cn(
                "px-3 h-8 rounded-full text-xs font-semibold transition-all border shadow-sm hover:-translate-y-px",
                !activeChapter
                  ? "bg-gradient-to-br from-slate-800 to-slate-950 text-white border-slate-900 shadow-md"
                  : "bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50",
              )}
            >
              ✦ সব
            </button>
            {CHAPTERS.map((c, i) => {
              const palettes = [
                "from-emerald-500 to-teal-600 ring-emerald-200",
                "from-sky-500 to-indigo-600 ring-sky-200",
                "from-rose-500 to-pink-600 ring-rose-200",
                "from-amber-500 to-orange-600 ring-amber-200",
                "from-violet-500 to-fuchsia-600 ring-violet-200",
                "from-cyan-500 to-blue-600 ring-cyan-200",
                "from-lime-500 to-green-600 ring-lime-200",
                "from-orange-500 to-red-600 ring-orange-200",
              ];
              const idle = [
                "text-emerald-800 border-emerald-200 hover:bg-emerald-50",
                "text-sky-800 border-sky-200 hover:bg-sky-50",
                "text-rose-800 border-rose-200 hover:bg-rose-50",
                "text-amber-800 border-amber-200 hover:bg-amber-50",
                "text-violet-800 border-violet-200 hover:bg-violet-50",
                "text-cyan-800 border-cyan-200 hover:bg-cyan-50",
                "text-lime-800 border-lime-200 hover:bg-lime-50",
                "text-orange-800 border-orange-200 hover:bg-orange-50",
              ];
              const active = activeChapter === c;
              const p = palettes[i % palettes.length];
              const id = idle[i % idle.length];
              return (
                <button
                  key={c}
                  onClick={() => setActiveChapter(active ? null : c)}
                  className={cn(
                    "px-3 h-8 rounded-full text-xs font-semibold transition-all border shadow-sm hover:-translate-y-px hover:shadow-md",
                    active
                      ? cn("bg-gradient-to-br text-white border-transparent shadow-md ring-2", p)
                      : cn("bg-white", id),
                  )}
                >
                  {c}
                </button>
              );
            })}
          </div>

        </CardContent>
      </Card>

      <div className={cn("grid gap-4", selectedEntries.length > 0 ? "lg:grid-cols-10" : "grid-cols-1")}>
      {/* Results */}
      <Card className={cn(selectedEntries.length > 0 && "lg:col-span-7")}>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2 py-3">
          <CardTitle className="text-sm">
            ফলাফল{" "}
            <span className="text-xs text-muted-foreground font-normal">
              ({filtered.length})
            </span>
          </CardTitle>
          <div className="flex items-center gap-1.5">
            {selectedIds.size > 0 && (
              <span className="text-[11px] text-emerald-700 font-medium">
                {selectedIds.size}টি নির্বাচিত
              </span>
            )}
            {(activeChapter || query || showSelectedOnly) && (
              <Button size="sm" variant="ghost" onClick={() => { setQuery(""); setActiveChapter(null); setShowSelectedOnly(false); }} className="h-7 text-xs">
                <X className="h-3.5 w-3.5 mr-1" /> মুছুন
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-xs">
              অধ্যায় নির্বাচন করুন বা উপরে লক্ষণ লিখুন
            </div>
          ) : (
            <div className={cn("space-y-2 overflow-y-auto pr-1", selectedEntries.length > 0 && "max-h-[38rem]")}>
              {filtered.map((e) => {
                const selected = selectedIds.has(e.id);
                return (
                <div
                  key={e.id}
                  className={cn(
                    "rounded-md border bg-card p-2.5 hover:shadow-sm transition-all",
                    selected && "border-emerald-400 bg-emerald-50/40 ring-1 ring-emerald-200",
                  )}
                >
                  {(() => {
                    const q = query.trim().toLowerCase();
                    const symMatch = !!q && e.symptom.toLowerCase().includes(q);
                    const catMatch = !!q && e.category.toLowerCase().includes(q);
                    const remMatches = q
                      ? e.remedies.filter((r) => r.name.toLowerCase().includes(q))
                      : [];
                    return (
                      <>
                        <div className="flex items-start justify-between gap-2 mb-1.5 flex-wrap">
                          <div className="min-w-0 flex items-start gap-2">
                            <Checkbox
                              checked={selected}
                              onCheckedChange={() => toggleSelect(e.id)}
                              className="mt-0.5"
                              aria-label="রিপোটাইজেশনের জন্য নির্বাচন করুন"
                            />
                            <div className="min-w-0">
                            <div className="text-[10px] text-emerald-700 font-medium mb-0.5 flex items-center gap-1 flex-wrap">
                              <button
                                type="button"
                                onClick={() => setActiveChapter(activeChapter === e.category ? null : e.category)}
                                className="hover:underline underline-offset-2"
                                title="এই অধ্যায় দিয়ে ফিল্টার"
                              >
                                <Highlight text={e.category} q={query.trim()} />
                              </button>
                              {catMatch && (
                                <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0 text-[9px] font-semibold">
                                  অধ্যায়
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-medium flex items-center gap-1 flex-wrap">
                              <button
                                type="button"
                                onClick={() => setQuery(e.symptom)}
                                className="text-left hover:underline underline-offset-2"
                                title="এই লক্ষণ দিয়ে সার্চ"
                              >
                                <Highlight text={e.symptom} q={query.trim()} />
                              </button>
                              {symMatch && (
                                <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0 text-[9px] font-semibold">
                                  লক্ষণ
                                </span>
                              )}
                              {!symMatch && !catMatch && remMatches.length > 0 && (
                                <span className="inline-flex items-center rounded-full bg-violet-100 text-violet-800 border border-violet-300 px-1.5 py-0 text-[9px] font-semibold">
                                  ঔষধ ({remMatches.length})
                                </span>
                              )}
                            </div>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                            {e.remedies.length}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {e.remedies.map((r) => {
                            const Icon = gradeIcon(r.grade);
                            const isMatch = !!q && r.name.toLowerCase().includes(q);
                            return (
                              <span
                                key={r.name}
                                className={cn(
                                  "inline-flex items-center rounded border text-[11px] font-medium overflow-hidden",
                                  gradeClass(r.grade),
                                  isMatch && "ring-2 ring-amber-400 ring-offset-1",
                                )}
                              >
                                <button
                                  type="button"
                                  onClick={() => setQuery(r.name)}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 hover:bg-black/5 transition-colors"
                                  title="এই ঔষধ দিয়ে ফিল্টার"
                                >
                                  <Icon className="h-3 w-3" />
                                  <Highlight text={r.name} q={query.trim()} />
                                </button>
                                <Link
                                  to="/remedies/$name"
                                  params={{ name: r.name }}
                                  className="inline-flex items-center px-1 py-0.5 border-l border-current/20 hover:bg-black/10 transition-colors"
                                  title="ঔষধের বিস্তারিত পাতা"
                                >
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </Link>
                              </span>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Repertorization Panel */}
      {selectedEntries.length > 0 && (
        <Card className="border-emerald-300 bg-gradient-to-br from-emerald-50 to-teal-50/60 lg:col-span-3 lg:sticky lg:top-4 lg:self-start">
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm">রিপোটাইজেশন বিশ্লেষণ</CardTitle>
                <div className="text-[11px] text-muted-foreground">
                  {selectedEntries.length}টি লক্ষণ · {analysis.length}টি ঔষধ
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant={showSelectedOnly ? "default" : "outline"}
                onClick={() => setShowSelectedOnly((v) => !v)}
                className="h-7 text-xs"
              >
                <ListChecks className="h-3.5 w-3.5 mr-1" />
                {showSelectedOnly ? "সব" : `নির্বাচিত (${selectedIds.size})`}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => { setSelectedIds(new Set()); setShowSelectedOnly(false); }}
                className="text-destructive hover:text-destructive h-7 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {analysis.length > 0 && (
              <div className="space-y-1.5">
                {analysis.slice(0, 3).map((row, idx) => {
                  const styles = [
                    { badge: "from-amber-400 to-orange-500", ring: "ring-amber-200", bg: "from-amber-50 via-white to-orange-50/40 border-amber-200" },
                    { badge: "from-slate-400 to-slate-600", ring: "ring-slate-200", bg: "from-slate-50 via-white to-slate-100/50 border-slate-200" },
                    { badge: "from-orange-400 to-rose-500", ring: "ring-orange-200", bg: "from-orange-50 via-white to-rose-50/40 border-orange-200" },
                  ];
                  const s = styles[idx];
                  const maxGrade = Math.max(...row.grades);
                  return (
                    <div
                      key={row.name}
                      className={cn(
                        "group flex items-center gap-2 rounded-lg border bg-gradient-to-r px-2 py-1.5 shadow-sm hover:shadow-md hover:-translate-y-px transition-all",
                        s.bg,
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex items-center justify-center h-6 w-6 rounded-full bg-gradient-to-br text-white text-[11px] font-bold shadow ring-2 shrink-0",
                          s.badge,
                          s.ring,
                        )}
                      >
                        {idx + 1}
                      </span>
                      <Link
                        to="/remedies/$name"
                        params={{ name: row.name }}
                        className="flex-1 min-w-0 text-left inline-flex items-center gap-1"
                        title="ঔষধের বিস্তারিত দেখুন"
                      >
                        <Pill className="h-3 w-3 shrink-0 text-emerald-600" />
                        <span className="font-semibold text-[13px] text-slate-900 truncate group-hover:text-emerald-700 hover:underline">
                          {row.name}
                        </span>
                      </Link>
                      <span className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/80 border border-emerald-200 text-emerald-800 text-[10px] font-semibold">
                        <Check className="h-2.5 w-2.5" />
                        {row.hits}/{selectedEntries.length}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-emerald-700 tabular-nums shrink-0">
                        {row.score}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRxRemedy({
                            name: row.name,
                            score: row.score,
                            hits: row.hits,
                            grade: maxGrade,
                          })
                        }
                        className="text-muted-foreground hover:text-emerald-700 shrink-0"
                        title="প্রেসক্রিপশন তৈরি করুন"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}


            {/* Selected rubrics chips */}
            <div className="flex flex-wrap gap-1">
              {selectedEntries.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => toggleSelect(e.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-emerald-200 text-emerald-900 px-2 py-0.5 text-[11px] hover:bg-emerald-100 transition-colors"
                  title="বাদ দিন"
                >
                  <span className="text-emerald-600">{e.category}</span>
                  <span className="text-slate-400">·</span>
                  <span className="truncate max-w-[12rem]">{e.symptom}</span>
                  <X className="h-2.5 w-2.5 ml-0.5 opacity-60" />
                </button>
              ))}
            </div>

            {/* Ranked remedies table */}
            <div className="rounded-lg border bg-card overflow-hidden">
              <div className="grid grid-cols-12 gap-1 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground bg-muted/50 border-b">
                <div className="col-span-1 text-center">#</div>
                <div className="col-span-4">ঔষধ</div>
                <div className="col-span-2 text-center">কভার</div>
                <div className="col-span-2 text-center">স্কোর</div>
                <div className="col-span-3">গ্রেড</div>
              </div>
              <div className="max-h-[32rem] overflow-y-auto divide-y">
                {analysis.slice(0, 30).map((row, idx) => {
                  const isTop = row.hits === maxHits && row.score === maxScore;
                  const grades4 = row.grades.filter((g) => g === 4).length;
                  const grades3 = row.grades.filter((g) => g === 3).length;
                  const grades2 = row.grades.filter((g) => g === 2).length;
                  const grades1 = row.grades.filter((g) => g === 1).length;
                  return (
                    <div
                      key={row.name}
                      className={cn(
                        "grid grid-cols-12 gap-1 px-2 py-1.5 items-center text-xs hover:bg-muted/40 transition-colors",
                        isTop && "bg-amber-50/60",
                      )}
                    >
                      <div className="col-span-1 text-center">
                        {isTop ? (
                          <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white text-[10px] font-bold shadow-sm">
                            {idx + 1}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-[10px]">{idx + 1}</span>
                        )}
                      </div>
                      <div className="col-span-4 min-w-0 flex items-center gap-1">
                        {idx < 3 ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setRxRemedy({
                                  name: row.name,
                                  score: row.score,
                                  hits: row.hits,
                                  grade: Math.max(...row.grades),
                                })
                              }
                              className="font-semibold text-emerald-800 hover:text-emerald-900 hover:underline underline-offset-2 truncate text-left inline-flex items-center gap-1"
                              title="ক্লিক করে প্রেসক্রিপশন তৈরি করুন"
                            >
                              <Pill className="h-3 w-3 shrink-0" />
                              <span className="truncate">{row.name}</span>
                            </button>
                            <Link
                              to="/remedies/$name"
                              params={{ name: row.name }}
                              className="text-muted-foreground hover:text-foreground shrink-0"
                              title="ঔষধের বিস্তারিত"
                            >
                              <ExternalLink className="h-2.5 w-2.5" />
                            </Link>
                          </>
                        ) : (
                          <Link
                            to="/remedies/$name"
                            params={{ name: row.name }}
                            className="font-medium hover:underline underline-offset-2 truncate block"
                          >
                            {row.name}
                          </Link>
                        )}
                      </div>
                      <div className="col-span-2 text-center">
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-semibold">
                          <Check className="h-2.5 w-2.5" />
                          {row.hits}/{selectedEntries.length}
                        </span>
                      </div>
                      <div className="col-span-2 text-center font-mono text-xs font-semibold text-emerald-700">
                        {row.score}
                      </div>
                      <div className="col-span-3 flex items-center gap-0.5 text-[10px] flex-wrap">
                        {grades4 > 0 && <span className="px-1 py-0 rounded bg-amber-100 text-amber-800 border border-amber-300">4×{grades4}</span>}
                        {grades3 > 0 && <span className="px-1 py-0 rounded bg-violet-100 text-violet-800 border border-violet-300">3×{grades3}</span>}
                        {grades2 > 0 && <span className="px-1 py-0 rounded bg-sky-100 text-sky-800 border border-sky-300">2×{grades2}</span>}
                        {grades1 > 0 && <span className="px-1 py-0 rounded bg-slate-100 text-slate-700 border border-slate-300">1×{grades1}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
              {analysis.length > 30 && (
                <div className="px-2 py-1.5 text-[10px] text-muted-foreground text-center border-t bg-muted/30">
                  উপরের ৩০টি (মোট {analysis.length})
                </div>
              )}
            </div>

            <div className="text-[10px] text-muted-foreground text-center">
              <Pill className="h-2.5 w-2.5 inline mr-1 text-emerald-600" />
              শীর্ষ ৩টি ঔষধে ক্লিক করে সরাসরি প্রেসক্রিপশন তৈরি করুন
            </div>
          </CardContent>
        </Card>
      )}
      </div>

      {/* Prescription Dialog */}
      <Dialog open={!!rxRemedy} onOpenChange={(o) => !o && setRxRemedy(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-md bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center">
                <Pill className="h-4 w-4" />
              </div>
              প্রেসক্রিপশন — {rxRemedy?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-md bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-900">
              কভারেজ: <b>{rxRemedy?.hits}/{selectedEntries.length}</b> · স্কোর: <b>{rxRemedy?.score}</b> · গ্রেড: <b>{rxRemedy?.grade}</b>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <User className="h-3 w-3" /> রোগী
              </label>
              <Select value={patientId} onValueChange={setPatientId}>
                <SelectTrigger>
                  <SelectValue placeholder="রোগী বাছুন…" />
                </SelectTrigger>
                <SelectContent>
                  {patients.length === 0 ? (
                    <div className="px-2 py-3 text-xs text-muted-foreground">কোনো রোগী নেই</div>
                  ) : (
                    patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                        {p.age != null ? ` · ${p.age} বছর` : ""}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <Link to="/patients/new" className="text-xs text-primary hover:underline">
                + নতুন রোগী যোগ করুন
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">শক্তি</label>
                <Select value={potency} onValueChange={setPotency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["6", "30", "200", "1M", "10M", "CM", "Q"].map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">সেবনবিধি</label>
                <Input value={dosage} onChange={(e) => setDosage(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRxRemedy(null)}>বাতিল</Button>
            <Button
              onClick={() => createRx.mutate()}
              disabled={createRx.isPending || !patientId}
              className="bg-gradient-to-br from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
            >
              <FileText className="h-4 w-4 mr-1" />
              {createRx.isPending ? "তৈরি হচ্ছে…" : "প্রেসক্রিপশন তৈরি করুন"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
