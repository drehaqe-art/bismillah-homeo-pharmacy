import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sliders, RotateCcw, Target, Zap } from "lucide-react";
import { useRepertoryTuning, DEFAULT_TUNING, type RepertoryTuning } from "@/hooks/use-repertory-tuning";
import { useState } from "react";

type Row = {
  key: keyof RepertoryTuning;
  label: string;
  hint: string;
  min: number;
  max: number;
  step?: number;
};

const ROWS: Row[] = [
  { key: "strongBase", label: "শক্তিশালী কীওয়ার্ড — বেস পয়েন্ট", hint: "প্রতিটি শক্তিশালী ম্যাচের জন্য মূল স্কোর", min: 1, max: 10 },
  { key: "strongLenBonus", label: "শক্তিশালী — দৈর্ঘ্য বোনাস (সর্বোচ্চ)", hint: "লম্বা কীওয়ার্ডে অতিরিক্ত পয়েন্ট", min: 0, max: 6 },
  { key: "weakPoints", label: "দুর্বল কীওয়ার্ড — পয়েন্ট", hint: "জেনেরিক/একক-শব্দ কীওয়ার্ডের ওজন", min: 0, max: 5 },
  { key: "minStrong", label: "থ্রেশহোল্ড — ন্যূনতম শক্তিশালী ম্যাচ", hint: "রুব্রিক গ্রহণে দরকারি শক্তিশালী ম্যাচ", min: 0, max: 5 },
  { key: "minWeak", label: "থ্রেশহোল্ড — ন্যূনতম দুর্বল ম্যাচ", hint: "শক্তিশালী না থাকলে এত দুর্বল ম্যাচ লাগবে", min: 1, max: 8 },
  { key: "maxResults", label: "প্রতি রোগে সর্বোচ্চ রুব্রিক", hint: "ফলাফলের সংখ্যা সীমা", min: 10, max: 300, step: 10 },
  { key: "bnStrongLen", label: "বাংলা শক্তিশালী দৈর্ঘ্য (≥)", hint: "এত অক্ষর হলে বাংলা কীওয়ার্ড 'শক্তিশালী'", min: 3, max: 12 },
  { key: "enStrongLen", label: "English strong length (≥)", hint: "English keyword length threshold", min: 4, max: 15 },
];

export function RepertoryTuningCard() {
  const { tuning, update, reset } = useRepertoryTuning();
  const [open, setOpen] = useState(false);

  const isDefault = JSON.stringify(tuning) === JSON.stringify(DEFAULT_TUNING);

  return (
    <Card className="border shadow-sm bg-gradient-to-br from-violet-50 via-white to-indigo-50/40">
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-700 ring-1 ring-violet-300/50">
            <Sliders className="h-4 w-4" />
          </span>
          রিপার্টরি ম্যাচিং টিউনিং
          {!isDefault && (
            <Badge variant="secondary" className="ml-1 text-[10px]">কাস্টমাইজড</Badge>
          )}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={reset} disabled={isDefault} className="h-8">
            <RotateCcw className="h-3.5 w-3.5 mr-1" /> রিসেট
          </Button>
          <Button size="sm" variant="outline" onClick={() => setOpen((v) => !v)} className="h-8">
            {open ? "লুকান" : "খুলুন"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {!open ? (
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 text-violet-800 px-2 py-1">
              <Zap className="h-3 w-3" /> শক্তিশালী: {tuning.strongBase}+{tuning.strongLenBonus}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 text-slate-800 px-2 py-1">
              দুর্বল: {tuning.weakPoints}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 text-emerald-800 px-2 py-1">
              <Target className="h-3 w-3" /> থ্রেশহোল্ড: ≥{tuning.minStrong} শক্তি / ≥{tuning.minWeak} দুর্বল
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 text-amber-800 px-2 py-1">
              সর্বোচ্চ ফলাফল: {tuning.maxResults}
            </span>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {ROWS.map((row) => {
              const val = tuning[row.key];
              return (
                <div key={row.key} className="rounded-lg border bg-white/70 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-medium leading-tight">{row.label}</div>
                    <span className="text-sm font-bold tabular-nums text-violet-700">{val}</span>
                  </div>
                  <Slider
                    min={row.min}
                    max={row.max}
                    step={row.step ?? 1}
                    value={[val]}
                    onValueChange={([v]) => update({ [row.key]: v } as Partial<RepertoryTuning>)}
                  />
                  <div className="text-[10px] text-muted-foreground leading-tight">{row.hint}</div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
