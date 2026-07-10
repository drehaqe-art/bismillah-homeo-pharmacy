// IBS ম্যাচিং টেস্ট — kent.tsx-এর pickDisease() লজিক অনুকরণ
import { BUILTIN_RUBRICS } from "../src/data/kent-rubrics";
import { DISEASE_GROUPS } from "../src/data/kent-diseases";

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ািীুূৃেৈোৌ্ংঃঁ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function matchDisease(diseaseName: string, entries = BUILTIN_RUBRICS) {
  const all = DISEASE_GROUPS.flatMap((g) => g.diseases);
  const d = all.find((x) => x.name === diseaseName);
  if (!d) throw new Error(`রোগ পাওয়া যায়নি: ${diseaseName}`);
  const rawKws = d.keywords.map((k) => ({ raw: k, n: normalize(k) })).filter((x) => x.n);
  const isStrong = (k: { raw: string; n: string }) => {
    if (/\s/.test(k.n)) return true;
    const isBn = /[\u0980-\u09FF]/.test(k.raw);
    return isBn ? k.n.length >= 5 : k.n.length >= 7;
  };
  const scored = entries.map((e) => {
    const hay = normalize(`${e.symptom} ${e.category} ${e.notes ?? ""}`);
    let strong = 0, weak = 0, score = 0;
    const hitKws: string[] = [];
    for (const k of rawKws) {
      if (!hay.includes(k.n)) continue;
      hitKws.push(k.raw);
      if (isStrong(k)) { strong++; score += 3 + Math.min(3, Math.floor(k.n.length / 4)); }
      else { weak++; score += 1; }
    }
    return { e, score, strong, weak, hitKws, pass: strong >= 1 || weak >= 2 };
  }).filter((x) => x.pass);
  scored.sort((a, b) => b.score - a.score || b.strong - a.strong);
  return scored.slice(0, 80);
}

type Case = {
  name: string;
  disease: string;
  expectCategoryIncludes?: string[]; // অন্তত এই ক্যাটাগরিগুলো থাকা উচিত
  expectSymptomIncludes?: string[];  // অন্তত এই সিম্পটমগুলো থাকা উচিত
  expectRemedyInTop5?: string[];     // শীর্ষ ৫টি রুব্রিকের রেমিডিতে থাকতে হবে
  maxResults?: number;               // বাড়াবাড়ি ম্যাচিং হচ্ছে কি না
};

const CASES: Case[] = [
  {
    name: "কেস ১: ক্লাসিক IBS (মিশ্র)",
    disease: "IBS (ইরিটেবল বাওয়েল সিনড্রোম)",
    expectCategoryIncludes: ["পেট"],
    expectRemedyInTop5: ["Lycopodium", "Nux vomica", "Colocynthis", "Argentum nit", "Carbo veg"],
    maxResults: 80,
  },
  {
    name: "কেস ২: ডায়রিয়া (তুলনার জন্য)",
    disease: "ডায়রিয়া",
    expectRemedyInTop5: ["Arsenicum", "Podophyllum", "Veratrum", "China"],
  },
  {
    name: "কেস ৩: কোষ্ঠকাঠিন্য (তুলনার জন্য)",
    disease: "কোষ্ঠকাঠিন্য",
    expectRemedyInTop5: ["Nux vomica", "Bryonia", "Alumina", "Opium"],
  },
];

let passed = 0, failed = 0;
for (const c of CASES) {
  console.log(`\n▶ ${c.name}`);
  const rows = matchDisease(c.disease);
  console.log(`  মোট ম্যাচ: ${rows.length}টি রুব্রিক`);
  if (rows.length === 0) { console.log("  ❌ কোনো ম্যাচ নেই"); failed++; continue; }

  const top5 = rows.slice(0, 5);
  console.log("  শীর্ষ ৫:");
  for (const t of top5) {
    console.log(`    · [${t.score}] ${t.e.category} — ${t.e.symptom}`);
    console.log(`        কীওয়ার্ড: ${t.hitKws.slice(0, 4).join(", ")}`);
  }

  const remediesInTop5 = new Set(top5.flatMap((t) => t.e.remedies.map((r) => r.name)));
  const cats = new Set(rows.map((t) => t.e.category));
  let ok = true;

  if (c.maxResults && rows.length > c.maxResults) {
    console.log(`  ❌ অতিরিক্ত ম্যাচ: ${rows.length} > ${c.maxResults}`); ok = false;
  }
  if (c.expectCategoryIncludes) {
    const miss = c.expectCategoryIncludes.filter((x) => ![...cats].some((c2) => c2.includes(x)));
    if (miss.length) { console.log(`  ❌ ক্যাটাগরি অনুপস্থিত: ${miss.join(", ")}`); ok = false; }
  }
  if (c.expectRemedyInTop5) {
    const hit = c.expectRemedyInTop5.filter((r) => remediesInTop5.has(r));
    if (hit.length === 0) {
      console.log(`  ❌ প্রত্যাশিত কোনো রেমিডি শীর্ষ ৫-এ নেই (চাওয়া: ${c.expectRemedyInTop5.join(", ")})`);
      ok = false;
    } else {
      console.log(`  ✓ প্রাসঙ্গিক রেমিডি পাওয়া গেছে: ${hit.join(", ")}`);
    }
  }
  if (ok) { console.log("  ✅ পাশ"); passed++; } else { failed++; }
}

console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
console.log(`ফলাফল: ${passed} পাশ, ${failed} ফেল (মোট ${CASES.length})`);
process.exit(failed > 0 ? 1 : 0);
