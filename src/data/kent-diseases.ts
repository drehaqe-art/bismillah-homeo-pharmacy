// ─── রোগ-ভিত্তিক রুব্রিক ম্যাপ ──────────────────────────────────────────────
// সাধারণ রোগের সাথে সংশ্লিষ্ট রুব্রিক-কীওয়ার্ডের সংযোগ। ক্লিক করলে
// Kent ইঞ্জিন সংশ্লিষ্ট সব রুব্রিক স্বয়ংক্রিয়ভাবে নির্বাচন করে এবং
// ঔষধ র‌্যাংকিং (রিপার্টরাইজেশন) দেখায়।

export type DiseaseGroup = {
  group: string;          // অধ্যায়/সিস্টেম (বাংলা)
  diseases: Disease[];
};

export type Disease = {
  name: string;           // বাংলা নাম
  en?: string;            // ইংরেজি নাম
  // রুব্রিক/উপসর্গ-কীওয়ার্ড — symptom/category/notes-এ ম্যাচ হবে (BN বা EN)
  keywords: string[];
  // মূল কারক/চরিত্রগত ঔষধ — দ্রুত পরামর্শ
  hints?: string[];
};

export const DISEASE_GROUPS: DiseaseGroup[] = [
  {
    group: "মানসিক ও স্নায়বিক",
    diseases: [
      { name: "দুশ্চিন্তা/উদ্বেগ", en: "Anxiety", keywords: ["দুশ্চিন্তা", "anxiety", "ভয়", "fear", "অস্থিরতা"], hints: ["Aconite", "Arsenicum", "Argentum nit"] },
      { name: "বিষণ্ণতা", en: "Depression", keywords: ["দুঃখ", "grief", "নীরব", "weeping", "শোক"], hints: ["Ignatia", "Natrum mur", "Aurum"] },
      { name: "অনিদ্রা", en: "Insomnia", keywords: ["অনিদ্রা", "sleeplessness", "wakefulness", "ঘুম"], hints: ["Coffea", "Nux vomica", "Passiflora"] },
      { name: "প্যানিক অ্যাটাক", en: "Panic Attack", keywords: ["ভয়", "fear", "palpitation", "ভিড়", "crowd"], hints: ["Aconite", "Arg nit", "Gelsemium"] },
      { name: "OCD", en: "OCD", keywords: ["সন্দেহ", "doubt", "suspicious", "fastidious", "পরিচ্ছন্নতা"], hints: ["Arsenicum", "Syphilinum"] },
      { name: "মাইগ্রেন", en: "Migraine", keywords: ["মাইগ্রেন", "migraine", "অর্ধেক মাথা", "hemicrania"], hints: ["Belladonna", "Iris", "Sanguinaria", "Spigelia"] },
      { name: "মাথাব্যথা", en: "Headache", keywords: ["মাথাব্যথা", "headache", "কপাল", "occiput", "vertex"], hints: ["Belladonna", "Bryonia", "Nux vomica"] },
      { name: "মৃগী", en: "Epilepsy", keywords: ["খিঁচুনি", "convulsion", "epilepsy", "spasm"], hints: ["Cuprum", "Bufo", "Cicuta"] },
      { name: "ভার্টিগো", en: "Vertigo", keywords: ["ঘূর্ণিরোগ", "vertigo", "giddy", "dizziness"], hints: ["Conium", "Cocculus", "Bryonia"] },
      { name: "অটিজম", en: "Autism", keywords: ["autism", "developmental", "বিকাশ", "কথা বলায় দেরি"], hints: ["Carcinosin", "Baryta carb", "Tarentula"] },
      { name: "শিশুর হাঁটায় দেরি", en: "Delayed milestones", keywords: ["late walking", "হাঁটতে দেরি", "milestones"], hints: ["Calcarea", "Baryta carb", "Silicea"] },
      { name: "স্নায়ুদৌর্বল্য", en: "Neurasthenia", keywords: ["weakness", "প্রস্ট্রেশন", "মানসিক ক্লান্তি", "exertion"], hints: ["Phosphoric acid", "Picric acid", "Kali phos"] },
    ],
  },
  {
    group: "শ্বাসতন্ত্র",
    diseases: [
      { name: "সর্দি-কাশি", en: "Common cold", keywords: ["সর্দি", "coryza", "কাশি", "cough", "হাঁচি", "sneezing"], hints: ["Aconite", "Allium cepa", "Arsenicum"] },
      { name: "অ্যাজমা", en: "Asthma", keywords: ["শ্বাসকষ্ট", "asthma", "dyspnoea", "wheezing"], hints: ["Arsenicum", "Ipecac", "Antim tart", "Natrum sulph"] },
      { name: "ব্রঙ্কাইটিস", en: "Bronchitis", keywords: ["কাশি", "cough", "expectoration", "শ্লেষ্মা"], hints: ["Bryonia", "Phosphorus", "Antim tart"] },
      { name: "নিউমোনিয়া", en: "Pneumonia", keywords: ["pneumonia", "নিউমোনিয়া", "ফুসফুস প্রদাহ", "ফুসফুসে প্রদাহ", "lung inflammation", "inflammation lung", "inflammation lungs", "lungs inflammation", "fever", "জ্বর", "উচ্চ জ্বর", "high fever", "cough", "কাশি", "শুকনো কাশি", "কফযুক্ত কাশি", "dry cough", "loose cough", "cough dry", "cough loose", "expectoration", "কফ", "শ্লেষ্মা", "mucus", "rusty sputum", "মরিচা রঙের কফ", "rust colored sputum", "blood streaked sputum", "রক্তমিশ্রিত কফ", "haemoptysis", "chest pain", "বুকে ব্যথা", "বুক ব্যথা", "pain chest", "pain chest cough", "pain chest inspiration", "stitching chest", "সুঁচ ফোটানো বুক ব্যথা", "respiration difficult", "respiration short", "শ্বাসকষ্ট", "শ্বাস নিতে কষ্ট", "dyspnoea", "breathlessness", "rapid breathing", "দ্রুত শ্বাস", "শ্বাস দ্রুত", "rattling chest", "বুকে ঘড়ঘড়", "ঘড়ঘড় শব্দ", "rales", "crepitation", "chill", "শীত শীত", "কাঁপুনি", "hepatization", "consolidation lung", "lobar pneumonia", "bronchopneumonia", "ব্রঙ্কোনিউমোনিয়া", "pleurisy", "প্লুরিসি"], hints: ["Bryonia", "Phosphorus", "Antim tart", "Chelidonium", "Sanguinaria", "Lycopodium", "Ipecac", "Hepar sulph", "Kali carb", "Veratrum viride"] },
      { name: "যক্ষ্মা", en: "Tuberculosis", keywords: ["হেমোপটিসিস", "haemoptysis", "weight loss", "ক্ষয়রোগ"], hints: ["Tuberculinum", "Phosphorus", "Calc phos"] },
      { name: "অ্যালার্জিক রাইনাইটিস", en: "Allergic rhinitis", keywords: ["allergic rhinitis", "হাঁচি", "নাক বন্ধ", "fluent coryza"], hints: ["Allium cepa", "Sabadilla", "Arsenicum iod"] },
      { name: "সাইনোসাইটিস", en: "Sinusitis", keywords: ["sinus", "ফ্রন্টাল", "মাথাব্যথা", "discharge"], hints: ["Kali bich", "Silicea", "Hepar sulph"] },
    ],
  },
  {
    group: "পরিপাকতন্ত্র",
    diseases: [
      { name: "অম্লতা/গ্যাস্ট্রাইটিস", en: "Acidity", keywords: ["acidity", "অম্ল", "burning stomach", "eructation"], hints: ["Nux vomica", "Natrum phos", "Robinia"] },
      { name: "পেপটিক আলসার", en: "Peptic ulcer", keywords: ["gastric ulcer", "burning stomach", "ব্যথা পেট"], hints: ["Arsenicum", "Kali bich", "Phosphorus"] },
      { name: "কোষ্ঠকাঠিন্য", en: "Constipation", keywords: ["constipation", "কোষ্ঠকাঠিন্য", "stool hard"], hints: ["Nux vomica", "Bryonia", "Alumina", "Opium"] },
      { name: "ডায়রিয়া", en: "Diarrhoea", keywords: ["diarrhoea", "ডায়রিয়া", "loose stool"], hints: ["Arsenicum", "Veratrum", "Podophyllum", "China"] },
      { name: "আমাশয়", en: "Dysentery", keywords: ["dysentery", "tenesmus", "mucus stool", "রক্ত মল", "আমাশয়", "রক্ত-আম", "রক্ত-আমিযুক্ত", "আম", "মলদ্বার", "কোঁথ"], hints: ["Merc cor", "Aloe", "Nux vomica"] },
      { name: "অর্শ/পাইলস", en: "Piles", keywords: ["piles", "hemorrhoids", "অর্শ", "পাইলস", "মলদ্বার", "মলদ্বারে রক্ত", "রক্তপাতী", "রক্তপাতসহ", "অরক্তপাতী", "সুঁই ফোটানোর মতো", "ব্যথাহীন", "বাহ্যিক"], hints: ["Aesculus", "Hamamelis", "Sulphur", "Nux vomica", "Collinsonia", "Nitric acid"] },
      { name: "প্রুরিটাস অ্যানি (মলদ্বার চুলকানি)", en: "Pruritus ani", keywords: ["pruritus ani", "anus itching", "মলদ্বারে চুলকানি", "মলদ্বার চুলকানি", "কৃমির কারণে", "চুলকানি"], hints: ["Teucrium", "Cina", "Sulphur", "Spigelia", "Santoninum"] },
      { name: "রেক্টাল ব্লিডিং", en: "Rectal bleeding", keywords: ["rectal bleeding", "মলদ্বার রক্ত", "মলদ্বারে রক্ত", "রক্তপাত", "রক্তপাতী", "রক্তপাতসহ", "মলে রক্ত", "haemorrhage rectum"], hints: ["Hamamelis", "Millefolium", "Phosphorus", "Nitric acid", "Ipecac"] },
      { name: "ভগন্দর/ফিশার", en: "Anal fissure", keywords: ["fissure", "fistula", "anal pain", "মলদ্বার ব্যথা", "ফিসার", "ফিশার", "ফিস্টুলা", "ফিসচুলা", "ভগন্দর", "মলদ্বারের ফাটল", "মলদ্বার"], hints: ["Nitric acid", "Ratanhia", "Graphites", "Silicea", "Berberis"] },
      { name: "কৃমি", en: "Worms", keywords: ["worms", "কৃমি", "anus itching"], hints: ["Cina", "Spigelia", "Teucrium"] },
      { name: "জন্ডিস", en: "Jaundice", keywords: ["jaundice", "জন্ডিস", "yellow", "liver"], hints: ["Chelidonium", "Lycopodium", "Phosphorus"] },
      { name: "ফ্যাটি লিভার", en: "Fatty liver", keywords: ["liver", "যকৃত", "fatty", "abdomen"], hints: ["Chelidonium", "Lycopodium", "Cardus"] },
      { name: "IBS (ইরিটেবল বাওয়েল সিনড্রোম)", en: "IBS", keywords: ["irritable bowel", "bowel", "alternating", "alternating diarrhoea constipation", "flatulence", "flatus", "colic", "abdomen pain", "abdomen distension", "distension", "rumbling", "borborygmi", "mucus stool", "urging stool", "stool urging", "stool morning", "diarrhoea morning", "diarrhoea after eating", "anxiety", "anticipation", "IBS", "আইবিএস", "ইরিটেবল", "অন্ত্র", "পেট ফাঁপা", "পেট ফাঁপে", "গ্যাস", "বায়ু", "পেটে বায়ু", "পেট গুড়গুড়", "গুড়গুড়", "পেট কামড়ানো", "পেট মোচড়ানো", "মোচড়", "পেট ব্যথা", "উদরশূল", "শূল", "কোলিক", "মলে আম", "আম মল", "শ্লেষ্মা মল", "পাতলা পায়খানা ও কোষ্ঠকাঠিন্য", "পালাক্রমে ডায়রিয়া কোষ্ঠকাঠিন্য", "সকালে পায়খানা", "খাওয়ার পর পায়খানা", "দুশ্চিন্তায় পায়খানা", "উদ্বেগ", "অসম্পূর্ণ মলত্যাগ"], hints: ["Lycopodium", "Argentum nit", "Nux vomica", "Colocynthis", "Asafoetida", "Carbo veg", "China", "Podophyllum", "Sulphur", "Aloe"] },
    ],
  },
  {
    group: "মূত্র ও যৌনাঙ্গ",
    diseases: [
      { name: "ইউরিনারি ইনফেকশন", en: "UTI", keywords: ["urinary", "burning urination", "cystitis", "ইউরিন জ্বালা"], hints: ["Cantharis", "Sarsaparilla", "Apis"] },
      { name: "কিডনি পাথর", en: "Kidney stone", keywords: ["calculi", "stone", "renal colic", "পাথর"], hints: ["Berberis", "Lycopodium", "Sarsaparilla"] },
      { name: "প্রস্রাবে অসংযম", en: "Enuresis", keywords: ["enuresis", "bed wetting", "প্রস্রাব ঝরে"], hints: ["Causticum", "Equisetum", "Kreosote"] },
      { name: "প্রোস্টেট সমস্যা", en: "Prostate", keywords: ["prostate", "প্রোস্টেট", "urination difficult"], hints: ["Sabal serr", "Conium", "Pulsatilla"] },
      { name: "পুরুষত্বহীনতা", en: "Impotence", keywords: ["impotence", "sexual desire", "পুরুষত্বহীনতা"], hints: ["Agnus castus", "Lycopodium", "Selenium"] },
      { name: "শুক্রক্ষয়", en: "Spermatorrhoea", keywords: ["spermatorrhoea", "emission", "শুক্রক্ষয়"], hints: ["Phosphoric acid", "China", "Selenium"] },
    ],
  },
  {
    group: "স্ত্রীরোগ",
    diseases: [
      { name: "ঋতুস্রাব ব্যথা", en: "Dysmenorrhoea", keywords: ["menses", "dysmenorrhoea", "মাসিক ব্যথা"], hints: ["Mag phos", "Colocynth", "Pulsatilla"] },
      { name: "অনিয়মিত ঋতু", en: "Irregular menses", keywords: ["menses irregular", "অনিয়মিত মাসিক"], hints: ["Pulsatilla", "Sepia", "Sulphur"] },
      { name: "অতিরিক্ত ঋতুস্রাব", en: "Menorrhagia", keywords: ["menorrhagia", "অতিরিক্ত মাসিক", "bleeding"], hints: ["China", "Ipecac", "Sabina"] },
      { name: "শ্বেতপ্রদর", en: "Leucorrhoea", keywords: ["leucorrhoea", "শ্বেতপ্রদর", "discharge female"], hints: ["Sepia", "Pulsatilla", "Kreosote"] },
      { name: "ডিম্বাশয়ে সিস্ট", en: "Ovarian cyst", keywords: ["ovary", "ovarian", "ডিম্বাশয়"], hints: ["Apis", "Lachesis", "Lycopodium"] },
      { name: "জরায়ু-প্রোল্যাপ্স", en: "Prolapse uterus", keywords: ["prolapse", "জরায়ু নেমে আসা", "bearing down"], hints: ["Sepia", "Lilium tig", "Helonias"] },
      { name: "মেনোপজ", en: "Menopause", keywords: ["climacteric", "menopause", "hot flushes", "ঋতুনিবৃত্তি"], hints: ["Lachesis", "Sepia", "Sanguinaria"] },
      { name: "বন্ধ্যাত্ব", en: "Infertility", keywords: ["sterility", "barren", "বন্ধ্যাত্ব"], hints: ["Sepia", "Aurum mur natr", "Borax"] },
    ],
  },
  {
    group: "ত্বকরোগ",
    diseases: [
      { name: "একজিমা", en: "Eczema", keywords: ["eczema", "একজিমা", "itching", "eruption"], hints: ["Sulphur", "Graphites", "Petroleum"] },
      { name: "সোরিয়াসিস", en: "Psoriasis", keywords: ["psoriasis", "scaly", "dry skin"], hints: ["Arsenicum", "Sulphur", "Petroleum"] },
      { name: "চুলকানি/আমবাত", en: "Urticaria", keywords: ["urticaria", "itching", "চুলকানি", "rash"], hints: ["Apis", "Urtica urens", "Rhus tox"] },
      { name: "ব্রণ", en: "Acne", keywords: ["acne", "pimple", "ব্রণ"], hints: ["Sulphur", "Hepar", "Kali brom"] },
      { name: "চুল পড়া", en: "Hair fall", keywords: ["hair falling", "চুল পড়া", "alopecia"], hints: ["Phosphorus", "Lycopodium", "Fluoric acid"] },
      { name: "ফোঁড়া/আঁচিল", en: "Boils/Warts", keywords: ["boils", "warts", "ফোঁড়া", "আঁচিল"], hints: ["Hepar", "Silicea", "Thuja", "Causticum"] },
      { name: "ছুলি/দাদ", en: "Ringworm", keywords: ["ringworm", "দাদ", "tinea"], hints: ["Sepia", "Tellurium", "Bacillinum"] },
    ],
  },
  {
    group: "হাড়-পেশী",
    diseases: [
      { name: "বাত/আর্থ্রাইটিস", en: "Arthritis", keywords: ["rheumatism", "joint pain", "arthritis", "বাত"], hints: ["Rhus tox", "Bryonia", "Calc carb"] },
      { name: "অস্টিও-আর্থ্রাইটিস", en: "Osteoarthritis", keywords: ["joint stiff", "knee pain", "হাঁটু ব্যথা"], hints: ["Calc fluor", "Rhus tox", "Causticum"] },
      { name: "গাউট", en: "Gout", keywords: ["gout", "uric acid", "বাত-গাঁট"], hints: ["Colchicum", "Ledum", "Benzoic acid"] },
      { name: "কোমর ব্যথা", en: "Lumbago", keywords: ["back pain", "lumbago", "কোমর ব্যথা"], hints: ["Rhus tox", "Bryonia", "Kali carb"] },
      { name: "সায়াটিকা", en: "Sciatica", keywords: ["sciatica", "সায়াটিকা", "leg pain"], hints: ["Colocynth", "Mag phos", "Gnaphalium"] },
      { name: "সার্ভাইক্যাল স্পন্ডাইলোসিস", en: "Cervical spondylosis", keywords: ["cervical", "neck pain", "ঘাড় ব্যথা"], hints: ["Rhus tox", "Cimicifuga", "Lachnanthes"] },
      { name: "ফ্রোজেন শোল্ডার", en: "Frozen shoulder", keywords: ["shoulder pain", "stiff shoulder"], hints: ["Ferrum met", "Sanguinaria", "Rhus tox"] },
    ],
  },
  {
    group: "জ্বর ও সংক্রমণ",
    diseases: [
      { name: "সাধারণ জ্বর", en: "Fever", keywords: ["fever", "জ্বর", "pyrexia"], hints: ["Aconite", "Belladonna", "Ferrum phos"] },
      { name: "ম্যালেরিয়া", en: "Malaria", keywords: ["malaria", "ম্যালেরিয়া", "intermittent", "chill"], hints: ["China", "Natrum mur", "Eupatorium"] },
      { name: "টাইফয়েড", en: "Typhoid", keywords: ["typhoid", "টাইফয়েড", "continued fever"], hints: ["Baptisia", "Pyrogen", "Bryonia"] },
      { name: "ডেঙ্গু", en: "Dengue", keywords: ["dengue", "ডেঙ্গু", "bone pain", "platelet"], hints: ["Eupatorium", "Carica papaya", "Crotalus"] },
      { name: "চিকুনগুনিয়া", en: "Chikungunya", keywords: ["joint pain", "fever", "rash"], hints: ["Eupatorium", "Rhus tox", "Polyporus"] },
      { name: "কোভিড-পরবর্তী দুর্বলতা", en: "Post-Covid", keywords: ["weakness", "fatigue", "long covid"], hints: ["China", "Phosphoric acid", "Gelsemium"] },
    ],
  },
  {
    group: "ENT ও চক্ষু",
    diseases: [
      { name: "টনসিলাইটিস", en: "Tonsillitis", keywords: ["sore throat", "tonsil", "swallowing", "টনসিল", "গলা", "গলা ব্যথা", "গিলতে", "ডিপথেরিয়া"], hints: ["Belladonna", "Hepar", "Merc sol"] },
      { name: "কানে ব্যথা", en: "Otitis", keywords: ["earache", "ear pain", "কানে ব্যথা"], hints: ["Belladonna", "Pulsatilla", "Chamomilla"] },
      { name: "নাক দিয়ে রক্ত", en: "Epistaxis", keywords: ["epistaxis", "nose bleed", "নাক দিয়ে রক্ত"], hints: ["Phosphorus", "Melilotus", "Ipecac"] },
      { name: "কনজাংটিভাইটিস", en: "Conjunctivitis", keywords: ["red eye", "চোখ লাল", "lachrymation"], hints: ["Euphrasia", "Argentum nit", "Pulsatilla"] },
      { name: "ছানি", en: "Cataract", keywords: ["cataract", "ছানি", "dim vision"], hints: ["Calc fluor", "Phosphorus", "Silicea"] },
    ],
  },
  {
    group: "হৃদরোগ ও বিপাক",
    diseases: [
      { name: "উচ্চ রক্তচাপ", en: "Hypertension", keywords: ["hypertension", "high blood pressure", "উচ্চ রক্তচাপ"], hints: ["Rauwolfia", "Glonoine", "Aurum"] },
      { name: "নিম্ন রক্তচাপ", en: "Hypotension", keywords: ["low blood pressure", "weakness", "নিম্ন রক্তচাপ"], hints: ["Gelsemium", "China", "Carbo veg"] },
      { name: "ধড়ফড়ানি", en: "Palpitation", keywords: ["palpitation", "heart", "ধড়ফড়"], hints: ["Aconite", "Spigelia", "Crataegus"] },
      { name: "অ্যাঞ্জাইনা", en: "Angina", keywords: ["heart pain", "constriction chest", "অ্যাঞ্জাইনা"], hints: ["Cactus", "Latrodectus", "Glonoine"] },
      { name: "ডায়াবেটিস", en: "Diabetes", keywords: ["diabetes", "ডায়াবেটিস", "polyuria", "sugar"], hints: ["Syzygium", "Uranium nit", "Phos acid"] },
      { name: "থাইরয়েড (হাইপো)", en: "Hypothyroid", keywords: ["hypothyroid", "weight gain", "cold"], hints: ["Calc carb", "Thyroidinum", "Graphites"] },
      { name: "থাইরয়েড (হাইপার)", en: "Hyperthyroid", keywords: ["hyperthyroid", "weight loss", "palpitation"], hints: ["Iodum", "Natrum mur", "Lycopus"] },
      { name: "মেদ/ওবেসিটি", en: "Obesity", keywords: ["obesity", "weight gain", "fat"], hints: ["Calc carb", "Phytolacca berry", "Fucus"] },
      { name: "রক্তস্বল্পতা", en: "Anaemia", keywords: ["anaemia", "weakness", "pale", "রক্তস্বল্পতা"], hints: ["Ferrum met", "China", "Natrum mur"] },
    ],
  },
  {
    group: "শিশুরোগ",
    diseases: [
      { name: "দাঁত ওঠা সমস্যা", en: "Dentition", keywords: ["dentition", "দাঁত উঠা", "teething"], hints: ["Chamomilla", "Calc phos", "Belladonna"] },
      { name: "শিশু কান্না/কোলিক", en: "Infantile colic", keywords: ["colic", "crying", "abdomen pain"], hints: ["Chamomilla", "Colocynth", "Mag phos"] },
      { name: "মাম্পস", en: "Mumps", keywords: ["mumps", "parotid", "swelling glands"], hints: ["Merc sol", "Pulsatilla", "Phytolacca"] },
      { name: "হাম", en: "Measles", keywords: ["measles", "rash", "fever child"], hints: ["Pulsatilla", "Aconite", "Euphrasia"] },
      { name: "জলবসন্ত", en: "Chickenpox", keywords: ["chickenpox", "varicella", "vesicles"], hints: ["Rhus tox", "Antim crud", "Pulsatilla"] },
      { name: "পড়াশোনায় মনোযোগ", en: "Lack of concentration", keywords: ["concentration", "memory weak", "study"], hints: ["Baryta carb", "Lycopodium", "Anacardium"] },
    ],
  },
];
