// ─── Boericke's Pocket Manual — বিল্ট-ইন রুব্রিক ডেটাসেট ─────────────────
// উৎস: Boericke's Materia Medica with Repertory (public domain)
// বাংলা অনুবাদ ও সংক্ষেপ।

export type BoerickeGrade = 1 | 2 | 3 | 4;
export type BoerickeRemedy = { name: string; grade: BoerickeGrade };
export type BoerickeEntry = {
  id: string;
  symptom: string;
  category: string;
  remedies: BoerickeRemedy[];
  source?: string;
};

const r = (name: string, grade: BoerickeGrade = 2): BoerickeRemedy => ({ name, grade });

let _id = 0;
const E = (
  category: string,
  symptom: string,
  remedies: BoerickeRemedy[],
): BoerickeEntry => ({
  id: `bk-${(++_id).toString().padStart(4, "0")}`,
  category,
  symptom,
  remedies,
  source: "Boericke's Repertory",
});

export const BOERICKE_RUBRICS: BoerickeEntry[] = [
  // ───── মন (Mind) ─────
  E("মন", "উদ্বেগ — হৃদয়ের অঞ্চলে", [r("Aconite", 4), r("Arsenicum", 4), r("Calcarea", 3), r("Cactus", 3)]),
  E("মন", "ভয় — মৃত্যুর", [r("Aconite", 4), r("Arsenicum", 4), r("Phosphorus", 3), r("Nitric acid", 3)]),
  E("মন", "অবসাদ — সংগীত শুনে কান্না", [r("Natrum mur", 4), r("Graphites", 3), r("Tarentula", 3)]),
  E("মন", "ক্রোধ — তীব্র প্রতিক্রিয়া", [r("Nux vomica", 4), r("Chamomilla", 4), r("Staphysagria", 3)]),
  E("মন", "শোক — দীর্ঘস্থায়ী প্রভাব", [r("Ignatia", 4), r("Natrum mur", 4), r("Phosphoric acid", 3)]),
  E("মন", "অস্থিরতা — মৃত্যুর ভয়সহ", [r("Aconite", 4), r("Arsenicum", 4), r("Rhus tox", 3)]),
  E("মন", "অমনোযোগী — পড়াশোনায়", [r("Baryta carb", 4), r("Aethusa", 3), r("Anacardium", 3), r("Phosphoric acid", 3)]),
  E("মন", "অনিদ্রা — মানসিক ক্লান্তি", [r("Kali phos", 4), r("Coffea", 4), r("Nux vomica", 3)]),

  // ───── মাথা (Head) ─────
  E("মাথা", "মাথাব্যথা — স্কুলগামী শিশুদের", [r("Calcarea phos", 4), r("Natrum mur", 3), r("Psorinum", 3)]),
  E("মাথা", "মাথাব্যথা — সূর্যোদয় থেকে সূর্যাস্ত", [r("Natrum mur", 4), r("Glonoine", 4), r("Kalmia", 3)]),
  E("মাথা", "মাথাব্যথা — পাকস্থলীর গোলযোগে", [r("Iris vers", 4), r("Nux vomica", 4), r("Pulsatilla", 3)]),
  E("মাথা", "মাথা ঘোরা — উঠতে গেলে", [r("Bryonia", 4), r("Cocculus", 3), r("Phosphorus", 3)]),
  E("মাথা", "চুল পড়া — প্রসবের পর", [r("Natrum mur", 4), r("Sepia", 3), r("Lycopodium", 3), r("Phosphoric acid", 3)]),
  E("মাথা", "খুশকি — শুষ্ক", [r("Arsenicum", 4), r("Thuja", 3), r("Kali sulph", 3)]),

  // ───── চোখ (Eye) ─────
  E("চোখ", "চোখ থেকে পানি — খোলা বাতাসে", [r("Euphrasia", 4), r("Allium cepa", 4), r("Pulsatilla", 3)]),
  E("চোখ", "চোখে জ্বালা — কম্পিউটার ব্যবহার", [r("Ruta", 4), r("Natrum mur", 3), r("Argentum nit", 3)]),
  E("চোখ", "অঞ্জনি (Stye) — পুনরাবৃত্ত", [r("Pulsatilla", 4), r("Staphysagria", 4), r("Silicea", 3)]),
  E("চোখ", "ছানি — প্রারম্ভিক", [r("Calcarea fluor", 4), r("Phosphorus", 3), r("Causticum", 3)]),

  // ───── কান (Ear) ─────
  E("কান", "কানে ব্যথা — শিশুদের", [r("Belladonna", 4), r("Chamomilla", 4), r("Pulsatilla", 4)]),
  E("কান", "কানে পুঁজ — দুর্গন্ধযুক্ত", [r("Mercurius", 4), r("Hepar", 4), r("Psorinum", 3)]),
  E("কান", "কানে শোঁ-শোঁ শব্দ", [r("China", 4), r("Salicylic acid", 4), r("Chenopodium", 3)]),

  // ───── নাক (Nose) ─────
  E("নাক", "ঠান্ডা — পাতলা, জ্বালাকর স্রাব", [r("Allium cepa", 4), r("Arsenicum", 4), r("Natrum mur", 3)]),
  E("নাক", "ঠান্ডা — ঘন, হলুদ-সবুজ", [r("Pulsatilla", 4), r("Kali bich", 4), r("Hydrastis", 3)]),
  E("নাক", "নাক বন্ধ — রাতে", [r("Nux vomica", 4), r("Ammonium carb", 4), r("Sambucus", 3)]),
  E("নাক", "নাক দিয়ে রক্ত", [r("Phosphorus", 4), r("Ferrum phos", 4), r("Hamamelis", 3), r("Millefolium", 3)]),
  E("নাক", "ঘ্রাণশক্তি লোপ", [r("Natrum mur", 4), r("Pulsatilla", 3), r("Silicea", 3)]),

  // ───── মুখ (Face & Mouth) ─────
  E("মুখ", "মাড়ি থেকে রক্ত", [r("Mercurius", 4), r("Phosphorus", 4), r("Kreosotum", 3), r("Carbo veg", 3)]),
  E("মুখ", "মুখে ঘা — সাদা", [r("Borax", 4), r("Mercurius", 4), r("Nitric acid", 3)]),
  E("মুখ", "দাঁতে ব্যথা — গরমে বাড়ে", [r("Chamomilla", 4), r("Coffea", 3), r("Pulsatilla", 3)]),
  E("মুখ", "দাঁতে ব্যথা — ঠান্ডায় বাড়ে", [r("Antimonium crud", 4), r("Magnesia phos", 3), r("Mercurius", 3)]),
  E("মুখ", "মুখে দুর্গন্ধ", [r("Mercurius", 4), r("Kali phos", 3), r("Aurum", 3)]),

  // ───── গলা (Throat) ─────
  E("গলা", "টনসিল — ডান দিকে বেশি", [r("Lycopodium", 4), r("Belladonna", 4), r("Phytolacca", 3)]),
  E("গলা", "টনসিল — বাম দিকে বেশি", [r("Lachesis", 4), r("Lac caninum", 4), r("Sabadilla", 3)]),
  E("গলা", "স্বরভঙ্গ — গায়ক", [r("Arum triph", 4), r("Causticum", 4), r("Phosphorus", 3)]),
  E("গলা", "ডিপথেরিয়া — সহায়ক", [r("Diphtherinum", 4), r("Mercurius cyan", 4), r("Lac caninum", 3)]),

  // ───── পাকস্থলী (Stomach) ─────
  E("পাকস্থলী", "অ্যাসিডিটি — অম্ল ঢেকুর", [r("Robinia", 4), r("Natrum phos", 4), r("Nux vomica", 3)]),
  E("পাকস্থলী", "বমিভাব — সকালে", [r("Sepia", 4), r("Nux vomica", 4), r("Ipecac", 3)]),
  E("পাকস্থলী", "বমি — গর্ভাবস্থায়", [r("Symphoricarpus", 4), r("Ipecac", 4), r("Sepia", 3)]),
  E("পাকস্থলী", "ক্ষুধা — অতিরিক্ত, তবু রোগা", [r("Iodum", 4), r("Natrum mur", 4), r("Tuberculinum", 3)]),
  E("পাকস্থলী", "ক্ষুধামন্দা — দীর্ঘকাল", [r("China", 4), r("Lycopodium", 3), r("Alfalfa", 3)]),
  E("পাকস্থলী", "পেপটিক আলসার", [r("Argentum nit", 4), r("Kali bich", 4), r("Uranium nit", 3)]),

  // ───── পেট (Abdomen) ─────
  E("পেট", "পেটে ব্যথা — দ্বিভাঁজ হওয়ায় উপশম", [r("Colocynth", 4), r("Magnesia phos", 4), r("Chamomilla", 3)]),
  E("পেট", "পেট ফোলা — গ্যাস", [r("Carbo veg", 4), r("Lycopodium", 4), r("China", 3), r("Asafoetida", 3)]),
  E("পেট", "যকৃৎ বৃদ্ধি", [r("Chelidonium", 4), r("Carduus mar", 4), r("Lycopodium", 3)]),
  E("পেট", "জন্ডিস — হেপাটাইটিস", [r("Chelidonium", 4), r("Phosphorus", 4), r("Mercurius", 3)]),
  E("পেট", "নাভিতে ব্যথা — শিশু (কৃমি)", [r("Cina", 4), r("Spigelia", 4), r("Santoninum", 3)]),

  // ───── মলদ্বার (Rectum) ─────
  E("মলদ্বার", "ডায়রিয়া — খাওয়ার পরই", [r("Argentum nit", 4), r("China", 4), r("Aloe", 3)]),
  E("মলদ্বার", "ডায়রিয়া — গ্রীষ্মকালীন, শিশু", [r("Podophyllum", 4), r("Chamomilla", 4), r("Calcarea", 3)]),
  E("মলদ্বার", "কোষ্ঠকাঠিন্য — মলত্যাগে চাপ নেই", [r("Alumina", 4), r("Bryonia", 3), r("Opium", 3)]),
  E("মলদ্বার", "অর্শ — রক্তপাত", [r("Hamamelis", 4), r("Millefolium", 4), r("Phosphorus", 3)]),
  E("মলদ্বার", "অর্শ — ব্যথাযুক্ত, বহিঃস্থ", [r("Aesculus", 4), r("Collinsonia", 4), r("Nux vomica", 3)]),
  E("মলদ্বার", "মলদ্বারে চুলকানি — কৃমি", [r("Cina", 4), r("Teucrium", 4), r("Spigelia", 3)]),

  // ───── মূত্র (Urinary) ─────
  E("মূত্র", "মূত্রনালীতে জ্বালা", [r("Cantharis", 4), r("Apis", 4), r("Sarsaparilla", 3)]),
  E("মূত্র", "মূত্রথলিতে পাথর", [r("Berberis", 4), r("Sarsaparilla", 4), r("Lycopodium", 3), r("Hydrangea", 3)]),
  E("মূত্র", "বিছানায় প্রস্রাব — শিশু", [r("Equisetum", 4), r("Causticum", 4), r("Kreosotum", 4)]),
  E("মূত্র", "প্রস্রাব ধরে রাখতে অপারগ — কাশিতে", [r("Causticum", 4), r("Natrum mur", 4), r("Pulsatilla", 3)]),

  // ───── পুরুষ (Male) ─────
  E("পুরুষ", "প্রস্টেট বৃদ্ধি", [r("Sabal serr", 4), r("Conium", 4), r("Baryta carb", 3)]),
  E("পুরুষ", "যৌন দুর্বলতা", [r("Selenium", 4), r("Phosphoric acid", 4), r("Damiana", 3), r("Lycopodium", 3)]),
  E("পুরুষ", "অকাল বীর্যপাত", [r("Selenium", 4), r("Lycopodium", 4), r("Caladium", 3)]),

  // ───── স্ত্রী (Female) ─────
  E("স্ত্রী", "ঋতুস্রাব — অনিয়মিত", [r("Pulsatilla", 4), r("Sepia", 4), r("Natrum mur", 3)]),
  E("স্ত্রী", "ঋতুস্রাবে ব্যথা — তীব্র", [r("Magnesia phos", 4), r("Colocynth", 4), r("Cimicifuga", 3)]),
  E("স্ত্রী", "শ্বেতস্রাব — ঘন, হলুদ", [r("Sepia", 4), r("Kreosotum", 4), r("Hydrastis", 3)]),
  E("স্ত্রী", "মেনোপজ — গরম ভাপ", [r("Lachesis", 4), r("Sepia", 4), r("Sulphuric acid", 3)]),
  E("স্ত্রী", "গর্ভপাতের প্রবণতা", [r("Sabina", 4), r("Viburnum", 4), r("Caulophyllum", 3)]),
  E("স্ত্রী", "স্তনে গাঁট", [r("Conium", 4), r("Phytolacca", 4), r("Calcarea fluor", 3)]),
  E("স্ত্রী", "PCOD/PCOS — সহায়ক", [r("Pulsatilla", 4), r("Sepia", 4), r("Apis", 3)]),

  // ───── শ্বাসযন্ত্র (Respiratory) ─────
  E("শ্বাসযন্ত্র", "হাঁপানি — শুকনো, রাত্রিকালীন", [r("Arsenicum", 4), r("Kali carb", 4), r("Sambucus", 3)]),
  E("শ্বাসযন্ত্র", "হাঁপানি — কফসহ", [r("Antimonium tart", 4), r("Ipecac", 4), r("Blatta", 4)]),
  E("শ্বাসযন্ত্র", "কাশি — শুকনো, খিঁচুনির মতো", [r("Drosera", 4), r("Cuprum", 4), r("Coccus cacti", 4)]),
  E("শ্বাসযন্ত্র", "ব্রঙ্কাইটিস — দীর্ঘস্থায়ী", [r("Hepar", 4), r("Kali bich", 4), r("Antimonium tart", 3)]),
  E("শ্বাসযন্ত্র", "নিউমোনিয়া", [r("Bryonia", 4), r("Phosphorus", 4), r("Antimonium tart", 3)]),
  E("শ্বাসযন্ত্র", "হুপিং কাশি", [r("Drosera", 4), r("Pertussin", 4), r("Coccus cacti", 3)]),

  // ───── হৃদয় (Heart) ─────
  E("হৃদয়", "হৃদকম্প — উত্তেজনায়", [r("Aconite", 4), r("Coffea", 4), r("Argentum nit", 3)]),
  E("হৃদয়", "উচ্চ রক্তচাপ", [r("Rauwolfia", 4), r("Crataegus", 4), r("Aurum", 3), r("Baryta mur", 3)]),
  E("হৃদয়", "অ্যানজাইনা — বাম বাহুতে ব্যথা", [r("Latrodectus", 4), r("Cactus", 4), r("Spigelia", 3)]),
  E("হৃদয়", "কোলেস্টেরল বৃদ্ধি", [r("Cholesterinum", 4), r("Crataegus", 3), r("Aurum", 3)]),

  // ───── পিঠ (Back) ─────
  E("পিঠ", "কোমর ব্যথা — তোলার পর", [r("Rhus tox", 4), r("Calcarea", 3), r("Bryonia", 3)]),
  E("পিঠ", "সায়াটিকা — ডান পাশে", [r("Magnesia phos", 4), r("Colocynth", 4), r("Lycopodium", 3)]),
  E("পিঠ", "সায়াটিকা — বাম পাশে", [r("Colocynth", 4), r("Gnaphalium", 4), r("Kali iod", 3)]),
  E("পিঠ", "স্পন্ডিলোসিস — সার্ভিক্যাল", [r("Cimicifuga", 4), r("Lachnanthes", 4), r("Calcarea fluor", 3)]),

  // ───── হাত-পা (Extremities) ─────
  E("হাত-পা", "বাত — গাঁট ফোলা", [r("Apis", 4), r("Bryonia", 4), r("Rhus tox", 3)]),
  E("হাত-পা", "গাউট — বুড়ো আঙুল", [r("Colchicum", 4), r("Benzoic acid", 4), r("Ledum", 3)]),
  E("হাত-পা", "পায়ে ক্র্যাম্প — রাতে", [r("Cuprum", 4), r("Magnesia phos", 4), r("Causticum", 3)]),
  E("হাত-পা", "হাতে কাঁপুনি", [r("Gelsemium", 4), r("Mercurius", 3), r("Zincum", 3)]),
  E("হাত-পা", "ভ্যারিকোস ভেইন", [r("Hamamelis", 4), r("Pulsatilla", 4), r("Calcarea fluor", 4)]),

  // ───── ঘুম (Sleep) ─────
  E("ঘুম", "অনিদ্রা — চিন্তায়", [r("Coffea", 4), r("Nux vomica", 4), r("Kali phos", 3)]),
  E("ঘুম", "দুঃস্বপ্ন", [r("Aconite", 4), r("Stramonium", 4), r("Kali brom", 3)]),
  E("ঘুম", "ঘুমে হাঁটা", [r("Kali brom", 4), r("Silicea", 3), r("Phosphorus", 3)]),

  // ───── জ্বর (Fever) ─────
  E("জ্বর", "জ্বর — কাঁপুনি দিয়ে", [r("Eupatorium perf", 4), r("China", 4), r("Natrum mur", 3)]),
  E("জ্বর", "ডেঙ্গু — হাড়ব্যথা", [r("Eupatorium perf", 4), r("Rhus tox", 4), r("Bryonia", 3)]),
  E("জ্বর", "টাইফয়েড", [r("Baptisia", 4), r("Bryonia", 4), r("Rhus tox", 3)]),
  E("জ্বর", "ম্যালেরিয়া", [r("China", 4), r("Natrum mur", 4), r("Chininum sulph", 4)]),
  E("জ্বর", "ভাইরাল জ্বর — মৌসুমি", [r("Eupatorium perf", 4), r("Gelsemium", 4), r("Influenzinum", 3)]),

  // ───── চামড়া (Skin) ─────
  E("চামড়া", "একজিমা — শুষ্ক", [r("Sulphur", 4), r("Arsenicum", 4), r("Psorinum", 3)]),
  E("চামড়া", "একজিমা — ভেজা", [r("Graphites", 4), r("Mezereum", 4), r("Rhus tox", 3)]),
  E("চামড়া", "ব্রণ — কিশোর", [r("Kali brom", 4), r("Sulphur", 4), r("Berberis aq", 4)]),
  E("চামড়া", "আমবাত", [r("Apis", 4), r("Urtica urens", 4), r("Natrum mur", 3)]),
  E("চামড়া", "আঁচিল", [r("Thuja", 4), r("Causticum", 4), r("Antimonium crud", 3)]),
  E("চামড়া", "সোরিয়াসিস", [r("Arsenicum", 4), r("Sulphur", 3), r("Thyroidinum", 3)]),
  E("চামড়া", "দাদ", [r("Sepia", 4), r("Tellurium", 4), r("Bacillinum", 4)]),
  E("চামড়া", "চিকেন পক্স", [r("Rhus tox", 4), r("Antimonium tart", 4), r("Variolinum", 3)]),

  // ───── সাধারণ (Generals) ─────
  E("সাধারণ", "রক্তস্বল্পতা", [r("Ferrum metal", 4), r("China", 4), r("Natrum mur", 3)]),
  E("সাধারণ", "দুর্বলতা — অসুস্থতার পর", [r("China", 4), r("Phosphoric acid", 4), r("Kali phos", 3)]),
  E("সাধারণ", "ডায়াবেটিস — সহায়ক", [r("Syzygium", 4), r("Uranium nit", 3), r("Phosphoric acid", 3)]),
  E("সাধারণ", "থাইরয়েড — হাইপো", [r("Calcarea", 4), r("Thyroidinum", 4), r("Iodum", 3)]),
  E("সাধারণ", "থাইরয়েড — হাইপার", [r("Iodum", 4), r("Lycopus", 4), r("Spongia", 3)]),
  E("সাধারণ", "স্থূলতা", [r("Calcarea", 4), r("Phytolacca berry", 4), r("Antimonium crud", 3)]),
  E("সাধারণ", "যাত্রায় বমিভাব", [r("Cocculus", 4), r("Tabacum", 4), r("Petroleum", 3)]),
  E("সাধারণ", "অ্যালার্জি — ধুলো", [r("Histaminum", 4), r("Blatta", 4), r("Sabadilla", 3)]),
  E("সাধারণ", "অস্টিওপোরোসিস", [r("Calcarea phos", 4), r("Symphytum", 4), r("Silicea", 3)]),
  E("সাধারণ", "টিকা পরবর্তী জটিলতা", [r("Thuja", 4), r("Silicea", 4), r("Malandrinum", 3)]),

  // ───── মন (Mind) — সম্প্রসারিত ─────
  E("মন", "বিভ্রম — মৃত্যু আসন্ন", [r("Aconite", 4), r("Arsenicum", 4), r("Argentum nit", 3)]),
  E("মন", "একাকিত্বের ভয়", [r("Arsenicum", 4), r("Phosphorus", 4), r("Kali carb", 3)]),
  E("মন", "সিদ্ধান্তহীনতা", [r("Pulsatilla", 4), r("Baryta carb", 3), r("Graphites", 3)]),
  E("মন", "ঈর্ষা ও সন্দেহ", [r("Lachesis", 4), r("Hyoscyamus", 4), r("Apis", 3)]),
  E("মন", "স্মৃতিশক্তি দুর্বল — বৃদ্ধ", [r("Baryta carb", 4), r("Anacardium", 4), r("Alumina", 3), r("Kali phos", 3)]),
  E("মন", "পরীক্ষার ভয় — কম্পন", [r("Gelsemium", 4), r("Argentum nit", 4), r("Lycopodium", 3)]),
  E("মন", "আত্মহত্যার প্রবণতা", [r("Aurum", 4), r("Nux vomica", 3), r("Naja", 3)]),
  E("মন", "কথা বলতে অনিচ্ছা", [r("Natrum mur", 4), r("Ignatia", 3), r("Pulsatilla", 3)]),

  // ───── মাথা (Head) — সম্প্রসারিত ─────
  E("মাথা", "মাইগ্রেন — বাম দিকে", [r("Spigelia", 4), r("Sanguinaria", 3), r("Lac defloratum", 3)]),
  E("মাথা", "মাইগ্রেন — ডান দিকে", [r("Sanguinaria", 4), r("Iris vers", 4), r("Chelidonium", 3)]),
  E("মাথা", "মাথাব্যথা — ঋতুস্রাবের সময়", [r("Sepia", 4), r("Cyclamen", 3), r("Kreosotum", 3)]),
  E("মাথা", "মাথাব্যথা — চোখের উপর", [r("Kali bich", 4), r("Silicea", 3), r("Sanguinaria", 3)]),
  E("মাথা", "টাক — গোলাকার প্যাচ", [r("Fluoric acid", 4), r("Vinca minor", 4), r("Phosphorus", 3)]),

  // ───── চোখ (Eye) — সম্প্রসারিত ─────
  E("চোখ", "কনজাংটিভাইটিস — লাল, চুলকানি", [r("Apis", 4), r("Pulsatilla", 4), r("Argentum nit", 3)]),
  E("চোখ", "দৃষ্টিশক্তি কমে যাওয়া", [r("Physostigma", 4), r("Ruta", 4), r("Phosphorus", 3)]),
  E("চোখ", "গ্লুকোমা — সহায়ক", [r("Phosphorus", 4), r("Osmium", 3), r("Physostigma", 3)]),
  E("চোখ", "চোখের পাতা কাঁপা", [r("Codeinum", 4), r("Agaricus", 3), r("Magnesia phos", 3)]),

  // ───── কান (Ear) — সম্প্রসারিত ─────
  E("কান", "শ্রবণশক্তি কমে যাওয়া", [r("Kali mur", 4), r("Silicea", 4), r("Causticum", 3)]),
  E("কান", "কানের ভিতরে চুলকানি", [r("Sulphur", 4), r("Silicea", 3), r("Petroleum", 3)]),
  E("কান", "মধ্যকর্ণ প্রদাহ — শিশু", [r("Chamomilla", 4), r("Ferrum phos", 4), r("Pulsatilla", 3)]),

  // ───── নাক (Nose) — সম্প্রসারিত ─────
  E("নাক", "সাইনুসাইটিস — সামনের", [r("Kali bich", 4), r("Silicea", 4), r("Hydrastis", 3)]),
  E("নাক", "হে-ফিভার — মৌসুমি", [r("Sabadilla", 4), r("Wyethia", 4), r("Arundo", 3), r("Galphimia", 3)]),
  E("নাক", "নাকে পলিপ", [r("Teucrium", 4), r("Sanguinaria nit", 4), r("Calcarea carb", 3)]),
  E("নাক", "হাঁচি — অবিরাম", [r("Sabadilla", 4), r("Allium cepa", 3), r("Nux vomica", 3)]),

  // ───── মুখ (Mouth) — সম্প্রসারিত ─────
  E("মুখ", "জিহ্বায় সাদা আবরণ", [r("Antimonium crud", 4), r("Mercurius", 3), r("Bryonia", 3)]),
  E("মুখ", "জিহ্বায় জ্বালা", [r("Sanguinaria", 4), r("Iris vers", 3), r("Natrum mur", 3)]),
  E("মুখ", "দাঁতের ক্ষয়", [r("Kreosotum", 4), r("Staphysagria", 4), r("Fluoric acid", 3)]),
  E("মুখ", "দাঁত উঠতে দেরি — শিশু", [r("Calcarea phos", 4), r("Calcarea carb", 4), r("Silicea", 3)]),

  // ───── গলা (Throat) — সম্প্রসারিত ─────
  E("গলা", "গলা শুকনো — রাতে", [r("Lachesis", 4), r("Lycopodium", 3), r("Nux mosch", 3)]),
  E("গলা", "গিলতে ব্যথা — গরম পানীয়ে উপশম", [r("Arsenicum", 4), r("Lycopodium", 3), r("Rhus tox", 3)]),
  E("গলা", "গলগণ্ড (Goitre)", [r("Iodum", 4), r("Spongia", 4), r("Calcarea iod", 3)]),

  // ───── পাকস্থলী (Stomach) — সম্প্রসারিত ─────
  E("পাকস্থলী", "গ্যাস্ট্রাইটিস — জ্বালা", [r("Arsenicum", 4), r("Phosphorus", 4), r("Nux vomica", 3)]),
  E("পাকস্থলী", "খাবারের পর ঘুম আসা", [r("Nux vomica", 4), r("Lycopodium", 3), r("Phosphorus", 3)]),
  E("পাকস্থলী", "টক ঢেকুর — শিশু", [r("Calcarea carb", 4), r("Aethusa", 3), r("Natrum phos", 3)]),
  E("পাকস্থলী", "পানি পিপাসা — অতিরিক্ত", [r("Arsenicum", 4), r("Bryonia", 4), r("Natrum mur", 3)]),
  E("পাকস্থলী", "পানি পিপাসা — একদম নেই", [r("Pulsatilla", 4), r("Apis", 3), r("Gelsemium", 3)]),

  // ───── পেট (Abdomen) — সম্প্রসারিত ─────
  E("পেট", "প্লীহা বৃদ্ধি — ম্যালেরিয়া পরবর্তী", [r("Ceanothus", 4), r("China", 4), r("Natrum mur", 3)]),
  E("পেট", "পিত্তথলিতে পাথর", [r("Chelidonium", 4), r("Berberis", 4), r("Calcarea carb", 3)]),
  E("পেট", "অ্যাপেন্ডিসাইটিস — প্রাথমিক", [r("Belladonna", 4), r("Bryonia", 4), r("Iris tenax", 3)]),
  E("পেট", "হার্নিয়া — নাভির", [r("Nux vomica", 4), r("Cocculus", 3), r("Plumbum", 3)]),

  // ───── মলদ্বার (Rectum) — সম্প্রসারিত ─────
  E("মলদ্বার", "আমাশয় — রক্তসহ", [r("Mercurius cor", 4), r("Aloe", 4), r("Nux vomica", 3)]),
  E("মলদ্বার", "ভগন্দর (Fistula)", [r("Silicea", 4), r("Berberis", 4), r("Calcarea sulph", 3)]),
  E("মলদ্বার", "মলদ্বারে ফাটল (Fissure)", [r("Ratanhia", 4), r("Nitric acid", 4), r("Graphites", 3)]),

  // ───── মূত্র (Urinary) — সম্প্রসারিত ─────
  E("মূত্র", "মূত্রে অ্যালবুমিন", [r("Apis", 4), r("Terebinth", 4), r("Kali chlor", 3)]),
  E("মূত্র", "মূত্রথলি প্রদাহ — মহিলা", [r("Cantharis", 4), r("Staphysagria", 4), r("Sarsaparilla", 3)]),
  E("মূত্র", "প্রস্রাবে জ্বালা — শেষে", [r("Sarsaparilla", 4), r("Cantharis", 4), r("Berberis", 3)]),

  // ───── স্ত্রী (Female) — সম্প্রসারিত ─────
  E("স্ত্রী", "স্তনে ব্যথা — ঋতুস্রাবের পূর্বে", [r("Conium", 4), r("Lac caninum", 4), r("Bryonia", 3)]),
  E("স্ত্রী", "প্রসব বেদনা — দুর্বল", [r("Caulophyllum", 4), r("Pulsatilla", 4), r("Cimicifuga", 3)]),
  E("স্ত্রী", "স্তন্যদানে দুধ কম", [r("Urtica urens", 4), r("Ricinus", 4), r("Lac defloratum", 3)]),
  E("স্ত্রী", "জরায়ু নেমে আসা (Prolapse)", [r("Sepia", 4), r("Helonias", 4), r("Fraxinus", 3)]),
  E("স্ত্রী", "বন্ধ্যাত্ব — সহায়ক", [r("Aletris", 4), r("Sepia", 4), r("Aurum mur nat", 3)]),

  // ───── শ্বাসযন্ত্র (Respiratory) — সম্প্রসারিত ─────
  E("শ্বাসযন্ত্র", "কাশি — সবুজ কফ", [r("Kali sulph", 4), r("Pulsatilla", 4), r("Hydrastis", 3)]),
  E("শ্বাসযন্ত্র", "কাশি — শুইলে বাড়ে", [r("Drosera", 4), r("Hyoscyamus", 4), r("Rumex", 3)]),
  E("শ্বাসযন্ত্র", "স্বল্প শ্বাস — সিঁড়ি বেয়ে", [r("Arsenicum", 4), r("Calcarea", 3), r("Iodum", 3)]),
  E("শ্বাসযন্ত্র", "যক্ষ্মা — সহায়ক", [r("Tuberculinum", 4), r("Bacillinum", 4), r("Phosphorus", 3)]),

  // ───── হৃদয় (Heart) — সম্প্রসারিত ─────
  E("হৃদয়", "নিম্ন রক্তচাপ", [r("Viscum album", 4), r("Adrenalinum", 3), r("Naja", 3)]),
  E("হৃদয়", "হৃদপিণ্ডে ব্যথা — বাম কাত হয়ে ঘুমাতে অক্ষম", [r("Kali carb", 4), r("Cactus", 3), r("Spigelia", 3)]),
  E("হৃদয়", "ধমনী শক্ত হওয়া (Arteriosclerosis)", [r("Baryta mur", 4), r("Aurum", 4), r("Plumbum", 3)]),

  // ───── পিঠ (Back) — সম্প্রসারিত ─────
  E("পিঠ", "ঘাড় শক্ত হওয়া — সকালে", [r("Rhus tox", 4), r("Lachnanthes", 3), r("Cimicifuga", 3)]),
  E("পিঠ", "লাম্বার স্পন্ডিলোসিস", [r("Rhus tox", 4), r("Calcarea fluor", 4), r("Aesculus", 3)]),

  // ───── হাত-পা (Extremities) — সম্প্রসারিত ─────
  E("হাত-পা", "হাত-পা ঠান্ডা", [r("Calcarea", 4), r("Silicea", 4), r("Sepia", 3)]),
  E("হাত-পা", "হাত-পা জ্বালা", [r("Sulphur", 4), r("Medorrhinum", 4), r("Phosphorus", 3)]),
  E("হাত-পা", "গোড়ালিতে ব্যথা", [r("Rhus tox", 4), r("Ammonium mur", 3), r("Aranea", 3)]),
  E("হাত-পা", "নখ ভাঙা / দুর্বল", [r("Silicea", 4), r("Antimonium crud", 3), r("Thuja", 3)]),
  E("হাত-পা", "হাঁটুতে ব্যথা", [r("Bryonia", 4), r("Rhus tox", 4), r("Ruta", 3)]),

  // ───── ঘুম (Sleep) — সম্প্রসারিত ─────
  E("ঘুম", "অতিরিক্ত ঘুম — দিনে", [r("Nux mosch", 4), r("Opium", 4), r("Antimonium tart", 3)]),
  E("ঘুম", "ঘুমে দাঁত কিড়মিড়", [r("Cina", 4), r("Santoninum", 3), r("Belladonna", 3)]),

  // ───── জ্বর (Fever) — সম্প্রসারিত ─────
  E("জ্বর", "জ্বর — দুপুর ১টায় বাড়ে", [r("Arsenicum", 4), r("Gelsemium", 3), r("Natrum mur", 3)]),
  E("জ্বর", "জ্বর — রাতে ঘাম", [r("China", 4), r("Mercurius", 4), r("Silicea", 3)]),
  E("জ্বর", "কোভিড পরবর্তী দুর্বলতা", [r("Gelsemium", 4), r("Phosphoric acid", 4), r("China", 3)]),

  // ───── চামড়া (Skin) — সম্প্রসারিত ─────
  E("চামড়া", "মেছতা / মেলাসমা", [r("Sepia", 4), r("Sulphur", 3), r("Thuja", 3)]),
  E("চামড়া", "ভিটিলিগো (শ্বেতি)", [r("Arsenicum sulph flav", 4), r("Nitric acid", 3), r("Sepia", 3)]),
  E("চামড়া", "চুলকানি — রাতে বাড়ে", [r("Sulphur", 4), r("Mezereum", 4), r("Psorinum", 3)]),
  E("চামড়া", "পোড়া ঘা", [r("Cantharis", 4), r("Urtica urens", 4), r("Causticum", 3)]),
  E("চামড়া", "কেটে যাওয়া ক্ষত — সংক্রমণ প্রতিরোধ", [r("Calendula", 4), r("Hypericum", 4), r("Staphysagria", 3)]),

  // ───── আঘাত (Injuries) ─────
  E("আঘাত", "তীব্র আঘাত (Contusion)", [r("Arnica", 4), r("Bellis per", 4), r("Hamamelis", 3)]),
  E("আঘাত", "স্নায়ু আঘাত — আঙুল, লেজ", [r("Hypericum", 4), r("Ledum", 3), r("Arnica", 3)]),
  E("আঘাত", "মচকানো — সন্ধি", [r("Rhus tox", 4), r("Ruta", 4), r("Arnica", 3)]),
  E("আঘাত", "হাড় ভাঙা — জোড়া লাগাতে", [r("Symphytum", 4), r("Calcarea phos", 4), r("Ruta", 3)]),
  E("আঘাত", "ইঁদুর/কুকুর কামড়", [r("Ledum", 4), r("Hypericum", 4), r("Lyssin", 3)]),

  // ───── সাধারণ (Generals) — সম্প্রসারিত ─────
  E("সাধারণ", "ঘাম — অতিরিক্ত, দুর্গন্ধযুক্ত", [r("Psorinum", 4), r("Silicea", 4), r("Sulphur", 3)]),
  E("সাধারণ", "ঘামের অনুপস্থিতি", [r("Alumina", 4), r("Plumbum", 3), r("Nux mosch", 3)]),
  E("সাধারণ", "শীতকাতর রোগী", [r("Silicea", 4), r("Psorinum", 4), r("Hepar", 3)]),
  E("সাধারণ", "উষ্ণকাতর রোগী", [r("Pulsatilla", 4), r("Sulphur", 4), r("Iodum", 3)]),
  E("সাধারণ", "মাদক আসক্তি — সহায়ক", [r("Avena sativa", 4), r("Nux vomica", 4), r("Kali phos", 3)]),
  E("সাধারণ", "ধূমপান ছাড়তে সহায়ক", [r("Caladium", 4), r("Tabacum", 4), r("Plantago", 3)]),
  E("সাধারণ", "ক্যান্সার — সহায়ক", [r("Carcinosin", 4), r("Conium", 3), r("Hydrastis", 3)]),
  E("সাধারণ", "শিশুদের বৃদ্ধি ব্যাহত", [r("Calcarea phos", 4), r("Silicea", 4), r("Baryta carb", 3)]),
  E("সাধারণ", "রক্তক্ষরণ — উজ্জ্বল লাল", [r("Ipecac", 4), r("Phosphorus", 4), r("Millefolium", 3)]),
  E("সাধারণ", "রক্তক্ষরণ — কালচে, জমাট", [r("Crotalus horr", 4), r("Lachesis", 4), r("Secale", 3)]),
];

export default BOERICKE_RUBRICS;
