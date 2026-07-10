import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Search, UserSearch, Phone, IdCard, ArrowLeft, Printer } from "lucide-react";

type PatientRow = {
  id: string;
  name: string;
  patient_code: string | null;
  phone: string | null;
  age: number | null;
  gender: string | null;
};

type PatientFull = PatientRow & {
  registration_date: string | null;
  father_or_husband_name: string | null;
  address: string | null;
  medical_history: string | null;
};

const genderLabel = (g: string | null) =>
  g === "male" ? "পুরুষ" : g === "female" ? "মহিলা" : g === "other" ? "অন্যান্য" : "—";

export function PatientInfoButton({
  patientId,
  label = "রোগীর রেজিস্ট্রেশন তথ্য",
}: {
  patientId?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(patientId ?? null);
  const printRef = useRef<HTMLDivElement>(null);

  const term = q.trim();
  const showSearch = !patientId && !selectedId;

  const { data: results = [], isFetching } = useQuery({
    queryKey: ["patient-info-search", term],
    queryFn: () =>
      data.list<PatientRow>("patients", {
        search: term ? { columns: ["name", "phone", "patient_code"], value: term } : undefined,
        orderBy: { col: "created_at", dir: "desc" },
        limit: 30,
      }),
    enabled: open && showSearch,
    staleTime: 15_000,
  });

  const activeId = patientId ?? selectedId;
  const { data: patient, isFetching: loadingOne } = useQuery({
    queryKey: ["patient-info", activeId],
    queryFn: () => data.get<PatientFull>("patients", activeId!),
    enabled: open && !!activeId,
  });

  const handlePrint = () => {
    if (!printRef.current) return;
    const html = printRef.current.innerHTML;
    const w = window.open("", "_blank", "width=800,height=900");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>রোগীর রেজিস্ট্রেশন তথ্য</title>
<style>
  body{font-family:system-ui,-apple-system,"Noto Sans Bengali",sans-serif;padding:24px;color:#111}
  h1{font-size:20px;margin:0 0 4px}
  .muted{color:#666;font-size:12px}
  .grid{display:grid;grid-template-columns:180px 1fr;gap:8px 16px;margin-top:16px}
  .grid dt{font-weight:600;color:#333}
  .grid dd{margin:0}
  .code{font-family:ui-monospace,Menlo,monospace;letter-spacing:.15em;color:#2563eb}
  hr{border:none;border-top:1px solid #e5e7eb;margin:16px 0}
  .history{white-space:pre-wrap;margin-top:8px;padding:8px;border:1px solid #e5e7eb;border-radius:6px}
</style></head><body>${html}</body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 250);
  };

  const reset = () => { setSelectedId(patientId ?? null); setQ(""); };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          size="sm"
          className="bg-gradient-to-r from-sky-500 to-cyan-600 hover:from-sky-600 hover:to-cyan-700 text-white shadow-md shadow-sky-500/30 border-0"
        >
          <UserSearch className="h-4 w-4 mr-1.5" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>রোগীর রেজিস্ট্রেশন তথ্য</DialogTitle>
        </DialogHeader>

        {showSearch ? (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="নাম, ফোন বা রেজিস্ট্রেশন নম্বর..."
                className="pl-9"
              />
            </div>
            <div className="max-h-80 overflow-y-auto rounded-md border divide-y">
              {isFetching ? (
                <div className="p-4 text-center text-sm text-muted-foreground">লোড হচ্ছে...</div>
              ) : results.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  {term ? "কোনো রোগী পাওয়া যায়নি" : "খোঁজার জন্য টাইপ করুন"}
                </div>
              ) : (
                results.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className="w-full text-left px-3 py-2 hover:bg-muted/60 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm truncate">{p.name}</span>
                      {p.patient_code && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono tracking-wider text-primary">
                          <IdCard className="h-3 w-3" /> {p.patient_code}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                      {p.age ? <span>{p.age} বছর</span> : null}
                      {p.phone ? (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {p.phone}
                        </span>
                      ) : null}
                    </div>
                  </button>
                ))
              )}
            </div>
          </>
        ) : loadingOne || !patient ? (
          <div className="p-6 text-center text-sm text-muted-foreground">লোড হচ্ছে...</div>
        ) : (
          <>
            <div ref={printRef} className="rounded-lg border p-4 bg-card">
              <h1 className="text-lg font-semibold">{patient.name}</h1>
              <div className="muted text-xs text-muted-foreground">
                রেজিস্ট্রেশন নম্বর:{" "}
                <span className="code font-mono tracking-widest text-primary">
                  {patient.patient_code ?? "—"}
                </span>
              </div>
              <hr className="my-3" />
              <dl className="grid grid-cols-[160px_1fr] gap-y-2 gap-x-4 text-sm">
                <dt className="font-medium text-muted-foreground">রেজিস্ট্রেশন তারিখ</dt>
                <dd>{patient.registration_date ?? "—"}</dd>
                <dt className="font-medium text-muted-foreground">পিতা / স্বামীর নাম</dt>
                <dd>{patient.father_or_husband_name ?? "—"}</dd>
                <dt className="font-medium text-muted-foreground">বয়স</dt>
                <dd>{patient.age ?? "—"}</dd>
                <dt className="font-medium text-muted-foreground">লিঙ্গ</dt>
                <dd>{genderLabel(patient.gender)}</dd>
                <dt className="font-medium text-muted-foreground">ফোন</dt>
                <dd>{patient.phone ?? "—"}</dd>
                <dt className="font-medium text-muted-foreground">ঠিকানা</dt>
                <dd>{patient.address ?? "—"}</dd>
              </dl>
              {patient.medical_history ? (
                <>
                  <div className="mt-4 text-sm font-medium text-muted-foreground">মেডিক্যাল ইতিহাস</div>
                  <div className="history mt-1 whitespace-pre-wrap text-sm p-2 border rounded-md">
                    {patient.medical_history}
                  </div>
                </>
              ) : null}
            </div>
            <div className="flex justify-between gap-2 pt-2">
              {!patientId ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedId(null)}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> অন্য রোগী খুঁজুন
                </Button>
              ) : <span />}
              <Button type="button" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-1.5" /> প্রিন্ট করুন
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
