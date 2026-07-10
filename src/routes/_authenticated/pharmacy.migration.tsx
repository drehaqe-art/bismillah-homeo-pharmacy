// MS Access Migration Wizard — Electron-only.
//
// Five steps:
//   1. Pick file (.accdb / .mdb) via secure IPC dialog.
//   2. Preview detected tables + row counts.
//   3. Map each target (patients / prescriptions / medicines / batches /
//      transactions) to a source Access table.
//   4. Run with live progress bar; transaction-per-target with rollback.
//   5. Report + downloadable log; rerun safely (resume via migration_state).
//
// All heavy work happens in electron/db/access-import.cjs; this file is pure
// React/UI orchestration via window.clinic.access (secure preload bridge).
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { clinic, isElectron, type AccessImportReport, type AccessProgressEvent } from "@/lib/clinic-bridge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Database, FileSearch, Play, FileText, Download, AlertTriangle, CheckCircle2, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/pharmacy/migration")({
  head: () => ({ meta: [{ title: "MS Access ইমপোর্ট" }] }),
  component: AccessMigrationWizard,
});

type TableInfo = { table: string; rowCount: number; columns: string[] };
type Plan = Record<string, { source: string; enabled: boolean }>;

const TARGETS: { key: string; label: string; help: string }[] = [
  { key: "patients",          label: "রোগী (Patients)",            help: "Reg_ID legacy_reg_id হিসেবে সংরক্ষিত হবে" },
  { key: "medicines",         label: "ঔষধ (Medicines)",            help: "MedID/ItemCode সংরক্ষিত হবে" },
  { key: "medicine_batches",  label: "স্টক ব্যাচ (Stock Batches)",  help: "ঔষধ আগে ইমপোর্ট হওয়া প্রয়োজন" },
  { key: "prescriptions",     label: "প্রেসক্রিপশন",                help: "রোগী আগে ইমপোর্ট হওয়া প্রয়োজন" },
  { key: "transactions",      label: "পেমেন্ট / আয়-ব্যয়",          help: "Cash/Payment ledger" },
];

