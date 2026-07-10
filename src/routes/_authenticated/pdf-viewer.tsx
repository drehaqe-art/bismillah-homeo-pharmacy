// পিডিএফ ভিউয়ার — pdf.js দিয়ে ক্যানভাসে রেন্ডার (Chrome iframe ব্লক এড়াতে)।
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Upload, X, Download, ExternalLink, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Loader2, List, ChevronDown, ChevronRight as ChevronRightSm } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/pdf-viewer")({
  head: () => ({ meta: [{ title: "পিডিএফ ভিউয়ার" }] }),
  component: PdfViewerPage,
});

type PdfDest = string | unknown[] | null;
type OutlineItem = { title: string; dest?: PdfDest; items?: OutlineItem[] };
type ResolvedOutline = { id: string; title: string; page: number | null; dest?: PdfDest; items: ResolvedOutline[] };
type PdfDoc = {
  numPages: number;
  getPage: (n: number) => Promise<PdfPage>;
  getOutline: () => Promise<OutlineItem[] | null>;
  getDestination: (name: string) => Promise<unknown[] | null>;
  getPageIndex: (ref: unknown) => Promise<number>;
};
type PdfPage = {
  getViewport: (opts: { scale: number }) => { width: number; height: number };
  render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void>; cancel: () => void };
};

function PdfViewerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outline, setOutline] = useState<ResolvedOutline[] | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => () => { if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current); }, []);

  const openFile = useCallback(async (f: File) => {
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      toast.error("শুধু PDF ফাইল খোলা যাবে"); return;
    }
    setLoading(true); setError(null); setPage(1); setOutline(null);
    try {
      const buf = await f.arrayBuffer();
      const pdfjs = await import("pdfjs-dist");
      // Worker সেটআপ — Vite worker import
      const workerSrc = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
      (pdfjs as unknown as { GlobalWorkerOptions: { workerSrc: string } }).GlobalWorkerOptions.workerSrc = workerSrc;
      const task = pdfjs.getDocument({ data: new Uint8Array(buf) });
      const pdf = await task.promise as unknown as PdfDoc;
      setDoc(pdf); setFile(f);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = URL.createObjectURL(f);
      try {
        const ol = await pdf.getOutline();
        if (ol && ol.length > 0) {
          const resolved = await resolveOutline(pdf, ol, "");
          setOutline(resolved);
          setTocOpen(true);
        } else {
          setOutline(null);
        }
      } catch { setOutline(null); }
    } catch (e) {
      setError((e as Error).message || "PDF খোলা যায়নি");
      toast.error("PDF খোলা যায়নি");
    }
    setLoading(false);
  }, []);

  // পেজ রেন্ডার
  useEffect(() => {
    if (!doc || !canvasRef.current) return;
    let cancelled = false;
    let renderTask: { cancel: () => void } | null = null;
    (async () => {
      try {
        const p = await doc.getPage(page);
        if (cancelled) return;
        const viewport = p.getViewport({ scale });
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d")!;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const task = p.render({ canvasContext: ctx, viewport });
        renderTask = task;
        await task.promise;
      } catch (e) {
        if (!cancelled) console.error(e);
      }
    })();
    return () => { cancelled = true; renderTask?.cancel(); };
  }, [doc, page, scale]);

  function clear() {
    setDoc(null); setFile(null); setPage(1); setError(null); setOutline(null); setTocOpen(false);
    if (objectUrlRef.current) { URL.revokeObjectURL(objectUrlRef.current); objectUrlRef.current = null; }
    if (inputRef.current) inputRef.current.value = "";
  }

  const jumpToDest = useCallback(async (dest: PdfDest) => {
    if (!doc || !dest) return;
    try {
      const explicit = typeof dest === "string" ? await doc.getDestination(dest) : (dest as unknown[]);
      if (!explicit || explicit.length === 0) return;
      const ref = explicit[0];
      const idx = await doc.getPageIndex(ref);
      setPage(idx + 1);
    } catch (e) { console.error(e); }
  }, [doc]);

  const numPages = doc?.numPages ?? 0;

  const activeId = useMemo(() => {
    if (!outline) return null;
    const flat: { id: string; page: number }[] = [];
    const walk = (nodes: ResolvedOutline[]) => nodes.forEach((n) => {
      if (n.page != null) flat.push({ id: n.id, page: n.page });
      if (n.items.length) walk(n.items);
    });
    walk(outline);
    let best: { id: string; page: number } | null = null;
    for (const it of flat) {
      if (it.page <= page && (!best || it.page >= best.page)) best = it;
    }
    return best?.id ?? null;
  }, [outline, page]);

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-6 space-y-3">
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-600 text-white grid place-items-center shadow">
              <FileText className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-[200px]">
              <div className="font-bold leading-tight">পিডিএফ ভিউয়ার</div>
              <div className="text-xs text-muted-foreground">ফাইল সরাসরি ব্রাউজারে রেন্ডার হয় (pdf.js)</div>
            </div>
            <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) openFile(f); }} />
            <Button size="sm" onClick={() => inputRef.current?.click()} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Upload className="h-4 w-4 mr-1" />} পিডিএফ বাছাই
            </Button>
            {doc && (
              <>
                {outline && (
                  <Button size="sm" variant={tocOpen ? "default" : "outline"} onClick={() => setTocOpen((v) => !v)}>
                    <List className="h-4 w-4 mr-1" /> সূচিপত্র
                  </Button>
                )}
                <div className="flex items-center gap-1 border rounded-md pr-1">
                  <Button size="sm" variant="ghost" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}><ChevronLeft className="h-4 w-4" /></Button>
                  <input
                    type="number"
                    min={1}
                    max={numPages}
                    value={page}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      if (!Number.isNaN(v)) setPage(Math.min(numPages, Math.max(1, v)));
                    }}
                    className="w-12 h-7 text-xs text-center tabular-nums bg-transparent border rounded outline-none focus:ring-1 focus:ring-ring [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <span className="text-xs tabular-nums text-muted-foreground">/ {numPages}</span>
                  <Button size="sm" variant="ghost" onClick={() => setPage((p) => Math.min(numPages, p + 1))} disabled={page >= numPages}><ChevronRight className="h-4 w-4" /></Button>
                </div>
                <div className="flex items-center gap-1 border rounded-md">
                  <Button size="sm" variant="ghost" onClick={() => setScale((s) => Math.max(0.4, s - 0.2))}><ZoomOut className="h-4 w-4" /></Button>
                  <span className="text-xs px-2 tabular-nums">{Math.round(scale * 100)}%</span>
                  <Button size="sm" variant="ghost" onClick={() => setScale((s) => Math.min(3, s + 0.2))}><ZoomIn className="h-4 w-4" /></Button>
                </div>
                {objectUrlRef.current && (
                  <>
                    <Button size="sm" variant="outline" asChild>
                      <a href={objectUrlRef.current} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4 mr-1" /> নতুন ট্যাব</a>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={objectUrlRef.current} download={file?.name ?? "document.pdf"}><Download className="h-4 w-4 mr-1" /> ডাউনলোড</a>
                    </Button>
                  </>
                )}
                <Button size="sm" variant="ghost" onClick={clear}><X className="h-4 w-4 mr-1" /> বন্ধ</Button>
              </>
            )}
          </div>
          {file && <div className="text-xs font-mono text-muted-foreground truncate">{file.name}</div>}
          {error && <div className="text-xs text-destructive">{error}</div>}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {doc ? (
            <div className="flex max-h-[calc(100vh-220px)] min-h-[500px]">
              {tocOpen && outline && (
                <aside className="w-64 shrink-0 border-r bg-background overflow-auto p-2">
                  <div className="text-xs font-semibold text-muted-foreground px-2 py-1 mb-1">সূচিপত্র</div>
                  <OutlineTree items={outline} onJump={jumpToDest} depth={0} activeId={activeId} />
                </aside>
              )}
              <div className="flex-1 overflow-auto bg-muted p-4 grid place-items-start">
                <canvas ref={canvasRef} className="bg-white shadow-lg mx-auto" />
              </div>
            </div>
          ) : (
            <div className="min-h-[400px] grid place-items-center text-center p-8 border-2 border-dashed rounded-md m-4"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) openFile(f); }}>
              <div className="space-y-2 text-muted-foreground">
                <FileText className="h-10 w-10 mx-auto opacity-60" />
                <div className="text-sm">পিডিএফ ফাইল বাছাই করুন বা এখানে টেনে আনুন</div>
                <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-1" /> ফাইল বাছাই
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function OutlineTree({ items, onJump, depth, activeId }: { items: ResolvedOutline[]; onJump: (d: PdfDest) => void; depth: number; activeId: string | null }) {
  return (
    <ul className="space-y-0.5">
      {items.map((it) => (
        <OutlineNode key={it.id} item={it} onJump={onJump} depth={depth} activeId={activeId} />
      ))}
    </ul>
  );
}

