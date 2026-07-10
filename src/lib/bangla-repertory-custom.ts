// কাস্টম বাংলা রিপার্টরি এন্ট্রি — localStorage-এ সংরক্ষিত, স্ট্যাটিক তালিকার সাথে মার্জ হয়।
import type { BanglaEntry, BanglaGrade, BanglaRemedy } from "@/data/bangla-repertory";

const KEY = "bn-repertory-custom-v1";

export function loadCustomBangla(): BanglaEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(isValidEntry);
  } catch {
    return [];
  }
}

export function saveCustomBangla(entries: BanglaEntry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(entries));
  window.dispatchEvent(new CustomEvent("bn-repertory-custom-changed"));
}

export function addCustomEntry(e: Omit<BanglaEntry, "id">): BanglaEntry {
  const list = loadCustomBangla();
  const id = `bn-custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const entry: BanglaEntry = { id, ...e };
  list.unshift(entry);
  saveCustomBangla(list);
  return entry;
}

export function removeCustomEntry(id: string) {
  saveCustomBangla(loadCustomBangla().filter((e) => e.id !== id));
}

export function replaceCustomBangla(entries: BanglaEntry[]) {
  saveCustomBangla(entries);
}

export function importCustomBangla(entries: Omit<BanglaEntry, "id">[], mode: "append" | "replace" = "append"): number {
  const existing = mode === "replace" ? [] : loadCustomBangla();
  const seen = new Set(existing.map((e) => `${e.category}::${e.symptom}`));
  let added = 0;
  const next = [...existing];
  for (const e of entries) {
    const key = `${e.category}::${e.symptom}`;
    if (seen.has(key)) continue;
    seen.add(key);
    next.unshift({
      id: `bn-custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}-${added}`,
      ...e,
    });
    added++;
  }
  saveCustomBangla(next);
  return added;
}

function isValidEntry(x: unknown): x is BanglaEntry {
  if (!x || typeof x !== "object") return false;
  const e = x as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.symptom === "string" &&
    typeof e.category === "string" &&
    Array.isArray(e.remedies)
  );
}

// CSV/JSON পার্স — নানা রকম শেপ সাপোর্ট
export function parseBanglaImport(text: string, filename?: string): Omit<BanglaEntry, "id">[] {
  const trimmed = text.trim();
  const isJson = (filename?.toLowerCase().endsWith(".json") ?? false) || trimmed.startsWith("[") || trimmed.startsWith("{");
  if (isJson) return parseJson(trimmed);
  return parseCsv(trimmed);
}

function parseJson(text: string): Omit<BanglaEntry, "id">[] {
  const raw = JSON.parse(text);
  const arr: unknown[] = Array.isArray(raw) ? raw : Array.isArray((raw as { entries?: unknown[] })?.entries) ? (raw as { entries: unknown[] }).entries : [];
  const out: Omit<BanglaEntry, "id">[] = [];
  for (const item of arr) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const symptom = String(o.symptom ?? o.rubric ?? o.text ?? "").trim();
    const category = String(o.category ?? o.chapter ?? o.section ?? "অন্যান্য").trim();
    if (!symptom) continue;
    const remediesRaw = (o.remedies ?? o.medicines ?? []) as unknown[];
    const remedies: BanglaRemedy[] = [];
    if (Array.isArray(remediesRaw)) {
      for (const r of remediesRaw) {
        if (typeof r === "string") {
          remedies.push({ name: r.trim(), grade: 2 });
        } else if (r && typeof r === "object") {
          const ro = r as Record<string, unknown>;
          const name = String(ro.name ?? ro.remedy ?? "").trim();
          const g = Number(ro.grade ?? ro.degree ?? ro.intensity ?? 2);
          if (name) remedies.push({ name, grade: clampGrade(g) });
        }
      }
    }
    if (remedies.length === 0) continue;
    out.push({ symptom, category, remedies, note: o.note ? String(o.note) : undefined });
  }
  return out;
}

function parseCsv(text: string): Omit<BanglaEntry, "id">[] {
  // Format: symptom,category,remedy,grade — একই symptom একাধিক row-এ থাকলে একত্রে মার্জ
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return [];
  const header = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const idx = {
    symptom: header.indexOf("symptom"),
    category: header.indexOf("category"),
    remedy: header.indexOf("remedy"),
    grade: header.indexOf("grade"),
  };
  const hasHeader = idx.symptom >= 0 && idx.remedy >= 0;
  const startAt = hasHeader ? 1 : 0;
  const map = new Map<string, Omit<BanglaEntry, "id">>();
  for (let i = startAt; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const symptom = (hasHeader ? cols[idx.symptom] : cols[0])?.trim();
    const category = ((hasHeader && idx.category >= 0 ? cols[idx.category] : cols[1]) || "অন্যান্য").trim();
    const remedy = (hasHeader ? cols[idx.remedy] : cols[2])?.trim();
    const grade = clampGrade(Number((hasHeader && idx.grade >= 0 ? cols[idx.grade] : cols[3]) || 2));
    if (!symptom || !remedy) continue;
    const key = `${category}::${symptom}`;
    if (!map.has(key)) map.set(key, { symptom, category, remedies: [] });
    map.get(key)!.remedies.push({ name: remedy, grade });
  }
  return Array.from(map.values()).filter((e) => e.remedies.length > 0);
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { inQ = !inQ; continue; }
    if (c === "," && !inQ) { out.push(cur); cur = ""; continue; }
    cur += c;
  }
  out.push(cur);
  return out;
}

function clampGrade(n: number): BanglaGrade {
  if (!Number.isFinite(n)) return 2;
  const g = Math.round(n);
  return (g < 1 ? 1 : g > 4 ? 4 : g) as BanglaGrade;
}

export function toCsv(entries: BanglaEntry[]): string {
  const rows = ["symptom,category,remedy,grade"];
  for (const e of entries) {
    for (const r of e.remedies) {
      const s = e.symptom.includes(",") ? `"${e.symptom}"` : e.symptom;
      const c = e.category.includes(",") ? `"${e.category}"` : e.category;
      const rn = r.name.includes(",") ? `"${r.name}"` : r.name;
      rows.push(`${s},${c},${rn},${r.grade}`);
    }
  }
  return rows.join("\n");
}
