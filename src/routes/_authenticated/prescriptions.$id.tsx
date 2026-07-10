import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data as adapter } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Printer, Trash2, ArrowLeft, Pill, Plus, X, Save, Pencil, List, Phone, Mail, History,
} from "lucide-react";
import { useAppLogo } from "@/hooks/use-app-logo";
import { useSettings } from "@/hooks/use-settings";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { DosagePresetPicker } from "@/components/dosage-preset-picker";
import { PotencyPresetPicker } from "@/components/potency-preset-picker";
import { AiRemedySuggester } from "@/components/ai-remedy-suggester";
import { AdvicePresetPicker } from "@/components/advice-preset-picker";

export const Route = createFileRoute("/_authenticated/prescriptions/$id")({
  head: () => ({ meta: [{ title: "প্রেসক্রিপশন — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-destructive">{error.message}</div>
  ),
  notFoundComponent: () => (
    <div className="p-8 text-center text-muted-foreground">প্রেসক্রিপশন পাওয়া যায়নি</div>
  ),
  component: PrescriptionDetail,
});

type Remedy = {
  name: string;
  score?: number;
  hits?: number;
  potency?: string;
  dosage?: string;
  indication?: string;
};
type Sym = { symptom: string; category: string };

function extractMainProblem(symptom: string, category: string): string {
  if (category === "কীনোট") {
    const parts = symptom.split(" — ");
    if (parts.length >= 2) return parts.slice(1).join(" — ").trim();
  }
  const parts = symptom.split(" — ");
  return parts[0].trim();
}

function getUniqueProblems(symptoms: Sym[]): { problem: string; count: number }[] {
  const seen = new Set<string>();
  const result: { problem: string; count: number }[] = [];
  for (const s of symptoms) {
    const problem = extractMainProblem(s.symptom, s.category);
    if (!seen.has(problem)) {
      seen.add(problem);
      result.push({ problem, count: 1 });
    } else {
      const existing = result.find((r) => r.problem === problem);
      if (existing) existing.count++;
    }
  }
  return result;
}

function PrescriptionDetail() {
  const { id } = Route.useParams();
  const router = useRouter();
  const qc = useQueryClient();
  const appLogo = useAppLogo();
  const { settings } = useSettings();

  const { data, isLoading } = useQuery({
    queryKey: ["prescription", id],
    queryFn: async () => {
      const rx = await adapter.get<Record<string, any>>("prescriptions", id);
      if (!rx) throw new Error("প্রেসক্রিপশন পাওয়া যায়নি");
      const patient = rx.patient_id
        ? await adapter.get<Record<string, any>>("patients", rx.patient_id)
        : null;
      return { ...rx, patient } as Record<string, any>;
    },
  });

  const [editing, setEditing] = useState(false);
  const [remedies, setRemedies] = useState<Remedy[]>([]);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (data) {
      const r = (Array.isArray(data.remedies) ? data.remedies : []) as Remedy[];
      setRemedies(
        r.map((x) => ({
          ...x,
          potency: x.potency ?? data.potency ?? "",
          dosage: x.dosage ?? (r.indexOf(x) === 0 ? data.dosage ?? "" : ""),
        }))
      );
      setNotes(data.notes ?? "");
    }
  }, [data]);

  const save = useMutation({
    mutationFn: async () => {
      await adapter.update("prescriptions", id, {
        remedies: remedies as unknown as never,
        notes,
      });
    },
    onSuccess: () => {
      toast.success("সংরক্ষিত হয়েছে");
      setEditing(false);
      qc.invalidateQueries({ queryKey: ["prescription", id] });
      qc.invalidateQueries({ queryKey: ["prescriptions-list"] });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const del = useMutation({
    mutationFn: async () => {
      await adapter.remove("prescriptions", id);
    },
    onSuccess: () => {
      toast.success("প্রেসক্রিপশন মুছে ফেলা হয়েছে");
      router.navigate({ to: "/prescriptions" });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">লোড হচ্ছে...</div>;
  if (!data) return null;

  const symptoms = (Array.isArray(data.symptoms) ? data.symptoms : []) as Sym[];
  const date = new Date(data.created_at).toLocaleDateString("bn-BD", {
    year: "numeric", month: "long", day: "numeric",
  });
  const genderBn = (g: string | null) =>
    g === "male" ? "পুরুষ" : g === "female" ? "মহিলা" : g ? "অন্যান্য" : "—";

  const updateRemedy = (i: number, patch: Partial<Remedy>) =>
    setRemedies((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const removeRemedy = (i: number) =>
    setRemedies((prev) => prev.filter((_, idx) => idx !== i));
  const addRemedy = () =>
    setRemedies((prev) => [...prev, { name: "", potency: data.potency ?? "", dosage: "" }]);

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3 print:hidden">
        <Button asChild variant="ghost" size="sm">
          <Link to="/prescriptions">
            <ArrowLeft className="h-4 w-4 mr-2" /> তালিকায় ফিরুন
          </Link>
        </Button>
        <div className="flex gap-2 flex-wrap">
          {editing ? (
            <>
              <AiRemedySuggester
                symptoms={symptoms.map((s) => `[${s.category}] ${s.symptom}`)}
                medicalHistory={data.patient?.medical_history ?? ""}
                age={data.patient?.age ?? null}
                gender={data.patient?.gender ?? null}
                notes={notes}
                onApply={(items) => setRemedies((prev) => [...prev, ...items])}
              />
              <Button variant="outline" onClick={() => { setEditing(false); }}>
                বাতিল
              </Button>
              <Button onClick={() => save.mutate()} disabled={save.isPending}>
                <Save className="h-4 w-4 mr-2" /> সংরক্ষণ
              </Button>
            </>
          ) : (
            <>
              <AiRemedySuggester
                symptoms={symptoms.map((s) => `[${s.category}] ${s.symptom}`)}
                medicalHistory={data.patient?.medical_history ?? ""}
                age={data.patient?.age ?? null}
                gender={data.patient?.gender ?? null}
                notes={notes}
                onApply={(items) => {
                  setEditing(true);
                  setRemedies((prev) => [...prev, ...items]);
                }}
              />
              {data.patient_id && (
                <Button asChild variant="outline">
                  <Link to="/patients/$id/history" params={{ id: data.patient_id }}>
                    <History className="h-4 w-4 mr-2" /> সকল প্রেসক্রিপশন
                  </Link>
                </Button>
              )}
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil className="h-4 w-4 mr-2" /> সম্পাদনা
              </Button>
              <Button onClick={() => window.print()} variant="outline">
                <Printer className="h-4 w-4 mr-2" /> প্রিন্ট / PDF
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4 mr-2" /> মুছুন
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>প্রেসক্রিপশন মুছবেন?</AlertDialogTitle>
                    <AlertDialogDescription>এই কাজটি ফিরিয়ে আনা যাবে না।</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>বাতিল</AlertDialogCancel>
                    <AlertDialogAction onClick={() => del.mutate()}>মুছুন</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      <Card className="print:shadow-none print:border-0 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b p-6 md:p-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center">
                <img src={appLogo} alt="বিসমিল্লাহ হোমিও ফার্মেসী" width={48} height={48} className="h-12 w-12 object-contain" />
              </div>
              <div>
                <div className="font-bold text-xl">বিসমিল্লাহ হোমিও ফার্মেসী</div>
                <div className="text-xs font-medium text-foreground/80">
                  {settings.clinic.address || <span className="italic opacity-60">ঠিকানা যোগ করুন (সেটিংস → ক্লিনিক)</span>}
                </div>
                
              </div>
            </div>
            <div className="text-right text-sm leading-tight max-w-xs">
              <div className="font-bold text-base text-primary">{settings.profile.name || "ডা. আপনার নাম"}</div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {settings.profile.degree || <span className="italic opacity-60">ডিগ্রি যোগ করুন (সেটিংস → প্রোফাইল)</span>}
              </div>
              <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {settings.profile.regNo ? settings.profile.regNo : <span className="italic opacity-60">রেজিস্ট্রেশন নম্বর যোগ করুন</span>}
              </div>
              <div className="flex items-center justify-end gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 mt-0.5">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>{settings.profile.phone || <span className="italic opacity-60">ফোন নম্বর যোগ করুন</span>}</span>
              </div>
              <div className="flex items-center justify-end gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 mt-0.5 break-all">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span>{settings.profile.email || <span className="italic opacity-60">ইমেইল যোগ করুন</span>}</span>
              </div>
            </div>


          </div>

          {/* Patient info card */}
          <div className="mt-6">
            <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 shadow-md print:shadow-none">
              {/* Decorative accent strip */}
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-primary via-primary/70 to-primary/30" />
              {/* Decorative corner blob */}
              <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-primary/10 blur-3xl print:hidden" />

              <div className="relative p-3 pl-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-[12rem]">
                    <div className="flex items-baseline gap-x-1.5">
                      <span className="text-xs font-bold uppercase tracking-wide text-primary/80">আইডি:</span>
                      <span className="text-sm font-mono">{data.patient?.patient_code ?? data.patient?.id?.slice(0, 8) ?? "—"}</span>
                    </div>
                    <div className="flex items-baseline gap-x-1.5">
                      <span className="text-xs font-bold uppercase tracking-wide text-primary/80">রোগীর নাম:</span>
                      <span className="text-sm font-semibold">{data.patient?.name ?? "—"}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-end gap-x-5 gap-y-1.5">
                    <div className="flex items-baseline gap-x-1.5 rounded-full bg-primary/5 px-3 py-0.5 border border-primary/10">
                      <span className="text-xs font-bold uppercase tracking-wide text-primary/80">বয়স:</span>
                      <span className="text-sm">{data.patient?.age ?? "—"} বছর</span>
                    </div>
                    <div className="flex items-baseline gap-x-1.5 rounded-full bg-primary/5 px-3 py-0.5 border border-primary/10">
                      <span className="text-xs font-bold uppercase tracking-wide text-primary/80">লিঙ্গ:</span>
                      <span className="text-sm">{genderBn(data.patient?.gender ?? null)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1.5 pt-2 border-t border-dashed border-primary/15">

                  {data.patient?.address && (
                    <div className="flex items-baseline gap-x-1.5 max-w-xl flex-1 min-w-0">
                      <span className="text-xs font-bold uppercase tracking-wide text-primary/80">ঠিকানা:</span>
                      <span className="text-sm whitespace-pre-wrap">{data.patient.address}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap items-baseline justify-end gap-x-5 gap-y-2 shrink-0">
                    {data.patient?.phone && (
                      <div className="flex items-center gap-x-1.5">
                        <Phone className="h-3.5 w-3.5 text-primary/80 shrink-0" />
                        <span className="text-xs font-bold uppercase tracking-wide text-primary/80">মোবাইল:</span>
                        <span className="text-sm font-mono">{data.patient.phone}</span>
                      </div>
                    )}
                    <div className="flex items-baseline gap-x-1.5 rounded-full bg-primary/5 px-3 py-0.5 border border-primary/10">
                      <span className="text-xs font-bold uppercase tracking-wide text-primary/80">তারিখ:</span>
                      <span className="text-sm">{date}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <CardContent className="p-0">
          {/* Two-column body */}
          <div className="grid md:grid-cols-[minmax(0,0.6fr)_minmax(0,2fr)] print:grid-cols-[minmax(0,0.6fr)_minmax(0,2fr)] divide-y md:divide-y-0 md:divide-x print:divide-y-0 print:divide-x">
            {/* LEFT — Patient's main problems */}
            <div className="py-6 pl-2 pr-3 md:py-8 md:pl-2 md:pr-4 print:py-4 print:pl-1 print:pr-2 bg-muted/30">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400">
                  <List className="h-4 w-4" />
                </div>
                <h3 className="text-xs font-bold tracking-wide whitespace-nowrap bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 bg-clip-text text-transparent print:bg-none print:text-transparent print:[-webkit-text-fill-color:#c2410c] print:[color:#c2410c]" style={{ fontFamily: "'Hind Siliguri', 'Noto Serif Bengali', serif" }}>রোগীর প্রধান সমস্যাগুলি</h3>
              </div>
              {(() => {
                const history = String(data.patient?.medical_history ?? "").trim();
                // Split medical history into individual problems by newline, semicolon, or comma
                const items: string[] = history
                  ? history
                      .split(/\r?\n|;|،|,/)
                      .map((s: string) => s.trim())
                      .filter(Boolean)
                  : [];
                return items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    মেডিক্যাল ইতিহাসে কোনো তথ্য নেই। রোগীর প্রোফাইল থেকে যোগ করুন।
                  </p>
                ) : (
                  <ol className="space-y-2.5">
                    {items.map((p: string, i: number) => (
                      <li key={i} className="flex gap-2.5 text-sm items-start">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                          {i + 1}
                        </span>
                        <div className="flex-1 leading-snug text-foreground/90 whitespace-pre-wrap">
                          {p}
                        </div>
                      </li>
                    ))}
                  </ol>
                );
              })()}
            </div>

            {/* RIGHT — Rx */}
            <div className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-serif italic text-primary leading-none">℞</span>
                  <h3 className="font-semibold">প্রেসক্রিপশন</h3>
                </div>
                {editing && (
                  <Button size="sm" variant="outline" onClick={addRemedy}>
                    <Plus className="h-4 w-4 mr-1" /> ঔষধ যোগ
                  </Button>
                )}
              </div>

              {remedies.length === 0 ? (
                <p className="text-sm text-muted-foreground">কোনো ঔষধ যোগ করা হয়নি</p>
              ) : (
                <div className="space-y-3">
                  {remedies.map((r, i) => (
                    <div
                      key={i}
                      className="rounded-xl border bg-card p-4 hover:border-primary/40 transition-colors print:hover:border-border"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                          {editing ? (
                            <div className="space-y-2">
                              <div className="grid sm:grid-cols-[1fr_auto] gap-2">
                                <Input
                                  placeholder="ঔষধের নাম"
                                  value={r.name}
                                  onChange={(e) => updateRemedy(i, { name: e.target.value })}
                                />
                                <Input
                                  placeholder="পটেন্সি (30, 200, 0/3)"
                                  value={r.potency ?? ""}
                                  onChange={(e) => updateRemedy(i, { potency: e.target.value })}
                                  className="sm:w-44"
                                />
                              </div>
                              <PotencyPresetPicker
                                currentValue={r.potency}
                                onPick={(text) => updateRemedy(i, { potency: text })}
                              />
                              <Input
                                placeholder="এই ঔষধের জন্য প্রধান সমস্যা (যেমন: মাথাব্যথা, জ্বর)"
                                value={r.indication ?? ""}
                                onChange={(e) => updateRemedy(i, { indication: e.target.value })}
                              />
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Pill className="h-4 w-4 text-primary shrink-0" />
                                <span className="font-semibold text-base">{r.name || "—"}</span>
                                {r.potency && (
                                  <Badge variant="outline" className="font-normal">
                                    {r.potency}
                                  </Badge>
                                )}
                                {i === 0 && (
                                  <Badge className="bg-primary text-primary-foreground">প্রধান</Badge>
                                )}
                              </div>
                              {r.indication && (
                                <div className="text-sm text-foreground/70 pl-6">
                                  <span className="text-xs text-muted-foreground">জন্য: </span>
                                  {r.indication}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Dosage per medicine */}
                          {editing ? (
                            <div className="space-y-2">
                              <Textarea
                                placeholder="খাওয়ার নিয়ম (যেমন: সকাল-বিকাল ২ ফোঁটা করে, খালি পেটে)"
                                value={r.dosage ?? ""}
                                onChange={(e) => updateRemedy(i, { dosage: e.target.value })}
                                rows={2}
                                className="text-sm"
                              />
                              <DosagePresetPicker
                                currentValue={r.dosage}
                                onPick={(text) => updateRemedy(i, { dosage: text })}
                              />
                            </div>
                          ) : (
                            r.dosage && (
                              <div className="text-sm text-foreground/80 bg-muted/50 rounded-md px-3 py-2 border-l-2 border-primary/60">
                                <span className="text-xs text-muted-foreground font-medium">সেবন বিধি: </span>
                                {r.dosage}
                              </div>
                            )
                          )}
                        </div>
                        {editing && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                            onClick={() => removeRemedy(i)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              <div className="mt-6">
                <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <h4 className="font-semibold text-sm">পরামর্শ</h4>
                  {editing && (
                    <AdvicePresetPicker
                      currentValue={notes}
                      onPick={(t) => setNotes((prev) => (prev ? `${prev}\n${t}` : t))}
                    />
                  )}
                </div>
                {editing ? (
                  <Textarea
                    placeholder="অতিরিক্ত পরামর্শ..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                ) : notes ? (
                  <p className="text-sm whitespace-pre-wrap text-foreground/80">{notes}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">কোনো পরামর্শ যোগ করা হয়নি</p>
                )}
              </div>
            </div>
          </div>

          {/* Signature */}
          <div className="flex justify-end p-6 md:p-8 pt-12 border-t">
            <div className="text-center text-sm">
              <div className="border-t pt-1 px-10 text-muted-foreground">চিকিৎসকের স্বাক্ষর</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={bold ? "font-semibold" : ""}>{value}</div>
    </div>
  );
}
