import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Plus, BrainCircuit } from "lucide-react";
import { toast } from "sonner";
import { suggestRemedies, type AiSuggestion } from "@/lib/ai-suggest.functions";

type Remedy = {
  name: string;
  potency?: string;
  dosage?: string;
  indication?: string;
};

type Props = {
  symptoms: string[];
  medicalHistory?: string;
  age?: number | null;
  gender?: string | null;
  notes?: string;
  onApply: (remedies: Remedy[]) => void;
  disabled?: boolean;
};

export function AiRemedySuggester({
  symptoms, medicalHistory, age, gender, notes, onApply, disabled,
}: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiSuggestion | null>(null);
  const fn = useServerFn(suggestRemedies);

  const run = async () => {
    setLoading(true);
    setResult(null);
    try {
      const out = await fn({
        data: {
          symptoms,
          medicalHistory: medicalHistory ?? "",
          age: age ?? null,
          gender: gender ?? null,
          notes: notes ?? "",
        },
      });
      setResult(out);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "ব্যর্থ");
    } finally {
      setLoading(false);
    }
  };

  const applyOne = (r: AiSuggestion["remedies"][number]) => {
    onApply([{ name: r.name, potency: r.potency, dosage: r.dosage, indication: r.indication }]);
    toast.success(`${r.name} যোগ হয়েছে`);
  };

  const applyAll = () => {
    if (!result) return;
    onApply(
      result.remedies.map((r) => ({
        name: r.name, potency: r.potency, dosage: r.dosage, indication: r.indication,
      }))
    );
    toast.success(`${result.remedies.length}টি ঔষধ যোগ হয়েছে`);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o && !result) run(); }}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className="bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border-violet-300 hover:from-violet-500/20 hover:to-fuchsia-500/20"
        >
          <Sparkles className="h-4 w-4 mr-2 text-violet-600" />
          AI সাজেশন
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-violet-600" />
            AI ভিত্তিক রেমেডি সাজেশন
          </DialogTitle>
          <DialogDescription>
            রোগীর লক্ষণ ও তথ্য বিশ্লেষণ করে শাস্ত্রীয় হোমিওপ্যাথিক ঔষধের পরামর্শ
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="flex flex-col items-center gap-3 py-12">
            <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            <p className="text-sm text-muted-foreground">লক্ষণ বিশ্লেষণ করা হচ্ছে...</p>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-4">
            <div className="rounded-lg border bg-violet-50 dark:bg-violet-950/30 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300 mb-1">
                বিশ্লেষণ
              </div>
              <p className="text-sm leading-relaxed">{result.analysis}</p>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">প্রস্তাবিত ঔষধসমূহ</h4>
              {result.remedies.map((r, i) => (
                <div key={i} className="rounded-xl border p-4 hover:border-violet-400 transition-colors">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-900 text-violet-700 dark:text-violet-200 font-bold text-xs">
                          {i + 1}
                        </span>
                        <span className="font-bold text-base">{r.name}</span>
                        <Badge variant="outline">{r.potency}</Badge>
                        <Badge
                          className={
                            r.confidence >= 75
                              ? "bg-green-600"
                              : r.confidence >= 50
                              ? "bg-amber-500"
                              : "bg-slate-500"
                          }
                        >
                          {r.confidence}% মিল
                        </Badge>
                      </div>
                      <div className="text-sm pl-9 space-y-1">
                        <div>
                          <span className="text-xs text-muted-foreground font-medium">জন্য: </span>
                          {r.indication}
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground font-medium">সেবন বিধি: </span>
                          {r.dosage}
                        </div>
                        <div className="text-foreground/70 italic text-xs">
                          <span className="not-italic font-medium">যুক্তি: </span>
                          {r.rationale}
                        </div>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => applyOne(r)}>
                      <Plus className="h-3 w-3 mr-1" /> যোগ
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {result.advice && (
              <div className="rounded-lg border bg-amber-50 dark:bg-amber-950/30 p-4">
                <div className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300 mb-1">
                  পরামর্শ
                </div>
                <p className="text-sm">{result.advice}</p>
              </div>
            )}
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={run} disabled={loading}>
            পুনরায় বিশ্লেষণ
          </Button>
          {result && (
            <Button onClick={applyAll} disabled={loading}>
              <Plus className="h-4 w-4 mr-1" /> সবগুলো যোগ করুন
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
