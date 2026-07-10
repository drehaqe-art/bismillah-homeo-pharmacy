import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { data as adapter } from "@/lib/data-adapter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Search, BookOpen, X, Crown, Trophy, Medal, Award,
  TrendingUp, BarChart3, Sparkles, Target, Loader2, Brain,
  Layers, Eye, EyeOff, CheckSquare, Send, FileText,
  Stethoscope, Lightbulb, RotateCcw, ShoppingBasket, ChevronDown, ChevronUp, ChevronRight,
  Ear, Smile, Wind, Heart, Bone, Activity, Droplet, Baby,
  Bandage, KeyRound, Globe2, Moon, Thermometer, Sparkle, Flower2,
  Mars, Venus, HandMetal, BookMarked, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BUILTIN_RUBRICS } from "@/data/kent-rubrics";
import { DISEASE_GROUPS, type Disease } from "@/data/kent-diseases";
import { useRepertoryTuning } from "@/hooks/use-repertory-tuning";

export const Route = createFileRoute("/_authenticated/repertory/kent")({
  head: () => ({ meta: [{ title: "Kent Repertory Engine — পূর্ণাঙ্গ রিপার্টরি" }] }),
  component: KentRepertoryPage,
});

type Grade = 1 | 2 | 3 | 4;
type Remedy = { name: string; grade: Grade; note?: string };
type Entry = {
  id: string;
  symptom: string;
  category: string;
  remedies: Remedy[];
  source?: string | null;
  notes?: string | null;
};

// ─── Bengali ↔ English bridge — পূর্ণাঙ্গ Kent রুব্রিক (31 অধ্যায়) ──────────
const BN_EN: Record<string, string[]> = {
  // MIND — মন
  "ভয়": ["fear", "anxiety", "apprehension"],
  "মৃত্যুভয়": ["fear of death", "death thoughts"],
  "ভিড়ের ভয়": ["fear in crowd", "agoraphobia"],
  "উচ্চতাভীতি": ["fear of high places"],
  "অন্ধকারের ভয়": ["fear of dark", "darkness"],
  "একাকীত্বের ভয়": ["fear of being alone", "forsaken"],
  "রোগের ভয়": ["fear of disease", "hypochondriasis"],
  "ক্রোধ": ["anger", "wrath", "irritability", "rage"],
  "দুঃখ": ["grief", "sadness", "weeping", "sorrow"],
  "শোক": ["grief", "ailments from grief"],
  "নীরব দুঃখ": ["silent grief", "weeping suppressed"],
  "ঈর্ষা": ["jealousy", "envy"],
  "সন্দেহ": ["suspicious", "mistrustful"],
  "একাকীত্ব": ["loneliness", "forsaken feeling"],
  "দুশ্চিন্তা": ["anxiety", "worry"],
  "অস্থিরতা": ["restlessness"],
  "অনিদ্রা": ["sleeplessness", "insomnia", "wakefulness"],
  "চমকে ওঠা": ["starting", "startled"],
  "ভুলে যাওয়া": ["forgetful", "memory weak", "amnesia"],
  "বিরক্তি": ["irritability", "peevish"],
  "আত্মহত্যা প্রবণতা": ["suicidal", "suicide thoughts"],
  "পরীক্ষাভীতি": ["anticipation", "stage fright"],
  "অপমান": ["ailments from mortification", "humiliation"],
  "প্রেমে ব্যর্থতা": ["ailments from disappointed love"],
  "ঘৃণা": ["aversion", "hatred"],
  "উদাসীনতা": ["indifference", "apathy"],
  "ভ্রম": ["delusion", "illusion", "hallucination"],
  "বিভ্রান্তি": ["confusion of mind"],
  "একাগ্রতার অভাব": ["concentration difficult"],
  "মানসিক পরিশ্রমে অক্ষমতা": ["mental exertion aversion"],
  "কথা বলার অনিচ্ছা": ["taciturn", "aversion to talk"],
  "অতিকথা": ["loquacity", "talkative"],
  "হাসি": ["laughing", "mirth"],
  "কান্না": ["weeping", "tearful"],
  "ধর্মীয় উন্মাদনা": ["religious affections", "fanaticism"],

  // VERTIGO — ঘূর্ণিরোগ
  "ঘূর্ণিরোগ": ["vertigo", "dizziness", "giddiness"],
  "মাথা ঘোরা": ["vertigo", "giddy"],

  // HEAD — মাথা
  "মাথাব্যথা": ["headache", "head pain", "cephalalgia"],
  "অর্ধেক মাথাব্যথা": ["migraine", "headache one side", "hemicrania"],
  "মাইগ্রেন": ["migraine"],
  "মাথা ভারী": ["heaviness head"],
  "কপালে ব্যথা": ["forehead pain", "frontal headache"],
  "মাথার পিছনে ব্যথা": ["occipital headache"],
  "মাথার তালুতে ব্যথা": ["pain vertex"],
  "চুল পড়া": ["hair falling", "alopecia"],
  "খুশকি": ["dandruff", "scalp scaly"],

  // EYE — চোখ
  "চোখে ব্যথা": ["eye pain"],
  "চোখ লাল": ["redness eye", "inflammation eye"],
  "চোখ জ্বালা": ["burning eye"],
  "চোখ থেকে পানি": ["lachrymation", "watery eye"],
  "ফটোফোবিয়া": ["photophobia", "light aversion"],
  "চোখের পাতা ফোলা": ["swelling eyelid"],
  "দৃষ্টিহীনতা": ["vision lost", "blindness"],
  "ঝাপসা দেখা": ["dim vision", "blurred vision"],
  "ছানি": ["cataract"],

  // EAR — কান
  "কানে ব্যথা": ["earache", "otalgia"],
  "কানে শোঁ শোঁ": ["noises ear", "tinnitus"],
  "কানে কম শোনা": ["hearing impaired", "deafness"],
  "কান থেকে স্রাব": ["discharge ear", "otorrhoea"],

  // NOSE — নাক
  "সর্দি": ["coryza", "cold", "nasal catarrh"],
  "নাক বন্ধ": ["obstruction nose", "stuffed nose"],
  "নাক দিয়ে পানি": ["fluent coryza", "discharge nose watery"],
  "হাঁচি": ["sneezing"],
  "নাক দিয়ে রক্ত": ["epistaxis", "nose bleed"],
  "গন্ধ পাওয়া কমে": ["smell loss", "anosmia"],

  // FACE — মুখমণ্ডল
  "মুখ ফোলা": ["swelling face"],
  "মুখ লাল": ["redness face"],
  "মুখ ফ্যাকাশে": ["pale face"],
  "মুখের ব্রণ": ["acne", "eruptions face"],
  "ঠোঁট ফাটা": ["cracked lips"],

  // MOUTH — মুখগহ্বর
  "জিহ্বা সাদা": ["tongue white coated"],
  "জিহ্বা লাল": ["tongue red"],
  "জিহ্বায় ঘা": ["aphthae", "ulcers mouth"],
  "মুখে দুর্গন্ধ": ["offensive breath", "halitosis"],
  "শুকনো মুখ": ["dryness mouth"],
  "লালা ঝরা": ["salivation", "ptyalism"],

  // TEETH — দাঁত
  "দাঁতে ব্যথা": ["toothache", "pain teeth"],
  "দাঁতের ক্ষয়": ["caries teeth"],
  "মাড়ি থেকে রক্ত": ["bleeding gums"],

  // THROAT — গলা
  "গলা ব্যথা": ["sore throat", "pain throat"],
  "গলা ফোলা": ["swelling throat", "tonsillitis"],
  "গলায় পিণ্ড": ["lump in throat", "globus hystericus"],
  "গিলতে কষ্ট": ["dysphagia", "swallowing difficult"],

  // STOMACH — পাকস্থলী
  "ক্ষুধামান্দ্য": ["appetite lost", "loss of appetite"],
  "অতিক্ষুধা": ["appetite ravenous"],
  "তৃষ্ণা": ["thirst"],
  "তৃষ্ণাহীনতা": ["thirstless"],
  "বমি": ["vomiting"],
  "বমিভাব": ["nausea"],
  "অম্ল": ["acidity", "sour eructations", "heartburn"],
  "ঢেঁকুর": ["eructations", "belching"],
  "হেঁচকি": ["hiccough"],

  // ABDOMEN — পেট
  "পেটব্যথা": ["abdominal pain", "colic"],
  "পেটে গ্যাস": ["flatulence", "distension abdomen"],
  "নাভিতে ব্যথা": ["pain umbilicus"],
  "যকৃতে ব্যথা": ["pain liver", "hepatitis"],

  // RECTUM / STOOL — মলদ্বার ও মল
  "কোষ্ঠকাঠিন্য": ["constipation"],
  "ডায়রিয়া": ["diarrhoea", "diarrhea", "loose stool"],
  "আমাশয়": ["dysentery"],
  "পাইলস": ["haemorrhoids", "hemorrhoids", "piles"],
  "মলদ্বারে চুলকানি": ["itching anus", "pruritus ani"],
  "মলদ্বারে ব্যথা": ["pain anus"],
  "ফিসার": ["fissure anus"],

  // URINARY — মূত্রতন্ত্র
  "প্রস্রাবে জ্বালা": ["burning urination"],
  "ঘন ঘন প্রস্রাব": ["frequent urination"],
  "প্রস্রাব আটকানো": ["retention urine"],
  "প্রস্রাবে রক্ত": ["haematuria", "blood urine"],
  "বিছানায় প্রস্রাব": ["enuresis", "bed wetting"],

  // MALE — পুরুষাঙ্গ
  "পুরুষত্বহীনতা": ["impotency", "impotence"],
  "শুক্রক্ষয়": ["seminal emissions", "spermatorrhoea"],
  "অতিকামনা": ["sexual desire increased"],
  "কামনাহীনতা": ["sexual desire diminished"],

  // FEMALE — স্ত্রীরোগ
  "মাসিকের ব্যথা": ["dysmenorrhoea", "menses painful"],
  "অনিয়মিত মাসিক": ["menses irregular"],
  "অতিরিক্ত মাসিক": ["menorrhagia", "menses profuse"],
  "মাসিক বন্ধ": ["amenorrhoea", "menses suppressed"],
  "শ্বেতপ্রদর": ["leucorrhoea", "leukorrhea"],
  "গর্ভাবস্থা": ["pregnancy"],
  "মেনোপজ": ["menopause", "climacteric"],

  // LARYNX — স্বরযন্ত্র
  "স্বরভঙ্গ": ["hoarseness", "voice rough"],
  "কণ্ঠস্বর লুপ্ত": ["aphonia", "voice lost"],

  // RESPIRATION / CHEST — শ্বাস ও বুক
  "কাশি": ["cough"],
  "শুকনো কাশি": ["dry cough"],
  "কফসহ কাশি": ["loose cough", "cough expectoration"],
  "হাঁপানি": ["asthma", "dyspnoea"],
  "শ্বাসকষ্ট": ["dyspnoea", "respiration difficult"],
  "বুকে ব্যথা": ["chest pain", "pain chest"],
  "ধড়ফড়": ["palpitation"],

  // BACK — পিঠ
  "পিঠে ব্যথা": ["back pain", "pain back"],
  "কোমরে ব্যথা": ["lumbar pain", "lumbago"],
  "ঘাড়ে ব্যথা": ["pain cervical", "neck pain"],

  // EXTREMITIES — অঙ্গপ্রত্যঙ্গ
  "হাত পা ব্যথা": ["pain extremities"],
  "হাঁটুতে ব্যথা": ["pain knee"],
  "জয়েন্টে ব্যথা": ["joint pain", "rheumatism"],
  "বাত": ["rheumatism", "arthritis", "gout"],
  "হাত পা ঠান্ডা": ["coldness extremities"],
  "পা ফোলা": ["swelling lower limbs", "oedema feet"],
  "পায়ে কামড়ানি": ["cramps lower limbs"],

  // SLEEP & DREAMS — ঘুম ও স্বপ্ন
  "ঘুমে কথা বলা": ["talking in sleep"],
  "দুঃস্বপ্ন": ["nightmare", "dreams frightful"],
  "ঘুমে হাঁটা": ["somnambulism", "sleep walking"],
  "অতিনিদ্রা": ["sleepiness", "drowsiness"],

  // CHILL / FEVER / PERSPIRATION — শীত-জ্বর-ঘাম
  "শীত": ["chill", "chilliness"],
  "জ্বর": ["fever", "heat"],
  "ম্যালেরিয়া": ["intermittent fever", "ague"],
  "টাইফয়েড": ["typhoid"],
  "ঘাম": ["perspiration", "sweat"],
  "রাতে ঘাম": ["night sweats"],

  // SKIN — চর্ম
  "চুলকানি": ["itching", "pruritus"],
  "একজিমা": ["eczema"],
  "চর্মরোগ": ["eruptions skin", "skin eruptions"],
  "ফোড়া": ["abscess", "boil", "furuncle"],
  "চাকা চাকা ফোলা": ["urticaria", "nettle rash"],
  "চর্ম জ্বালা": ["burning skin"],
  "শুষ্ক চর্ম": ["dryness skin"],
  "ঘা": ["ulcer"],

  // GENERALS / MODALITIES — সাধারণ ও মডালিটি
  "দুর্বলতা": ["weakness", "prostration"],
  "ক্লান্তি": ["fatigue", "weariness"],
  "ঠান্ডায় বাড়ে": ["cold aggravates", "agg cold air"],
  "গরমে বাড়ে": ["heat aggravates"],
  "রাতে বাড়ে": ["night aggravation", "agg night"],
  "সকালে বাড়ে": ["morning aggravation"],
  "চলাফেরায় উপশম": ["motion ameliorates"],
  "বিশ্রামে উপশম": ["rest ameliorates"],
  "চাপে উপশম": ["pressure ameliorates"],
  "ডান দিকে": ["right side"],
  "বাম দিকে": ["left side"],
  "আঘাত": ["injury", "trauma", "ailments from injury"],
  "রক্তক্ষরণ": ["haemorrhage", "bleeding"],
  "ক্যান্সার": ["cancer", "malignant"],
  "টিউমার": ["tumour", "neoplasm"],
};

