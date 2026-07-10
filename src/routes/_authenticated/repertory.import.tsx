import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import Papa from "papaparse";
import { data } from "@/lib/data-adapter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileJson, FileSpreadsheet, ArrowLeft, CheckCircle2, AlertCircle, Loader2, Trash2, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { sampleRepertory, toCsv } from "@/data/sample-repertory";

export const Route = createFileRoute("/_authenticated/repertory/import")({
  head: () => ({ meta: [{ title: "রিপার্টরি আমদানি — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  component: ImportPage,
});

type Remedy = { name: string; grade: 1 | 2 | 3; note?: string };
type Entry = { symptom: string; category: string; remedies: Remedy[]; source?: string; notes?: string };


function ImportPage() {
  const qc = useQueryClient();
  const router = useRouter();
  const [parsed, setParsed] = useState<Entry[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [remoteUrl, setRemoteUrl] = useState<string>("");
  const [fetching, setFetching] = useState(false);

  const { data: existingCount = 0 } = useQuery({
    queryKey: ["repertory-count"],
    queryFn: () => data.count("repertory_entries"),
  });

  async function handleFile(file: File) {
    setParseError(null);
    setParsed([]);
    setFileName(file.name);
    try {
      const text = await file.text();
      let entries: Entry[] = [];
      if (file.name.toLowerCase().endsWith(".json")) {
        entries = parseJson(text);
      } else {
        entries = parseCsv(text);
      }
      if (entries.length === 0) throw new Error("কোনো বৈধ এন্ট্রি পাওয়া যায়নি");
      setParsed(entries);
    } catch (e) {
      setParseError(e instanceof Error ? e.message : String(e));
    }
  }

  async function handleRemote(url: string) {
    const u = url.trim();
    if (!u) return;
    setParseError(null);
    setParsed([]);
    setFileName(u.split("/").pop() || u);
    setFetching(true);
    try {
      const proxies = [
        u,
        `https://corsproxy.io/?${encodeURIComponent(u)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
      ];
      let text = "";
      let lastErr: unknown = null;
      for (const p of proxies) {
        try {
          const res = await fetch(p);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          text = await res.text();
          if (text) break;
        } catch (e) { lastErr = e; }
      }
      if (!text) throw lastErr ?? new Error("ফাইল ডাউনলোড করা যায়নি");
      const isJson = u.toLowerCase().endsWith(".json") || text.trim().startsWith("[") || text.trim().startsWith("{");
      const entries = isJson ? parseJson(text) : parseCsv(text);
      if (entries.length === 0) throw new Error("কোনো বৈধ এন্ট্রি পাওয়া যায়নি");
      setParsed(entries);
      toast.success(`${entries.length} টি রুব্রিক পাওয়া গেছে`);
    } catch (e) {
      setParseError("URL থেকে আনতে ব্যর্থ: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setFetching(false);
    }
  }


  const upload = useMutation({
    mutationFn: async () => {
      const userId = await data.currentUserId();
      if (!userId) throw new Error("লগইন প্রয়োজন");

      // fetch existing symptoms to skip duplicates
      const existing = await data.list<{ symptom: string }>("repertory_entries", { filter: { user_id: userId } });
      const existingSet = new Set(existing.map((r) => r.symptom));

      const dedupedMap = new Map<string, { user_id: string; symptom: string; category: string; remedies: Remedy[]; source: string; notes: string | null }>();
      let skippedExisting = 0;
      for (const e of parsed) {
        if (existingSet.has(e.symptom)) { skippedExisting++; continue; }
        if (dedupedMap.has(e.symptom)) continue;
        dedupedMap.set(e.symptom, {
          user_id: userId,
          symptom: e.symptom,
          category: e.category || "অন্যান্য",
          remedies: e.remedies,
          source: e.source && e.source.trim() ? e.source.trim() : "Kent's Repertory",
          notes: e.notes && e.notes.trim() ? e.notes.trim() : null,
        });
      }
      const rows = Array.from(dedupedMap.values());

      const chunkSize = 500;
      for (let i = 0; i < rows.length; i += chunkSize) {
        await data.insertMany("repertory_entries", rows.slice(i, i + chunkSize));
      }
      return { inserted: rows.length, skipped: skippedExisting };
    },
    onSuccess: ({ inserted, skipped }) => {
      toast.success(`${inserted} টি লক্ষণ যুক্ত হয়েছে${skipped ? ` · ${skipped} টি ডুপ্লিকেট স্কিপ` : ""}`);
      qc.invalidateQueries({ queryKey: ["repertory-count"] });
      qc.invalidateQueries({ queryKey: ["repertory-entries"] });
      router.navigate({ to: "/repertory" });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const clearAll = useMutation({
    mutationFn: async () => {
      const userId = await data.currentUserId();
      if (!userId) throw new Error("লগইন প্রয়োজন");
      await data.removeWhere("repertory_entries", { user_id: userId });
    },
    onSuccess: () => {
      toast.success("সব এন্ট্রি মুছে ফেলা হয়েছে");
      qc.invalidateQueries({ queryKey: ["repertory-count"] });
      qc.invalidateQueries({ queryKey: ["repertory-entries"] });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link to="/repertory"><ArrowLeft className="h-4 w-4 mr-2" /> রিপার্টরিতে ফিরুন</Link>
      </Button>

      <div>
        <h1 className="text-3xl font-bold">রিপার্টরি আমদানি</h1>
        <p className="text-muted-foreground mt-1">
          CSV বা JSON ফাইল আপলোড করে আপনার সম্পূর্ণ লক্ষণ ও ঔষধ ডেটাবেসে যোগ করুন।
          বর্তমানে সংরক্ষিত: <strong>{existingCount}</strong> টি লক্ষণ।
        </p>
      </div>

      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-accent/20">
        <CardContent className="p-5 flex items-start gap-4 flex-wrap">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="font-medium">কোথায় শুরু করবেন বুঝতে পারছেন না?</div>
            <p className="text-sm text-muted-foreground mt-1">
              {sampleRepertory.length}টি কিউরেটেড বাংলা লক্ষণসহ নমুনা ফাইল ডাউনলোড করুন, প্রয়োজনে সম্পাদনা করুন এবং পুনরায় আপলোড করুন।
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" variant="outline" onClick={() => downloadFile("repertory-sample.csv", toCsv(sampleRepertory), "text/csv;charset=utf-8")}>
              <Download className="h-4 w-4 mr-2" /> CSV নমুনা
            </Button>
            <Button size="sm" variant="outline" onClick={() => downloadFile("repertory-sample.json", JSON.stringify(sampleRepertory, null, 2), "application/json;charset=utf-8")}>
              <Download className="h-4 w-4 mr-2" /> JSON নমুনা
            </Button>
            <Button size="sm" onClick={() => setParsed(sampleRepertory)}>
              <Sparkles className="h-4 w-4 mr-2" /> সরাসরি লোড
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <FormatCard
          icon={<FileSpreadsheet className="h-5 w-5" />}
          title="CSV ফরম্যাট"
          example={`symptom,category,remedy,grade
মাথাব্যথা সকালে,মাথা,Bryonia,3
মাথাব্যথা সকালে,মাথা,Nux Vom,2
জ্বর কাঁপুনি সহ,জ্বর,Aconite,3`}
        />
        <FormatCard
          icon={<FileJson className="h-5 w-5" />}
          title="JSON ফরম্যাট"
          example={`[
  {
    "symptom": "মাথাব্যথা সকালে",
    "category": "মাথা",
    "remedies": [
      { "name": "Bryonia", "grade": 3 },
      { "name": "Nux Vom", "grade": 2 }
    ]
  }
]`}
        />
      </div>

      <Card className="border-emerald-200/60 bg-gradient-to-br from-emerald-50/60 to-teal-50/30 dark:from-emerald-950/20 dark:to-teal-950/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <FileJson className="h-4 w-4" /> সমর্থিত উৎস (অটো-ডিটেক্ট)
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 list-disc pl-5 text-muted-foreground">
            <li><strong className="text-foreground">OpenRep</strong> — JSON/CSV এক্সপোর্ট (rubric + remedies)</li>
            <li><strong className="text-foreground">OpenHomeopathy</strong> — symptom + medicines[{`{name,intensity}`}]</li>
            <li><strong className="text-foreground">Synthesis-compatible JSON</strong> — chapters/rubrics nested, degree 1–4</li>
            <li><strong className="text-foreground">Kent Structured DB</strong> — chapter/section/rubric ট্রি</li>
            <li><strong className="text-foreground">User-created DB</strong> — উপরের CSV/JSON শেপ</li>
          </ul>
          <p className="text-xs text-muted-foreground">
            ফিল্ড নাম স্বয়ংক্রিয়ভাবে ম্যাপ হয়: <code>symptom/rubric/text</code>, <code>category/chapter/section</code>,
            <code> remedies/medicines</code>, <code>grade/degree/intensity</code>। ডুপ্লিকেট লক্ষণ স্কিপ হবে।
          </p>
        </CardContent>
      </Card>

      <Card className="border-blue-200/60 bg-gradient-to-br from-blue-50/60 to-indigo-50/30 dark:from-blue-950/20 dark:to-indigo-950/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Download className="h-4 w-4" /> পূর্ণাঙ্গ Kent রিপার্টরি (পাবলিক ডোমেইন)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            নিচের যেকোনো উৎস থেকে সরাসরি রাও JSON/CSV URL কপি করে এখানে পেস্ট করুন — অটো-পার্স ও আপলোড হবে।
          </p>
          <ul className="text-xs space-y-1 text-muted-foreground list-disc pl-5">
            <li>GitHub: <code>github.com</code> সার্চ → "kent repertory json" — Raw URL কপি করুন</li>
            <li>Archive.org: <a className="text-primary underline" href="https://archive.org/details/repertoryofhomoe00kent" target="_blank" rel="noreferrer">Kent's Repertory (1897)</a></li>
            <li>OpenRep SYNOPSIS এক্সপোর্ট (.json/.csv)</li>
          </ul>
          <div className="flex gap-2 flex-wrap">
            <input
              type="url"
              value={remoteUrl}
              onChange={(e) => setRemoteUrl(e.target.value)}
              placeholder="https://.../kent-repertory.json"
              className="flex-1 min-w-[260px] px-3 py-2 text-sm border rounded-md bg-background"
            />
            <Button size="sm" disabled={fetching || !remoteUrl.trim()} onClick={() => handleRemote(remoteUrl)}>
              {fetching ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> আনছি...</> : <><Download className="h-4 w-4 mr-2" /> URL থেকে আনুন</>}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            CORS ব্লক হলে স্বয়ংক্রিয়ভাবে পাবলিক প্রক্সির মাধ্যমে চেষ্টা করা হবে।
          </p>
        </CardContent>
      </Card>


      <Card>
        <CardHeader>
          <CardTitle>ফাইল আপলোড</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg py-10 cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors">
            <Upload className="h-8 w-8 text-muted-foreground" />
            <div className="text-sm">
              <span className="font-medium text-primary">ক্লিক করে ফাইল বাছুন</span>{" "}
              <span className="text-muted-foreground">অথবা টেনে ছাড়ুন</span>
            </div>
            <div className="text-xs text-muted-foreground">.csv বা .json (UTF-8)</div>
            <input
              type="file"
              accept=".csv,.json,application/json,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>

          {fileName && (
            <div className="text-sm text-muted-foreground">
              নির্বাচিত ফাইল: <span className="font-medium text-foreground">{fileName}</span>
            </div>
          )}

          {parseError && (
            <div className="flex items-start gap-2 text-sm bg-destructive/10 text-destructive p-3 rounded-md">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {parsed.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  <strong>{parsed.length}</strong> টি লক্ষণ পাওয়া গেছে ·{" "}
                  <strong>{new Set(parsed.flatMap((p) => p.remedies.map((r) => r.name))).size}</strong> টি অনন্য ঔষধ
                </span>
              </div>
              <div className="max-h-64 overflow-auto border rounded-md text-sm divide-y">
                {parsed.slice(0, 50).map((e, i) => (
                  <div key={i} className="px-3 py-2">
                    <div className="font-medium">{e.symptom}</div>
                    <div className="text-xs text-muted-foreground">
                      {e.category} · {e.remedies.map((r) => `${r.name}(${r.grade})`).join(", ")}
                    </div>
                    {e.notes && <div className="text-xs text-muted-foreground mt-0.5 italic">📝 {e.notes}</div>}
                    {e.source && <div className="text-[10px] text-muted-foreground/80 mt-0.5">সূত্র: {e.source}</div>}
                  </div>
                ))}

                {parsed.length > 50 && (
                  <div className="px-3 py-2 text-xs text-muted-foreground text-center">
                    আরও {parsed.length - 50} টি...
                  </div>
                )}
              </div>
              <Button className="w-full" disabled={upload.isPending} onClick={() => upload.mutate()}>
                {upload.isPending ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> আপলোড হচ্ছে...</>
                ) : (
                  <><Upload className="h-4 w-4 mr-2" /> ডেটাবেসে সংরক্ষণ করুন</>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {existingCount > 0 && (
        <Card className="border-destructive/30">
          <CardContent className="p-5 flex items-center justify-between gap-3">
            <div>
              <div className="font-medium">সব এন্ট্রি মুছে ফেলুন</div>
              <div className="text-sm text-muted-foreground">নতুন করে শুরু করতে চাইলে</div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" /> সব মুছুন
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>সব এন্ট্রি মুছবেন?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {existingCount} টি লক্ষণ স্থায়ীভাবে মুছে যাবে। এটি ফিরিয়ে আনা যাবে না।
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>বাতিল</AlertDialogCancel>
                  <AlertDialogAction onClick={() => clearAll.mutate()}>মুছুন</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function FormatCard({ icon, title, example }: { icon: React.ReactNode; title: string; example: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">{icon} {title}</CardTitle>
      </CardHeader>
      <CardContent>
        <pre className="text-xs bg-muted/50 p-3 rounded-md overflow-auto whitespace-pre">{example}</pre>
      </CardContent>
    </Card>
  );
}

function downloadFile(filename: string, content: string, mime: string) {
  try {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.target = "_self";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    // Fallback for sandboxed preview iframes that block downloads:
    // open the content in a new tab so the user can save manually.
    setTimeout(() => {
      try {
        const isSandboxed = window.self !== window.top;
        if (isSandboxed) {
          const dataUrl = `data:${mime},` + encodeURIComponent(content);
          const w = window.open(dataUrl, "_blank", "noopener,noreferrer");
          if (!w) {
            toast.message("ডাউনলোড ব্লক হয়েছে", {
              description: "ব্রাউজারে পপ-আপ অনুমতি দিন অথবা অ্যাপটি নতুন ট্যাবে খুলে আবার চেষ্টা করুন।",
            });
          }
        }
      } catch {
        // ignore
      }
    }, 150);
  } catch (e) {
    toast.error("ডাউনলোড ব্যর্থ: " + (e instanceof Error ? e.message : String(e)));
  }
}

function normGrade(v: unknown): 1 | 2 | 3 {
  const n = Number(v);
  if (n >= 4) return 3; // Synthesis sometimes uses grade 4 → map to 3
  if (n === 1 || n === 2 || n === 3) return n as 1 | 2 | 3;
  // text grades: "bold"/"italic"/"plain"
  const s = String(v ?? "").toLowerCase();
  if (s.includes("bold") || s === "3") return 3;
  if (s.includes("ital") || s === "2") return 2;
  if (s.includes("plain") || s === "1") return 1;
  return 2;
}

// Parses a remedies string like "Acon(1), Bell.(2), Sulph(3)" or "Bry 3, Nux-v 2"
function parseRemedyString(s: string): Remedy[] {
  if (!s) return [];
  const parts = s.split(/[,;|]+/).map((p) => p.trim()).filter(Boolean);
  const out: Remedy[] = [];
  for (const p of parts) {
    const m = p.match(/^(.+?)\s*[\(\[\s]\s*(\d)\s*[\)\]]?\s*$/);
    if (m) out.push({ name: m[1].trim(), grade: normGrade(m[2]) });
    else out.push({ name: p, grade: 2 });
  }
  return out.filter((r) => r.name);
}

type AnyObj = Record<string, unknown>;
const pick = (o: AnyObj, ...keys: string[]): unknown => {
  for (const k of keys) if (o[k] != null) return o[k];
  return undefined;
};

function normalizeRow(row: AnyObj): Entry | null {
  // symptom/rubric field — covers OpenRep, Synthesis, OpenHomeopathy, Kent DB, custom
  const symptom = String(
    pick(row, "symptom", "rubric", "text", "name", "title", "subrubric", "lemma") ?? ""
  ).trim();
  if (!symptom) return null;

  const category = String(
    pick(row, "category", "chapter", "section", "group", "kapitel") ?? "অন্যান্য"
  ).trim() || "অন্যান্য";

  const source = (() => {
    const v = pick(row, "source", "book", "repertory", "origin");
    return v ? String(v).trim() : undefined;
  })();
  const notes = (() => {
    const v = pick(row, "notes", "note", "comment", "description");
    return v ? String(v).trim() : undefined;
  })();

  // remedies: array form OR string form
  let remedies: Remedy[] = [];
  const rawRem = pick(row, "remedies", "medicines", "meds", "drugs", "remedy_list");
  if (Array.isArray(rawRem)) {
    remedies = rawRem
      .map((r): Remedy => {
        if (typeof r === "string") return { name: r.trim(), grade: 2 };
        const obj = r as AnyObj;
        return {
          name: String(pick(obj, "name", "remedy", "medicine", "abbr", "abbreviation") ?? "").trim(),
          grade: normGrade(pick(obj, "grade", "degree", "intensity", "weight", "rank")),
          note: (() => { const n = pick(obj, "note", "notes"); return n ? String(n).trim() : undefined; })(),
        };
      })
      .filter((r) => r.name);
  } else if (typeof rawRem === "string") {
    remedies = parseRemedyString(rawRem);
  }

  // OpenRep-style alternative: row has remedy + grade on each row (handled by CSV grouping; here single)
  if (remedies.length === 0) {
    const single = pick(row, "remedy", "medicine");
    if (single) remedies = [{ name: String(single).trim(), grade: normGrade(pick(row, "grade", "degree", "intensity")) }];
  }

  if (remedies.length === 0) return null;
  return { symptom, category, remedies, source, notes };
}

function parseJson(text: string): Entry[] {
  const data = JSON.parse(text);
  // Accept: array, {entries:[]}, {rubrics:[]}, {data:[]}, Synthesis {chapters:[{rubrics:[...]}]}, Kent {chapter:{sections:[{rubrics:[...]}]}}
  let rows: AnyObj[] = [];
  const collect = (node: unknown, inheritedCategory?: string): void => {
    if (!node) return;
    if (Array.isArray(node)) { for (const it of node) collect(it, inheritedCategory); return; }
    if (typeof node !== "object") return;
    const obj = node as AnyObj;
    const cat = String(pick(obj, "chapter", "section", "category", "group") ?? inheritedCategory ?? "") || inheritedCategory;
    // nested containers
    const nested = pick(obj, "rubrics", "entries", "items", "children", "subrubrics", "data");
    if (nested) collect(nested, cat);
    const chapters = pick(obj, "chapters", "sections");
    if (chapters) collect(chapters, cat);
    // leaf candidate
    if (pick(obj, "symptom", "rubric", "text", "name", "title")) {
      rows.push(cat && !obj.category && !obj.chapter ? { ...obj, category: cat } : obj);
    }
  };
  if (Array.isArray(data)) rows = data as AnyObj[];
  else collect(data);

  const out: Entry[] = [];
  const seen = new Map<string, Entry>();
  for (const r of rows) {
    const entry = normalizeRow(r);
    if (!entry) continue;
    // merge remedies if the same symptom appears multiple times in the file
    const prev = seen.get(entry.symptom);
    if (prev) {
      const names = new Set(prev.remedies.map((x) => x.name.toLowerCase()));
      for (const rem of entry.remedies) {
        if (!names.has(rem.name.toLowerCase())) { prev.remedies.push(rem); names.add(rem.name.toLowerCase()); }
      }
    } else {
      seen.set(entry.symptom, entry);
      out.push(entry);
    }
  }
  if (out.length === 0) throw new Error("সমর্থিত কোনো ফরম্যাট সনাক্ত হয়নি (OpenRep / Synthesis / Kent DB / কাস্টম)");
  return out;
}

function parseCsv(text: string): Entry[] {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  if (result.errors.length > 0) {
    throw new Error("CSV পার্স ত্রুটি: " + result.errors[0].message);
  }
  const grouped = new Map<string, Entry>();
  for (const row of result.data) {
    const symptom = (row.symptom ?? row.rubric ?? row.text ?? "").trim();
    if (!symptom) continue;
    const category = (row.category ?? row.chapter ?? row.section ?? "অন্যান্য").trim() || "অন্যান্য";
    const source = (row.source ?? row.book ?? "").trim() || undefined;
    const notes = (row.notes ?? row.entry_notes ?? "").trim() || undefined;
    if (!grouped.has(symptom)) grouped.set(symptom, { symptom, category, remedies: [], source, notes });
    const entry = grouped.get(symptom)!;
    if (source && !entry.source) entry.source = source;
    if (notes && !entry.notes) entry.notes = notes;

    // Multi-remedy column: "remedies" / "medicines" as "Acon(2), Bell(3)"
    const bulk = (row.remedies ?? row.medicines ?? "").trim();
    if (bulk) {
      for (const r of parseRemedyString(bulk)) entry.remedies.push(r);
      continue;
    }
    // Single-remedy row
    const remedyName = (row.remedy ?? row.medicine ?? "").trim();
    if (!remedyName) continue;
    const grade = normGrade(row.grade ?? row.degree ?? row.intensity);
    const remedyNote = (row.remedy_note ?? row.note ?? "").trim() || undefined;
    entry.remedies.push({ name: remedyName, grade, note: remedyNote });
  }
  return [...grouped.values()].filter((e) => e.remedies.length > 0);
}

