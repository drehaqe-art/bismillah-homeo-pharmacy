import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { loadCustomBangla } from "@/lib/bangla-repertory-custom";
import { normalizeBn, fuzzyScore, findHighlightRanges } from "@/lib/bangla-fuzzy";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, BookOpen, Crown, Trophy, Medal, Award, X, Sparkles, FileText, ChevronDown, ChevronUp, Plus, Copy, Grid3x3, List, ArrowUpDown, Printer, Brain, BookMarked } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { data } from "@/lib/data-adapter";
import { suggestDosing } from "@/lib/remedy-dosing";
import { BANGLA_REPERTORY, BANGLA_CHAPTERS, type BanglaEntry, type BanglaGrade } from "@/data/bangla-repertory";

export const Route = createFileRoute("/_authenticated/repertory/bangla")({
  head: () => ({ meta: [{ title: "বাংলা ব্যবহারিক রিপার্টরি" }] }),
  component: BanglaPage,
});

const gradeIcon = (g: BanglaGrade) =>
  g === 4 ? Crown : g === 3 ? Trophy : g === 2 ? Medal : Award;

const gradeClass = (g: BanglaGrade) =>
  g === 4
    ? "bg-amber-100 text-amber-800 border-amber-300"
    : g === 3
    ? "bg-violet-100 text-violet-800 border-violet-300"
    : g === 2
    ? "bg-sky-100 text-sky-800 border-sky-300"
    : "bg-slate-100 text-slate-700 border-slate-300";

type Score = {
  remedy: string;
  total: number;
  hits: number;
  max: number;
  perEntry: Record<string, BanglaGrade>; // entryId -> grade
  gradeCounts: Record<BanglaGrade, number>;
};

// ম্যাচ করা অংশ <mark> দিয়ে হাইলাইট — ফাজি/টাইপো সহনশীল
function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  if (!text || !tokens || tokens.length === 0) return <>{text}</>;
  const ranges = findHighlightRanges(text, tokens);
  if (ranges.length === 0) return <>{text}</>;
  const out: ReactNode[] = [];
  let i = 0;
  ranges.forEach((r, idx) => {
    if (r.start > i) out.push(text.slice(i, r.start));
    out.push(
      <mark key={idx} className="bg-amber-200/70 dark:bg-amber-500/30 text-inherit rounded px-0.5">
        {text.slice(r.start, r.end)}
      </mark>,
    );
    i = r.end;
  });
  if (i < text.length) out.push(text.slice(i));
  return <>{out}</>;
}



const STORAGE_KEY = "bangla-repertory-state-v1";

function BanglaPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [activeChapter, setActiveChapter] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [patientId, setPatientId] = useState<string>("");
  const [potency, setPotency] = useState<string>("30");
  const [dosage, setDosage] = useState<string>("দিনে ৩ বার, ৪ ফোঁটা করে");
  const [dosingAuto, setDosingAuto] = useState<boolean>(true);
  const [dosingSource, setDosingSource] = useState<"mm" | "default" | "manual">("default");
  const [panelOpen, setPanelOpen] = useState(true);
  const [customEntries, setCustomEntries] = useState<BanglaEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCustomEntries(loadCustomBangla());
    const h = () => setCustomEntries(loadCustomBangla());
    window.addEventListener("bn-repertory-custom-changed", h);
    return () => window.removeEventListener("bn-repertory-custom-changed", h);
  }, []);

  // Load persisted state on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (typeof p.query === "string") setQuery(p.query);
        if (typeof p.activeChapter === "string" || p.activeChapter === null) setActiveChapter(p.activeChapter);
        if (Array.isArray(p.selectedIds)) setSelectedIds(new Set(p.selectedIds));
        if (typeof p.potency === "string") setPotency(p.potency);
        if (typeof p.dosage === "string") setDosage(p.dosage);
        if (typeof p.dosingAuto === "boolean") setDosingAuto(p.dosingAuto);
      }
    } catch {}
    setHydrated(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          query,
          activeChapter,
          selectedIds: Array.from(selectedIds),
          potency,
          dosage,
          dosingAuto,
        }),
      );
    } catch {}
  }, [hydrated, query, activeChapter, selectedIds, potency, dosage, dosingAuto]);

  const ALL_ENTRIES = useMemo(() => [...customEntries, ...BANGLA_REPERTORY], [customEntries]);
  const ALL_CHAPTERS = useMemo(
    () => Array.from(new Set([...BANGLA_CHAPTERS, ...customEntries.map((e) => e.category)])),
    [customEntries],
  );

  const filtered: BanglaEntry[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q && !activeChapter) return [];

    const pool = activeChapter
      ? ALL_ENTRIES.filter((e) => e.category === activeChapter)
      : ALL_ENTRIES;
    if (!q) return pool;

    // Synonym expansion — common Bengali symptom words → canonical tokens in DB
    const SYN: Record<string, string[]> = {
      "মাথাব্যথা": ["মাথা", "ব্যথা"],
      "মাথা ব্যথা": ["মাথা", "ব্যথা"],
      "পেটব্যথা": ["পেট", "ব্যথা"],
      "পেট ব্যথা": ["পেট", "ব্যথা"],
      "জ্বর": ["জ্বর"],
      "সর্দি": ["সর্দি"],
      "কাশি": ["কাশি"],
      "হাঁপানি": ["হাঁপানি", "শ্বাসকষ্ট"],
      "অম্ল": ["অম্ল", "গ্যাস্ট্রিক"],
      "গ্যাস": ["গ্যাস্ট্রিক", "পেট"],
      "বমি": ["বমি"],
      "ডায়রিয়া": ["ডায়রিয়া", "পাতলা"],
      "পাতলা পায়খানা": ["ডায়রিয়া"],
      "আমাশয়": ["আমাশয়"],
      "কোষ্ঠ": ["কোষ্ঠকাঠিন্য"],
      "কোষ্ঠকাঠিন্য": ["কোষ্ঠকাঠিন্য"],
      "অর্শ": ["অর্শ"],
      "পাইলস": ["অর্শ"],
      "কৃমি": ["কৃমি"],
      "জন্ডিস": ["জন্ডিস"],
      "লিভার": ["যকৃৎ", "যকৃত"],
      "যকৃত": ["যকৃৎ"],
      "কিডনি": ["কিডনি", "মূত্র"],
      "পাথর": ["পাথর"],
      "প্রস্রাব": ["প্রস্রাব", "মূত্র"],
      "ডায়াবেটিস": ["ডায়াবেটিস"],
      "সুগার": ["ডায়াবেটিস"],
      "প্রেশার": ["রক্তচাপ"],
      "রক্তচাপ": ["রক্তচাপ"],
      "বিপি": ["রক্তচাপ"],
      "চুলকানি": ["চুলকানি"],
      "একজিমা": ["একজিমা"],
      "এলার্জি": ["আমবাত", "চুলকানি"],
      "আমবাত": ["আমবাত"],
      "ব্রণ": ["ব্রণ"],
      "দাদ": ["দাদ"],
      "আঁচিল": ["আঁচিল"],
      "টনসিল": ["টনসিল"],
      "সাইনাস": ["সাইনোসাইটিস"],
      "চোখ": ["চোখ"],
      "কান": ["কান"],
      "ঋতু": ["ঋতুস্রাব"],
      "মাসিক": ["ঋতুস্রাব"],
      "শ্বেত": ["শ্বেতপ্রদর"],
      "মেনোপজ": ["মেনোপজ"],
      "বন্ধ্যাত্ব": ["বন্ধ্যাত্ব"],
      "গর্ভ": ["গর্ভ"],
      "যৌন": ["যৌন"],
      "শীঘ্রপতন": ["শীঘ্রপতন"],
      "স্বপ্নদোষ": ["স্বপ্নদোষ"],
      "হাইড্রোসিল": ["হাইড্রোসিল"],
      "বাত": ["বাত"],
      "গাউট": ["গাউট"],
      "সায়াটিকা": ["সায়াটিকা"],
      "কোমর": ["কোমর"],
      "ঘাড়": ["ঘাড়"],
      "থাইরয়েড": ["থাইরয়েড", "হাইপোথাইরয়েড", "হাইপারথাইরয়েড"],
      "গলগণ্ড": ["গলগণ্ড"],
      "উদ্বেগ": ["উদ্বেগ"],
      "টেনশন": ["উদ্বেগ", "চিন্তা"],
      "অনিদ্রা": ["অনিদ্রা"],
      "ঘুম": ["অনিদ্রা"],
      "বিষাদ": ["বিষাদ"],
      "ডিপ্রেশন": ["বিষাদ"],
      "শোক": ["শোক"],
      "রাগ": ["রাগ"],
      "দাঁত": ["দাঁত"],
      "হাম": ["হাম"],
      "মাম্পস": ["মাম্পস"],
      "চিকেন পক্স": ["চিকেন"],
      "আঘাত": ["আঘাত"],
      "পোড়া": ["পোড়া"],
      "কামড়": ["কামড়"],
      // নতুন সংযোজন
      "মাইগ্রেন": ["মাইগ্রেন", "মাথা"],
      "মাথা ঘোরা": ["ভার্টিগো", "ঘোরা"],
      "ভার্টিগো": ["ভার্টিগো"],
      "মৃগী": ["মৃগী", "খিঁচুনি"],
      "খিঁচুনি": ["খিঁচুনি", "মৃগী"],
      "পক্ষাঘাত": ["পক্ষাঘাত"],
      "প্যারালাইসিস": ["পক্ষাঘাত"],
      "স্ট্রোক": ["পক্ষাঘাত"],
      "কাঁপুনি": ["কাঁপুনি", "পারকিনসন"],
      "নিউরালজিয়া": ["নিউরালজিয়া", "ট্রাইজেমিনাল"],
      "অ্যালার্জি": ["অ্যালার্জি", "আমবাত", "চুলকানি", "হাঁচি"],
      "হাঁচি": ["হাঁচি", "সর্দি"],
      "ধুলা": ["ধুলাবালি", "অ্যালার্জি"],
      "চুল পড়া": ["চুল"],
      "টাক": ["টাক", "চুল"],
      "খুশকি": ["খুশকি"],
      "নখ": ["নখ"],
      "পাকা চুল": ["পাকা", "চুল"],
      "দাঁত ব্যথা": ["দাঁত", "ব্যথা"],
      "মাড়ি": ["মাড়ি"],
      "মুখে ঘা": ["ঘা", "মুখ"],
      "দুর্গন্ধ": ["দুর্গন্ধ", "মুখ"],
      "জিহ্বা": ["জিহ্বা"],
      "নাক ডাকা": ["নাক", "ডাকা"],
      "মেদ": ["মেদ", "ওজন"],
      "ওজন": ["ওজন", "মেদ"],
      "মোটা": ["মেদ", "ওজন"],
      "রুচি": ["রুচি", "ক্ষুধা"],
      "ক্ষুধা": ["রুচি", "ক্ষুধা"],
      "দুর্বলতা": ["দুর্বলতা"],
      "কোভিড": ["কোভিড"],
      "লং কোভিড": ["কোভিড"],
      "স্বাদ": ["স্বাদ", "গন্ধ"],
      "গন্ধ": ["গন্ধ", "স্বাদ"],
      "হেপাটাইটিস": ["হেপাটাইটিস", "যকৃৎ"],
      "যক্ষ্মা": ["যক্ষ্মা"],
      "টিবি": ["যক্ষ্মা"],
      "লু": ["লু", "সানস্ট্রোক"],
      "সানস্ট্রোক": ["সানস্ট্রোক", "লু"],
      "মচকে": ["মচকে", "স্প্রেইন"],
      "হাড় ভাঙা": ["হাড়", "ভাঙা"],
      "ভ্রমণ বমি": ["ভ্রমণ", "বমি"],
      "মোশন সিকনেস": ["ভ্রমণ", "বমি"],
      "রক্তক্ষরণ": ["রক্তক্ষরণ", "রক্ত"],
      "অপারেশন": ["অপারেশন"],
    };

    // Build tokens: split query, expand synonyms
    const rawTokens = q.split(/[\s,।]+/).filter(Boolean);
    const tokenSet = new Set<string>();
    for (const t of rawTokens) {
      tokenSet.add(t);
      if (SYN[t]) SYN[t].forEach((s) => tokenSet.add(s.toLowerCase()));
    }
    // Also try full query as a synonym key
    if (SYN[q]) SYN[q].forEach((s) => tokenSet.add(s.toLowerCase()));
    const tokens = Array.from(tokenSet);

    const nq = normalizeBn(q);
    const normTokens = Array.from(tokenSet).map((t) => normalizeBn(t)).filter(Boolean);

    const scored = pool
      .map((e) => {
        const symRaw = e.symptom.toLowerCase();
        const catRaw = e.category.toLowerCase();
        const nSym = normalizeBn(e.symptom);
        const nCat = normalizeBn(e.category);
        const nRems = e.remedies.map((r) => normalizeBn(r.name));
        let score = 0;
        // পূর্ণ বাক্যের বোনাস (raw + normalized উভয়ে)
        if (symRaw.includes(q) || nSym.includes(nq)) score += 10;
        if (catRaw.includes(q) || nCat.includes(nq)) score += 5;
        // পুরো query-তে ফাজি (বানানভুল সহনশীল)
        if (nq.length >= 3) {
          score += fuzzyScore(nSym, nq) * 2;
          score += fuzzyScore(nCat, nq);
        }
        for (const t of normTokens) {
          if (!t) continue;
          if (nSym.includes(t)) score += 4;
          else score += fuzzyScore(nSym, t);
          if (nCat.includes(t)) score += 2;
          if (nRems.some((r) => r.includes(t))) score += 3;
          else {
            for (const r of nRems) { const s = fuzzyScore(r, t); if (s) { score += s; break; } }
          }
        }
        return { e, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.e);

    return scored;
  }, [query, activeChapter]);

  // হাইলাইটের জন্য টোকেন — synonym সহ
  const highlightTokens = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [] as string[];
    const raw = q.split(/[\s,।]+/).filter(Boolean);
    const set = new Set<string>([q, ...raw]);
    return Array.from(set);
  }, [query]);




  const selectedEntries = useMemo(
    () => ALL_ENTRIES.filter((e) => selectedIds.has(e.id)),
    [selectedIds, ALL_ENTRIES],
  );

  const [sortBy, setSortBy] = useState<"hits" | "total" | "max">("hits");
  const [viewMode, setViewMode] = useState<"list" | "matrix">("list");

  const scores: Score[] = useMemo(() => {
    if (selectedEntries.length === 0) return [];
    const map = new Map<string, Score>();
    for (const e of selectedEntries) {
      for (const r of e.remedies) {
        const cur: Score = map.get(r.name) ?? {
          remedy: r.name, total: 0, hits: 0, max: 0,
          perEntry: {}, gradeCounts: { 1: 0, 2: 0, 3: 0, 4: 0 },
        };
        cur.total += r.grade;
        cur.hits += 1;
        cur.max = Math.max(cur.max, r.grade) as BanglaGrade;
        cur.perEntry[e.id] = r.grade;
        cur.gradeCounts[r.grade] = (cur.gradeCounts[r.grade] ?? 0) + 1;
        map.set(r.name, cur);
      }
    }
    const arr = Array.from(map.values());
    if (sortBy === "total") arr.sort((a, b) => b.total - a.total || b.hits - a.hits);
    else if (sortBy === "max") arr.sort((a, b) => b.max - a.max || b.hits - a.hits || b.total - a.total);
    else arr.sort((a, b) => b.hits - a.hits || b.total - a.total);
    return arr;
  }, [selectedEntries, sortBy]);

  // শীর্ষ ঔষধ পরিবর্তন হলে Materia Medica থেকে potency/ডোজিং স্বয়ংক্রিয়ভাবে প্রস্তাব করা
  const topRemedyName = scores[0]?.remedy ?? "";
  useEffect(() => {
    if (!dosingAuto || !topRemedyName) return;
    const s = suggestDosing(topRemedyName);
    setPotency(s.potency);
    setDosage(s.dosage);
    setDosingSource(s.source);
  }, [topRemedyName, dosingAuto]);


  const toggle = (id: string) =>
    setSelectedIds((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const { data: patients = [] } = useQuery({
    queryKey: ["patients-list-min"],
    queryFn: async () => {
      return await data.list<{ id: string; name: string; age: number | null }>("patients", {
        orderBy: { col: "created_at", dir: "desc" },
        limit: 100,
      });
    },
  });

  const createRx = useMutation({
    mutationFn: async () => {
      if (!patientId) throw new Error("প্রথমে রোগী বাছুন");
      if (scores.length === 0) throw new Error("রুব্রিক নির্বাচন করুন");
      const userId = await data.currentUserId();
      if (!userId) throw new Error("লগইন প্রয়োজন");
      const top = scores.slice(0, 3).map((r) => ({
        name: r.remedy, score: r.total, hits: r.hits, grade: r.max,
      }));
      const symptoms = selectedEntries.map((e) => ({
        symptom: e.symptom, category: e.category,
      }));
      const inserted = await data.insert<{ id: string }>("prescriptions", {
        user_id: userId,
        patient_id: patientId,
        symptoms,
        remedies: top,
        potency,
        dosage,
      } as never);
      return inserted;
    },
    onSuccess: (d) => {
      toast.success("প্রেসক্রিপশন তৈরি হয়েছে");
      try { window.localStorage.removeItem(STORAGE_KEY); } catch {}
      setSelectedIds(new Set());
      setActiveChapter(null);
      setQuery("");
      navigate({ to: "/prescriptions/$id", params: { id: d.id } });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const topRemedies = scores.slice(0, 12);
  const maxTotal = topRemedies[0]?.total ?? 1;

  return (
    <div className="container mx-auto px-3 md:px-6 py-6 max-w-7xl space-y-6 pb-16">
      <div className="relative overflow-hidden rounded-xl border border-rose-200/60 bg-gradient-to-r from-rose-50 via-orange-50 to-amber-50 px-4 py-2.5 shadow-sm">
        <div className="absolute -top-8 -right-8 h-24 w-24 rounded-full bg-rose-400/15 blur-2xl" />
        <div className="absolute -bottom-8 -left-6 h-24 w-24 rounded-full bg-amber-400/15 blur-2xl" />
        <div className="relative flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 shrink-0 rounded-lg bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 flex items-center justify-center shadow-md ring-1 ring-white/60">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base md:text-lg font-bold tracking-tight leading-tight truncate">
                বাংলা ব্যবহারিক রিপার্টরি
              </h1>
              <p className="text-[10.5px] text-muted-foreground leading-tight tabular-nums">
                <span className="font-semibold text-rose-700">{ALL_ENTRIES.length}</span> রুব্রিক
                <span className="mx-1 opacity-40">·</span>
                <span className="font-semibold text-orange-700">{ALL_CHAPTERS.length}</span> অধ্যায়
                {customEntries.length > 0 && (
                  <>
                    <span className="mx-1 opacity-40">·</span>
                    <span className="font-semibold text-amber-700">{customEntries.length}</span> কাস্টম
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <Button asChild size="sm" className="h-7 px-2.5 text-[11px] bg-rose-600 hover:bg-rose-700 text-white shadow-sm">
              <Link to="/repertory/bangla/add"><Plus className="h-3.5 w-3.5 mr-1" /> যোগ</Link>
            </Button>
            <Button asChild size="sm" className="h-7 px-2.5 text-[11px] bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white shadow-sm border-0">
              <Link to="/repertory/kent"><Brain className="h-3.5 w-3.5 mr-1" /> Kent</Link>
            </Button>
            <Button asChild size="sm" className="h-7 px-2.5 text-[11px] bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white shadow-sm border-0">
              <Link to="/repertory/boericke"><BookMarked className="h-3.5 w-3.5 mr-1" /> বোরিক</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* অধ্যায় নির্বাচন — উপরে চওড়া */}
      <Card className="mb-4">
        <CardHeader className="py-2 px-3">
          <CardTitle className="text-xs flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-rose-600" /> অধ্যায়
          </CardTitle>
        </CardHeader>
        <CardContent className="p-2 pt-0">
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
            <button
              onClick={() => setActiveChapter(null)}
              className={cn(
                "px-2.5 py-1 rounded-full border text-xs font-medium transition",
                !activeChapter
                  ? "bg-rose-500 border-rose-500 text-white"
                  : "bg-background hover:bg-muted border-rose-100",
              )}
            >
              সব
            </button>
            {ALL_CHAPTERS.map((c) => (
              <button
                key={c}
                onClick={() => setActiveChapter(activeChapter === c ? null : c)}
                className={cn(
                  "px-2.5 py-1 rounded-full border text-xs font-medium transition",
                  activeChapter === c
                    ? "bg-gradient-to-br from-rose-500 to-orange-500 text-white border-rose-500"
                    : "bg-rose-50/50 border-rose-100 hover:bg-rose-100/70 text-rose-900",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* বাঁ পাশ — রুব্রিক (ছোট) */}
        <div className="md:col-span-2 space-y-4">

          <Card>
            <CardHeader className="py-3 px-3 flex flex-row items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-sm">
                ফলাফল{" "}
                <span className="text-xs text-muted-foreground font-normal">
                  ({filtered.length}) · নির্বাচিত {selectedIds.size}
                </span>
              </CardTitle>
              <div className="relative w-full md:w-[20rem]">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="লক্ষণ বা ঔষধ খুঁজুন…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
              </div>
              <div className="flex items-center gap-1">
                {selectedIds.size > 0 && (
                  <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setSelectedIds(new Set())}>
                    মুছুন
                  </Button>
                )}
                {(activeChapter || query) && (
                  <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => { setQuery(""); setActiveChapter(null); }}>
                    <X className="h-3 w-3 mr-0.5" /> ফিল্টার
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-3">
              {filtered.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground text-xs">
                  ডান পাশ থেকে অধ্যায় নির্বাচন করুন বা উপরে লক্ষণ লিখুন
                </div>
              ) : (
                <div className="space-y-2">
                  {filtered.map((e) => {
                    const checked = selectedIds.has(e.id);
                    return (
                      <div
                        key={e.id}
                        className={cn(
                          "rounded-md border bg-card p-2.5 transition-all",
                          checked ? "border-rose-300 ring-1 ring-rose-200 bg-rose-50/40" : "hover:shadow-sm",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5 flex-wrap">
                          <div className="flex items-start gap-2">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggle(e.id)}
                              className="mt-0.5"
                            />
                            <div>
                              <div className="text-[10px] text-rose-700 font-medium leading-tight">
                                <Highlight text={e.category} tokens={highlightTokens} />
                              </div>
                              <div className="text-sm font-medium leading-snug">
                                <Highlight text={e.symptom} tokens={highlightTokens} />
                              </div>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            {e.remedies.length}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1 pl-6">
                          {e.remedies.map((r) => {
                            const Icon = gradeIcon(r.grade);
                            return (
                              <Link
                                key={r.name}
                                to="/remedies/$name"
                                params={{ name: r.name }}
                                className={cn(
                                  "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[10px] font-medium hover:scale-105 transition-transform",
                                  gradeClass(r.grade),
                                )}
                              >
                                <Icon className="h-2.5 w-2.5" />
                                <Highlight text={r.name} tokens={highlightTokens} />
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ডান পাশ — অধ্যায় + রিপোর্টাইজেশন প্যানেল */}
        <div className="md:col-span-1 space-y-3 md:sticky md:top-4 md:self-start md:max-h-[calc(100vh-2rem)] md:overflow-y-auto print:hidden">
          {/* রিপোর্টাইজেশন প্যানেল */}

          <Card className="border-rose-200 overflow-hidden">
            <CardHeader className="py-1.5 px-2.5 flex flex-row items-center justify-between bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <CardTitle className="text-[11px] truncate">
                  রিপোর্টাইজেশন · <span className="font-normal opacity-90">{selectedIds.size}র · {scores.length}ঔ</span>
                </CardTitle>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="sm" variant="ghost"
                  className="text-white hover:bg-white/20 h-6 w-6 p-0"
                  title="কপি"
                  onClick={() => {
                    const txt = [
                      `রিপোর্টাইজেশন (${selectedIds.size} রুব্রিক)`,
                      ...selectedEntries.map((e, i) => `${i + 1}. ${e.symptom} [${e.category}]`),
                      "",
                      "শীর্ষ ঔষধ:",
                      ...scores.slice(0, 10).map((s, i) => `${i + 1}. ${s.remedy} — ${s.hits}/${selectedEntries.length} · স্কোর ${s.total}`),
                    ].join("\n");
                    navigator.clipboard?.writeText(txt);
                    toast.success("কপি হয়েছে");
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm" variant="ghost"
                  className="text-white hover:bg-white/20 h-6 w-6 p-0"
                  title="প্রিন্ট"
                  onClick={() => window.print()}
                >
                  <Printer className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm" variant="ghost"
                  className="text-white hover:bg-white/20 h-6 w-6 p-0"
                  title="সব মুছুন"
                  onClick={() => setSelectedIds(new Set())}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm" variant="ghost"
                  className="text-white hover:bg-white/20 h-6 w-6 p-0"
                  onClick={() => setPanelOpen((v) => !v)}
                >
                  {panelOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                </Button>
              </div>
            </CardHeader>
            {panelOpen && (
              <CardContent className="p-2 space-y-2">
                {selectedIds.size === 0 ? (
                  <div className="text-center py-6 text-muted-foreground text-[11px]">
                    বাঁ পাশ থেকে রুব্রিক নির্বাচন করুন
                  </div>
                ) : (
                  <>
                    {/* নির্বাচিত রুব্রিক চিপস */}
                    <div className="flex flex-wrap gap-1 max-h-14 overflow-y-auto">
                      {selectedEntries.map((e) => (
                        <button
                          key={e.id}
                          onClick={() => toggle(e.id)}
                          className="group inline-flex items-center gap-0.5 max-w-full rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 px-1.5 py-0 text-[10px] leading-4 transition"
                          title="সরান"
                        >
                          <span className="truncate max-w-[10rem]">{e.symptom}</span>
                          <X className="h-2.5 w-2.5 opacity-60 group-hover:opacity-100" />
                        </button>
                      ))}
                    </div>

                    {/* টপ ৩ ঔষধ — হাইলাইট কার্ড */}
                    {scores.length > 0 && (
                      <div className="rounded-lg border border-amber-200 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-1.5 shadow-inner">
                        <div className="flex items-center justify-between mb-1 px-0.5">
                          <div className="flex items-center gap-1 text-[10px] font-semibold text-rose-700">
                            <Sparkles className="h-3 w-3" /> শীর্ষ ৩ ঔষধ
                          </div>
                          <span className="text-[9px] text-muted-foreground tabular-nums">
                            {selectedEntries.length} রুব্রিক
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {[0, 1, 2].map((i) => {
                            const s = scores[i];
                            const RankIcon = i === 0 ? Crown : i === 1 ? Trophy : Medal;
                            const bg =
                              i === 0
                                ? "from-amber-400 to-yellow-500"
                                : i === 1
                                ? "from-violet-400 to-purple-500"
                                : "from-sky-400 to-cyan-500";
                            const ring =
                              i === 0 ? "ring-amber-300" : i === 1 ? "ring-violet-300" : "ring-sky-300";
                            if (!s) {
                              return (
                                <div
                                  key={i}
                                  className="rounded-md border border-dashed border-muted bg-background/40 p-1.5 text-center text-[10px] text-muted-foreground"
                                >
                                  —
                                </div>
                              );
                            }
                            return (
                              <Link
                                key={s.remedy}
                                to="/remedies/$name"
                                params={{ name: s.remedy }}
                                className={cn(
                                  "group relative flex items-center gap-2 rounded-full bg-background/90 backdrop-blur border pl-1 pr-2 py-1 hover:shadow-md hover:-translate-y-0.5 transition-all ring-1",
                                  ring,
                                )}
                                title={`${s.remedy} · কভারেজ ${s.hits}/${selectedEntries.length} · স্কোর ${s.total}`}
                              >
                                <div
                                  className={cn(
                                    "h-6 w-6 shrink-0 rounded-full bg-gradient-to-br flex items-center justify-center shadow-sm",
                                    bg,
                                  )}
                                >
                                  <RankIcon className="h-3 w-3 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="text-[11px] font-bold truncate text-foreground leading-tight">
                                      {s.remedy}
                                    </div>
                                    <div className="flex items-center gap-1 text-[9px] text-muted-foreground tabular-nums shrink-0">
                                      <span className="font-semibold text-rose-600">{s.total}</span>
                                      <span className="opacity-50">·</span>
                                      <span>{s.hits}/{selectedEntries.length}</span>
                                    </div>
                                  </div>
                                  <div className="mt-0.5 h-[3px] rounded-full bg-muted/70 overflow-hidden">
                                    <div
                                      className={cn("h-full bg-gradient-to-r rounded-full", bg)}
                                      style={{ width: `${(s.total / maxTotal) * 100}%` }}
                                    />
                                  </div>
                                </div>
                                {i === 0 && (
                                  <button
                                    type="button"
                                    disabled={!patientId || createRx.isPending}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      createRx.mutate();
                                    }}
                                    title={!patientId ? "প্রথমে রোগী নির্বাচন করুন" : `${s.remedy} দিয়ে প্রেসক্রিপশন তৈরি করুন`}
                                    className="shrink-0 h-5 w-5 rounded-full bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 text-white shadow ring-1 ring-white flex items-center justify-center hover:scale-110 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <FileText className="h-2.5 w-2.5" />
                                  </button>
                                )}
                              </Link>
                            );
                          })}
                        </div>
                        <Button
                          size="sm"
                          className="w-full h-7 mt-1.5 text-[11px] bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white hover:opacity-90 gap-1"
                          disabled={!patientId || createRx.isPending}
                          onClick={() => createRx.mutate()}
                          title={!patientId ? "প্রথমে রোগী নির্বাচন করুন" : "প্রেসক্রিপশন তৈরি করুন"}
                        >
                          <FileText className="h-3 w-3" />
                          {createRx.isPending
                            ? "তৈরি হচ্ছে..."
                            : `প্রেসক্রিপশনে যান${scores[0] ? ` — ${scores[0].remedy}` : ""}`}
                        </Button>
                      </div>
                    )}

                    {/* কন্ট্রোলস: sort + view mode */}
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1 text-[10px]">
                        <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                        <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
                          <SelectTrigger className="h-6 text-[10px] w-32 px-1.5">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hits" className="text-xs">কভারেজ</SelectItem>
                            <SelectItem value="total" className="text-xs">মোট স্কোর</SelectItem>
                            <SelectItem value="max" className="text-xs">সর্বোচ্চ গ্রেড</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="inline-flex rounded-md border overflow-hidden">
                        <button
                          onClick={() => setViewMode("list")}
                          className={cn("px-1.5 py-0.5 text-[10px] flex items-center gap-0.5", viewMode === "list" ? "bg-rose-500 text-white" : "hover:bg-muted")}
                        >
                          <List className="h-3 w-3" /> তালিকা
                        </button>
                        <button
                          onClick={() => setViewMode("matrix")}
                          className={cn("px-1.5 py-0.5 text-[10px] flex items-center gap-0.5", viewMode === "matrix" ? "bg-rose-500 text-white" : "hover:bg-muted")}
                        >
                          <Grid3x3 className="h-3 w-3" /> ম্যাট্রিক্স
                        </button>
                      </div>
                    </div>

                    {/* ফলাফল */}
                    {viewMode === "list" ? (
                      <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1">
                        {topRemedies.map((s, i) => {
                          const RankIcon = i === 0 ? Crown : i === 1 ? Trophy : i === 2 ? Medal : Award;
                          const rankColor =
                            i === 0 ? "text-amber-500" : i === 1 ? "text-violet-500" : i === 2 ? "text-sky-500" : "text-slate-400";
                          return (
                            <Link
                              key={s.remedy}
                              to="/remedies/$name"
                              params={{ name: s.remedy }}
                              className="flex items-center gap-1.5 text-[11px] rounded p-1 hover:bg-rose-50/70 transition"
                            >
                              <RankIcon className={cn("h-3 w-3 shrink-0", rankColor)} />
                              <span className="w-3 text-[10px] text-muted-foreground text-right tabular-nums">{i + 1}</span>
                              <span className="font-semibold w-20 truncate">{s.remedy}</span>
                              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-rose-500 to-orange-500"
                                  style={{ width: `${(s.total / maxTotal) * 100}%` }}
                                />
                              </div>
                              <span className="text-[10px] tabular-nums text-muted-foreground w-10 text-right">
                                {s.hits}/{selectedEntries.length}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="max-h-56 overflow-auto border rounded-md">
                        <table className="text-[10px] w-full border-collapse">
                          <thead className="sticky top-0 bg-rose-50 z-10">
                            <tr>
                              <th className="text-left p-1 border-b font-semibold">ঔষধ</th>
                              {selectedEntries.map((e, i) => (
                                <th
                                  key={e.id}
                                  className="p-1 border-b border-l text-center font-medium w-6"
                                  title={e.symptom}
                                >
                                  {i + 1}
                                </th>
                              ))}
                              <th className="p-1 border-b border-l text-center font-semibold">স্কোর</th>
                            </tr>
                          </thead>
                          <tbody>
                            {topRemedies.map((s) => (
                              <tr key={s.remedy} className="hover:bg-rose-50/40">
                                <td className="p-1 border-b font-semibold whitespace-nowrap">
                                  <Link to="/remedies/$name" params={{ name: s.remedy }} className="hover:underline">
                                    {s.remedy}
                                  </Link>
                                </td>
                                {selectedEntries.map((e) => {
                                  const g = s.perEntry[e.id];
                                  return (
                                    <td key={e.id} className="p-0.5 border-b border-l text-center">
                                      {g ? (
                                        <span className={cn("inline-block w-4 h-4 rounded font-mono text-[9px] leading-4", gradeClass(g))}>
                                          {g}
                                        </span>
                                      ) : (
                                        <span className="text-muted-foreground/40">·</span>
                                      )}
                                    </td>
                                  );
                                })}
                                <td className="p-1 border-b border-l text-center font-semibold tabular-nums">{s.total}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* প্রেসক্রিপশন কন্ট্রোল */}
                    <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t">
                      <Select value={patientId} onValueChange={setPatientId}>
                        <SelectTrigger className="h-7 text-[10px] px-1.5">
                          <SelectValue placeholder="রোগী বাছুন" />
                        </SelectTrigger>
                        <SelectContent>
                          {patients.map((p: { id: string; name: string; age: number | null }) => (
                            <SelectItem key={p.id} value={p.id} className="text-xs">
                              {p.name}{p.age ? ` (${p.age})` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select
                        value={potency}
                        onValueChange={(v) => { setPotency(v); setDosingAuto(false); setDosingSource("manual"); }}
                      >
                        <SelectTrigger className="h-7 text-[10px] px-1.5">
                          <SelectValue placeholder="শক্তি" />
                        </SelectTrigger>
                        <SelectContent>
                          {["6", "30", "200", "1M", "10M", "0/1", "0/3"].map((p) => (
                            <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[10px] text-muted-foreground">ডোজিং</label>
                        <div className="flex items-center gap-1.5">
                          {dosingSource === "mm" && dosingAuto && (
                            <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 border-emerald-300 text-emerald-700 bg-emerald-50">
                              MM প্রস্তাব
                            </Badge>
                          )}
                          {!dosingAuto && topRemedyName && (
                            <button
                              type="button"
                              onClick={() => {
                                const s = suggestDosing(topRemedyName);
                                setPotency(s.potency);
                                setDosage(s.dosage);
                                setDosingSource(s.source);
                                setDosingAuto(true);
                              }}
                              className="text-[9px] text-rose-600 hover:underline"
                            >
                              MM প্রস্তাব ব্যবহার করুন
                            </button>
                          )}
                        </div>
                      </div>
                      <Input
                        value={dosage}
                        onChange={(e) => { setDosage(e.target.value); setDosingAuto(false); setDosingSource("manual"); }}
                        placeholder="ডোজিং নির্দেশনা"
                        className="h-7 text-[10px] px-2"
                      />
                    </div>


                    <Button
                      className="w-full h-7 text-[11px] bg-gradient-to-r from-rose-500 to-orange-500 hover:opacity-90"
                      size="sm"
                      disabled={!patientId || createRx.isPending}
                      onClick={() => createRx.mutate()}
                    >
                      <FileText className="h-3 w-3 mr-1" />
                      {createRx.isPending ? "তৈরি হচ্ছে..." : `প্রেসক্রিপশন${scores[0] ? ` — ${scores[0].remedy}` : ""}`}
                    </Button>
                  </>
                )}
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