function OutlineNode({ item, onJump, depth, activeId }: { item: ResolvedOutline; onJump: (d: PdfDest) => void; depth: number; activeId: string | null }) {
  const hasChildren = item.items.length > 0;
  const containsActive = !!activeId && (activeId === item.id || activeId.startsWith(item.id + "."));
  const [open, setOpen] = useState(depth < 1 || containsActive);
  const isActive = activeId === item.id;
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (containsActive) setOpen(true);
  }, [containsActive]);
  useEffect(() => {
    if (isActive) btnRef.current?.scrollIntoView({ block: "nearest" });
  }, [isActive]);
  return (
    <li>
      <div
        className={`flex items-start gap-1 rounded ${isActive ? "bg-primary/15 ring-1 ring-primary/40" : "hover:bg-accent/60"}`}
        style={{ paddingLeft: depth * 8 }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mt-0.5 p-0.5 text-muted-foreground hover:text-foreground"
            aria-label={open ? "সঙ্কুচিত" : "প্রসারিত"}
          >
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRightSm className="h-3.5 w-3.5" />}
          </button>
        ) : (
          <span className="w-4" />
        )}
        <button
          ref={btnRef}
          type="button"
          onClick={() => item.dest && onJump(item.dest)}
          className={`text-left text-xs py-1 flex-1 leading-snug hover:underline ${isActive ? "font-semibold text-primary" : ""}`}
          title={item.title}
        >
          {item.title}
          {item.page != null && <span className="ml-1 text-[10px] text-muted-foreground tabular-nums">· {item.page}</span>}
        </button>
      </div>
      {hasChildren && open && (
        <OutlineTree items={item.items} onJump={onJump} depth={depth + 1} activeId={activeId} />
      )}
    </li>
  );
}

async function resolveOutline(pdf: PdfDoc, items: OutlineItem[], parentId: string): Promise<ResolvedOutline[]> {
  return Promise.all(items.map(async (it, i) => {
    const id = parentId ? `${parentId}.${i}` : `${i}`;
    let page: number | null = null;
    try {
      if (it.dest) {
        const explicit = typeof it.dest === "string" ? await pdf.getDestination(it.dest) : (it.dest as unknown[]);
        if (explicit && explicit.length > 0) {
          const idx = await pdf.getPageIndex(explicit[0]);
          page = idx + 1;
        }
      }
    } catch { /* ignore */ }
    const children = it.items && it.items.length ? await resolveOutline(pdf, it.items, id) : [];
    return { id, title: it.title, dest: it.dest, page, items: children };
  }));
}
