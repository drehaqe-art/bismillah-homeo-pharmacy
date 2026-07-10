import { useEffect, useRef, useState } from "react";
import { Bug, X, RefreshCw, Trash2, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

type LogEntry = {
  id: number;
  time: string;
  level: "error" | "warn" | "info";
  message: string;
};

type NetEntry = {
  id: number;
  time: string;
  method: string;
  url: string;
  status: number;
  ok: boolean;
  ms: number;
};

let counter = 0;
const nextId = () => ++counter;
const fmt = (d: Date) => d.toTimeString().slice(0, 8);
const short = (u: string) => {
  try { const x = new URL(u); return x.pathname + x.search; } catch { return u; }
};

export function DebugPanel() {
  const [open, setOpen] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [nets, setNets] = useState<NetEntry[]>([]);
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [backend, setBackend] = useState<"unknown" | "ok" | "down">("unknown");
  const [tab, setTab] = useState<"errors" | "network" | "server">("errors");
  const installed = useRef(false);

  useEffect(() => {
    if (installed.current || typeof window === "undefined") return;
    installed.current = true;

    const origError = console.error;
    const origWarn = console.warn;
    const push = (level: LogEntry["level"], args: unknown[]) => {
      const message = args.map((a) => {
        if (a instanceof Error) return `${a.name}: ${a.message}`;
        if (typeof a === "string") return a;
        try { return JSON.stringify(a); } catch { return String(a); }
      }).join(" ");
      setLogs((prev) => [{ id: nextId(), time: fmt(new Date()), level, message }, ...prev].slice(0, 100));
    };
    console.error = (...args) => { push("error", args); origError.apply(console, args); };
    console.warn = (...args) => { push("warn", args); origWarn.apply(console, args); };

    const onErr = (e: ErrorEvent) => push("error", [e.message || String(e.error)]);
    const onRej = (e: PromiseRejectionEvent) => push("error", ["UnhandledRejection:", String(e.reason)]);
    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRej);

    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    const origFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const started = performance.now();
      const method = (init?.method || (typeof input !== "string" && "method" in (input as Request) ? (input as Request).method : "GET")).toUpperCase();
      const url = typeof input === "string" ? input : (input as Request).url ?? String(input);
      try {
        const res = await origFetch(input as RequestInfo, init);
        const ms = Math.round(performance.now() - started);
        setNets((prev) => [{ id: nextId(), time: fmt(new Date()), method, url: short(url), status: res.status, ok: res.ok, ms }, ...prev].slice(0, 60));
        return res;
      } catch (err) {
        const ms = Math.round(performance.now() - started);
        setNets((prev) => [{ id: nextId(), time: fmt(new Date()), method, url: short(url), status: 0, ok: false, ms }, ...prev].slice(0, 60));
        throw err;
      }
    };

    return () => {
      console.error = origError;
      console.warn = origWarn;
      window.removeEventListener("error", onErr);
      window.removeEventListener("unhandledrejection", onRej);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.fetch = origFetch;
    };
  }, []);

  const pingBackend = async () => {
    setBackend("unknown");
    try {
      const { error } = await supabase.from("app_branding").select("id").limit(1);
      setBackend(error ? "down" : "ok");
    } catch { setBackend("down"); }
  };

  useEffect(() => { if (open) pingBackend(); }, [open]);

  const errorCount = logs.filter((l) => l.level === "error").length;
  const failedNets = nets.filter((n) => !n.ok).length;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "fixed bottom-4 right-4 z-[9999] h-11 w-11 rounded-full shadow-lg flex items-center justify-center print:hidden transition-colors",
          errorCount > 0 || failedNets > 0
            ? "bg-red-600 text-white hover:bg-red-700"
            : "bg-slate-800 text-white hover:bg-slate-900"
        )}
        aria-label="ডিবাগ প্যানেল"
        title="ডিবাগ প্যানেল"
      >
        <Bug className="h-5 w-5" />
        {(errorCount > 0 || failedNets > 0) && (
          <span className="absolute -top-1 -right-1 text-[10px] font-bold bg-white text-red-600 rounded-full h-5 min-w-5 px-1 flex items-center justify-center">
            {errorCount + failedNets}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-20 sm:right-4 sm:w-[440px] sm:h-[560px] z-[9998] flex flex-col rounded-none sm:rounded-xl border bg-background shadow-2xl print:hidden">
          <div className="flex items-center justify-between border-b px-3 py-2 bg-gradient-to-r from-slate-900 to-slate-700 text-white rounded-t-none sm:rounded-t-xl">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Bug className="h-4 w-4" /> ডিবাগ প্যানেল
            </div>
            <div className="flex items-center gap-1">
              <span className={cn("flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full", online ? "bg-emerald-500/20 text-emerald-100" : "bg-red-500/20 text-red-100")}>
                {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />} {online ? "অনলাইন" : "অফলাইন"}
              </span>
              <Button size="icon" variant="ghost" className="h-7 w-7 text-white hover:bg-white/10" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex border-b bg-muted/30 text-xs">
            {([
              ["errors", `কনসোল (${logs.length})`],
              ["network", `নেটওয়ার্ক (${nets.length})`],
              ["server", "সার্ভার"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={cn(
                  "flex-1 px-3 py-2 font-medium transition-colors",
                  tab === key ? "bg-background text-foreground border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-auto text-xs font-mono">
            {tab === "errors" && (
              <div>
                <div className="flex items-center justify-between px-3 py-1.5 border-b bg-muted/20">
                  <span className="text-muted-foreground">
                    {errorCount} এরর · {logs.length - errorCount} সতর্কতা
                  </span>
                  <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => setLogs([])}>
                    <Trash2 className="h-3 w-3 mr-1" /> মুছুন
                  </Button>
                </div>
                {logs.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">কোনো এরর নেই ✓</div>
                ) : (
                  logs.map((l) => (
                    <div key={l.id} className={cn(
                      "px-3 py-2 border-b whitespace-pre-wrap break-words",
                      l.level === "error" ? "bg-red-50 text-red-900" : "bg-amber-50 text-amber-900"
                    )}>
                      <div className="opacity-60 text-[10px] mb-0.5">{l.time} · {l.level}</div>
                      {l.message}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "network" && (
              <div>
                <div className="flex items-center justify-between px-3 py-1.5 border-b bg-muted/20">
                  <span className="text-muted-foreground">
                    {nets.length} রিকোয়েস্ট · {failedNets} ব্যর্থ
                  </span>
                  <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => setNets([])}>
                    <Trash2 className="h-3 w-3 mr-1" /> মুছুন
                  </Button>
                </div>
                {nets.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">কোনো রিকোয়েস্ট নেই</div>
                ) : (
                  nets.map((n) => (
                    <div key={n.id} className={cn(
                      "px-3 py-1.5 border-b flex items-center gap-2",
                      !n.ok && "bg-red-50"
                    )}>
                      <span className={cn(
                        "shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded",
                        n.status === 0 ? "bg-red-600 text-white" :
                        n.status < 300 ? "bg-emerald-600 text-white" :
                        n.status < 400 ? "bg-blue-600 text-white" :
                        n.status < 500 ? "bg-amber-600 text-white" :
                        "bg-red-600 text-white"
                      )}>{n.status || "ERR"}</span>
                      <span className="shrink-0 text-[10px] text-muted-foreground w-10">{n.method}</span>
                      <span className="flex-1 truncate" title={n.url}>{n.url}</span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">{n.ms}ms</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "server" && (
              <div className="p-3 space-y-3">
                <div className="rounded-lg border p-3 bg-muted/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm">ব্যাকএন্ড সংযোগ</span>
                    <Button size="sm" variant="ghost" className="h-6 px-2" onClick={pingBackend}>
                      <RefreshCw className="h-3 w-3 mr-1" /> পুনরায় চেক
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "h-2 w-2 rounded-full",
                      backend === "ok" ? "bg-emerald-500" : backend === "down" ? "bg-red-500" : "bg-amber-500 animate-pulse"
                    )} />
                    <span className="text-xs">
                      {backend === "ok" ? "সংযোগ সচল ✓" : backend === "down" ? "সংযোগ ব্যর্থ ✗" : "যাচাই করা হচ্ছে…"}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg border p-3 text-[11px] space-y-1">
                  <div><span className="text-muted-foreground">URL:</span> {typeof window !== "undefined" ? window.location.href : "-"}</div>
                  <div><span className="text-muted-foreground">User Agent:</span> {typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 80) : "-"}</div>
                  <div><span className="text-muted-foreground">Viewport:</span> {typeof window !== "undefined" ? `${window.innerWidth}×${window.innerHeight}` : "-"}</div>
                  <div><span className="text-muted-foreground">নেটওয়ার্ক:</span> {online ? "অনলাইন" : "অফলাইন"}</div>
                </div>

                <div className="rounded-lg border p-3 text-[11px]">
                  <div className="font-semibold mb-1 text-sm">সারসংক্ষেপ</div>
                  <div>কনসোল এরর: <b>{errorCount}</b></div>
                  <div>কনসোল সতর্কতা: <b>{logs.length - errorCount}</b></div>
                  <div>ব্যর্থ রিকোয়েস্ট: <b>{failedNets}</b> / {nets.length}</div>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => window.location.reload()}
                >
                  <RefreshCw className="h-3 w-3 mr-2" /> পৃষ্ঠা পুনরায় লোড করুন
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
