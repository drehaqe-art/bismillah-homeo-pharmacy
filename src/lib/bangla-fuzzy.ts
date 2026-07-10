// বাংলা-সচেতন ফাজি ম্যাচিং — টাইপো ও বানানভেদ সহনশীল সার্চ।
// নরমালাইজেশন: প্রায়-সমার্থক অক্ষর একীভূত করা হয় (য়↔য, ঈ↔ই, ঊ↔উ, ণ↔ন,
// ষ↔শ↔স, ৎ→ত, ঁ/়/্‌ বাদ) — ফলে "মাথাব্যাথা" ≈ "মাথাব্যথা" মেলে।

export function normalizeBn(input: string): string {
  if (!input) return "";
  let s = input.normalize("NFC").toLowerCase();
  // zero-width চর, নুকতা, চন্দ্রবিন্দু, হসন্ত সরানো
  s = s.replace(/[\u200B-\u200D\u2060\u09BC\u0981\u09CD]/g, "");
  // দীর্ঘ↔হ্রস্ব স্বর একীভূত
  s = s
    .replace(/ঈ/g, "ই").replace(/ী/g, "ি")
    .replace(/ঊ/g, "উ").replace(/ূ/g, "ু")
    .replace(/ঋ/g, "রি").replace(/ৃ/g, "রি")
    .replace(/য়/g, "য")
    .replace(/ণ/g, "ন")
    .replace(/[ষশ]/g, "স")
    .replace(/ৎ/g, "ত")
    .replace(/ঙ/g, "ং");
  // পরপর একই অক্ষর সংকুচিত (দ্বিরুক্তি সহনশীলতা)
  s = s.replace(/(.)\1+/g, "$1");
  // একাধিক স্পেস
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

// লেভেনশটাইন দূরত্ব (ছোট স্ট্রিং, তাই O(n·m) যথেষ্ট)
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const n = a.length, m = b.length;
  if (!n) return m;
  if (!m) return n;
  let prev = new Array(m + 1);
  let cur = new Array(m + 1);
  for (let j = 0; j <= m; j++) prev[j] = j;
  for (let i = 1; i <= n; i++) {
    cur[0] = i;
    for (let j = 1; j <= m; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[m];
}

// টোকেনের দৈর্ঘ্য অনুযায়ী সহনীয় দূরত্ব
export function fuzzyTolerance(len: number): number {
  if (len <= 2) return 0;
  if (len <= 4) return 1;
  if (len <= 7) return 2;
  return 3;
}

// টেক্সটে টোকেনের সেরা ফাজি ম্যাচ স্কোর (0 = কোনো ম্যাচ নেই)
// substring হলে সর্বোচ্চ স্কোর; নাহলে টেক্সটের প্রতিটি শব্দের সাথে edit-distance।
export function fuzzyScore(normText: string, normToken: string): number {
  if (!normToken || !normText) return 0;
  if (normText.includes(normToken)) return 5;
  const tol = fuzzyTolerance(normToken.length);
  if (tol === 0) return 0;
  let best = 0;
  for (const w of normText.split(/\s+/)) {
    if (!w) continue;
    // ছোট শব্দে সম্পূর্ণ মিল দরকার, বড় শব্দে prefix-এর মধ্যে দেখা
    const d = editDistance(w, normToken);
    if (d <= tol) {
      const s = Math.max(1, 4 - d);
      if (s > best) best = s;
    } else if (w.length > normToken.length + tol) {
      // দীর্ঘ শব্দের ভেতর substring-ভিত্তিক আংশিক ম্যাচ
      for (let i = 0; i + normToken.length <= w.length; i++) {
        const sub = w.slice(i, i + normToken.length);
        const d2 = editDistance(sub, normToken);
        if (d2 <= tol) {
          const s = Math.max(1, 3 - d2);
          if (s > best) best = s;
          if (best >= 3) break;
        }
      }
    }
  }
  return best;
}

// শব্দ-স্তরের হাইলাইট রেঞ্জ — মূল টেক্সটে যেসব অংশ ম্যাচ করেছে তা চিহ্নিত করে।
// substring হলে সঠিক অংশ, ফাজি হলে পুরো শব্দ হাইলাইট হয়।
export type HighlightRange = { start: number; end: number };

export function findHighlightRanges(text: string, tokens: string[]): HighlightRange[] {
  if (!text || tokens.length === 0) return [];
  const normTokens = tokens.map((t) => normalizeBn(t)).filter((t) => t.length > 0);
  if (normTokens.length === 0) return [];
  const ranges: HighlightRange[] = [];

  // ১) শব্দসীমা বের করি (স্পেস/যতিচিহ্ন)
  const wordRe = /[^\s,।;:।()\[\]{}"'\-—/]+/g;
  let m: RegExpExecArray | null;
  while ((m = wordRe.exec(text)) !== null) {
    const word = m[0];
    const start = m.index;
    const nWord = normalizeBn(word);
    if (!nWord) continue;
    let matched = false;
    let subStart = -1, subLen = 0;
    for (const t of normTokens) {
      if (!t) continue;
      // substring মিল → অনুপাত অনুযায়ী মূলে ম্যাপ (সহজ approx)
      const idx = nWord.indexOf(t);
      if (idx >= 0) {
        const ratio = word.length / Math.max(1, nWord.length);
        const s = Math.floor(idx * ratio);
        const e = Math.min(word.length, Math.ceil((idx + t.length) * ratio));
        if (!matched || e - s > subLen) { subStart = s; subLen = e - s; }
        matched = true;
      } else {
        const tol = fuzzyTolerance(t.length);
        if (tol > 0 && editDistance(nWord, t) <= tol) {
          if (!matched) { subStart = 0; subLen = word.length; matched = true; }
        }
      }
    }
    if (matched) {
      const s = start + Math.max(0, subStart);
      const e = start + Math.min(word.length, subStart + subLen || word.length);
      ranges.push({ start: s, end: e });
    }
  }

  // ওভারল্যাপ মার্জ
  ranges.sort((a, b) => a.start - b.start);
  const merged: HighlightRange[] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
    else merged.push({ ...r });
  }
  return merged;
}
