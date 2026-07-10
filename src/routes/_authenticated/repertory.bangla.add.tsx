import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Plus, Trash2, Upload, Download, Save, Sparkles, FileJson, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { BANGLA_CHAPTERS, type BanglaEntry, type BanglaGrade, type BanglaRemedy } from "@/data/bangla-repertory";
import {
  addCustomEntry, importCustomBangla, loadCustomBangla, removeCustomEntry, toCsv, parseBanglaImport,
} from "@/lib/bangla-repertory-custom";

export const Route = createFileRoute("/_authenticated/repertory/bangla/add")({
  head: () => ({ meta: [{ title: "বাংলা রিপার্টরি — নতুন এন্ট্রি যোগ" }] }),
  component: AddPage,
});

type RemedyDraft = { name: string; grade: BanglaGrade };

function AddPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<BanglaEntry[]>([]);
  const [category, setCategory] = useState<string>("");
  const [customCategory, setCustomCategory] = useState<string>("");
  const [symptom, setSymptom] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [remedies, setRemedies] = useState<RemedyDraft[]>([{ name: "", grade: 3 }]);
  const [importText, setImportText] = useState<string>("");
  const [importMode, setImportMode] = useState<"append" | "replace">("append");

  useEffect(() => {
    setItems(loadCustomBangla());
    const h = () => setItems(loadCustomBangla());
    window.addEventListener("bn-repertory-custom-changed", h);
    return () => window.removeEventListener("bn-repertory-custom-changed", h);
  }, []);

  const effectiveCategory = category === "__custom__" ? customCategory.trim() : category;

  function submit() {
    const cat = effectiveCategory || "অন্যান্য";
    const sym = symptom.trim();
    const rems: BanglaRemedy[] = remedies
      .map((r) => ({ name: r.name.trim(), grade: r.grade }))
      .filter((r) => r.name);
    if (!sym) return toast.error("লক্ষণ লিখুন");
    if (rems.length === 0) return toast.error("কমপক্ষে একটি ঔষধ যোগ করুন");
    addCustomEntry({ category: cat, symptom: sym, remedies: rems, note: note.trim() || undefined });
    toast.success("এন্ট্রি যোগ হয়েছে");
    setSymptom(""); setNote(""); setRemedies([{ name: "", grade: 3 }]);
  }

  function handleFile(file: File) {
    file.text().then((text) => {
      try {
        const parsed = parseBanglaImport(text, file.name);
        if (parsed.length === 0) return toast.error("কোনো বৈধ এন্ট্রি পাওয়া যায়নি");
        const added = importCustomBangla(parsed, importMode);
        toast.success(`${added} টি এন্ট্রি ${importMode === "replace" ? "রিপ্লেস" : "যোগ"} হয়েছে`);
      } catch (e) {
        toast.error("পার্স ব্যর্থ: " + (e instanceof Error ? e.message : String(e)));
      }
    });
  }

  function handlePaste() {
    if (!importText.trim()) return toast.error("টেক্সট পেস্ট করুন");
    try {
      const parsed = parseBanglaImport(importText);
      if (parsed.length === 0) return toast.error("কোনো বৈধ এন্ট্রি পাওয়া যায়নি");
      const added = importCustomBangla(parsed, importMode);
      toast.success(`${added} টি এন্ট্রি যোগ হয়েছে`);
      setImportText("");
    } catch (e) {
      toast.error("পার্স ব্যর্থ: " + (e instanceof Error ? e.message : String(e)));
    }
  }

  function exportAll() {
    if (items.length === 0) return toast.error("কোনো কাস্টম এন্ট্রি নেই");
    const csv = toCsv(items);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bangla-repertory-custom-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    if (items.length === 0) return toast.error("কোনো কাস্টম এন্ট্রি নেই");
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bangla-repertory-custom-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="container mx-auto px-3 md:px-6 py-6 max-w-5xl space-y-6 pb-16">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/repertory/bangla"><ArrowLeft className="h-4 w-4 mr-2" /> বাংলা রিপার্টরিতে ফিরুন</Link>
        </Button>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={exportAll} disabled={items.length === 0}>
            <Download className="h-4 w-4 mr-2" /> CSV এক্সপোর্ট
          </Button>
          <Button size="sm" variant="outline" onClick={exportJson} disabled={items.length === 0}>
            <Download className="h-4 w-4 mr-2" /> JSON এক্সপোর্ট
          </Button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-rose-100 via-orange-50 to-amber-50 p-5 md:p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/70 text-rose-700 border border-rose-200">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">নতুন এন্ট্রি যোগ / আমদানি</h1>
            <p className="text-sm text-muted-foreground mt-1">
              এখানে যোগ করা এন্ট্রি সরাসরি বাংলা রিপার্টরির সার্চে যুক্ত হবে। ডেটা এই ডিভাইসে স্থানীয়ভাবে সংরক্ষিত।
              বর্তমানে কাস্টম: <strong>{items.length}</strong> টি।
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Plus className="h-4 w-4" /> ম্যানুয়াল এন্ট্রি</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>অধ্যায় / ক্যাটাগরি</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="বাছুন…" /></SelectTrigger>
                <SelectContent>
                  {BANGLA_CHAPTERS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  <SelectItem value="__custom__">+ নতুন অধ্যায় লিখুন</SelectItem>
                </SelectContent>
              </Select>
              {category === "__custom__" && (
                <Input placeholder="নতুন অধ্যায়ের নাম" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} />
              )}
            </div>
            <div className="space-y-1.5">
              <Label>লক্ষণ / রুব্রিক</Label>
              <Input placeholder="যেমন: মাইগ্রেন — সূর্যোদয়ে বাড়ে" value={symptom} onChange={(e) => setSymptom(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>ঔষধ + গ্রেড (১–৪)</Label>
              <Button size="sm" variant="outline" onClick={() => setRemedies((r) => [...r, { name: "", grade: 2 }])}>
                <Plus className="h-4 w-4 mr-1" /> আরেকটি
              </Button>
            </div>
            <div className="space-y-2">
              {remedies.map((r, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    className="flex-1"
                    placeholder="ঔষধের নাম (যেমন: Belladonna)"
                    value={r.name}
                    onChange={(e) => setRemedies((prev) => prev.map((x, j) => j === i ? { ...x, name: e.target.value } : x))}
                  />
                  <Select
                    value={String(r.grade)}
                    onValueChange={(v) => setRemedies((prev) => prev.map((x, j) => j === i ? { ...x, grade: Number(v) as BanglaGrade } : x))}
                  >
                    <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="4">৪ (Crown)</SelectItem>
                      <SelectItem value="3">৩ (Trophy)</SelectItem>
                      <SelectItem value="2">২ (Medal)</SelectItem>
                      <SelectItem value="1">১ (Award)</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="icon" variant="ghost" onClick={() => setRemedies((prev) => prev.filter((_, j) => j !== i))} disabled={remedies.length === 1}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>নোট (ঐচ্ছিক)</Label>
            <Textarea placeholder="মডালিটি, উৎস বা অতিরিক্ত মন্তব্য" value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate({ to: "/repertory/bangla" })}>বাতিল</Button>
            <Button onClick={submit}><Save className="h-4 w-4 mr-2" /> সংরক্ষণ</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Upload className="h-4 w-4" /> CSV / JSON আমদানি</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Label className="text-sm">মোড:</Label>
            <Select value={importMode} onValueChange={(v: "append" | "replace") => setImportMode(v)}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="append">যোগ করুন (ডুপ্লিকেট স্কিপ)</SelectItem>
                <SelectItem value="replace">সব রিপ্লেস করুন</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg py-8 cursor-pointer hover:border-rose-400 hover:bg-rose-50/40 transition-colors">
            <Upload className="h-7 w-7 text-muted-foreground" />
            <div className="text-sm"><span className="font-medium text-rose-700">ক্লিক করে ফাইল বাছুন</span> — .csv অথবা .json</div>
            <input
              type="file" accept=".csv,.json,application/json,text/csv" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
            />
          </label>

          <div className="space-y-1.5">
            <Label>অথবা সরাসরি টেক্সট পেস্ট করুন</Label>
            <Textarea
              rows={6}
              placeholder={`CSV: symptom,category,remedy,grade\nমাইগ্রেন,মাথাব্যথা,Belladonna,3\n\nঅথবা JSON array`}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="font-mono text-xs"
            />
            <div className="flex justify-end">
              <Button size="sm" onClick={handlePaste}><Upload className="h-4 w-4 mr-2" /> পেস্ট থেকে আমদানি</Button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-md border bg-muted/30 p-3">
              <div className="flex items-center gap-1.5 font-medium mb-1"><FileSpreadsheet className="h-3.5 w-3.5" /> CSV উদাহরণ</div>
              <pre className="text-[11px] leading-relaxed">{`symptom,category,remedy,grade
মাইগ্রেন,মাথাব্যথা,Belladonna,3
মাইগ্রেন,মাথাব্যথা,Iris vers,4`}</pre>
            </div>
            <div className="rounded-md border bg-muted/30 p-3">
              <div className="flex items-center gap-1.5 font-medium mb-1"><FileJson className="h-3.5 w-3.5" /> JSON উদাহরণ</div>
              <pre className="text-[11px] leading-relaxed">{`[{
  "symptom": "মাইগ্রেন",
  "category": "মাথাব্যথা",
  "remedies": [
    {"name":"Belladonna","grade":3}
  ]
}]`}</pre>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">কাস্টম এন্ট্রি ({items.length})</CardTitle>
          {items.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" /> সব মুছুন
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>সব কাস্টম এন্ট্রি মুছবেন?</AlertDialogTitle>
                  <AlertDialogDescription>এই কাজটি অপরিবর্তনীয়। স্ট্যাটিক রিপার্টরি অক্ষত থাকবে।</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>বাতিল</AlertDialogCancel>
                  <AlertDialogAction onClick={() => { localStorage.removeItem("bn-repertory-custom-v1"); window.dispatchEvent(new CustomEvent("bn-repertory-custom-changed")); toast.success("মুছে ফেলা হয়েছে"); }}>
                    মুছুন
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground">এখনো কোনো কাস্টম এন্ট্রি নেই।</div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-auto">
              {items.map((e) => (
                <div key={e.id} className="flex items-start justify-between gap-3 rounded-md border p-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-rose-700 font-medium">{e.category}</div>
                    <div className="font-medium">{e.symptom}</div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {e.remedies.map((r) => (
                        <Badge key={r.name} variant="outline" className="text-xs">{r.name} ({r.grade})</Badge>
                      ))}
                    </div>
                    {e.note && <div className="text-xs text-muted-foreground mt-1 italic">📝 {e.note}</div>}
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => { removeCustomEntry(e.id); toast.success("মুছে ফেলা হয়েছে"); }}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