function AccessMigrationWizard() {
  const [filePath, setFilePath] = useState<string | null>(null);
  const [tables, setTables]     = useState<TableInfo[] | null>(null);
  const [plan, setPlan]         = useState<Plan>({});
  const [busy, setBusy]         = useState(false);
  const [progress, setProgress] = useState<Record<string, { processed: number; total: number; status?: string }>>({});
  const [log, setLog]           = useState<string[]>([]);
  const [report, setReport]     = useState<AccessImportReport | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);

  useEffect(() => () => { unsubRef.current?.(); }, []);

  if (!isElectron || !clinic) {
    return <BrowserAccessImporter />;
  }


  async function pickFile() {
    const r = await clinic!.access.pick();
    if (!r.ok || !r.path) return;
    setFilePath(r.path); setTables(null); setReport(null); setLog([]); setProgress({});
    setBusy(true);
    try {
      const p = await clinic!.access.preview(r.path);
      setTables(p.tables);
      // Auto-suggest plan: first source candidate that exists.
      const next: Plan = {};
      const names = new Set(p.tables.map((t) => t.table.toLowerCase()));
      for (const [target, def] of Object.entries(p.defaults)) {
        const hit = def.sourceCandidates.find((c) => names.has(c.toLowerCase()));
        const actual = hit ? p.tables.find((t) => t.table.toLowerCase() === hit.toLowerCase())!.table : "";
        next[target] = { source: actual, enabled: !!actual };
      }
      setPlan(next);
    } catch (e) { toast.error((e as Error).message); }
    setBusy(false);
  }

  async function runImport() {
    if (!filePath) return;
    setBusy(true); setReport(null); setLog([]); setProgress({});
    unsubRef.current?.();
    unsubRef.current = clinic!.access.onProgress((ev: AccessProgressEvent) => {
      if (ev.phase === "log" && ev.message) setLog((l) => [...l, ev.message!]);
      if (ev.target) setProgress((p) => ({
        ...p,
        [ev.target!]: {
          processed: ev.processed ?? p[ev.target!]?.processed ?? 0,
          total:     ev.total     ?? p[ev.target!]?.total     ?? 0,
          status:    ev.phase,
        },
      }));
    });
    try {
      const r = await clinic!.access.import({ filePath, plan });
      if (r.ok && r.report) {
        setReport(r.report);
        if (r.log) setLog(r.log.split("\n").filter(Boolean));
        toast.success(r.status === "completed" ? "ইমপোর্ট সম্পন্ন" : "ইমপোর্ট আংশিক সম্পন্ন");
      } else toast.error(r.error || "ইমপোর্ট ব্যর্থ");
    } catch (e) { toast.error((e as Error).message); }
    setBusy(false);
  }

  function downloadReport() {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `migration-${report.runId.slice(0, 8)}.json`; a.click();
  }
  function downloadLog() {
    const blob = new Blob([log.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `migration-${report?.runId.slice(0, 8) ?? "log"}.log`; a.click();
  }

  const totals = useMemo(() => {
    if (!report) return null;
    let ins = 0, dup = 0, inv = 0, err = 0;
    for (const t of Object.values(report.targets)) {
      ins += t.inserted; dup += t.skippedDuplicate; inv += t.skippedInvalid; err += t.errors.length;
    }
    return { ins, dup, inv, err };
  }, [report]);

  return (
    <div className="space-y-4">
      {/* Step 1 — file pick */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="font-semibold flex items-center gap-2"><Database className="h-4 w-4" /> ধাপ ১ — Access ফাইল নির্বাচন</div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={pickFile} disabled={busy}><FileSearch className="h-4 w-4 mr-1" /> .accdb / .mdb বাছাই</Button>
            {filePath && <span className="text-xs font-mono text-muted-foreground truncate max-w-xl">{filePath}</span>}
          </div>
        </CardContent>
      </Card>

      {/* Step 2 — preview */}
      {tables && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="font-semibold flex items-center gap-2"><FileText className="h-4 w-4" /> ধাপ ২ — সনাক্তকৃত টেবিল ({tables.length})</div>
            <div className="max-h-64 overflow-auto border rounded-md">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>টেবিল</TableHead><TableHead>সারি</TableHead><TableHead>কলাম</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {tables.map((t) => (
                    <TableRow key={t.table}>
                      <TableCell className="font-mono text-xs">{t.table}</TableCell>
                      <TableCell>{t.rowCount < 0 ? <Badge variant="destructive">err</Badge> : t.rowCount.toLocaleString("bn-BD")}</TableCell>
                      <TableCell className="text-xs text-muted-foreground truncate max-w-md">{t.columns.join(", ")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3 — mapping */}
      {tables && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="font-semibold flex items-center gap-2"><RefreshCcw className="h-4 w-4" /> ধাপ ৩ — ফিল্ড ম্যাপিং</div>
            <div className="text-xs text-muted-foreground">স্বয়ংক্রিয়ভাবে অনুমান করা হয়েছে; প্রয়োজনে পরিবর্তন করুন।</div>
            <div className="space-y-2">
              {TARGETS.map((t) => {
                const p = plan[t.key] ?? { source: "", enabled: false };
                return (
                  <div key={t.key} className="flex flex-wrap items-center gap-2 border rounded-md p-2">
                    <input type="checkbox" checked={p.enabled} onChange={(e) => setPlan((cur) => ({ ...cur, [t.key]: { ...p, enabled: e.target.checked } }))} />
                    <div className="min-w-[180px]">
                      <div className="text-sm font-medium">{t.label}</div>
                      <div className="text-[11px] text-muted-foreground">{t.help}</div>
                    </div>
                    <select className="h-9 border rounded-md bg-background px-2 text-sm flex-1 min-w-[200px]"
                      value={p.source}
                      onChange={(e) => setPlan((cur) => ({ ...cur, [t.key]: { source: e.target.value, enabled: !!e.target.value } }))}>
                      <option value="">— উৎস টেবিল বাছাই —</option>
                      {tables.map((tb) => <option key={tb.table} value={tb.table}>{tb.table} ({tb.rowCount})</option>)}
                    </select>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4 — run */}
      {tables && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="font-semibold flex items-center gap-2"><Play className="h-4 w-4" /> ধাপ ৪ — ইমপোর্ট চালু করুন</div>
            <Button onClick={runImport} disabled={busy || !Object.values(plan).some((p) => p.enabled)}>
              <Play className="h-4 w-4 mr-1" /> {busy ? "চলমান…" : "ইমপোর্ট শুরু"}
            </Button>
            <div className="space-y-2 mt-2">
              {TARGETS.filter((t) => plan[t.key]?.enabled).map((t) => {
                const pr = progress[t.key] ?? { processed: 0, total: 0 };
                const pct = pr.total ? Math.round((pr.processed / pr.total) * 100) : 0;
                return (
                  <div key={t.key} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{t.label} <span className="text-muted-foreground">({plan[t.key].source})</span></span>
                      <span>{pr.processed}/{pr.total} {pr.status === "done" && <CheckCircle2 className="inline h-3 w-3 text-emerald-600" />}{pr.status === "error" && <AlertTriangle className="inline h-3 w-3 text-destructive" />}</span>
                    </div>
                    <Progress value={pct} />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 5 — report */}
      {report && totals && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="font-semibold flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> ধাপ ৫ — মাইগ্রেশন রিপোর্ট</div>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="default">যোগ {totals.ins}</Badge>
              <Badge variant="secondary">ডুপ্লিকেট স্কিপ {totals.dup}</Badge>
              <Badge variant="outline">অবৈধ স্কিপ {totals.inv}</Badge>
              {totals.err > 0 && <Badge variant="destructive">ত্রুটি {totals.err}</Badge>}
            </div>
            <div className="overflow-auto border rounded-md">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>লক্ষ্য</TableHead><TableHead>উৎস</TableHead>
                  <TableHead>যোগ</TableHead><TableHead>ডুপ্লিকেট</TableHead><TableHead>অবৈধ</TableHead><TableHead>ত্রুটি</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {Object.entries(report.targets).map(([k, v]) => (
                    <TableRow key={k}>
                      <TableCell className="font-medium">{k}</TableCell>
                      <TableCell className="font-mono text-xs">{v.source}</TableCell>
                      <TableCell>{v.inserted}</TableCell>
                      <TableCell>{v.skippedDuplicate}</TableCell>
                      <TableCell>{v.skippedInvalid}</TableCell>
                      <TableCell className="text-xs">{v.errors.length}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={downloadReport}><Download className="h-4 w-4 mr-1" /> রিপোর্ট (.json)</Button>
              <Button size="sm" variant="outline" onClick={downloadLog}><Download className="h-4 w-4 mr-1" /> লগ (.txt)</Button>
              <Button size="sm" variant="outline" onClick={runImport} disabled={busy}><RefreshCcw className="h-4 w-4 mr-1" /> পুনরায় চালু (resume)</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Live log */}
      {log.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="font-semibold text-sm mb-2">লগ</div>
            <pre className="text-[11px] font-mono bg-muted/40 p-2 rounded max-h-64 overflow-auto whitespace-pre-wrap">{log.join("\n")}</pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ব্রাউজার মোড — Electron ছাড়া ওয়েব থেকে .accdb / .mdb ফাইল আপলোড করে
// টেবিল প্রিভিউ, সারি দেখা এবং CSV/JSON হিসাবে ডাউনলোড করার সুবিধা।
// ─────────────────────────────────────────────────────────────
function BrowserAccessImporter() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [tables, setTables] = useState<{ name: string; rowCount: number; columns: string[] }[] | null>(null);
  const [reader, setReader] = useState<unknown>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File) {
    setBusy(true); setError(null); setTables(null); setRows(null); setSelected(null); setReader(null);
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const mod = await import("mdb-reader");
      const MDBReader = (mod as unknown as { default: new (b: Buffer) => unknown }).default;
      // mdb-reader expects a Node Buffer-like; Uint8Array works in browser build.
      const rdr = new MDBReader(buf as unknown as Buffer) as {
        getTableNames: () => string[];
        getTable: (n: string) => { getColumnNames: () => string[]; getData: () => Record<string, unknown>[]; rowCount?: number };
      };
      const names = rdr.getTableNames();
      const info = names.map((n) => {
        try {
          const t = rdr.getTable(n);
          const cols = t.getColumnNames();
          const rc = typeof t.rowCount === "number" ? t.rowCount : t.getData().length;
          return { name: n, rowCount: rc, columns: cols };
        } catch { return { name: n, rowCount: -1, columns: [] }; }
      });
      setReader(rdr); setTables(info); setFileName(file.name);
      toast.success(`${info.length} টি টেবিল সনাক্ত হয়েছে`);
    } catch (e) {
      setError((e as Error).message);
      toast.error("ফাইল পড়া যায়নি: " + (e as Error).message);
    }
    setBusy(false);
  }

  function loadTable(name: string) {
    if (!reader) return;
    try {
      const r = reader as { getTable: (n: string) => { getData: () => Record<string, unknown>[] } };
      setSelected(name);
      setRows(r.getTable(name).getData());
    } catch (e) { toast.error((e as Error).message); }
  }

  function downloadCsv() {
    if (!rows || !selected) return;
    const cols = Object.keys(rows[0] ?? {});
    const esc = (v: unknown) => {
      const s = v == null ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
    downloadBlob(csv, `${selected}.csv`, "text/csv;charset=utf-8");
  }
  function downloadJson() {
    if (!rows || !selected) return;
    downloadBlob(JSON.stringify(rows, null, 2), `${selected}.json`, "application/json");
  }
  function downloadBlob(text: string, name: string, mime: string) {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = document.createElement("a"); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const preview = rows?.slice(0, 100) ?? [];
  const cols = preview[0] ? Object.keys(preview[0]) : [];

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="font-semibold flex items-center gap-2"><Database className="h-4 w-4" /> MS Access ফাইল আপলোড (ব্রাউজার)</div>
          <p className="text-xs text-muted-foreground">
            আপনার <code>.accdb</code> বা <code>.mdb</code> ফাইল আপলোড করুন — টেবিল তালিকা ও ডেটা প্রিভিউ দেখতে এবং CSV / JSON হিসাবে ডাউনলোড করতে পারবেন।
            ফাইল আপনার ব্রাউজারেই পার্স হয়, সার্ভারে যায় না।
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="file"
              accept=".accdb,.mdb"
              disabled={busy}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
              className="text-sm"
            />
            {fileName && <span className="text-xs font-mono text-muted-foreground truncate max-w-md">{fileName}</span>}
            {busy && <span className="text-xs text-muted-foreground">পড়া হচ্ছে…</span>}
          </div>
          {error && (
            <div className="flex items-start gap-2 text-xs text-destructive bg-destructive/10 p-2 rounded">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" /> <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {tables && (
        <Card>
          <CardContent className="p-4 space-y-2">
            <div className="font-semibold flex items-center gap-2"><FileText className="h-4 w-4" /> টেবিল তালিকা ({tables.length})</div>
            <div className="max-h-72 overflow-auto border rounded-md">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>টেবিল</TableHead><TableHead>সারি</TableHead><TableHead>কলাম</TableHead><TableHead></TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {tables.map((t) => (
                    <TableRow key={t.name} className={selected === t.name ? "bg-accent/40" : ""}>
                      <TableCell className="font-mono text-xs">{t.name}</TableCell>
                      <TableCell>{t.rowCount < 0 ? <Badge variant="destructive">err</Badge> : t.rowCount.toLocaleString("bn-BD")}</TableCell>
                      <TableCell className="text-[11px] text-muted-foreground truncate max-w-md">{t.columns.join(", ")}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" onClick={() => loadTable(t.name)} disabled={t.rowCount < 0}>দেখুন</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {rows && selected && (
        <Card>
          <CardContent className="p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold flex items-center gap-2">
                <FileSearch className="h-4 w-4" /> {selected} — {rows.length.toLocaleString("bn-BD")} সারি
                {rows.length > 100 && <Badge variant="secondary">প্রথম ১০০ প্রিভিউ</Badge>}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={downloadCsv}><Download className="h-4 w-4 mr-1" /> CSV</Button>
                <Button size="sm" variant="outline" onClick={downloadJson}><Download className="h-4 w-4 mr-1" /> JSON</Button>
              </div>
            </div>
            <div className="overflow-auto border rounded-md max-h-[480px]">
              <Table>
                <TableHeader><TableRow>{cols.map((c) => <TableHead key={c} className="text-xs whitespace-nowrap">{c}</TableHead>)}</TableRow></TableHeader>
                <TableBody>
                  {preview.map((r, i) => (
                    <TableRow key={i}>
                      {cols.map((c) => <TableCell key={c} className="text-xs whitespace-nowrap max-w-[260px] truncate">{formatCell(r[c])}</TableCell>)}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function formatCell(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 19).replace("T", " ");
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