const EN_BN: Record<string, string[]> = Object.entries(BN_EN).reduce(
  (acc, [bn, ens]) => {
    ens.forEach((e) => {
      acc[e] = acc[e] || [];
      acc[e].push(bn);
    });
    return acc;
  },
  {} as Record<string, string[]>
);

// Cross references — রুব্রিক নির্বাচনে সম্পর্কিত রুব্রিক সাজেস্ট করে
const CROSS_REFS: Record<string, string[]> = {
  fear: ["anxiety", "restlessness", "anticipation", "fright"],
  anxiety: ["fear", "restlessness", "anticipation"],
  grief: ["weeping", "sadness", "ailments from grief", "silent grief"],
  anger: ["irritability", "wrath", "indignation"],
  jealousy: ["suspicion", "anger", "rage"],
  loneliness: ["forsaken", "sadness", "weeping"],
  restlessness: ["anxiety", "fidgety"],
  sleeplessness: ["restlessness", "anxiety night", "thoughts crowding"],
  delusion: ["confusion", "hallucination"],
  vertigo: ["nausea", "headache", "vision dim"],
  headache: ["vertigo", "nausea", "eye pain", "head heaviness"],
  migraine: ["headache one side", "vomiting", "photophobia"],
  cough: ["chest", "respiration", "expectoration", "larynx"],
  asthma: ["dyspnoea", "cough", "chest oppression"],
  dyspnoea: ["asthma", "palpitation", "chest"],
  coryza: ["sneezing", "obstruction nose", "discharge nose"],
  fever: ["chill", "perspiration", "thirst", "heat"],
  chill: ["fever", "shivering", "coldness"],
  diarrhoea: ["abdomen", "rectum", "colic", "weakness"],
  constipation: ["rectum", "stool hard", "abdomen distended"],
  haemorrhoids: ["rectum", "anus", "bleeding", "constipation"],
  vomiting: ["nausea", "stomach", "headache"],
  nausea: ["vomiting", "stomach", "vertigo"],
  "abdominal pain": ["colic", "flatulence", "diarrhoea"],
  toothache: ["face pain", "gums", "neuralgia"],
  "sore throat": ["tonsillitis", "swallowing difficult", "hoarseness"],
  hoarseness: ["larynx", "cough", "voice lost"],
  rheumatism: ["joint pain", "extremities", "back pain"],
  "back pain": ["lumbago", "extremities", "rheumatism"],
  itching: ["eruptions", "burning skin", "urticaria"],
  eczema: ["itching", "eruptions skin", "dryness"],
  urticaria: ["itching", "eruptions"],
  menses: ["dysmenorrhoea", "menorrhagia", "leucorrhoea"],
  dysmenorrhoea: ["menses", "ovaries pain", "back pain"],
  leucorrhoea: ["female", "itching genitalia"],
  pregnancy: ["nausea morning", "vomiting", "back pain"],
  "burning urination": ["urinary", "cystitis", "frequent urination"],
  enuresis: ["urinary", "sleep deep", "weak bladder"],
  impotency: ["sexual desire diminished", "weakness", "spermatorrhoea"],
  weakness: ["prostration", "fatigue", "trembling"],
  injury: ["trauma", "bruise", "wounds"],
  haemorrhage: ["bleeding", "weakness", "anaemia"],
  cancer: ["tumour", "malignant", "ulcer"],
};

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ািীুূৃেৈোৌ্ংঃঁ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function expandQuery(q: string): string[] {
  const base = q.trim();
  if (!base) return [];
  const tokens = new Set<string>([base.toLowerCase()]);
  // bn → en
  for (const [bn, ens] of Object.entries(BN_EN)) {
    if (base.includes(bn)) ens.forEach((e) => tokens.add(e.toLowerCase()));
  }
  // en → bn
  const lower = base.toLowerCase();
  for (const [en, bns] of Object.entries(EN_BN)) {
    if (lower.includes(en)) bns.forEach((b) => tokens.add(b));
  }
  return [...tokens];
}

const GRADE_META: Record<Grade, { label: string; color: string; icon: typeof Crown }> = {
  4: { label: "৪ (Capitalised Bold)", color: "bg-amber-500 text-white", icon: Crown },
  3: { label: "৩ (Bold)", color: "bg-rose-500 text-white", icon: Trophy },
  2: { label: "২ (Italic)", color: "bg-blue-500 text-white", icon: Medal },
  1: { label: "১ (Plain)", color: "bg-slate-400 text-white", icon: Award },
};

function KentRepertoryPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/_authenticated/repertory/kent" }) as { patient?: string };
  const [query, setQuery] = useState("");
  const [activeCats, setActiveCats] = useState<Set<string>>(new Set());
  const [chaptersOpen, setChaptersOpen] = useState<boolean>(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [patientId, setPatientId] = useState<string>(search.patient ?? "");
  const [potency, setPotency] = useState<string>("30");
  const [activeDiseases, setActiveDiseases] = useState<Map<string, string[]>>(new Map());
  const [diseaseOpen, setDiseaseOpen] = useState<boolean>(false);
  const [diseaseQuery, setDiseaseQuery] = useState<string>("");
  const [diseaseSuggestOpen, setDiseaseSuggestOpen] = useState<boolean>(false);
  const [catFilterOpen, setCatFilterOpen] = useState<boolean>(true);
  const [revealedTopRemedy, setRevealedTopRemedy] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(200);
  const [showChapterCard, setShowChapterCard] = useState<boolean>(false);
  const [showDiseaseCard, setShowDiseaseCard] = useState<boolean>(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const { tuning } = useRepertoryTuning();

  // Persist selections across reloads until a prescription is created
  const STORAGE_KEY = "kent-repertory-state-v1";
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (raw) {
        const p = JSON.parse(raw) as {
          query?: string;
          activeCats?: string[];
          selectedIds?: string[];
          showSelectedOnly?: boolean;
          activeDiseases?: [string, string[]][];
          potency?: string;
        };
        if (typeof p.query === "string") setQuery(p.query);
        if (Array.isArray(p.activeCats)) setActiveCats(new Set(p.activeCats));
        if (Array.isArray(p.selectedIds)) setSelectedIds(new Set(p.selectedIds));
        if (typeof p.showSelectedOnly === "boolean") setShowSelectedOnly(p.showSelectedOnly);
        if (Array.isArray(p.activeDiseases)) setActiveDiseases(new Map(p.activeDiseases));
        if (typeof p.potency === "string") setPotency(p.potency);
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          query,
          activeCats: Array.from(activeCats),
          selectedIds: Array.from(selectedIds),
          showSelectedOnly,
          activeDiseases: Array.from(activeDiseases.entries()),
          potency,
        }),
      );
    } catch {
      // ignore
    }
  }, [hydrated, query, activeCats, selectedIds, showSelectedOnly, activeDiseases, potency]);



  

  const { data: patients = [] } = useQuery({
    queryKey: ["patients-min"],
    queryFn: async () => {
      return await adapter.list<{ id: string; name: string; age: number | null }>("patients", {
        orderBy: { col: "created_at", dir: "desc" },
      });
    },
  });

  const { data: activePatient } = useQuery({
    queryKey: ["patient", patientId],
    queryFn: async () => {
      if (!patientId) return null;
      return await adapter.get<{ id: string; name: string; age: number | null }>("patients", patientId);
    },
    enabled: !!patientId,
  });

  const { data: dbEntries = [], isLoading } = useQuery({
    queryKey: ["kent-repertory-entries"],
    queryFn: async () => {
      const rows = await adapter.list<Entry>("repertory_entries", {
        orderBy: { col: "category", dir: "asc" },
      });
      return rows;
    },
  });

  // বিল্ট-ইন Kent রুব্রিক + ব্যবহারকারীর নিজস্ব এন্ট্রি একত্রিত
  const entries = useMemo<Entry[]>(() => {
    const builtin = BUILTIN_RUBRICS as unknown as Entry[];
    return [...builtin, ...dbEntries];
  }, [dbEntries]);

  const categories = useMemo(
    () => Array.from(new Set(entries.map((e) => e.category))).sort(),
    [entries]
  );

  // Split "Main — Sub"
  const splitRubric = (s: string) => {
    const m = s.match(/^([^—–\-]+?)\s*[—–\-]\s*(.+)$/);
    if (m) return { main: m[1].trim(), sub: m[2].trim() };
    return { main: s.trim(), sub: "" };
  };

  // ─── Search ────────────────────────────────────────────────────────────
  const tokens = useMemo(() => expandQuery(query), [query]);
  const filtered = useMemo(() => {
    let list = entries;
    if (showSelectedOnly) list = list.filter((e) => selectedIds.has(e.id));
    if (activeCats.size > 0) list = list.filter((e) => activeCats.has(e.category));
    if (!tokens.length) {
      // ডিফল্টভাবে কোনো রুব্রিক দেখাবে না — সার্চ/অধ্যায়/নির্বাচিত ফিল্টার দিলে দেখাবে
      if (!showSelectedOnly && activeCats.size === 0) return [];
      return list;
    }
    return list.filter((e) => {
      const hay = normalize(`${e.symptom} ${e.category} ${e.notes ?? ""}`);
      return tokens.some((t) => hay.includes(normalize(t)));
    });
  }, [entries, activeCats, tokens, showSelectedOnly, selectedIds]);

  useEffect(() => {
    setVisibleCount(200);
  }, [query, activeCats, showSelectedOnly]);

  const visibleRubrics = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  // ─── Autosuggestions ────────────────────────────────────────────────────
  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    const q = normalize(query);
    const seen = new Set<string>();
    const out: { label: string; cat: string }[] = [];
    for (const e of entries) {
      const main = splitRubric(e.symptom).main;
      if (normalize(main).includes(q) && !seen.has(main)) {
        seen.add(main);
        out.push({ label: main, cat: e.category });
        if (out.length >= 8) break;
      }
    }
    // Add bn↔en bridge suggestions
    for (const t of tokens.slice(0, 4)) {
      if (t !== query.toLowerCase() && !seen.has(t)) {
        out.unshift({ label: t, cat: "অনুবাদ" });
      }
    }
    return out.slice(0, 10);
  }, [query, entries, tokens]);

  // ─── Cross references ─────────────────────────────────────────────────
  const crossRefs = useMemo(() => {
    const refs = new Set<string>();
    for (const t of tokens) {
      const r = CROSS_REFS[t];
      if (r) r.forEach((x) => refs.add(x));
    }
    return [...refs];
  }, [tokens]);

  // ─── Repertorization ───────────────────────────────────────────────────
  const selectedEntries = useMemo(
    () => entries.filter((e) => selectedIds.has(e.id)),
    [entries, selectedIds]
  );

  type BreakdownItem = { entryId: string; symptom: string; category: string; grade: Grade };
  type Score = {
    remedy: string;
    total: number;        // sum of grades
    hits: number;         // # of rubrics covered
    grades: Grade[];      // grade per hit
    max: Grade;           // best grade across hits
    breakdown: BreakdownItem[];
  };

  const scores = useMemo<Score[]>(() => {
    const map = new Map<string, Score>();
    for (const e of selectedEntries) {
      for (const r of e.remedies ?? []) {
        const g = (r.grade as Grade) || 1;
        const cur = map.get(r.name) ?? {
          remedy: r.name, total: 0, hits: 0, grades: [], max: 1 as Grade, breakdown: [] as BreakdownItem[],
        };
        cur.total += g;
        cur.hits += 1;
        cur.grades.push(g);
        if (g > cur.max) cur.max = g;
        cur.breakdown.push({ entryId: e.id, symptom: e.symptom, category: e.category, grade: g });
        map.set(r.name, cur);
      }
    }
    return [...map.values()].sort(
      (a, b) =>
        b.hits - a.hits ||         // covers most rubrics first
        b.total - a.total ||       // then total marks
        b.max - a.max              // then highest grade
    );
  }, [selectedEntries]);

  // ─── Aggregate ranking (all remedies, with reasoning) ─────────────────
  type AggMode = "hits" | "total" | "grade";
  const [aggMode, setAggMode] = useState<AggMode>("hits");
  const [aggExpanded, setAggExpanded] = useState<Set<string>>(new Set());
  const [showAggregate, setShowAggregate] = useState<boolean>(true);
  const aggregateRanking = useMemo<Score[]>(() => {
    const arr = [...scores];
    if (aggMode === "total") {
      arr.sort((a, b) => b.total - a.total || b.hits - a.hits || b.max - a.max);
    } else if (aggMode === "grade") {
      arr.sort((a, b) => b.max - a.max || b.total - a.total || b.hits - a.hits);
    } else {
      arr.sort((a, b) => b.hits - a.hits || b.total - a.total || b.max - a.max);
    }
    return arr;
  }, [scores, aggMode]);
  function toggleAggRow(name: string) {
    setAggExpanded((prev) => {
      const n = new Set(prev);
      if (n.has(name)) n.delete(name); else n.add(name);
      return n;
    });
  }

  const topRemedies = scores.slice(0, 3);
  const maxTotal = topRemedies[0]?.total ?? 0;

  // ─── ম্যাচ-সারাংশ: কোন রুব্রিক কোন রোগের কোন কীওয়ার্ডে এসেছে ─────────────
  type MatchInfo = { disease: string; keywords: string[] };
  const matchSummary = useMemo(() => {
    const perEntry = new Map<string, MatchInfo[]>();
    const allDiseases = DISEASE_GROUPS.flatMap((g) => g.diseases);
    for (const e of selectedEntries) {
      const hay = normalize(`${e.symptom} ${e.category} ${e.notes ?? ""}`);
      const infos: MatchInfo[] = [];
      for (const dname of activeDiseases.keys()) {
        const d = allDiseases.find((x) => x.name === dname);
        if (!d) continue;
        const matched = d.keywords.filter((k) => {
          const nk = normalize(k);
          return nk && hay.includes(nk);
        });
        if (matched.length > 0) infos.push({ disease: dname, keywords: matched });
      }
      perEntry.set(e.id, infos);
    }
    // গোষ্ঠীবদ্ধ: রোগ → রুব্রিকসমূহ
    const byDisease = new Map<string, Array<{ entry: typeof selectedEntries[number]; keywords: string[] }>>();
    for (const e of selectedEntries) {
      for (const info of perEntry.get(e.id) ?? []) {
        const arr = byDisease.get(info.disease) ?? [];
        arr.push({ entry: e, keywords: info.keywords });
        byDisease.set(info.disease, arr);
      }
    }
    const manual = selectedEntries.filter((e) => (perEntry.get(e.id) ?? []).length === 0);
    return { perEntry, byDisease, manual };
  }, [selectedEntries, activeDiseases]);
  const [showMatchWhy, setShowMatchWhy] = useState<boolean>(false);


  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  function clearAll() {
    setSelectedIds(new Set());
    setActiveDiseases(new Map());
  }

  // ─── রোগ অনুযায়ী রুব্রিক স্বয়ংক্রিয় নির্বাচন (একাধিক রোগ একসাথে) ──────
  function pickDisease(d: Disease) {
    const isOn = activeDiseases.has(d.name);
    if (isOn) {
      // টগল-অফ: এই রোগের রুব্রিকগুলো বাদ দাও, কিন্তু অন্য সক্রিয় রোগে থাকলে রেখে দাও
      const ids = activeDiseases.get(d.name) ?? [];
      const nextActive = new Map(activeDiseases);
      nextActive.delete(d.name);
      const keep = new Set<string>();
      nextActive.forEach((arr) => arr.forEach((id) => keep.add(id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => { if (!keep.has(id)) next.delete(id); });
        return next;
      });
      setActiveDiseases(nextActive);
      toast.info(`${d.name} — বাদ দেওয়া হলো`);
      return;
    }
    // ─── স্মার্ট স্কোরিং: ব্যবহারকারী-অ্যাডজাস্টেবল ওজন/থ্রেশহোল্ড ───
    const rawKws = d.keywords.map((k) => ({ raw: k, n: normalize(k) })).filter((x) => x.n);
    const isStrong = (k: { raw: string; n: string }) => {
      if (/\s/.test(k.n)) return true;
      const isBn = /[\u0980-\u09FF]/.test(k.raw);
      return isBn ? k.n.length >= tuning.bnStrongLen : k.n.length >= tuning.enStrongLen;
    };
    const scored = entries.map((e) => {
      const hay = normalize(`${e.symptom} ${e.category} ${e.notes ?? ""}`);
      let strong = 0, weak = 0, score = 0;
      const hitKws: string[] = [];
      for (const k of rawKws) {
        if (!hay.includes(k.n)) continue;
        hitKws.push(k.raw);
        if (isStrong(k)) {
          strong++;
          score += tuning.strongBase + Math.min(tuning.strongLenBonus, Math.floor(k.n.length / 4));
        } else {
          weak++;
          score += tuning.weakPoints;
        }
      }
      const pass = strong >= tuning.minStrong || weak >= tuning.minWeak;
      return { e, score, strong, weak, hitKws, pass };
    }).filter((x) => x.pass);
    scored.sort((a, b) => b.score - a.score || b.strong - a.strong);
    const matched = scored.slice(0, Math.max(1, tuning.maxResults)).map((x) => x.e);
    if (matched.length === 0) {
      toast.info(`"${d.name}" — সংশ্লিষ্ট রুব্রিক পাওয়া যায়নি`);
      return;
    }
    const matchedIds = matched.map((m) => m.id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      matchedIds.forEach((id) => next.add(id));
      return next;
    });
    setActiveDiseases((prev) => {
      const next = new Map(prev);
      next.set(d.name, matchedIds);
      return next;
    });
    setShowSelectedOnly(true);
    toast.success(`${d.name} — ${matched.length}টি রুব্রিক যোগ হলো (মোট ${activeDiseases.size + 1}টি রোগ)`);
  }

  const sendToPrescription = useMutation({
    mutationFn: async (remedyName: string) => {
      if (!patientId) throw new Error("প্রথমে রোগী বাছুন");
      const userId = await adapter.currentUserId();
      if (!userId) throw new Error("লগইন প্রয়োজন");
      const picked = scores.find((s) => s.remedy === remedyName);
      const ranked = scores.slice(0, 3);
      const remedies = picked
        ? [picked, ...ranked.filter((r) => r.remedy !== remedyName)].slice(0, 3)
            .map((r) => ({ name: r.remedy, score: r.total, hits: r.hits, grade: r.max }))
        : ranked.map((r) => ({ name: r.remedy, score: r.total, hits: r.hits, grade: r.max }));
      const symptoms = selectedEntries.length > 0
        ? selectedEntries.map((e) => ({ symptom: e.symptom, category: e.category }))
        : [{ symptom: remedyName, category: "Kent ইঞ্জিন" }];
      const inserted = await adapter.insert<{ id: string }>("prescriptions", {
        user_id: userId,
        patient_id: patientId,
        symptoms,
        remedies,
        potency,
        dosage: "দিনে ৩ বার, ৪ ফোঁটা করে",
      } as never);
      return inserted;
    },
    onSuccess: (d) => {
      toast.success("প্রেসক্রিপশন তৈরি হয়েছে");
      try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
      setSelectedIds(new Set());
      setActiveCats(new Set());
      setActiveDiseases(new Map());
      setShowSelectedOnly(false);
      setQuery("");
      navigate({ to: "/prescriptions/$id", params: { id: d.id } });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });



  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
        <div className="max-w-7xl mx-auto p-4 lg:p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  Kent Repertory Engine
                </h1>
                <p className="text-xs text-muted-foreground">
                  বুদ্ধিমান অনুসন্ধান · বাংলা/ইংরেজি · গ্রেড ১–৪ · তুলনামূলক বিশ্লেষণ
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Link to="/patients">
                <Button
                  size="sm"
                  className="h-9 w-36 justify-center whitespace-nowrap bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 shadow-md border-0"
                >
                  <Stethoscope className="h-4 w-4 mr-1.5" />
                  রোগী পেজ
                </Button>
              </Link>
              <Link to="/repertory/bangla">
                <Button
                  size="sm"
                  className="h-9 w-36 justify-center whitespace-nowrap bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:from-rose-600 hover:to-orange-600 shadow-md border-0"
                >
                  <BookOpen className="h-4 w-4 mr-1.5" /> বাংলা ব্যবহারিক
                </Button>
              </Link>
              <Link to="/repertory/boericke">
                <Button
                  size="sm"
                  className="h-9 w-36 justify-center whitespace-nowrap bg-gradient-to-r from-teal-500 to-cyan-600 text-white hover:from-teal-600 hover:to-cyan-700 shadow-md border-0"
                >
                  <BookMarked className="h-4 w-4 mr-1.5" /> বোরিক
                </Button>
              </Link>
              <Link to="/repertory/import">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 w-36 justify-center whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4 mr-1.5" /> Import
                </Button>
              </Link>
            </div>
          </div>

          {activePatient && (
            <Card className="border-2 border-emerald-200 dark:border-emerald-900 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 shadow-sm">
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    নির্বাচিত রোগী:
                  </span>
                  <span className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    {activePatient.name}
                  </span>
                  {activePatient.age && (
                    <Badge variant="secondary" className="text-[10px]">{activePatient.age} বছর</Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
                  onClick={() => {
                    setPatientId("");
                    navigate({ to: "/repertory/kent", search: {} });
                  }}
                >
                  <X className="h-3 w-3 mr-1" /> সরিয়ে ফেলুন
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Repertorization — Top remedy cards (side-by-side, above search) */}
          {topRemedies.length > 0 && (
            <Card className="border border-amber-200/60 dark:border-amber-800/40 shadow-sm overflow-hidden bg-gradient-to-br from-white to-amber-50/40 dark:from-slate-900 dark:to-amber-950/20">
              <CardHeader className="py-2 px-3 border-b bg-gradient-to-r from-amber-50/70 to-orange-50/50 dark:from-amber-950/30 dark:to-orange-950/20">
                <CardTitle className="text-xs flex items-center gap-2">
                  <div className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-amber-100 dark:bg-amber-900/40">
                    <TrendingUp className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                  </div>
                  <span className="font-bold text-amber-800 dark:text-amber-200">Repertorization — টপ ঔষধ</span>
                  <Badge variant="secondary" className="ml-auto text-[10px]">
                    {selectedEntries.length} টি লক্ষণ
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {topRemedies.map((s, i) => {
                    const pct = maxTotal ? (s.total / maxTotal) * 100 : 0;
                    const rank = i + 1;
                    const isTop3 = rank <= 3;
                    const rankGradients = [
                      "from-amber-400 via-yellow-300 to-amber-500",
                      "from-slate-300 via-slate-200 to-slate-400",
                      "from-orange-400 via-amber-300 to-orange-500",
                    ];
                    const rankShadows = [
                      "shadow-amber-500/30",
                      "shadow-slate-400/25",
                      "shadow-orange-500/25",
                    ];
                    const rankRings = [
                      "ring-amber-400/60",
                      "ring-slate-300/60",
                      "ring-orange-400/60",
                    ];
                    const rankBadgeBg = [
                      "bg-gradient-to-br from-amber-500 to-yellow-600 text-white shadow-md",
                      "bg-gradient-to-br from-slate-400 to-slate-500 text-white shadow-md",
                      "bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md",
                    ];

                    return (
                      <div
                        key={s.remedy}
                        className={cn(
                          "relative rounded-xl border transition-all duration-200 hover:shadow-md group overflow-hidden bg-white dark:bg-slate-900",
                          isTop3
                            ? cn("ring-2", rankRings[i], rankShadows[i], "shadow-lg")
                            : "border-slate-200 dark:border-slate-700"
                        )}
                      >
                        {isTop3 && (
                          <div className={cn("h-1 w-full bg-gradient-to-r", rankGradients[i])} />
                        )}
                        <div
                          className={cn(
                            "absolute inset-y-0 left-0 rounded-xl opacity-25",
                            isTop3
                              ? "bg-gradient-to-r from-amber-50 to-transparent dark:from-amber-950/20"
                              : "bg-gradient-to-r from-indigo-50 to-transparent dark:from-indigo-950/20"
                          )}
                          style={{ width: `${pct}%` }}
                        />
                        <Link
                          to="/remedies/$name"
                          params={{ name: s.remedy }}
                          aria-label={`${s.remedy} — বিস্তারিত দেখুন`}
                          className="absolute inset-0 z-10 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        />
                        <div className="relative z-20 p-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={cn(
                                "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold",
                                isTop3 ? rankBadgeBg[i] : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                              )}
                            >
                              {rank}
                            </div>
                            <div className="flex-1 min-w-0">
                              <Link
                                to="/remedies/$name"
                                params={{ name: s.remedy }}
                                className="font-bold text-[13px] hover:underline block truncate text-slate-800 dark:text-slate-100"
                              >
                                {s.remedy}
                              </Link>
                              <div className="flex items-center gap-1 mt-0.5">
                                <span className="text-[9px] text-muted-foreground bg-slate-100 dark:bg-slate-800 px-1 py-[1px] rounded">
                                  {s.hits}/{selectedEntries.length}
                                </span>
                                <span className="flex gap-[3px] items-center">
                                  {s.grades.slice(0, 5).map((g, gi) => (
                                    <span
                                      key={gi}
                                      className={cn("w-[5px] h-[5px] rounded-full", GRADE_META[g].color)}
                                      title={GRADE_META[g].label}
                                    />
                                  ))}
                                  {s.grades.length > 5 && (
                                    <span className="text-[8px] text-muted-foreground">+{s.grades.length - 5}</span>
                                  )}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-0.5">
                              <Badge
                                className={cn(
                                  "text-[10px] font-bold border-0 px-1.5 py-0",
                                  isTop3
                                    ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm"
                                    : "bg-purple-600 text-white"
                                )}
                              >
                                {s.total}
                              </Badge>
                              <Badge variant="outline" className="text-[9px] px-1 py-0">
                                গ্রেড {s.max}
                              </Badge>
                            </div>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className={cn(
                                    "h-7 w-7 rounded-full transition-colors",
                                    "text-emerald-600 hover:text-white hover:bg-emerald-600 dark:text-emerald-400 dark:hover:text-white dark:hover:bg-emerald-600"
                                  )}
                                  disabled={!patientId || sendToPrescription.isPending}
                                  onClick={() => sendToPrescription.mutate(s.remedy)}
                                >
                                  {sendToPrescription.isPending && sendToPrescription.variables === s.remedy ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Send className="h-3 w-3" />
                                  )}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                {patientId ? "প্রেসক্রিপশনে পাঠান" : "প্রথমে রোগী বাছুন"}
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <div className="mt-1.5 pl-8 flex items-center gap-1">
                            <div className="flex-1 h-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                              {s.grades.map((g, gi) => (
                                <div
                                  key={gi}
                                  className={cn("h-full", GRADE_META[g].color.replace("text-white", ""))}
                                  style={{ width: `${100 / s.grades.length}%` }}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* ─── শক্তিশালী সার্চ ইঞ্জিন ─── */}
          <Card className="relative border border-indigo-100 dark:border-indigo-900/40 shadow-md rounded-xl">
            <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-200 via-purple-100 to-pink-200 dark:from-indigo-950/30 dark:via-slate-900 dark:to-purple-950/30" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(165,180,252,0.18),transparent_60%)]" />
              <div className="absolute -top-32 -left-20 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" />
              <div className="absolute -bottom-32 -right-10 h-72 w-72 rounded-full bg-pink-200/25 blur-3xl" />
            </div>
            <div className="relative px-3 py-2 sm:px-4 sm:py-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="p-1 rounded-md bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-sm shrink-0">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <h2 className="text-sm font-bold text-indigo-900 dark:text-indigo-100 shrink-0">
                  রুব্রিক সার্চ
                </h2>
                <div className="hidden lg:flex items-center gap-1">
                  <Badge className="bg-white/80 text-indigo-700 border border-indigo-200 backdrop-blur text-[10px] h-5">
                    {entries.length.toLocaleString("bn-BD")}
                  </Badge>
                  {filtered.length > 0 && (
                    <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] h-5">
                      <Target className="h-2.5 w-2.5 mr-0.5" />
                      {filtered.length.toLocaleString("bn-BD")}
                    </Badge>
                  )}
                  {selectedIds.size > 0 && (
                    <Badge className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] h-5">
                      <CheckSquare className="h-2.5 w-2.5 mr-0.5" />
                      {selectedIds.size}
                    </Badge>
                  )}
                </div>

                <div className="relative flex-1 min-w-[180px]">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-indigo-600" />
                  <Input
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setSuggestionsOpen(true); }}
                    onFocus={() => setSuggestionsOpen(true)}
                    onBlur={() => setTimeout(() => setSuggestionsOpen(false), 150)}
                    placeholder="লক্ষণ লিখুন…"
                    className="pl-8 pr-8 h-8 text-sm bg-white dark:bg-slate-950 border-0 shadow-sm focus-visible:ring-2 focus-visible:ring-indigo-300 rounded-md"
                  />
                  {query && (
                    <button
                      onClick={() => setQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="মুছে ফেলুন"
                    >
                      <X className="h-3.5 w-3.5 text-slate-500" />
                    </button>
                  )}
                  {suggestionsOpen && suggestions.length > 0 && (
                    <div className="absolute z-50 mt-1.5 left-0 right-0 bg-popover border rounded-lg shadow-2xl overflow-hidden max-h-[60vh] overflow-y-auto">
                      {suggestions.map((s, i) => (
                        <button
                          key={i}
                          onMouseDown={(e) => { e.preventDefault(); setQuery(s.label); setSuggestionsOpen(false); }}
                          className="w-full text-left px-3 py-2 text-sm hover:bg-accent flex items-center justify-between gap-2 border-b last:border-0"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span className="truncate">{s.label}</span>
                          </span>
                          <Badge variant="secondary" className="text-[10px] shrink-0">{s.cat}</Badge>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  size="sm"
                  onClick={() => setShowChapterCard((v) => !v)}
                  className={cn(
                    "h-8 text-[11px] px-2.5 shadow-sm border-0 text-white transition-all",
                    showChapterCard
                      ? "bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 ring-2 ring-indigo-300"
                      : "bg-gradient-to-br from-indigo-400 to-purple-400 hover:from-indigo-500 hover:to-purple-500"
                  )}
                >
                  <Layers className="h-3 w-3 mr-1" />
                  অধ্যায়
                  {activeCats.size > 0 && (
                    <Badge className="ml-1 h-4 px-1 text-[10px] bg-white/25 text-white border-0">
                      {activeCats.size}
                    </Badge>
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={() => setShowDiseaseCard((v) => !v)}
                  className={cn(
                    "h-8 text-[11px] px-2.5 shadow-sm border-0 text-white transition-all",
                    showDiseaseCard
                      ? "bg-gradient-to-br from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 ring-2 ring-emerald-300"
                      : "bg-gradient-to-br from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500"
                  )}
                >
                  <Stethoscope className="h-3 w-3 mr-1" />
                  রোগ
                  {activeDiseases.size > 0 && (
                    <Badge className="ml-1 h-4 px-1 text-[10px] bg-white/25 text-white border-0">
                      {activeDiseases.size}
                    </Badge>
                  )}
                </Button>

                {selectedIds.size > 0 && (
                  <Button
                    size="sm"
                    onClick={() => setShowSelectedOnly((v) => !v)}
                    className={cn(
                      "h-8 text-[11px] px-2.5 shadow-sm border-0 text-white",
                      showSelectedOnly
                        ? "bg-gradient-to-br from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                        : "bg-gradient-to-br from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500"
                    )}
                  >
                    {showSelectedOnly ? <EyeOff className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
                    {showSelectedOnly ? "সব" : `নির্বাচিত (${selectedIds.size})`}
                  </Button>
                )}
                {(query || activeCats.size > 0 || showSelectedOnly) && (
                  <Button
                    size="sm"
                    onClick={() => { setQuery(""); setActiveCats(new Set()); setShowSelectedOnly(false); }}
                    className="h-8 text-[11px] px-2.5 shadow-sm border-0 text-white bg-gradient-to-br from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" /> রিসেট
                  </Button>
                )}
              </div>

              {/* Token chips + cross-refs */}
              {(tokens.length > 0 || crossRefs.length > 0) && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {tokens.length > 1 && (
                    <span className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 mr-0.5">অনুবাদ:</span>
                  )}
                  {tokens.slice(0, 6).map((t, i) => (
                    <button
                      key={`tk-${i}`}
                      onClick={() => setQuery(t)}
                      className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200 hover:bg-indigo-200/70"
                    >
                      {t}
                    </button>
                  ))}
                  {crossRefs.length > 0 && (
                    <>
                      <span className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 ml-1 mr-0.5 inline-flex items-center gap-1">
                        <Lightbulb className="h-3 w-3" /> সম্পর্কিত:
                      </span>
                      {crossRefs.slice(0, 6).map((r, i) => (
                        <button
                          key={`cr-${i}`}
                          onClick={() => setQuery(r)}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-200/70"
                        >
                          {r}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}

              {/* Quick actions */}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80">দ্রুত:</span>
                {["মাথাব্যথা", "ঘুম", "জ্বর", "কাশি", "ভয়", "দুর্বলতা"].map((k) => (
                  <button
                    key={k}
                    onClick={() => setQuery(k)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-white/80 text-indigo-700 border border-indigo-200 hover:bg-indigo-50 font-medium shadow-sm"
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          </Card>



          {/* ─── অধ্যায় নির্বাচন (full-size card matching disease card) ─── */}

          {showChapterCard && categories.length > 0 && (() => {
            const CHAPTER_ICON: Record<string, { Icon: LucideIcon; grad: string }> = {
              "মন": { Icon: Brain, grad: "from-violet-500 to-fuchsia-500" },
              "মাথা": { Icon: Sparkle, grad: "from-purple-500 to-indigo-500" },
              "চোখ": { Icon: Eye, grad: "from-sky-500 to-blue-500" },
              "কান": { Icon: Ear, grad: "from-amber-500 to-orange-500" },
              "নাক": { Icon: Wind, grad: "from-cyan-500 to-sky-500" },
              "মুখ": { Icon: Smile, grad: "from-pink-500 to-rose-500" },
              "গলা": { Icon: Activity, grad: "from-rose-500 to-red-500" },
              "পাকস্থলী": { Icon: Flower2, grad: "from-orange-500 to-amber-500" },
              "পেট": { Icon: Flower2, grad: "from-orange-500 to-yellow-500" },
              "পরিপাকতন্ত্র": { Icon: Stethoscope, grad: "from-amber-500 to-orange-600" },
              "মূত্র": { Icon: Droplet, grad: "from-sky-500 to-cyan-600" },
              "মূত্রতন্ত্র": { Icon: Droplet, grad: "from-blue-500 to-cyan-500" },
              "পুরুষ": { Icon: Mars, grad: "from-blue-600 to-indigo-600" },
              "স্ত্রী রোগ": { Icon: Venus, grad: "from-pink-500 to-fuchsia-500" },
              "স্ত্রীরোগ": { Icon: Venus, grad: "from-pink-500 to-rose-500" },
              "শ্বাসতন্ত্র": { Icon: Wind, grad: "from-teal-500 to-cyan-500" },
              "হৃদযন্ত্র": { Icon: Heart, grad: "from-red-500 to-rose-600" },
              "পিঠ": { Icon: Bone, grad: "from-slate-500 to-zinc-600" },
              "হাড় ও জয়েন্ট": { Icon: Bone, grad: "from-stone-500 to-slate-600" },
              "অঙ্গপ্রত্যঙ্গ": { Icon: HandMetal, grad: "from-emerald-500 to-teal-600" },
              "চর্ম": { Icon: Sparkles, grad: "from-fuchsia-500 to-pink-500" },
              "ত্বক": { Icon: Sparkles, grad: "from-pink-500 to-purple-500" },
              "ঘুম": { Icon: Moon, grad: "from-indigo-600 to-violet-700" },
              "জ্বর": { Icon: Thermometer, grad: "from-red-500 to-orange-500" },
              "শিশু": { Icon: Baby, grad: "from-pink-400 to-rose-400" },
              "আঘাত": { Icon: Bandage, grad: "from-red-500 to-rose-600" },
              "কীনোট": { Icon: KeyRound, grad: "from-amber-500 to-yellow-500" },
              "সাধারণ": { Icon: Globe2, grad: "from-emerald-500 to-green-600" },
            };
            const getChapterIcon = (name: string) =>
              CHAPTER_ICON[name] ?? { Icon: BookMarked, grad: "from-slate-500 to-slate-600" };
            return (
              <Card className="relative overflow-hidden border-0 shadow-xl">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-purple-950/40" />
                <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-400/30 to-purple-500/20 blur-3xl" />
                <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-gradient-to-br from-pink-400/20 to-fuchsia-400/20 blur-3xl" />
                <div className="absolute inset-0 ring-1 ring-inset ring-indigo-200/50 dark:ring-indigo-900/40 rounded-xl pointer-events-none" />
                <div className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-purple-600 blur-md opacity-60" />
                          <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg ring-1 ring-white/30">
                            <Layers className="h-5 w-5" />
                          </div>
                        </div>
                        <div>
                          <CardTitle className="text-lg leading-tight bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-700 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
                            অধ্যায় নির্বাচন (একাধিক চলবে)
                          </CardTitle>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <Badge variant="outline" className="text-[10px] font-medium border-indigo-300/60 text-indigo-700 dark:text-indigo-300">
                              {categories.length}টি অধ্যায়
                            </Badge>
                            <Badge variant="outline" className="text-[10px] font-medium border-purple-300/60 text-purple-700 dark:text-purple-300">
                              {entries.length}টি রুব্রিক
                            </Badge>
                            {activeCats.size > 0 && (
                              <Badge className="text-[10px] bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0 shadow-sm gap-1">
                                <CheckSquare className="h-2.5 w-2.5" /> {activeCats.size} নির্বাচিত
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {activeCats.size > 0 && (
                          <button
                            onClick={() => setActiveCats(new Set())}
                            className="text-xs text-rose-600 hover:text-rose-700 hover:underline font-medium"
                          >
                            ফিল্টার মুছুন
                          </button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">

                    {(() => {
                      const CHIP_BY_COLOR: Record<string, string> = {
                        violet: "bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100 dark:bg-violet-950/40 dark:text-violet-200 dark:border-violet-900",
                        purple: "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100 dark:bg-purple-950/40 dark:text-purple-200 dark:border-purple-900",
                        fuchsia: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 hover:bg-fuchsia-100 dark:bg-fuchsia-950/40 dark:text-fuchsia-200 dark:border-fuchsia-900",
                        pink: "bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100 dark:bg-pink-950/40 dark:text-pink-200 dark:border-pink-900",
                        rose: "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-900",
                        red: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-200 dark:border-red-900",
                        orange: "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100 dark:bg-orange-950/40 dark:text-orange-200 dark:border-orange-900",
                        amber: "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900",
                        yellow: "bg-yellow-50 text-yellow-800 border-yellow-200 hover:bg-yellow-100 dark:bg-yellow-950/40 dark:text-yellow-200 dark:border-yellow-900",
                        lime: "bg-lime-50 text-lime-800 border-lime-200 hover:bg-lime-100 dark:bg-lime-950/40 dark:text-lime-200 dark:border-lime-900",
                        green: "bg-green-50 text-green-700 border-green-200 hover:bg-green-100 dark:bg-green-950/40 dark:text-green-200 dark:border-green-900",
                        emerald: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-900",
                        teal: "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100 dark:bg-teal-950/40 dark:text-teal-200 dark:border-teal-900",
                        cyan: "bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100 dark:bg-cyan-950/40 dark:text-cyan-200 dark:border-cyan-900",
                        sky: "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-900",
                        blue: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-200 dark:border-blue-900",
                        indigo: "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-200 dark:border-indigo-900",
                        slate: "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900/40 dark:text-slate-200 dark:border-slate-800",
                        stone: "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100 dark:bg-stone-900/40 dark:text-stone-200 dark:border-stone-800",
                        zinc: "bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900/40 dark:text-zinc-200 dark:border-zinc-800",
                      };
                      const getChip = (grad: string) => {
                        const m = grad.match(/from-([a-z]+)-/);
                        return (m && CHIP_BY_COLOR[m[1]]) || CHIP_BY_COLOR.slate;
                      };
                      const allOn = activeCats.size === 0;
                      return (
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={() => setActiveCats(new Set())}
                            className={cn(
                              "text-sm px-3 py-1.5 rounded-lg border transition-all duration-150 inline-flex items-center gap-1 active:scale-95 font-medium",
                              allOn
                                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-transparent shadow-md ring-2 ring-indigo-300 dark:ring-indigo-700"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900/40 dark:text-slate-200 dark:border-slate-800"
                            )}
                          >
                            সব ({entries.length})
                          </button>
                          {categories.map((c) => {
                            const on = activeCats.has(c);
                            const { grad } = getChapterIcon(c);
                            return (
                              <button
                                key={c}
                                onClick={() =>
                                  setActiveCats((prev) => {
                                    const next = new Set(prev);
                                    if (next.has(c)) next.delete(c);
                                    else next.add(c);
                                    return next;
                                  })
                                }
                                className={cn(
                                  "text-sm px-3 py-1.5 rounded-lg border transition-all duration-150 inline-flex items-center gap-1 active:scale-95 font-medium",
                                  on
                                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-transparent shadow-md ring-2 ring-indigo-300 dark:ring-indigo-700"
                                    : getChip(grad)
                                )}
                              >
                                <span>{c}</span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </CardContent>

                </div>
              </Card>
            );
          })()}



          {/* ─── রোগ-ভিত্তিক দ্রুত অনুসন্ধান ─── */}
          {showDiseaseCard && (() => {
            const GROUP_THEMES = [
              { ring: "from-rose-500 to-pink-600", chip: "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-900", dot: "bg-rose-500", text: "text-rose-700 dark:text-rose-300" },
              { ring: "from-sky-500 to-cyan-600", chip: "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-900", dot: "bg-sky-500", text: "text-sky-700 dark:text-sky-300" },
              { ring: "from-amber-500 to-orange-600", chip: "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900", dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-300" },
              { ring: "from-violet-500 to-purple-600", chip: "bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100 dark:bg-violet-950/40 dark:text-violet-200 dark:border-violet-900", dot: "bg-violet-500", text: "text-violet-700 dark:text-violet-300" },
              { ring: "from-emerald-500 to-teal-600", chip: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-900", dot: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-300" },
              { ring: "from-fuchsia-500 to-pink-600", chip: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 hover:bg-fuchsia-100 dark:bg-fuchsia-950/40 dark:text-fuchsia-200 dark:border-fuchsia-900", dot: "bg-fuchsia-500", text: "text-fuchsia-700 dark:text-fuchsia-300" },
              { ring: "from-indigo-500 to-blue-600", chip: "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-200 dark:border-indigo-900", dot: "bg-indigo-500", text: "text-indigo-700 dark:text-indigo-300" },
              { ring: "from-lime-500 to-green-600", chip: "bg-lime-50 text-lime-800 border-lime-200 hover:bg-lime-100 dark:bg-lime-950/40 dark:text-lime-200 dark:border-lime-900", dot: "bg-lime-500", text: "text-lime-700 dark:text-lime-300" },
              { ring: "from-red-500 to-rose-600", chip: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-200 dark:border-red-900", dot: "bg-red-500", text: "text-red-700 dark:text-red-300" },
              { ring: "from-teal-500 to-emerald-600", chip: "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100 dark:bg-teal-950/40 dark:text-teal-200 dark:border-teal-900", dot: "bg-teal-500", text: "text-teal-700 dark:text-teal-300" },
              { ring: "from-orange-500 to-red-600", chip: "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100 dark:bg-orange-950/40 dark:text-orange-200 dark:border-orange-900", dot: "bg-orange-500", text: "text-orange-700 dark:text-orange-300" },
            ];
            const totalDiseases = DISEASE_GROUPS.reduce((a, g) => a + g.diseases.length, 0);
            const dq = normalize(diseaseQuery);
            const visibleGroups = DISEASE_GROUPS
              .map((g) => ({
                ...g,
                diseases: dq
                  ? g.diseases.filter(
                      (d) =>
                        normalize(d.name).includes(dq) ||
                        (d.en ? normalize(d.en).includes(dq) : false) ||
                        d.keywords.some((k) => normalize(k).includes(dq))
                    )
                  : g.diseases,
              }))
              .filter((g) => g.diseases.length > 0);

            return (
              <Card className="relative overflow-hidden border-0 shadow-xl">
                {/* Decorative aurora background */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-emerald-950/40 dark:via-slate-900 dark:to-teal-950/40" />
                <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-400/30 to-teal-500/20 blur-3xl" />
                <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-gradient-to-br from-rose-400/20 to-amber-400/20 blur-3xl" />
                <div className="absolute inset-0 ring-1 ring-inset ring-emerald-200/50 dark:ring-emerald-900/40 rounded-xl pointer-events-none" />

                <div className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-600 blur-md opacity-60" />
                          <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg ring-1 ring-white/30">
                            <Stethoscope className="h-5 w-5" />
                          </div>
                        </div>
                        <div>
                          <CardTitle className="text-lg leading-tight bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 dark:from-emerald-300 dark:via-teal-300 dark:to-cyan-300 bg-clip-text text-transparent">
                            রোগ অনুযায়ী রিপার্টরি
                          </CardTitle>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="outline" className="text-[10px] font-medium border-emerald-300/60 text-emerald-700 dark:text-emerald-300">
                              {DISEASE_GROUPS.length}টি গ্রুপ
                            </Badge>
                            <Badge variant="outline" className="text-[10px] font-medium border-teal-300/60 text-teal-700 dark:text-teal-300">
                              {totalDiseases}টি রোগ
                            </Badge>
                            {activeDiseases.size > 0 && Array.from(activeDiseases.keys()).map((name) => (
                              <Badge key={name} className="text-[10px] bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-0 shadow-sm gap-1">
                                <CheckSquare className="h-2.5 w-2.5" />
                                {name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end min-w-[180px]">
                        <div className="relative flex-1 sm:flex-initial sm:w-[28rem]">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-emerald-600/70" />
                          <Input
                            value={diseaseQuery}
                            onChange={(e) => { setDiseaseQuery(e.target.value); setDiseaseSuggestOpen(true); }}
                            onFocus={() => setDiseaseSuggestOpen(true)}
                            onBlur={() => setTimeout(() => setDiseaseSuggestOpen(false), 150)}
                            placeholder="রোগ খুঁজুন…"
                            className="pl-8 pr-7 h-8 text-xs bg-white/70 dark:bg-slate-900/60 border-emerald-200 dark:border-emerald-900 focus-visible:ring-emerald-500"
                          />
                          {diseaseQuery && (
                            <button
                              onClick={() => setDiseaseQuery("")}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                          {/* Combo suggestions */}
                          {diseaseSuggestOpen && diseaseQuery.trim() && (() => {
                            const matches = DISEASE_GROUPS.flatMap((g) =>
                              g.diseases
                                .filter(
                                  (d) =>
                                    normalize(d.name).includes(dq) ||
                                    (d.en ? normalize(d.en).includes(dq) : false) ||
                                    d.keywords.some((k) => normalize(k).includes(dq))
                                )
                                .map((d) => ({ d, group: g.group }))
                            ).slice(0, 20);
                            if (matches.length === 0) return null;
                            return (
                              <div className="absolute z-40 mt-1 w-full bg-popover border rounded-lg shadow-xl overflow-hidden max-h-72 overflow-y-auto">
                                {matches.map(({ d, group }) => (
                                  <button
                                    key={d.name}
                                    onMouseDown={(e) => { e.preventDefault(); pickDisease(d); setDiseaseSuggestOpen(false); setDiseaseQuery(""); }}
                                    className="w-full text-left px-3 py-2 text-sm hover:bg-accent flex items-center justify-between gap-2"
                                  >
                                    <span className="truncate">
                                      {d.name}
                                      {d.en && <span className="opacity-60 text-xs"> · {d.en}</span>}
                                    </span>
                                    <Badge variant="secondary" className="text-[10px] shrink-0">{group}</Badge>
                                  </button>
                                ))}
                              </div>
                            );
                          })()}
                        </div>


                        {(activeDiseases.size > 0 || selectedIds.size > 0) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearAll}
                            className="h-8 text-xs hover:bg-red-100/60 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400"
                          >
                            <RotateCcw className="h-3.5 w-3.5 mr-1" />
                            রিসেট
                          </Button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3 text-emerald-500" />
                      একাধিক রোগে ক্লিক করুন — প্রতিটি রোগের রুব্রিক যোগ হবে; আবার ক্লিক করলে বাদ পড়বে।
                    </p>
                  </CardHeader>

                    <CardContent className="pt-0 pb-4">

                      {visibleGroups.length === 0 ? (
                        <div className="text-center py-8 text-sm text-muted-foreground">
                          "{diseaseQuery}" — কোনো রোগ পাওয়া যায়নি
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-[52vh] overflow-y-auto pr-1 -mr-1">
                          {visibleGroups.map((g, gi) => {
                            const theme = GROUP_THEMES[DISEASE_GROUPS.findIndex(x => x.group === g.group) % GROUP_THEMES.length];
                            const isExpanded = expandedGroups.has(g.group) || !!dq;
                            const activeInGroup = g.diseases.filter((d) => activeDiseases.has(d.name)).length;
                            return (
                              <div
                                key={g.group}
                                className={cn(
                                  "relative rounded-xl transition-all",
                                  isExpanded
                                    ? "col-span-2 sm:col-span-3 lg:col-span-4 bg-white/70 dark:bg-slate-900/50 backdrop-blur-sm border border-white/60 dark:border-slate-800 shadow-sm p-3"
                                    : "p-0"
                                )}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setExpandedGroups((prev) => {
                                      if (prev.has(g.group)) return new Set();
                                      return new Set([g.group]);
                                    });
                                  }}

                                  className={cn(
                                    "w-full h-9 flex items-center justify-between gap-2 rounded-md px-3 border border-input bg-background hover:bg-accent hover:text-accent-foreground text-foreground shadow-sm transition-colors",
                                    isExpanded && "mb-1.5 bg-accent/50"
                                  )}
                                  aria-expanded={isExpanded}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <ChevronRight
                                      className={cn(
                                        "h-4 w-4 shrink-0 transition-transform duration-200 text-muted-foreground",
                                        isExpanded && "rotate-90"
                                      )}
                                    />
                                    <span className="text-sm font-medium tracking-tight truncate">
                                      {g.group}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    {activeInGroup > 0 && (
                                      <Badge variant="secondary" className="text-[10px] h-4 px-1.5 leading-none">
                                        {activeInGroup} ✓
                                      </Badge>
                                    )}
                                    <span className="text-[10px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded leading-none">
                                      {g.diseases.length}
                                    </span>
                                  </div>
                                </button>



                                {isExpanded && (
                                <div className="flex flex-wrap gap-1.5">
                                  {g.diseases.map((d) => {
                                    const on = activeDiseases.has(d.name);
                                    return (
                                      <Tooltip key={d.name}>
                                        <TooltipTrigger asChild>
                                          <button
                                            onClick={() => pickDisease(d)}
                                            className={cn(
                                              "group/chip text-[11px] px-2.5 py-1 rounded-lg border transition-all duration-150 inline-flex items-center gap-1 active:scale-95",
                                              on
                                                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-transparent shadow-md ring-2 ring-emerald-300 dark:ring-emerald-700"
                                                : theme.chip
                                            )}
                                          >
                                            <span className="font-medium">{d.name}</span>
                                            {d.en && (
                                              <span className="text-[9px] opacity-60 hidden sm:inline">
                                                {d.en}
                                              </span>
                                            )}
                                          </button>
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-xs">
                                          <div className="space-y-1.5">
                                            <div className="font-semibold text-sm">
                                              {d.name}
                                              {d.en && <span className="opacity-70 font-normal"> · {d.en}</span>}
                                            </div>
                                            {d.hints && d.hints.length > 0 && (
                                              <div className="flex items-start gap-1 text-[11px]">
                                                <Lightbulb className="h-3 w-3 text-amber-400 mt-0.5 shrink-0" />
                                                <span><b>ঔষধ:</b> {d.hints.join(", ")}</span>
                                              </div>
                                            )}
                                            <div className="text-[10px] opacity-75 pt-1 border-t border-border/40">
                                              ক্লিক করলে সংশ্লিষ্ট রুব্রিক স্বয়ংক্রিয়ভাবে নির্বাচিত হবে
                                            </div>
                                          </div>
                                        </TooltipContent>
                                      </Tooltip>
                                    );
                                  })}
                                </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>

                </div>
              </Card>
            );
          })()}

          {/* Main grid */}
          <div className="grid lg:grid-cols-5 gap-6">

            {/* LEFT: Rubric results */}
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-indigo-600" />
                  রুব্রিক ({Math.min(visibleCount, filtered.length)} / {filtered.length})
                </h2>
                <div className="flex items-center gap-2">
                  
                  {filtered.length > 200 && visibleRubrics.length >= filtered.length && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setVisibleCount(200)}
                      className="h-7 text-xs text-muted-foreground hover:text-indigo-700"
                    >
                      <ChevronUp className="h-3 w-3 mr-1" /> গুটান
                    </Button>
                  )}
                  {selectedIds.size > 0 && (
                    <Button
                      variant={showSelectedOnly ? "default" : "outline"}
                      size="sm"
                      onClick={() => setShowSelectedOnly((v) => !v)}
                      className="h-7 text-xs"
                    >
                      {showSelectedOnly ? <EyeOff className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
                      {showSelectedOnly ? "সব দেখুন" : `নির্বাচিত (${selectedIds.size})`}
                    </Button>
                  )}
                  {selectedIds.size > 0 && (
                    <Button variant="ghost" size="sm" onClick={clearAll} className="h-7 text-xs">
                      <X className="h-3 w-3 mr-1" /> রিসেট
                    </Button>
                  )}
                </div>
              </div>

              {isLoading && entries.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin mr-2" /> লোড হচ্ছে…
                </div>
              ) : filtered.length === 0 ? (
                (() => {
                  const q = normalize(query);
                  // Suggest diseases whose keywords fuzzy-match the query
                  const diseaseHits: { disease: Disease; group: string; hits: string[] }[] = [];
                  if (q) {
                    for (const g of DISEASE_GROUPS) {
                      for (const d of g.diseases) {
                        const hits = d.keywords.filter((k) => {
                          const nk = normalize(k);
                          return nk.includes(q) || q.includes(nk) || (nk.length > 3 && q.length > 3 && (nk.startsWith(q.slice(0, 3)) || q.startsWith(nk.slice(0, 3))));
                        });
                        if (hits.length) diseaseHits.push({ disease: d, group: g.group, hits });
                      }
                    }
                    diseaseHits.sort((a, b) => b.hits.length - a.hits.length);
                  }
                  // Pool of common keyword tips across all diseases
                  const tipPool = Array.from(new Set(
                    DISEASE_GROUPS.flatMap((g) => g.diseases.flatMap((d) => d.keywords))
                      .filter((k) => /[\u0980-\u09FF]/.test(k))
                  ));
                  const tips = tipPool.sort(() => Math.random() - 0.5).slice(0, 14);
                  return (
                    <Card className="border-dashed border-2 border-amber-300 bg-gradient-to-br from-amber-50/60 to-orange-50/40 dark:from-amber-950/20 dark:to-orange-950/10">
                      <CardContent className="py-6 space-y-5">
                        <div className="text-center space-y-1">
                          <div className="text-2xl">🔍</div>
                          <div className="text-sm font-semibold text-amber-900 dark:text-amber-100">
                            কোনো রুব্রিক পাওয়া যায়নি
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {query.trim()
                              ? <>"<b>{query}</b>" — এর জন্য মিল খুঁজে পাওয়া যায়নি। নিচের সাজেশন দেখুন।</>
                              : <>একটি লক্ষণ লিখুন অথবা অধ্যায়/রোগ নির্বাচন করুন।</>}
                          </div>
                        </div>

                        {diseaseHits.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-semibold text-indigo-800 dark:text-indigo-200 flex items-center gap-1">
                              💡 সম্ভাব্য রোগ (কীওয়ার্ড অনুযায়ী)
                            </div>
                            <div className="space-y-1.5">
                              {diseaseHits.slice(0, 5).map(({ disease, group, hits }) => (
                                <button
                                  key={disease.name}
                                  onClick={() => setQuery(hits[0])}
                                  className="w-full text-left rounded-lg border border-indigo-200 bg-white/70 dark:bg-slate-900/40 px-3 py-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-medium text-indigo-900 dark:text-indigo-100">{disease.name}</span>
                                    <span className="text-[10px] text-muted-foreground">{group}</span>
                                  </div>
                                  <div className="mt-1 flex flex-wrap gap-1">
                                    {hits.slice(0, 6).map((h) => (
                                      <Badge key={h} variant="secondary" className="text-[10px] font-normal">{h}</Badge>
                                    ))}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                            🏷️ চেষ্টা করে দেখুন এই শব্দগুলো
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {tips.map((t) => (
                              <button
                                key={t}
                                onClick={() => setQuery(t)}
                                className="text-[11px] px-2.5 py-1 rounded-full border border-emerald-200 bg-white/70 dark:bg-slate-900/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 transition"
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-lg bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-3 text-xs text-muted-foreground space-y-1">
                          <div className="font-semibold text-slate-700 dark:text-slate-200">📝 সার্চ টিপস:</div>
                          <ul className="list-disc list-inside space-y-0.5">
                            <li>বাংলা বা ইংরেজি — যেকোনোটায় লিখুন (যেমন: "মাথাব্যথা" বা "headache")</li>
                            <li>ছোট শব্দ ব্যবহার করুন — পুরো বাক্য নয়</li>
                            <li>একাধিক শব্দ কমা দিয়ে আলাদা করুন (যেমন: "জ্বর, কাশি")</li>
                            <li>ভুল বানানেও কাজ করে (fuzzy match)</li>
                            <li>ডান পাশের "রোগ অনুযায়ী" প্যানেল থেকেও নির্বাচন করতে পারেন</li>
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })()
              ) : (
                <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
                  {filtered.length > 60 && (
                    <div className="sticky top-0 z-20 rounded-xl border-2 border-indigo-200 bg-white/95 dark:bg-slate-950/95 backdrop-blur p-3 shadow-lg mb-3 flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2 text-xs">
                        <Layers className="h-4 w-4 text-indigo-600" />
                        <span className="font-semibold text-indigo-900 dark:text-indigo-100">
                          এখন {visibleRubrics.length} / {filtered.length} টি রুব্রিক দেখাচ্ছে
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {filtered.length > visibleRubrics.length ? (
                          <>
                            <Button
                              size="sm"
                              onClick={() => setVisibleCount((v) => v + 200)}
                              className="h-8 text-xs bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                            >
                              <ChevronDown className="h-3.5 w-3.5 mr-1" /> আরও ২০০টি দেখুন
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setVisibleCount((v) => v + 500)}
                              className="h-8 text-xs border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                            >
                              আরও ৫০০টি
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setVisibleCount(filtered.length)}
                              className="h-8 text-xs border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                            >
                              সব দেখুন ({filtered.length})
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setVisibleCount(200)}
                            className="h-8 text-xs border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                          >
                            <ChevronUp className="h-3.5 w-3.5 mr-1" /> গুটিয়ে নিন
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {visibleRubrics.map((e) => {
                    const { main, sub } = splitRubric(e.symptom);
                    const checked = selectedIds.has(e.id);
                    const sortedRemedies = [...(e.remedies ?? [])].sort(
                      (a, b) => (b.grade as number) - (a.grade as number)
                    );
                    return (
                      <Card
                        key={e.id}
                        className={cn(
                          "transition-all cursor-pointer",
                          checked
                            ? "border-indigo-500 ring-2 ring-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/30"
                            : "hover:border-indigo-300"
                        )}
                        onClick={() => toggleSelect(e.id)}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-start gap-3">
                            <Checkbox checked={checked} className="mt-1" />
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium">{main}</span>
                                {sub && (
                                  <Badge variant="outline" className="text-[10px] bg-teal-50 text-teal-700 border-teal-200">
                                    <Target className="h-2.5 w-2.5 mr-1" />{sub}
                                  </Badge>
                                )}
                                <Badge variant="secondary" className="text-[10px]">{e.category}</Badge>
                              </div>
                              <div className="mt-2 flex flex-wrap gap-1">
                                {sortedRemedies.slice(0, 10).map((r, i) => {
                                  const meta = GRADE_META[(r.grade as Grade) || 1];
                                  const Icon = meta.icon;
                                  return (
                                    <Tooltip key={i}>
                                      <TooltipTrigger asChild>
                                        <span
                                          className={cn(
                                            "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium",
                                            meta.color
                                          )}
                                        >
                                          <Icon className="h-2.5 w-2.5" />
                                          {r.name}
                                        </span>
                                      </TooltipTrigger>
                                      <TooltipContent>{meta.label}</TooltipContent>
                                    </Tooltip>
                                  );
                                })}
                                {sortedRemedies.length > 10 && (
                                  <Badge variant="outline" className="text-[10px]">
                                    +{sortedRemedies.length - 10}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  {filtered.length > visibleRubrics.length && (
                    <div className="flex flex-col items-center gap-2 py-4">
                      <div className="text-xs text-muted-foreground">
                        {visibleRubrics.length} / {filtered.length} টি রুব্রিক দেখানো হচ্ছে
                      </div>
                      <div className="flex flex-wrap gap-2 justify-center">
                        <Button
                          size="sm"
                          onClick={() => setVisibleCount((v) => v + 200)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                          <ChevronDown className="h-3.5 w-3.5 mr-1" /> আরও ২০০টি দেখুন
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setVisibleCount((v) => v + 500)}
                          className="border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                        >
                          আরও ৫০০টি
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setVisibleCount(filtered.length)}
                          className="border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                        >
                          সব {filtered.length}টি দেখুন
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT: Repertorization */}
            <div className="lg:col-span-2 space-y-4">

              <Card className="border-2 border-purple-200 dark:border-purple-900 sticky top-4">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-purple-600" />
                    Repertorization
                    <Badge variant="secondary" className="ml-auto text-[10px]">
                      {selectedEntries.length} টি লক্ষণ
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedEntries.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      বাঁদিক থেকে লক্ষণ নির্বাচন করুন — স্কোর, র‌্যাংকিং ও তুলনামূলক বিশ্লেষণ দেখাবে।
                    </p>
                  ) : (
                    <>
                      {/* Basket — selected rubrics with top remedy reveal */}
                      <Card className="border-2 border-indigo-200 dark:border-indigo-900 bg-gradient-to-br from-indigo-50/80 to-purple-50/40 dark:from-indigo-950/30 dark:to-purple-950/20 overflow-hidden">
                        <CardHeader className="pb-2 px-3 pt-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-xs flex items-center gap-2">
                              <div className="p-1.5 rounded-md bg-indigo-100 dark:bg-indigo-900/50">
                                <ShoppingBasket className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />
                              </div>
                              বাক্সেট — নির্বাচিত রুব্রিক
                              <Badge variant="secondary" className="text-[10px]">
                                {selectedEntries.length} টি
                              </Badge>
                            </CardTitle>
                            {topRemedies.length > 0 && (
                              <Button
                                size="sm"
                                className="h-7 text-[11px] bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 border-0 shadow-sm"
                                onClick={() => setRevealedTopRemedy((v) => !v)}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                {revealedTopRemedy ? "লুকান" : "প্রধান ঔষধ দেখুন"}
                              </Button>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="px-3 pb-3 space-y-2">
                          {revealedTopRemedy && topRemedies.length > 0 && (
                            <div className="rounded-lg border border-amber-200/80 dark:border-amber-800/60 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 p-2.5 flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-md ring-2 ring-amber-200 dark:ring-amber-800">
                                <Crown className="h-4 w-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-[10px] text-amber-700 dark:text-amber-300 font-medium">বাছাইকৃত রুব্রিকের প্রধান ঔষধ</div>
                                <div className="text-lg font-extrabold text-amber-800 dark:text-amber-200 truncate">
                                  {topRemedies[0].remedy}
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-0.5">
                                <Badge className="text-[10px] bg-amber-600 text-white border-0">
                                  স্কোর {topRemedies[0].total}
                                </Badge>
                                <span className="text-[9px] text-muted-foreground">
                                  {topRemedies[0].hits}/{selectedEntries.length} কভারেজ
                                </span>
                              </div>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1.5">
                            {selectedEntries.map((e) => (
                              <Badge
                                key={e.id}
                                variant="outline"
                                className="text-[10px] cursor-pointer bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:border-rose-300 transition-colors inline-flex items-center gap-1"
                                onClick={() => toggleSelect(e.id)}
                              >
                                {splitRubric(e.symptom).main}
                                <X className="h-2.5 w-2.5 text-muted-foreground hover:text-rose-500" />
                              </Badge>
                            ))}
                          </div>
                          {selectedEntries.length > 0 && (
                            <div className="text-[10px] text-muted-foreground flex items-center gap-1.5 pt-1 border-t">
                              <Layers className="h-3 w-3" />
                              {new Set(selectedEntries.map((e) => e.category)).size}টি অধ্যায় · ব্যাজে ক্লিক করে বাদ দিতে পারবেন
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* কেন এই রুব্রিক এলো — ম্যাচ-সারাংশ */}
                      <Card className="border border-sky-200 dark:border-sky-900 bg-gradient-to-br from-sky-50/80 to-cyan-50/40 dark:from-sky-950/30 dark:to-cyan-950/20">
                        <CardHeader className="pb-2 px-3 pt-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-xs flex items-center gap-2">
                              <div className="p-1.5 rounded-md bg-sky-100 dark:bg-sky-900/50">
                                <Lightbulb className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
                              </div>
                              কেন এই রুব্রিক এলো?
                              <Badge variant="secondary" className="text-[10px]">
                                {matchSummary.byDisease.size} রোগ · {matchSummary.manual.length} ম্যানুয়াল
                              </Badge>
                            </CardTitle>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-[11px]"
                              onClick={() => setShowMatchWhy((v) => !v)}
                            >
                              {showMatchWhy ? <ChevronUp className="h-3 w-3 mr-1" /> : <ChevronDown className="h-3 w-3 mr-1" />}
                              {showMatchWhy ? "লুকান" : "বিস্তারিত"}
                            </Button>
                          </div>
                        </CardHeader>
                        {showMatchWhy && (
                          <CardContent className="px-3 pb-3 space-y-2 max-h-56 overflow-y-auto">
                            {matchSummary.byDisease.size === 0 && matchSummary.manual.length === 0 && (
                              <p className="text-[11px] text-muted-foreground">কোনো রুব্রিক নির্বাচিত নেই।</p>
                            )}
                            {Array.from(matchSummary.byDisease.entries()).map(([disease, items]) => {
                              const allKw = new Set<string>();
                              items.forEach((it) => it.keywords.forEach((k) => allKw.add(k)));
                              return (
                                <div key={disease} className="rounded-md border border-sky-200/70 dark:border-sky-800/50 bg-white/70 dark:bg-slate-900/40 p-2 space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1">
                                      <Target className="h-3 w-3" /> {disease}
                                    </span>
                                    <Badge variant="outline" className="text-[10px]">
                                      {items.length} রুব্রিক
                                    </Badge>
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    <span className="text-[10px] text-muted-foreground">ম্যাচড কীওয়ার্ড:</span>
                                    {Array.from(allKw).slice(0, 8).map((k) => (
                                      <Badge key={k} className="text-[9px] bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 border-amber-200 dark:border-amber-800 font-normal">
                                        {k}
                                      </Badge>
                                    ))}
                                  </div>
                                  <details className="text-[10px]">
                                    <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                                      সংশ্লিষ্ট রুব্রিক দেখুন
                                    </summary>
                                    <ul className="mt-1 space-y-0.5 pl-3 list-disc marker:text-sky-400">
                                      {items.map(({ entry, keywords }) => (
                                        <li key={entry.id} className="text-slate-700 dark:text-slate-300">
                                          <span className="font-medium">{splitRubric(entry.symptom).main}</span>
                                          <span className="text-muted-foreground"> — {entry.category}</span>
                                          <span className="text-[9px] text-amber-700 dark:text-amber-300"> ({keywords.slice(0, 3).join(", ")})</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </details>
                                </div>
                              );
                            })}
                            {matchSummary.manual.length > 0 && (
                              <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/40 p-2">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
                                    <HandMetal className="h-3 w-3" /> ম্যানুয়াল নির্বাচন
                                  </span>
                                  <Badge variant="outline" className="text-[10px]">
                                    {matchSummary.manual.length}
                                  </Badge>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {matchSummary.manual.map((e) => (
                                    <Badge key={e.id} variant="outline" className="text-[10px]">
                                      {splitRubric(e.symptom).main}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        )}
                      </Card>

                      {/* সমষ্টিগত র‌্যাঙ্কিং — একাধিক লক্ষণের গ্রেড যোগ করে সাজানো + কারণ */}
                      <Card className="border border-violet-200 dark:border-violet-900 bg-gradient-to-br from-violet-50/80 to-fuchsia-50/40 dark:from-violet-950/30 dark:to-fuchsia-950/20">
                        <CardHeader className="pb-2 px-3 pt-3">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <CardTitle className="text-xs flex items-center gap-2">
                              <div className="p-1.5 rounded-md bg-violet-100 dark:bg-violet-900/50">
                                <BarChart3 className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
                              </div>
                              সমষ্টিগত র‌্যাঙ্কিং
                              <Badge variant="secondary" className="text-[10px]">
                                {aggregateRanking.length} ঔষধ · {selectedEntries.length} রুব্রিক
                              </Badge>
                            </CardTitle>
                            <div className="flex items-center gap-1">
                              <Select value={aggMode} onValueChange={(v) => setAggMode(v as AggMode)}>
                                <SelectTrigger className="h-7 text-[11px] w-[130px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="hits">কভারেজ অনুসারে</SelectItem>
                                  <SelectItem value="total">মোট গ্রেড অনুসারে</SelectItem>
                                  <SelectItem value="grade">সর্বোচ্চ গ্রেড</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-[11px]"
                                onClick={() => setShowAggregate((v) => !v)}
                              >
                                {showAggregate ? <ChevronUp className="h-3 w-3 mr-1" /> : <ChevronDown className="h-3 w-3 mr-1" />}
                                {showAggregate ? "লুকান" : "দেখান"}
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        {showAggregate && (
                          <CardContent className="px-3 pb-3 space-y-1.5 max-h-72 overflow-y-auto">
                            {aggregateRanking.length === 0 && (
                              <p className="text-[11px] text-muted-foreground">রুব্রিক নির্বাচন করলে সমষ্টিগত র‌্যাঙ্কিং এখানে দেখা যাবে।</p>
                            )}
                            {aggregateRanking.slice(0, 20).map((s, i) => {
                              const isOpen = aggExpanded.has(s.remedy);
                              const coverage = selectedEntries.length > 0
                                ? Math.round((s.hits / selectedEntries.length) * 100)
                                : 0;
                              return (
                                <div key={s.remedy} className="rounded-md border border-violet-200/70 dark:border-violet-800/50 bg-white/70 dark:bg-slate-900/40">
                                  <button
                                    type="button"
                                    onClick={() => toggleAggRow(s.remedy)}
                                    className="w-full flex items-center gap-2 p-2 text-left hover:bg-violet-50/60 dark:hover:bg-violet-950/30 rounded-md"
                                  >
                                    <span className={cn(
                                      "inline-flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold shrink-0",
                                      i === 0 ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200" :
                                      i === 1 ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200" :
                                      i === 2 ? "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200" :
                                      "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200"
                                    )}>
                                      {i + 1}
                                    </span>
                                    <span className="flex-1 text-[12px] font-semibold text-slate-800 dark:text-slate-100 truncate">
                                      {s.remedy}
                                    </span>
                                    <Badge className="text-[9px] bg-violet-600 text-white hover:bg-violet-600">
                                      মোট {s.total}
                                    </Badge>
                                    <Badge variant="outline" className="text-[9px]">
                                      {s.hits}/{selectedEntries.length}
                                    </Badge>
                                    <Badge variant="outline" className="text-[9px]">
                                      সর্বো. {s.max}
                                    </Badge>
                                    <span className="text-[10px] text-muted-foreground w-8 text-right">{coverage}%</span>
                                    {isOpen ? <ChevronUp className="h-3 w-3 text-muted-foreground" /> : <ChevronDown className="h-3 w-3 text-muted-foreground" />}
                                  </button>
                                  {isOpen && (
                                    <div className="px-2 pb-2 space-y-1">
                                      <div className="text-[10px] text-muted-foreground pl-8">
                                        যুক্তি: {s.hits}টি নির্বাচিত রুব্রিকে উপস্থিত · গ্রেড যোগফল {s.total} ({s.breakdown.map((b) => b.grade).join(" + ")}) · সর্বোচ্চ গ্রেড {s.max}
                                      </div>
                                      <ul className="space-y-0.5 pl-8">
                                        {s.breakdown.map((b) => (
                                          <li key={b.entryId} className="flex items-center gap-1.5 text-[10px]">
                                            <Badge className={cn(
                                              "text-[9px] font-bold w-5 h-4 p-0 flex items-center justify-center shrink-0",
                                              b.grade === 4 ? "bg-red-600 text-white hover:bg-red-600" :
                                              b.grade === 3 ? "bg-orange-500 text-white hover:bg-orange-500" :
                                              b.grade === 2 ? "bg-amber-400 text-slate-900 hover:bg-amber-400" :
                                              "bg-slate-300 text-slate-800 hover:bg-slate-300"
                                            )}>
                                              {b.grade}
                                            </Badge>
                                            <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                                              {splitRubric(b.symptom).main}
                                            </span>
                                            <span className="text-muted-foreground truncate">— {b.category}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                            {aggregateRanking.length > 20 && (
                              <p className="text-[10px] text-muted-foreground text-center pt-1">
                                শীর্ষ ২০টি দেখানো হচ্ছে · মোট {aggregateRanking.length}টি ঔষধ
                              </p>
                            )}
                          </CardContent>
                        )}
                      </Card>





                      {/* Selected rubrics — grouped by chapter */}
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {Array.from(
                          selectedEntries.reduce((m, e) => {
                            const arr = m.get(e.category) ?? [];
                            arr.push(e);
                            m.set(e.category, arr);
                            return m;
                          }, new Map<string, typeof selectedEntries>())
                        ).map(([cat, items]) => (
                          <div key={cat} className="rounded-md border bg-slate-50 dark:bg-slate-900/40 p-2">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
                                <Layers className="h-2.5 w-2.5" /> {cat}
                              </span>
                              <span className="text-[10px] text-muted-foreground">{items.length}</span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {items.map((e) => (
                                <Badge
                                  key={e.id}
                                  variant="outline"
                                  className="text-[10px] cursor-pointer bg-white dark:bg-slate-800"
                                  onClick={() => toggleSelect(e.id)}
                                >
                                  {splitRubric(e.symptom).main}
                                  <X className="h-2.5 w-2.5 ml-1" />
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Chapter coverage summary */}
                      <div className="text-[10px] text-muted-foreground flex items-center gap-2 border-t pt-2">
                        <Layers className="h-3 w-3" />
                        <span>
                          {new Set(selectedEntries.map((e) => e.category)).size} টি অধ্যায় থেকে {selectedEntries.length} টি রুব্রিক একত্রিত
                        </span>
                      </div>



                      {/* Prescription target — patient & potency */}
                      <div className="rounded-md border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 p-2 space-y-2">
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <FileText className="h-3 w-3" /> প্রেসক্রিপশন তৈরি
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <div className="col-span-2">
                            <Select value={patientId} onValueChange={setPatientId}>
                              <SelectTrigger className="h-8 text-xs bg-white dark:bg-slate-900">
                                <SelectValue placeholder="রোগী বাছুন..." />
                              </SelectTrigger>
                              <SelectContent>
                                {patients.length === 0 ? (
                                  <div className="px-2 py-1.5 text-xs text-muted-foreground">প্রথমে রোগী যোগ করুন</div>
                                ) : (
                                  patients.map((p) => (
                                    <SelectItem key={p.id} value={p.id} className="text-xs">
                                      {p.name} {p.age ? `· ${p.age}` : ""}
                                    </SelectItem>
                                  ))
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                          <Select value={potency} onValueChange={setPotency}>
                            <SelectTrigger className="h-8 text-xs bg-white dark:bg-slate-900">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {["6","30","200","1M","10M","50M","CM"].map((p) => (
                                <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          নিচের যেকোনো ঔষধের পাশে <Send className="h-2.5 w-2.5 inline" /> বোতামে ক্লিক করলে সেটি প্রেসক্রিপশনে চলে যাবে।
                        </p>
                      </div>

                      {/* Ranked remedies moved above রুব্রিক সার্চ (side-by-side) */}

                      {/* Grading System Legend */}
                      <Card className="mt-4 border border-indigo-200/50 dark:border-indigo-900/40 shadow-sm overflow-hidden">
                        <CardHeader className="py-2 px-4 bg-gradient-to-r from-indigo-50/60 via-purple-50/60 to-pink-50/60 dark:from-indigo-950/30 dark:via-purple-950/30 dark:to-pink-950/30 border-b">
                          <CardTitle className="text-xs flex items-center gap-2">
                            <Award className="h-3.5 w-3.5 text-indigo-600" />
                            গ্রেডিং সিস্টেম
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {([4, 3, 2, 1] as Grade[]).map((g) => {
                            const m = GRADE_META[g];
                            const Icon = m.icon;
                            return (
                              <div
                                key={g}
                                className="flex items-center gap-2 p-2 rounded-lg border bg-card hover:shadow-sm transition"
                              >
                                <span className={cn("inline-flex items-center justify-center w-6 h-6 rounded-md shrink-0", m.color)}>
                                  <Icon className="h-3 w-3" />
                                </span>
                                <div className="min-w-0">
                                  <p className="text-[11px] font-semibold leading-tight">গ্রেড {g}</p>
                                  <p className="text-[10px] text-muted-foreground leading-tight truncate">{m.label}</p>
                                </div>
                              </div>
                            );
                          })}
                        </CardContent>
                      </Card>

                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );

}
