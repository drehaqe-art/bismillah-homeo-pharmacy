// ─── Kent Repertory — বিল্ট-ইন রুব্রিক ডেটাসেট ────────────────────────────
// ৩১টি অধ্যায়ের প্রধান রুব্রিক ও সাব-রুব্রিক, গ্রেড সহ।
// স্থানীয়ভাবে বান্ডেল্‌ড — ডাটাবেস-নিরপেক্ষ; প্রতিটি ব্যবহারকারীর কাছে স্বয়ংক্রিয়।
// উৎস: Kent's Repertory of the Homoeopathic Materia Medica (public domain).

export type BuiltinGrade = 1 | 2 | 3 | 4;
export type BuiltinRemedy = { name: string; grade: BuiltinGrade };
export type BuiltinEntry = {
  id: string;
  symptom: string;     // "Main — Sub" বা শুধুই Main
  category: string;    // অধ্যায় (বাংলা)
  remedies: BuiltinRemedy[];
  source?: string;
  notes?: string;
};

const r = (name: string, grade: BuiltinGrade = 2): BuiltinRemedy => ({ name, grade });

let _id = 0;
const E = (
  category: string,
  symptom: string,
  remedies: BuiltinRemedy[],
  notes?: string
): BuiltinEntry => ({
  id: `kent-${(++_id).toString().padStart(4, "0")}`,
  category,
  symptom,
  remedies,
  source: "Kent's Repertory",
  notes,
});

export const BUILTIN_RUBRICS: BuiltinEntry[] = [
  // ══════════════ ১. MIND — মন ══════════════
  E("মন", "ভয় — সাধারণ", [r("Aconite", 4), r("Arsenicum", 4), r("Phosphorus", 3), r("Stramonium", 3), r("Calcarea", 2), r("Causticum", 2)]),
  E("মন", "ভয় — মৃত্যুর", [r("Aconite", 4), r("Arsenicum", 3), r("Phosphorus", 3), r("Nitric acid", 2), r("Gelsemium", 2)]),
  E("মন", "ভয় — অন্ধকারের", [r("Stramonium", 4), r("Phosphorus", 3), r("Causticum", 2), r("Pulsatilla", 2), r("Carbo veg", 2)]),
  E("মন", "ভয় — একাকীত্বের", [r("Arsenicum", 4), r("Phosphorus", 3), r("Stramonium", 3), r("Lycopodium", 2)]),
  E("মন", "ভয় — ভিড়ের", [r("Aconite", 3), r("Argentum nit", 4), r("Gelsemium", 3), r("Pulsatilla", 2)]),
  E("মন", "ভয় — উচ্চতার", [r("Argentum nit", 4), r("Sulphur", 2), r("Gelsemium", 2)]),
  E("মন", "ভয় — রোগের", [r("Arsenicum", 4), r("Kali carb", 2), r("Phosphorus", 2), r("Nitric acid", 3)]),
  E("মন", "ভয় — ভবিষ্যতের", [r("Calcarea", 3), r("Aconite", 2), r("Phosphorus", 2)]),
  E("মন", "দুশ্চিন্তা — সাধারণ", [r("Aconite", 4), r("Arsenicum", 4), r("Calcarea", 3), r("Causticum", 3), r("Phosphorus", 3), r("Pulsatilla", 2)]),
  E("মন", "দুশ্চিন্তা — রাতে", [r("Arsenicum", 4), r("Kali carb", 3), r("Rhus tox", 2), r("Causticum", 2)]),
  E("মন", "দুশ্চিন্তা — পরীক্ষাভীতি", [r("Argentum nit", 4), r("Gelsemium", 4), r("Lycopodium", 3), r("Silicea", 2)]),
  E("মন", "ক্রোধ — সহজে", [r("Nux vomica", 4), r("Chamomilla", 4), r("Bryonia", 3), r("Hepar", 3), r("Staphysagria", 3)]),
  E("মন", "ক্রোধ — দমনে অসুস্থতা", [r("Staphysagria", 4), r("Colocynth", 4), r("Chamomilla", 3), r("Aurum", 2)]),
  E("মন", "দুঃখ — শোকজনিত", [r("Ignatia", 4), r("Natrum mur", 4), r("Phosphoric acid", 3), r("Causticum", 2), r("Pulsatilla", 2)]),
  E("মন", "দুঃখ — নীরব", [r("Ignatia", 4), r("Natrum mur", 4), r("Aurum", 2), r("Staphysagria", 2)]),
  E("মন", "কান্না — সহজে", [r("Pulsatilla", 4), r("Natrum mur", 3), r("Sepia", 3), r("Ignatia", 3), r("Causticum", 2)]),
  E("মন", "কান্না — সান্ত্বনায় বাড়ে", [r("Natrum mur", 4), r("Silicea", 3), r("Sepia", 2)]),
  E("মন", "ঈর্ষা", [r("Lachesis", 4), r("Hyoscyamus", 4), r("Apis", 2), r("Nux vomica", 2)]),
  E("মন", "সন্দেহপ্রবণ", [r("Lachesis", 4), r("Hyoscyamus", 3), r("Arsenicum", 2), r("Anacardium", 2)]),
  E("মন", "অস্থিরতা — শারীরিক", [r("Arsenicum", 4), r("Rhus tox", 4), r("Aconite", 3), r("Tarentula", 3), r("Mercurius", 2)]),
  E("মন", "অস্থিরতা — মানসিক", [r("Arsenicum", 4), r("Aconite", 3), r("Aurum", 2), r("Phosphorus", 2)]),
  E("মন", "একাকীত্ব ভাল লাগে", [r("Natrum mur", 4), r("Sepia", 3), r("Ignatia", 2)]),
  E("মন", "একাকীত্ব অসহ্য", [r("Arsenicum", 4), r("Phosphorus", 3), r("Lycopodium", 2), r("Stramonium", 3)]),
  E("মন", "ভুলে যাওয়া — স্মৃতিভ্রংশ", [r("Anacardium", 4), r("Baryta carb", 3), r("Lycopodium", 3), r("Phosphoric acid", 3), r("Silicea", 2)]),
  E("মন", "একাগ্রতার অভাব", [r("Lycopodium", 3), r("Phosphoric acid", 3), r("Silicea", 2), r("Anacardium", 3)]),
  E("মন", "মানসিক পরিশ্রমে অক্ষমতা", [r("Calcarea", 3), r("Phosphoric acid", 4), r("Picric acid", 4), r("Silicea", 3)]),
  E("মন", "আত্মহত্যা প্রবণতা", [r("Aurum", 4), r("Nux vomica", 3), r("Naja", 3), r("China", 2)]),
  E("মন", "ভ্রম — সাধারণ", [r("Belladonna", 4), r("Hyoscyamus", 4), r("Stramonium", 4), r("Lachesis", 3)]),
  E("মন", "ভ্রম — শত্রু আছে চারপাশে", [r("Hyoscyamus", 4), r("Stramonium", 3), r("Anacardium", 3)]),
  E("মন", "উদাসীনতা — সবকিছুতে", [r("Phosphoric acid", 4), r("Sepia", 4), r("Apis", 2), r("Pulsatilla", 2)]),
  E("মন", "অপমানে অসুস্থতা", [r("Staphysagria", 4), r("Colocynth", 3), r("Ignatia", 2)]),
  E("মন", "প্রেমে ব্যর্থতা", [r("Ignatia", 4), r("Natrum mur", 3), r("Phosphoric acid", 3), r("Hyoscyamus", 2)]),
  E("মন", "হাসি — অকারণ", [r("Hyoscyamus", 4), r("Stramonium", 3), r("Belladonna", 2), r("Crocus", 2)]),
  E("মন", "অতিকথা", [r("Lachesis", 4), r("Hyoscyamus", 3), r("Stramonium", 3), r("Cannabis ind", 2)]),
  E("মন", "চমকে ওঠা — সামান্য শব্দে", [r("Borax", 4), r("Calcarea", 3), r("Nat mur", 3), r("Silicea", 2)]),

  // ══════════════ ২. VERTIGO — ঘূর্ণিরোগ ══════════════
  E("ঘূর্ণিরোগ", "ঘূর্ণিরোগ — সাধারণ", [r("Conium", 4), r("Gelsemium", 4), r("Cocculus", 3), r("Bryonia", 3), r("Belladonna", 2)]),
  E("ঘূর্ণিরোগ", "ঘূর্ণিরোগ — উপরের দিকে তাকালে", [r("Conium", 4), r("Pulsatilla", 3), r("Silicea", 2)]),
  E("ঘূর্ণিরোগ", "ঘূর্ণিরোগ — চোখ বন্ধ করলে", [r("Theridion", 4), r("Lachesis", 3), r("Argentum nit", 2)]),
  E("ঘূর্ণিরোগ", "ঘূর্ণিরোগ — শোয়া থেকে উঠলে", [r("Bryonia", 4), r("Phosphorus", 3), r("Rhus tox", 2)]),
  E("ঘূর্ণিরোগ", "ঘূর্ণিরোগ — বমিভাব সহ", [r("Cocculus", 4), r("Tabacum", 3), r("Petroleum", 3)]),
  E("ঘূর্ণিরোগ", "ঘূর্ণিরোগ — বৃদ্ধদের", [r("Conium", 4), r("Baryta carb", 3), r("Phosphorus", 2)]),

  // ══════════════ ৩. HEAD — মাথা (বিশেষ বিস্তারিত) ══════════════
  E("মাথা", "মাথাব্যথা — সাধারণ", [r("Belladonna", 4), r("Bryonia", 4), r("Nux vomica", 3), r("Sanguinaria", 3), r("Glonoine", 3), r("Natrum mur", 3)]),
  E("মাথা", "মাথাব্যথা — কপালে", [r("Belladonna", 4), r("Bryonia", 3), r("Sepia", 3), r("Pulsatilla", 3), r("Nux vomica", 3)]),
  E("মাথা", "মাথাব্যথা — মাথার পিছনে", [r("Gelsemium", 4), r("Petroleum", 3), r("Silicea", 3), r("Picric acid", 3)]),
  E("মাথা", "মাথাব্যথা — মাথার তালুতে", [r("Sulphur", 4), r("Silicea", 4), r("Calcarea", 3), r("Sepia", 2)]),
  E("মাথা", "মাথাব্যথা — কপালের পাশে (Temple)", [r("Belladonna", 4), r("Pulsatilla", 3), r("Sanguinaria", 3), r("Sepia", 3)]),
  E("মাথা", "মাথাব্যথা — চোখের উপরে", [r("Kali bich", 4), r("Pulsatilla", 3), r("Spigelia", 4), r("Ignatia", 2)]),
  E("মাথা", "মাথাব্যথা — অর্ধেক মাথা (Migraine)", [r("Iris vers", 4), r("Sanguinaria", 4), r("Spigelia", 4), r("Belladonna", 3), r("Nux vomica", 3)]),
  E("মাথা", "মাথাব্যথা — ডান দিকে", [r("Belladonna", 4), r("Sanguinaria", 4), r("Lycopodium", 3), r("Chelidonium", 3)]),
  E("মাথা", "মাথাব্যথা — বাম দিকে", [r("Spigelia", 4), r("Lachesis", 4), r("Phosphorus", 3), r("Ignatia", 2)]),
  E("মাথা", "মাথাব্যথা — থরথর কম্পনের মতো", [r("Belladonna", 4), r("Glonoine", 4), r("Nat mur", 3), r("Melilotus", 3)]),
  E("মাথা", "মাথাব্যথা — হাতুড়ির আঘাতের মতো", [r("Natrum mur", 4), r("Glonoine", 3), r("Belladonna", 2)]),
  E("মাথা", "মাথাব্যথা — গলিত সীসার মতো ভারী", [r("Gelsemium", 4), r("Phosphoric acid", 3), r("Carbo veg", 2)]),
  E("মাথা", "মাথাব্যথা — ফেটে যাওয়ার মতো", [r("Belladonna", 4), r("Bryonia", 4), r("Nux vomica", 3), r("Natrum mur", 3)]),
  E("মাথা", "মাথাব্যথা — সকালে বাড়ে", [r("Natrum mur", 4), r("Sulphur", 3), r("Bryonia", 3), r("Nux vomica", 3)]),
  E("মাথা", "মাথাব্যথা — দুপুরে চরম", [r("Natrum mur", 4), r("Sulphur", 3), r("Stannum", 2)]),
  E("মাথা", "মাথাব্যথা — সূর্যোদয় থেকে সূর্যাস্ত", [r("Natrum mur", 4), r("Glonoine", 4), r("Kalmia", 2)]),
  E("মাথা", "মাথাব্যথা — মাসিকের সময়", [r("Sepia", 4), r("Lachesis", 4), r("Cyclamen", 3), r("Pulsatilla", 3), r("Natrum mur", 3)]),
  E("মাথা", "মাথাব্যথা — গরমে বাড়ে", [r("Glonoine", 4), r("Belladonna", 3), r("Antim crud", 2)]),
  E("মাথা", "মাথাব্যথা — ঠান্ডায় বাড়ে", [r("Belladonna", 3), r("Hepar", 3), r("Silicea", 3), r("Nux vomica", 3)]),
  E("মাথা", "মাথাব্যথা — মানসিক পরিশ্রমে", [r("Calcarea", 3), r("Natrum mur", 3), r("Silicea", 3), r("Picric acid", 3), r("Phosphoric acid", 3)]),
  E("মাথা", "মাথাব্যথা — পেটের গোলযোগে", [r("Nux vomica", 4), r("Iris", 3), r("Pulsatilla", 3), r("Bryonia", 3)]),
  E("মাথা", "মাথাব্যথা — কোষ্ঠকাঠিন্যে", [r("Bryonia", 4), r("Nux vomica", 4), r("Opium", 2), r("Aloe", 2)]),
  E("মাথা", "মাথাব্যথা — বমির পর উপশম", [r("Iris", 4), r("Sanguinaria", 4), r("Eupatorium", 2)]),
  E("মাথা", "মাথাব্যথা — চাপে উপশম", [r("Bryonia", 4), r("Belladonna", 3), r("Pulsatilla", 2)]),
  E("মাথা", "মাথাব্যথা — খোলা বাতাসে উপশম", [r("Pulsatilla", 4), r("Apis", 3), r("Argentum nit", 2)]),
  E("মাথা", "মাথা ভারী বোধ", [r("Gelsemium", 4), r("Phosphoric acid", 3), r("Nux mosch", 2), r("Helleborus", 2)]),
  E("মাথা", "চুল পড়া", [r("Phosphorus", 4), r("Silicea", 3), r("Lycopodium", 3), r("Sepia", 2), r("Selenium", 3)]),
  E("মাথা", "খুশকি", [r("Sulphur", 4), r("Thuja", 3), r("Graphites", 3), r("Natrum mur", 2)]),
  E("মাথা", "মাথার চামড়ায় চুলকানি", [r("Sulphur", 4), r("Mezereum", 3), r("Oleander", 2), r("Lycopodium", 2)]),
  E("মাথা", "মাথার ত্বকে স্পর্শকাতরতা", [r("China", 4), r("Belladonna", 3), r("Selenium", 2)]),

  // ══════════════ ৪. EYE — চোখ ══════════════
  E("চোখ", "চোখে ব্যথা", [r("Belladonna", 4), r("Bryonia", 3), r("Euphrasia", 3), r("Rhus tox", 3)]),
  E("চোখ", "চোখ লাল ও জ্বালা", [r("Belladonna", 4), r("Apis", 3), r("Sulphur", 3), r("Argentum nit", 2)]),
  E("চোখ", "চোখ থেকে পানি", [r("Euphrasia", 4), r("Allium cepa", 4), r("Pulsatilla", 3), r("Natrum mur", 2)]),
  E("চোখ", "ফটোফোবিয়া", [r("Conium", 4), r("Belladonna", 4), r("Euphrasia", 3), r("Sulphur", 3)]),
  E("চোখ", "চোখের পাতা ফোলা", [r("Apis", 4), r("Kali carb", 3), r("Arsenicum", 2), r("Phosphorus", 2)]),
  E("চোখ", "চোখের পাতায় আঞ্জনি (Stye)", [r("Pulsatilla", 4), r("Staphysagria", 4), r("Hepar", 3), r("Silicea", 3)]),
  E("চোখ", "ছানি", [r("Calcarea", 3), r("Silicea", 3), r("Phosphorus", 2), r("Causticum", 2)]),
  E("চোখ", "ঝাপসা দেখা", [r("Phosphorus", 3), r("Gelsemium", 3), r("Ruta", 3), r("Causticum", 2)]),
  E("চোখ", "রঙিন বৃত্ত দেখা", [r("Belladonna", 3), r("Phosphorus", 2), r("Digitalis", 2)]),

  // ══════════════ ৫. EAR — কান ══════════════
  E("কান", "কানে ব্যথা — সাধারণ", [r("Belladonna", 4), r("Chamomilla", 4), r("Pulsatilla", 4), r("Hepar", 3), r("Mercurius", 2)]),
  E("কান", "কানে ব্যথা — ডান দিকে", [r("Belladonna", 4), r("Chamomilla", 3), r("Lycopodium", 3)]),
  E("কান", "কানে ব্যথা — বাম দিকে", [r("Lachesis", 3), r("Graphites", 2), r("Phosphorus", 2)]),
  E("কান", "কানে শোঁ শোঁ (Tinnitus)", [r("China", 4), r("Salicylic acid", 4), r("Causticum", 3), r("Carbo veg", 2)]),
  E("কান", "কান থেকে স্রাব", [r("Pulsatilla", 4), r("Mercurius", 3), r("Hepar", 3), r("Silicea", 3), r("Tellurium", 2)]),
  E("কান", "কানে কম শোনা", [r("Causticum", 3), r("Silicea", 3), r("Phosphorus", 2), r("Petroleum", 2)]),
  E("কান", "কানের পিছনে ব্যথা", [r("Capsicum", 4), r("Silicea", 3), r("Rhus tox", 2)]),

  // ══════════════ ৬. NOSE — নাক ══════════════
  E("নাক", "সর্দি — পাতলা পানি", [r("Allium cepa", 4), r("Arsenicum", 4), r("Natrum mur", 3), r("Euphrasia", 3)]),
  E("নাক", "সর্দি — ঘন হলদে", [r("Pulsatilla", 4), r("Kali bich", 4), r("Hydrastis", 3), r("Mercurius", 2)]),
  E("নাক", "নাক বন্ধ", [r("Nux vomica", 4), r("Sambucus", 4), r("Lycopodium", 3), r("Sticta", 3)]),
  E("নাক", "হাঁচি — সকালে", [r("Nux vomica", 4), r("Sabadilla", 4), r("Arsenicum", 3)]),
  E("নাক", "হাঁচি — অবিরত", [r("Sabadilla", 4), r("Arsenicum", 3), r("Natrum mur", 3)]),
  E("নাক", "নাক দিয়ে রক্ত", [r("Phosphorus", 4), r("Hamamelis", 4), r("Ferrum phos", 3), r("Ipecac", 3), r("Crotalus", 3)]),
  E("নাক", "নাকের ভেতর শুষ্ক", [r("Sticta", 4), r("Bryonia", 3), r("Arum triph", 3), r("Natrum mur", 2)]),
  E("নাক", "গন্ধ পাওয়া কমে", [r("Pulsatilla", 3), r("Natrum mur", 3), r("Silicea", 2), r("Hepar", 2)]),
  E("নাক", "নাকে দুর্গন্ধ (Ozaena)", [r("Aurum", 4), r("Kali bich", 3), r("Mercurius", 3), r("Pulsatilla", 3)]),

  // ══════════════ ৭. FACE — মুখমণ্ডল ══════════════
  E("মুখ", "মুখ লাল", [r("Belladonna", 4), r("Glonoine", 4), r("Aconite", 3), r("Ferrum", 2)]),
  E("মুখ", "মুখ ফ্যাকাশে", [r("Ferrum", 4), r("China", 3), r("Veratrum", 3), r("Pulsatilla", 2)]),
  E("মুখ", "মুখ ফোলা", [r("Apis", 4), r("Arsenicum", 3), r("Kali carb", 3)]),
  E("মুখ", "মুখের ব্রণ (Acne)", [r("Sulphur", 4), r("Hepar", 3), r("Pulsatilla", 3), r("Berberis aqui", 3), r("Kali brom", 3)]),
  E("মুখ", "ঠোঁট ফাটা", [r("Natrum mur", 4), r("Bryonia", 3), r("Petroleum", 3)]),
  E("মুখ", "মুখের স্নায়ুশূল (Tic douloureux)", [r("Spigelia", 4), r("Mag phos", 4), r("Belladonna", 3), r("Verbascum", 3)]),

  // ══════════════ ৮. MOUTH — মুখগহ্বর ══════════════
  E("মুখ", "জিহ্বা সাদা ও পুরু আবরণ", [r("Antim crud", 4), r("Mercurius", 3), r("Pulsatilla", 3)]),
  E("মুখ", "জিহ্বায় ম্যাপের মতো দাগ", [r("Natrum mur", 4), r("Taraxacum", 3), r("Lachesis", 2)]),
  E("মুখ", "জিহ্বায় ঘা (Aphthae)", [r("Borax", 4), r("Mercurius", 3), r("Nitric acid", 3), r("Sulphuric acid", 2)]),
  E("মুখ", "মুখে দুর্গন্ধ", [r("Mercurius", 4), r("Pulsatilla", 3), r("Nux vomica", 2), r("Carbo veg", 2)]),
  E("মুখ", "শুকনো মুখ", [r("Bryonia", 4), r("Pulsatilla", 3), r("Nux mosch", 3)]),
  E("মুখ", "লালা ঝরা", [r("Mercurius", 4), r("Ipecac", 3), r("Pulsatilla", 2)]),

  // ══════════════ ৯. TEETH — দাঁত ══════════════
  E("দাঁত", "দাঁতে ব্যথা — সাধারণ", [r("Plantago", 4), r("Mag phos", 4), r("Belladonna", 3), r("Mercurius", 3), r("Chamomilla", 3)]),
  E("দাঁত", "দাঁতে ব্যথা — ঠান্ডা জলে বাড়ে", [r("Antim crud", 3), r("Coffea", 3), r("Nux mosch", 2)]),
  E("দাঁত", "দাঁতে ব্যথা — গরমে বাড়ে", [r("Chamomilla", 4), r("Pulsatilla", 3), r("Coffea", 2)]),
  E("দাঁত", "দাঁতের ক্ষয় (Caries)", [r("Mercurius", 4), r("Staphysagria", 4), r("Kreosote", 3), r("Calcarea", 3)]),
  E("দাঁত", "মাড়ি থেকে রক্ত", [r("Mercurius", 4), r("Phosphorus", 3), r("Carbo veg", 3), r("Kreosote", 3)]),
  E("দাঁত", "দাঁত কিড়মিড় (Grinding)", [r("Cina", 4), r("Belladonna", 3), r("Podophyllum", 2)]),

  // ══════════════ ১০. THROAT — গলা ══════════════
  E("গলা", "গলা ব্যথা — সাধারণ", [r("Belladonna", 4), r("Hepar", 4), r("Mercurius", 3), r("Phytolacca", 3), r("Apis", 3)]),
  E("গলা", "গলা ব্যথা — গিলতে কষ্ট", [r("Belladonna", 4), r("Lachesis", 4), r("Mercurius", 3), r("Apis", 3)]),
  E("গলা", "গলা ব্যথা — খালি গিলতে বাড়ে", [r("Lachesis", 4), r("Lac caninum", 4), r("Ignatia", 2)]),
  E("গলা", "টনসিল ফোলা", [r("Belladonna", 4), r("Hepar", 4), r("Mercurius", 3), r("Baryta carb", 3), r("Phytolacca", 3)]),
  E("গলা", "গলায় পিণ্ড অনুভব", [r("Ignatia", 4), r("Lachesis", 3), r("Natrum mur", 2)]),
  E("গলা", "ডিপথেরিয়া", [r("Lachesis", 4), r("Lac caninum", 4), r("Mercurius cyan", 4), r("Apis", 3)]),

  // ══════════════ ১১. STOMACH — পাকস্থলী ══════════════
  E("পাকস্থলী", "ক্ষুধামান্দ্য", [r("China", 4), r("Pulsatilla", 3), r("Natrum mur", 3), r("Lycopodium", 3), r("Cina", 2)]),
  E("পাকস্থলী", "অতিক্ষুধা", [r("Iodum", 4), r("Phosphorus", 3), r("Lycopodium", 3), r("Sulphur", 3), r("Cina", 3)]),
  E("পাকস্থলী", "তৃষ্ণা — অতিরিক্ত ঠান্ডা পানির", [r("Phosphorus", 4), r("Bryonia", 4), r("Arsenicum", 3), r("Veratrum", 3)]),
  E("পাকস্থলী", "তৃষ্ণাহীনতা", [r("Pulsatilla", 4), r("Apis", 3), r("Gelsemium", 3), r("Antim crud", 2)]),
  E("পাকস্থলী", "বমি — খাওয়ার পরই", [r("Ferrum", 4), r("Ipecac", 3), r("Phosphorus", 3), r("Arsenicum", 3)]),
  E("পাকস্থলী", "বমিভাব — অবিরত", [r("Ipecac", 4), r("Tabacum", 4), r("Cocculus", 3), r("Arsenicum", 3)]),
  E("পাকস্থলী", "অম্ল (Hyperacidity)", [r("Robinia", 4), r("Iris", 3), r("Natrum phos", 3), r("Nux vomica", 3), r("Sulphuric acid", 2)]),
  E("পাকস্থলী", "ঢেঁকুর — টক", [r("Sulphuric acid", 4), r("Robinia", 4), r("Nat phos", 3)]),
  E("পাকস্থলী", "হেঁচকি — অবিরাম", [r("Magnesia phos", 4), r("Nux vomica", 3), r("Cuprum", 3), r("Hyoscyamus", 2)]),

  // ══════════════ ১২. ABDOMEN — পেট ══════════════
  E("পেট", "পেটব্যথা — কোলিক", [r("Colocynth", 4), r("Mag phos", 4), r("Dioscorea", 3), r("Chamomilla", 3), r("Nux vomica", 3)]),
  E("পেট", "পেটব্যথা — দ্বিভাঁজে উপশম", [r("Colocynth", 4), r("Mag phos", 3), r("Bryonia", 2)]),
  E("পেট", "পেটব্যথা — পিছনে বাঁকালে উপশম", [r("Dioscorea", 4), r("Belladonna", 2)]),
  E("পেট", "পেটে গ্যাস ও ফাঁপা", [r("Carbo veg", 4), r("China", 4), r("Lycopodium", 4), r("Argentum nit", 3)]),
  E("পেট", "যকৃতে ব্যথা", [r("Chelidonium", 4), r("Bryonia", 3), r("Lycopodium", 3), r("Cardus mar", 3)]),
  E("পেট", "জন্ডিস", [r("Chelidonium", 4), r("Chionanthus", 4), r("Phosphorus", 3), r("Natrum sulph", 3)]),

  // ══════════════ ১৩. RECTUM — মলদ্বার ══════════════
  E("পরিপাকতন্ত্র", "কোষ্ঠকাঠিন্য — অকার্যকর তাড়না", [r("Nux vomica", 4), r("Anacardium", 3), r("Lycopodium", 3)]),
  E("পরিপাকতন্ত্র", "কোষ্ঠকাঠিন্য — তাড়নাহীন", [r("Bryonia", 4), r("Opium", 4), r("Alumina", 4), r("Hydrastis", 3)]),
  E("পরিপাকতন্ত্র", "কোষ্ঠকাঠিন্য — শিশু/বৃদ্ধ", [r("Alumina", 4), r("Bryonia", 3), r("Opium", 3)]),
  E("পরিপাকতন্ত্র", "ডায়রিয়া — সকালে শয্যা ত্যাগ করেই", [r("Sulphur", 4), r("Rumex", 3), r("Aloe", 3), r("Natrum sulph", 3)]),
  E("পরিপাকতন্ত্র", "ডায়রিয়া — কষ্টকর পেট ব্যথা সহ", [r("Colocynth", 4), r("Aloe", 3), r("Mercurius", 3)]),
  E("পরিপাকতন্ত্র", "ডায়রিয়া — গরমকালে", [r("Bryonia", 4), r("Veratrum", 4), r("Antim crud", 3), r("China", 3)]),
  E("পরিপাকতন্ত্র", "আমাশয় — রক্ত-আম", [r("Mercurius", 4), r("Aloe", 3), r("Cantharis", 3), r("Capsicum", 3)]),
  E("পরিপাকতন্ত্র", "পাইলস — রক্তস্রাবযুক্ত", [r("Hamamelis", 4), r("Phosphorus", 4), r("Millefolium", 3), r("Aesculus", 3)]),
  E("পরিপাকতন্ত্র", "পাইলস — ব্যথাযুক্ত", [r("Aesculus", 4), r("Nux vomica", 3), r("Sulphur", 3), r("Collinsonia", 3)]),
  E("পরিপাকতন্ত্র", "মলদ্বারে চুলকানি", [r("Sulphur", 4), r("Teucrium", 4), r("Cina", 3), r("Spigelia", 2)]),
  E("পরিপাকতন্ত্র", "মলদ্বারে ফিসার", [r("Nitric acid", 4), r("Ratanhia", 4), r("Graphites", 3), r("Paeonia", 3)]),
  E("পরিপাকতন্ত্র", "কৃমি", [r("Cina", 4), r("Spigelia", 4), r("Santoninum", 3), r("Teucrium", 3)]),

  // ══════════════ ১৪. URINARY — মূত্রতন্ত্র ══════════════
  E("মূত্রতন্ত্র", "প্রস্রাবে জ্বালা", [r("Cantharis", 4), r("Apis", 4), r("Mercurius cor", 3), r("Sarsaparilla", 3)]),
  E("মূত্রতন্ত্র", "ঘন ঘন প্রস্রাব", [r("Natrum mur", 3), r("Sulphur", 3), r("Phosphoric acid", 3), r("Equisetum", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাব আটকানো", [r("Aconite", 4), r("Causticum", 4), r("Opium", 3), r("Nux vomica", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাবে রক্ত (Haematuria)", [r("Terebinth", 4), r("Cantharis", 4), r("Mercurius cor", 3), r("Phosphorus", 3)]),
  E("মূত্রতন্ত্র", "বিছানায় প্রস্রাব (Enuresis)", [r("Causticum", 4), r("Equisetum", 4), r("Belladonna", 3), r("Sepia", 3), r("Kreosote", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাবে অ্যালবুমিন", [r("Apis", 4), r("Mercurius cor", 4), r("Phosphorus", 3), r("Terebinth", 3)]),
  E("মূত্রতন্ত্র", "মূত্রপাথর (Renal calculi)", [r("Berberis", 4), r("Lycopodium", 4), r("Sarsaparilla", 3), r("Hydrangea", 3), r("Pareira", 3)]),

  // ══════════════ ১৫. MALE — পুরুষ ══════════════
  E("পুরুষ", "পুরুষত্বহীনতা (Impotency)", [r("Lycopodium", 4), r("Selenium", 4), r("Agnus", 4), r("Caladium", 3), r("Phosphoric acid", 3)]),
  E("পুরুষ", "শুক্রক্ষয় (Spermatorrhoea)", [r("Phosphoric acid", 4), r("China", 4), r("Selenium", 3), r("Damiana", 3)]),
  E("পুরুষ", "অতিকামনা", [r("Cantharis", 4), r("Phosphorus", 3), r("Origanum", 3), r("Picric acid", 3)]),
  E("পুরুষ", "অণ্ডকোষ ফোলা", [r("Rhododendron", 4), r("Pulsatilla", 3), r("Clematis", 3), r("Hamamelis", 3)]),
  E("পুরুষ", "হাইড্রোসিল", [r("Rhododendron", 4), r("Pulsatilla", 3), r("Iodum", 3)]),

  // ══════════════ ১৬. FEMALE — স্ত্রীরোগ ══════════════
  E("স্ত্রীরোগ", "মাসিকের ব্যথা (Dysmenorrhoea)", [r("Mag phos", 4), r("Cimicifuga", 4), r("Pulsatilla", 4), r("Colocynth", 3), r("Viburnum", 3)]),
  E("স্ত্রীরোগ", "অনিয়মিত মাসিক", [r("Pulsatilla", 4), r("Sepia", 4), r("Natrum mur", 3), r("Lachesis", 3)]),
  E("স্ত্রীরোগ", "অতিরিক্ত মাসিক (Menorrhagia)", [r("Sabina", 4), r("Trillium", 4), r("Crocus", 3), r("Ipecac", 3), r("China", 3)]),
  E("স্ত্রীরোগ", "মাসিক বন্ধ (Amenorrhoea)", [r("Pulsatilla", 4), r("Senecio", 4), r("Natrum mur", 3), r("Graphites", 3)]),
  E("স্ত্রীরোগ", "শ্বেতপ্রদর (Leucorrhoea) — সাদা", [r("Pulsatilla", 4), r("Sepia", 3), r("Calcarea", 3), r("Alumina", 3)]),
  E("স্ত্রীরোগ", "শ্বেতপ্রদর — হলুদ/সবুজ", [r("Sepia", 4), r("Kreosote", 4), r("Mercurius", 3), r("Pulsatilla", 3)]),
  E("স্ত্রীরোগ", "জরায়ুর স্থানচ্যুতি (Prolapse)", [r("Sepia", 4), r("Belladonna", 3), r("Lilium tig", 3), r("Helonias", 3)]),
  E("স্ত্রীরোগ", "গর্ভাবস্থায় বমি", [r("Symphoricarpus", 4), r("Ipecac", 4), r("Sepia", 3), r("Tabacum", 3)]),
  E("স্ত্রীরোগ", "মেনোপজের সমস্যা", [r("Lachesis", 4), r("Sepia", 4), r("Sanguinaria", 3), r("Sulphuric acid", 3)]),
  E("স্ত্রীরোগ", "স্তনে ব্যথা", [r("Conium", 4), r("Phytolacca", 4), r("Bryonia", 3), r("Calcarea", 3)]),

  // ══════════════ ১৭. LARYNX — স্বরযন্ত্র ══════════════
  E("শ্বাসতন্ত্র", "স্বরভঙ্গ (Hoarseness)", [r("Causticum", 4), r("Phosphorus", 4), r("Argentum met", 3), r("Drosera", 3)]),
  E("শ্বাসতন্ত্র", "কণ্ঠস্বর লুপ্ত (Aphonia)", [r("Causticum", 4), r("Carbo veg", 3), r("Selenium", 3)]),

  // ══════════════ ১৮. RESPIRATION — শ্বাস ══════════════
  E("শ্বাসতন্ত্র", "হাঁপানি (Asthma) — সাধারণ", [r("Arsenicum", 4), r("Antim tart", 4), r("Ipecac", 4), r("Spongia", 3), r("Sambucus", 3)]),
  E("শ্বাসতন্ত্র", "হাঁপানি — রাত ২টায়", [r("Arsenicum", 4), r("Kali carb", 4), r("Sambucus", 3)]),
  E("শ্বাসতন্ত্র", "শ্বাসকষ্ট — শুতে গেলে বাড়ে", [r("Arsenicum", 4), r("Cardus", 2), r("Spongia", 3)]),
  E("শ্বাসতন্ত্র", "কাশি — শুকনো", [r("Bryonia", 4), r("Spongia", 4), r("Drosera", 4), r("Rumex", 3)]),
  E("শ্বাসতন্ত্র", "কাশি — কফসহ", [r("Pulsatilla", 4), r("Antim tart", 3), r("Hepar", 3), r("Coccus cacti", 3)]),
  E("শ্বাসতন্ত্র", "হুপিং কাশি (Pertussis)", [r("Drosera", 4), r("Cuprum", 4), r("Coccus cacti", 4), r("Mephitis", 3)]),
  E("শ্বাসতন্ত্র", "ব্রঙ্কাইটিস", [r("Antim tart", 4), r("Ipecac", 3), r("Bryonia", 3), r("Phosphorus", 3)]),
  E("শ্বাসতন্ত্র", "নিউমোনিয়া", [r("Bryonia", 4), r("Phosphorus", 4), r("Antim tart", 3), r("Veratrum vir", 3)]),

  // ══════════════ ১৯. CHEST — বুক ══════════════
  E("হৃদযন্ত্র", "বুকে ব্যথা — হৃদরোগে", [r("Cactus", 4), r("Latrodectus", 4), r("Aurum", 3), r("Crataegus", 3)]),
  E("হৃদযন্ত্র", "ধড়ফড় (Palpitation)", [r("Spigelia", 4), r("Lachesis", 4), r("Aconite", 3), r("Digitalis", 3), r("Cactus", 3)]),
  E("হৃদযন্ত্র", "উচ্চ রক্তচাপ", [r("Aurum", 4), r("Crataegus", 3), r("Glonoine", 3), r("Veratrum vir", 3)]),
  E("হৃদযন্ত্র", "নিম্ন রক্তচাপ", [r("Naja", 3), r("Carbo veg", 3), r("Crataegus", 3), r("China", 2)]),
  E("হৃদযন্ত্র", "অ্যানজাইনা প্যাকটোরিস", [r("Latrodectus", 4), r("Cactus", 4), r("Naja", 3), r("Aurum", 3)]),

  // ══════════════ ২০. BACK — পিঠ ══════════════
  E("পিঠ", "পিঠে ব্যথা — সাধারণ", [r("Rhus tox", 4), r("Bryonia", 3), r("Calcarea fl", 3), r("Kali carb", 3)]),
  E("পিঠ", "কোমরে ব্যথা (Lumbago)", [r("Rhus tox", 4), r("Nux vomica", 3), r("Kali carb", 3), r("Calcarea fl", 3), r("Berberis", 3)]),
  E("পিঠ", "ঘাড়ে ব্যথা ও আড়ষ্টতা", [r("Rhus tox", 4), r("Bryonia", 3), r("Cimicifuga", 3), r("Lachnanthes", 3)]),
  E("পিঠ", "মেরুদণ্ডে ব্যথা", [r("Cimicifuga", 4), r("Hypericum", 4), r("Rhus tox", 3), r("Tarentula", 2)]),
  E("পিঠ", "সায়াটিকা", [r("Colocynth", 4), r("Mag phos", 4), r("Gnaphalium", 4), r("Rhus tox", 3)]),

  // ══════════════ ২১. EXTREMITIES — অঙ্গপ্রত্যঙ্গ ══════════════
  E("অঙ্গপ্রত্যঙ্গ", "হাঁটুতে ব্যথা", [r("Rhus tox", 4), r("Bryonia", 3), r("Pulsatilla", 3), r("Sticta", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "জয়েন্টে ব্যথা (Arthritis)", [r("Rhus tox", 4), r("Bryonia", 4), r("Pulsatilla", 3), r("Caulophyllum", 3), r("Ruta", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "বাত (Gout)", [r("Colchicum", 4), r("Benzoic acid", 4), r("Urtica", 3), r("Ledum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত পা ঠান্ডা", [r("Veratrum", 4), r("Calcarea", 3), r("Silicea", 3), r("Sepia", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "পা ফোলা (Oedema)", [r("Apis", 4), r("Arsenicum", 3), r("Digitalis", 3), r("Lycopodium", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ের তলায় ব্যথা", [r("Ledum", 4), r("Rhus tox", 3), r("Causticum", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ের কামড়ানি (Cramps)", [r("Cuprum", 4), r("Mag phos", 4), r("Veratrum", 3), r("Nux vomica", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাতের কাঁপুনি (Tremor)", [r("Gelsemium", 4), r("Mercurius", 3), r("Zincum", 3), r("Phosphorus", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাঁটাচলায় অসুবিধা", [r("Causticum", 4), r("Rhus tox", 3), r("Alumina", 3), r("Phosphorus", 2)]),

  // ─── হাত-পা জ্বালা (Burning of Extremities) ───
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — সাধারণ", [r("Sulphur", 4), r("Phosphorus", 4), r("Arsenicum", 4), r("Medorrhinum", 3), r("Secale", 3), r("Apis", 3), r("Lachesis", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — রাতে বৃদ্ধি", [r("Sulphur", 4), r("Medorrhinum", 4), r("Chamomilla", 3), r("Pulsatilla", 3), r("Phosphorus", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — বিছানায় (পা বের করে রাখে)", [r("Sulphur", 4), r("Medorrhinum", 4), r("Chamomilla", 3), r("Pulsatilla", 3), r("Lachesis", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — ঠান্ডায় উপশম", [r("Sulphur", 4), r("Pulsatilla", 4), r("Apis", 3), r("Ledum", 3), r("Secale", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — গরমে বৃদ্ধি", [r("Sulphur", 4), r("Pulsatilla", 4), r("Apis", 3), r("Lachesis", 3), r("Iodum", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাতের তালু জ্বালা", [r("Sulphur", 4), r("Phosphorus", 4), r("Lachesis", 3), r("Sanguinaria", 3), r("Calcarea", 2), r("Petroleum", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ের তলা জ্বালা", [r("Sulphur", 4), r("Calcarea", 4), r("Lachesis", 3), r("Sanguinaria", 4), r("Medorrhinum", 4), r("Pulsatilla", 3), r("Graphites", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ের তলা জ্বালা — হাঁটতে গেলে", [r("Sulphur", 4), r("Lycopodium", 3), r("Petroleum", 3), r("Silicea", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ের তলা জ্বালা — মেনোপজে", [r("Sulphur", 4), r("Sanguinaria", 4), r("Lachesis", 3), r("Sepia", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাতের আঙুল জ্বালা", [r("Phosphorus", 4), r("Sulphur", 3), r("Secale", 3), r("Apis", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ের আঙুল জ্বালা", [r("Sulphur", 4), r("Secale", 4), r("Phosphorus", 3), r("Agaricus", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — পিঁপড়া হাঁটার মতো অনুভূতি সহ", [r("Secale", 4), r("Aconite", 3), r("Phosphorus", 3), r("Causticum", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — অসাড়তার সাথে", [r("Secale", 4), r("Phosphorus", 3), r("Kali phos", 3), r("Gnaphalium", 2)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — ডায়াবেটিসে (Neuropathy)", [r("Phosphoric acid", 4), r("Secale", 4), r("Syzygium", 3), r("Arsenicum", 3), r("Sulphur", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা জ্বালা — দুর্বলতার সাথে", [r("Phosphoric acid", 4), r("Arsenicum", 3), r("China", 3), r("Picric acid", 3)]),



  // ══════════════ ২২. SLEEP — ঘুম ══════════════
  E("ঘুম", "অনিদ্রা — চিন্তা ভিড়ে", [r("Coffea", 4), r("Nux vomica", 4), r("Passiflora", 3), r("Kali phos", 3)]),
  E("ঘুম", "অনিদ্রা — রাত ৩টায় জাগরণ", [r("Nux vomica", 4), r("Kali carb", 3), r("Sulphur", 3)]),
  E("ঘুম", "দুঃস্বপ্ন", [r("Aconite", 4), r("Belladonna", 3), r("Hyoscyamus", 3), r("Stramonium", 3)]),
  E("ঘুম", "ঘুমে কথা বলা", [r("Belladonna", 3), r("Bryonia", 3), r("Hyoscyamus", 3)]),
  E("ঘুম", "ঘুমে হাঁটা (Somnambulism)", [r("Kali brom", 4), r("Silicea", 3), r("Natrum mur", 3)]),
  E("ঘুম", "অতিনিদ্রা", [r("Opium", 4), r("Nux mosch", 4), r("Antim tart", 3), r("Gelsemium", 3)]),

  // ══════════════ ২৩. CHILL — শীত ══════════════
  E("জ্বর", "শীত — পিঠের নিচ থেকে শুরু", [r("Eupatorium", 4), r("Natrum mur", 3), r("Capsicum", 3)]),
  E("জ্বর", "শীত — কাঁপুনিসহ", [r("Aconite", 4), r("China", 3), r("Eupatorium", 3), r("Nux vomica", 3)]),
  E("জ্বর", "ঠান্ডায় বাড়ে", [r("Hepar", 4), r("Silicea", 4), r("Nux vomica", 3), r("Rhus tox", 3)]),

  // ══════════════ ২৪. FEVER — জ্বর ══════════════
  E("জ্বর", "জ্বর — উচ্চ ও হঠাৎ", [r("Aconite", 4), r("Belladonna", 4), r("Ferrum phos", 3)]),
  E("জ্বর", "জ্বর — পর্যায়ক্রমিক (Intermittent)", [r("China", 4), r("Natrum mur", 3), r("Arsenicum", 3), r("Eupatorium", 3)]),
  E("জ্বর", "টাইফয়েড", [r("Baptisia", 4), r("Bryonia", 4), r("Pyrogen", 4), r("Rhus tox", 3), r("Arsenicum", 3)]),
  E("জ্বর", "ডেঙ্গু/হাড় ভাঙা জ্বর", [r("Eupatorium", 4), r("Bryonia", 3), r("Rhus tox", 3), r("Gelsemium", 3)]),

  // ══════════════ ২৫. PERSPIRATION — ঘাম ══════════════
  E("সাধারণ", "ঘাম — অতিরিক্ত", [r("Mercurius", 4), r("Calcarea", 4), r("Silicea", 3), r("China", 3)]),
  E("সাধারণ", "ঘাম — রাতে", [r("China", 4), r("Phosphorus", 3), r("Tuberculinum", 3), r("Salvia", 2)]),
  E("সাধারণ", "ঘাম — মাথায় বেশি", [r("Calcarea", 4), r("Silicea", 3), r("Sanicula", 3)]),
  E("সাধারণ", "ঘাম — দুর্গন্ধযুক্ত", [r("Mercurius", 4), r("Psorinum", 4), r("Hepar", 3), r("Sulphur", 3)]),
  E("সাধারণ", "ঘামহীনতা (Dry skin)", [r("Alumina", 3), r("Plumbum", 3), r("Nux mosch", 2)]),

  // ══════════════ ২৬. SKIN — চর্ম ══════════════
  E("চর্ম", "চুলকানি — সাধারণ", [r("Sulphur", 4), r("Psorinum", 4), r("Mezereum", 3), r("Dolichos", 3)]),
  E("চর্ম", "চুলকানি — রাতে বাড়ে", [r("Mercurius", 4), r("Sulphur", 4), r("Psorinum", 3), r("Anacardium", 3)]),
  E("চর্ম", "একজিমা — শুষ্ক", [r("Arsenicum", 4), r("Sulphur", 4), r("Petroleum", 3), r("Psorinum", 3)]),
  E("চর্ম", "একজিমা — ভেজা", [r("Graphites", 4), r("Rhus tox", 3), r("Mezereum", 3), r("Hepar", 3)]),
  E("চর্ম", "ছুলি/আমবাত (Urticaria)", [r("Apis", 4), r("Urtica", 4), r("Astacus", 3), r("Rhus tox", 3)]),
  E("চর্ম", "সোরিয়াসিস", [r("Arsenicum", 4), r("Sulphur", 3), r("Petroleum", 3), r("Kali ars", 3), r("Sepia", 3)]),
  E("চর্ম", "ফোড়া (Boils)", [r("Hepar", 4), r("Silicea", 4), r("Belladonna", 3), r("Arnica", 3)]),
  E("চর্ম", "আঁচিল (Warts)", [r("Thuja", 4), r("Causticum", 4), r("Antim crud", 3), r("Dulcamara", 3)]),
  E("চর্ম", "হার্পিস", [r("Rhus tox", 4), r("Natrum mur", 3), r("Sepia", 3), r("Mezereum", 3)]),
  E("চর্ম", "ঘা — পুরোনো", [r("Silicea", 4), r("Hepar", 3), r("Arsenicum", 3), r("Calendula", 3)]),

  // ══════════════ ২৭. GENERALS — সাধারণ ══════════════
  E("সাধারণ", "দুর্বলতা — অতিরিক্ত (Prostration)", [r("Arsenicum", 4), r("China", 4), r("Phosphoric acid", 4), r("Veratrum", 3)]),
  E("সাধারণ", "ক্লান্তি — সামান্য পরিশ্রমে", [r("Calcarea", 4), r("Silicea", 3), r("Phosphoric acid", 3), r("Picric acid", 3)]),
  E("সাধারণ", "ঠান্ডা বাতাস অসহ্য", [r("Hepar", 4), r("Silicea", 4), r("Nux vomica", 3), r("Calcarea", 3)]),
  E("সাধারণ", "গরম অসহ্য", [r("Pulsatilla", 4), r("Sulphur", 4), r("Argentum nit", 3), r("Lachesis", 3)]),
  E("সাধারণ", "ভোরে বাড়ে (৩-৫ AM)", [r("Kali carb", 4), r("Nux vomica", 3), r("Sulphur", 3)]),
  E("সাধারণ", "সন্ধ্যা থেকে রাতে বাড়ে", [r("Pulsatilla", 4), r("Rhus tox", 4), r("Mercurius", 3), r("Phosphorus", 3)]),
  E("সাধারণ", "চলাফেরায় উপশম", [r("Rhus tox", 4), r("Pulsatilla", 4), r("Ferrum", 3)]),
  E("সাধারণ", "বিশ্রামে উপশম", [r("Bryonia", 4), r("Nux vomica", 3), r("Colocynth", 2)]),
  E("সাধারণ", "চাপে উপশম", [r("Bryonia", 4), r("Colocynth", 4), r("Magnesia phos", 3), r("Pulsatilla", 2)]),
  E("সাধারণ", "ডান-পার্শ্বের অসুখ", [r("Lycopodium", 4), r("Belladonna", 3), r("Chelidonium", 3), r("Apis", 3)]),
  E("সাধারণ", "বাম-পার্শ্বের অসুখ", [r("Lachesis", 4), r("Phosphorus", 3), r("Sepia", 3), r("Argentum nit", 2)]),
  E("সাধারণ", "আঘাত — তাজা", [r("Arnica", 4), r("Bellis", 3), r("Calendula", 3)]),
  E("সাধারণ", "আঘাত — স্নায়ুর", [r("Hypericum", 4), r("Ledum", 3), r("Arnica", 3)]),
  E("সাধারণ", "রক্তক্ষরণ — উজ্জ্বল লাল", [r("Ipecac", 4), r("Millefolium", 4), r("Phosphorus", 3), r("Hamamelis", 3)]),
  E("সাধারণ", "ক্যান্সার — সহায়ক", [r("Conium", 3), r("Carcinosin", 3), r("Hydrastis", 3), r("Arsenicum", 3)]),
  E("সাধারণ", "টিউমার", [r("Conium", 3), r("Calcarea fl", 3), r("Thuja", 3), r("Silicea", 2)]),

  // ══════════════ ২৮. CHILDREN — শিশু (বিশেষ) ══════════════
  E("শিশু", "দাঁত উঠার সময় সমস্যা", [r("Chamomilla", 4), r("Calcarea", 4), r("Calcarea phos", 4), r("Belladonna", 3)]),
  E("শিশু", "শিশু কাঁদে অবিরত", [r("Chamomilla", 4), r("Borax", 3), r("Cina", 3), r("Jalapa", 2)]),
  E("শিশু", "শিশুর কৃমি", [r("Cina", 4), r("Spigelia", 4), r("Teucrium", 3), r("Santoninum", 3)]),

  // ══════════════ সম্প্রসারিত সাব-রুব্রিক (Extended Sub-Rubrics) ══════════════

  // ───── মন (Mind) — অতিরিক্ত ─────
  E("মন", "ভয় — ডাকাত/চোরের", [r("Natrum mur", 4), r("Magnesia carb", 3), r("Phosphorus", 3), r("Lac caninum", 2)]),
  E("মন", "ভয় — কুকুরের", [r("Stramonium", 4), r("Belladonna", 3), r("Tuberculinum", 3), r("Hyoscyamus", 2)]),
  E("মন", "ভয় — পানির", [r("Stramonium", 4), r("Hyoscyamus", 3), r("Lyssin", 4), r("Belladonna", 3)]),
  E("মন", "ভয় — ভূতের/অশরীরীর", [r("Phosphorus", 4), r("Stramonium", 3), r("Aconite", 2), r("Carbo veg", 2)]),
  E("মন", "ভয় — পাগল হওয়ার", [r("Calcarea", 4), r("Manganum", 3), r("Lilium tig", 3), r("Cannabis ind", 2)]),
  E("মন", "ভয় — হাঁটার সময় পড়ে যাবার", [r("Argentum nit", 4), r("Gelsemium", 3), r("Borax", 3)]),
  E("মন", "দুশ্চিন্তা — বিবেক সম্পর্কে", [r("Arsenicum", 4), r("Cyclamen", 3), r("Aurum", 3), r("Ignatia", 3)]),
  E("মন", "দুশ্চিন্তা — অর্থ/ব্যবসা সম্পর্কে", [r("Bryonia", 4), r("Calcarea", 3), r("Psorinum", 3), r("Nux vomica", 3)]),
  E("মন", "দুশ্চিন্তা — স্বাস্থ্য সম্পর্কে", [r("Arsenicum", 4), r("Calcarea", 3), r("Nitric acid", 3), r("Phosphorus", 3)]),
  E("মন", "ক্রোধ — সান্ত্বনায় বাড়ে", [r("Natrum mur", 4), r("Silicea", 3), r("Ignatia", 3), r("Sepia", 3)]),
  E("মন", "ক্রোধ — তুচ্ছ বিষয়ে", [r("Nux vomica", 4), r("Chamomilla", 4), r("Bryonia", 3), r("Anacardium", 3)]),
  E("মন", "ক্রোধ — হিংস্রতার সাথে", [r("Hyoscyamus", 4), r("Stramonium", 4), r("Belladonna", 3), r("Nux vomica", 3)]),
  E("মন", "একাকীত্ব চায়", [r("Natrum mur", 4), r("Ignatia", 4), r("Sepia", 3), r("Aurum", 3)]),
  E("মন", "সঙ্গ চায়", [r("Arsenicum", 4), r("Phosphorus", 4), r("Stramonium", 3), r("Pulsatilla", 3), r("Kali carb", 3)]),
  E("মন", "কান্না — সহজে", [r("Pulsatilla", 4), r("Natrum mur", 3), r("Sepia", 3), r("Ignatia", 3), r("Phosphoric acid", 3)]),
  E("মন", "কান্না — সান্ত্বনায় বাড়ে", [r("Natrum mur", 4), r("Silicea", 3), r("Sepia", 3)]),
  E("মন", "কান্না — সান্ত্বনায় উপশম", [r("Pulsatilla", 4), r("Phosphorus", 3), r("Sepia", 2)]),
  E("মন", "হাসি — অনিয়ন্ত্রিত", [r("Hyoscyamus", 4), r("Croc sat", 4), r("Stramonium", 3), r("Cannabis ind", 3)]),
  E("মন", "স্মৃতি — দুর্বল", [r("Anacardium", 4), r("Baryta carb", 4), r("Lycopodium", 3), r("Phosphoric acid", 3), r("Silicea", 3)]),
  E("মন", "স্মৃতি — নাম মনে থাকে না", [r("Anacardium", 4), r("Lycopodium", 4), r("Medorrhinum", 3)]),
  E("মন", "মনোযোগ — অভাব (ADHD)", [r("Tuberculinum", 4), r("Tarentula", 4), r("Stramonium", 3), r("Hyoscyamus", 3)]),
  E("মন", "ঘৃণা — জীবনের", [r("Aurum", 4), r("Natrum sulph", 4), r("Nux vomica", 3), r("Psorinum", 3)]),
  E("মন", "আত্মহত্যার প্রবণতা", [r("Aurum", 4), r("Natrum sulph", 4), r("Naja", 3), r("Hepar", 3)]),
  E("মন", "ঈর্ষা", [r("Lachesis", 4), r("Hyoscyamus", 4), r("Apis", 3), r("Nux vomica", 3)]),
  E("মন", "অহংকার", [r("Lycopodium", 4), r("Platina", 4), r("Sulphur", 3), r("Palladium", 3)]),
  E("মন", "সন্দেহপ্রবণতা", [r("Lachesis", 4), r("Hyoscyamus", 3), r("Cannabis ind", 3), r("Anacardium", 3)]),
  E("মন", "বিভ্রম (Delusion) — তাড়িত হচ্ছে", [r("Lachesis", 4), r("Hyoscyamus", 4), r("Stramonium", 3), r("Anacardium", 3)]),
  E("মন", "বিভ্রম — দুজন ব্যক্তিত্ব", [r("Anacardium", 4), r("Thuja", 3), r("Cannabis ind", 3)]),

  // ───── মাথা (Head) — বিস্তৃত সাব-রুব্রিক ─────
  E("মাথা", "মাথাব্যথা — শঙ্খদ্বয়ে (Temples)", [r("Belladonna", 4), r("China", 3), r("Sanguinaria", 3), r("Spigelia", 3)]),
  E("মাথা", "মাথাব্যথা — চোখের পেছনে", [r("Spigelia", 4), r("Gelsemium", 4), r("Onosmodium", 3), r("Paris quad", 3)]),
  E("মাথা", "মাথাব্যথা — চাপ দিলে উপশম", [r("Bryonia", 4), r("Argentum nit", 3), r("Pulsatilla", 3), r("Apis", 2)]),
  E("মাথা", "মাথাব্যথা — শক্ত বাঁধনে উপশম", [r("Argentum nit", 4), r("Pulsatilla", 3), r("Silicea", 3), r("Carbo veg", 2)]),
  E("মাথা", "মাথাব্যথা — উষ্ণতায় উপশম", [r("Silicea", 4), r("Magnesia mur", 3), r("Rhus tox", 3), r("Hepar", 3)]),
  E("মাথা", "মাথাব্যথা — ঠান্ডায় উপশম", [r("Pulsatilla", 4), r("Apis", 3), r("Argentum nit", 3), r("Glonoine", 3)]),
  E("মাথা", "মাথাব্যথা — শব্দে বাড়ে", [r("Belladonna", 4), r("Nux vomica", 4), r("Theridion", 4), r("Natrum carb", 3)]),
  E("মাথা", "মাথাব্যথা — আলোতে বাড়ে", [r("Belladonna", 4), r("Nux vomica", 3), r("Sanguinaria", 3), r("Phosphorus", 3)]),
  E("মাথা", "মাথাব্যথা — কাশিতে বাড়ে", [r("Bryonia", 4), r("Capsicum", 3), r("Natrum mur", 3), r("Sulphur", 3)]),
  E("মাথা", "মাথাব্যথা — চা/কফি পান কমালে", [r("Nux vomica", 4), r("Glonoine", 3), r("Coffea", 3)]),
  E("মাথা", "মাথাব্যথা — স্কুল বা পড়াশোনায়", [r("Calcarea phos", 4), r("Natrum mur", 4), r("Phosphoric acid", 3), r("Picric acid", 3)]),
  E("মাথা", "চুল পড়া — স্ত্রীলোকদের", [r("Sepia", 4), r("Natrum mur", 4), r("Lycopodium", 3), r("Phosphorus", 3)]),
  E("মাথা", "চুল পড়া — দাড়ির", [r("Phosphoric acid", 3), r("Selenium", 3), r("Graphites", 3)]),
  E("মাথা", "মাথার তালু গরম", [r("Belladonna", 4), r("Sulphur", 4), r("Calcarea", 3), r("Pulsatilla", 3)]),
  E("মাথা", "মাথার তালু ঘাম", [r("Calcarea", 4), r("Silicea", 4), r("Sanicula", 3), r("Mercurius", 3)]),
  E("মাথা", "মাথা — খুসকি", [r("Sulphur", 4), r("Thuja", 3), r("Arsenicum", 3), r("Graphites", 3), r("Natrum mur", 3)]),

  // ───── চক্ষু (Eye) — অতিরিক্ত ─────
  E("চক্ষু", "চোখ চুলকানি", [r("Pulsatilla", 4), r("Sulphur", 3), r("Apis", 3), r("Euphrasia", 3)]),
  E("চক্ষু", "চোখ থেকে পানি — জ্বালাকর", [r("Euphrasia", 4), r("Arsenicum", 3), r("Allium cepa", 3)]),
  E("চক্ষু", "চোখ থেকে পানি — অজ্বালাকর", [r("Allium cepa", 4), r("Pulsatilla", 3), r("Euphrasia", 2)]),
  E("চক্ষু", "চোখের পাতা — আঠালো (সকালে)", [r("Pulsatilla", 4), r("Graphites", 4), r("Argentum nit", 3), r("Mercurius", 3)]),
  E("চক্ষু", "চোখে আঞ্জনি (Stye)", [r("Pulsatilla", 4), r("Staphysagria", 4), r("Hepar", 3), r("Graphites", 3)]),
  E("চক্ষু", "ছানি (Cataract)", [r("Calcarea fl", 4), r("Silicea", 3), r("Causticum", 3), r("Phosphorus", 3)]),
  E("চক্ষু", "দৃষ্টি দুর্বলতা — পড়ার সময়", [r("Ruta", 4), r("Natrum mur", 3), r("Lycopodium", 3), r("Phosphorus", 3)]),
  E("চক্ষু", "চোখ — দ্বৈত দৃষ্টি (Diplopia)", [r("Gelsemium", 4), r("Cyclamen", 3), r("Causticum", 3), r("Stramonium", 3)]),
  E("চক্ষু", "চোখ — আলোক সংবেদনশীলতা", [r("Belladonna", 4), r("Conium", 4), r("Euphrasia", 3), r("Natrum mur", 3)]),

  // ───── কর্ণ (Ear) — অতিরিক্ত ─────
  E("কর্ণ", "কান ব্যথা — শিশুদের", [r("Chamomilla", 4), r("Pulsatilla", 4), r("Belladonna", 4), r("Aconite", 3)]),
  E("কর্ণ", "কান থেকে পুঁজ", [r("Hepar", 4), r("Silicea", 4), r("Mercurius", 3), r("Calcarea", 3), r("Psorinum", 3)]),
  E("কর্ণ", "কান — চুলকানি", [r("Sulphur", 4), r("Tellurium", 3), r("Silicea", 3), r("Mercurius", 3)]),
  E("কর্ণ", "শ্রবণশক্তি কমে যাওয়া", [r("Causticum", 4), r("Pulsatilla", 3), r("Phosphorus", 3), r("Silicea", 3)]),
  E("কর্ণ", "কানে শব্দ (Tinnitus)", [r("China", 4), r("Salicylic acid", 4), r("Chenopodium", 3), r("Natrum sal", 3)]),

  // ───── নাক (Nose) — অতিরিক্ত ─────
  E("নাক", "সর্দি — পানির মতো", [r("Allium cepa", 4), r("Arsenicum", 3), r("Natrum mur", 3), r("Aconite", 3)]),
  E("নাক", "সর্দি — ঘন হলুদ-সবুজ", [r("Pulsatilla", 4), r("Kali bich", 4), r("Hydrastis", 3)]),
  E("নাক", "নাক বন্ধ — রাতে", [r("Nux vomica", 4), r("Ammon carb", 4), r("Sambucus", 3), r("Lycopodium", 3)]),
  E("নাক", "নাক থেকে রক্ত (Epistaxis)", [r("Phosphorus", 4), r("Hamamelis", 3), r("Melilotus", 3), r("Bryonia", 3)]),
  E("নাক", "হাঁচি — অনবরত", [r("Sabadilla", 4), r("Natrum mur", 3), r("Arsenicum", 3), r("Allium cepa", 3)]),
  E("নাক", "গন্ধশক্তি — হ্রাস/লোপ", [r("Pulsatilla", 4), r("Natrum mur", 3), r("Sepia", 3), r("Silicea", 3)]),
  E("নাক", "ঘ্রাণ — দুর্গন্ধ মনে হয়", [r("Pulsatilla", 4), r("Aurum", 3), r("Anacardium", 3), r("Sulphur", 3)]),
  E("নাক", "অ্যালার্জিক রাইনাইটিস", [r("Natrum mur", 4), r("Arsenicum", 3), r("Sabadilla", 3), r("Arundo", 3)]),

  // ───── মুখমন্ডল (Face) — অতিরিক্ত ─────
  E("মুখমন্ডল", "মুখ — ফ্যাকাশে", [r("Ferrum", 4), r("China", 3), r("Natrum mur", 3), r("Calcarea", 3)]),
  E("মুখমন্ডল", "মুখ — লাল-গরম", [r("Belladonna", 4), r("Aconite", 4), r("Glonoine", 3), r("Ferrum phos", 3)]),
  E("মুখমন্ডল", "ব্রণ — মাসিকের আগে", [r("Pulsatilla", 4), r("Sepia", 3), r("Calcarea", 3), r("Kali brom", 3)]),
  E("মুখমন্ডল", "ব্রণ — বয়ঃসন্ধিকালে", [r("Sulphur", 4), r("Calcarea", 3), r("Hepar", 3), r("Pulsatilla", 3)]),
  E("মুখমন্ডল", "ঠোঁট — ফাটা", [r("Natrum mur", 4), r("Bryonia", 3), r("Arum tri", 3), r("Petroleum", 3)]),
  E("মুখমন্ডল", "ট্রাইজেমিনাল নিউরালজিয়া", [r("Spigelia", 4), r("Magnesia phos", 4), r("Verbascum", 3), r("Belladonna", 3)]),

  // ───── মুখ ও জিহ্বা (Mouth) — অতিরিক্ত ─────
  E("মুখ", "মুখে ঘা (Aphthae)", [r("Borax", 4), r("Mercurius", 4), r("Nitric acid", 3), r("Sulphuric acid", 3)]),
  E("মুখ", "জিহ্বা — সাদা পরত", [r("Antim crud", 4), r("Mercurius", 3), r("Pulsatilla", 3), r("Bryonia", 3)]),
  E("মুখ", "জিহ্বা — মানচিত্রের মতো", [r("Natrum mur", 4), r("Lachesis", 3), r("Mercurius", 3), r("Taraxacum", 3)]),
  E("মুখ", "জিহ্বা — কাঁপে", [r("Lachesis", 4), r("Gelsemium", 3), r("Hyoscyamus", 3), r("Plumbum", 3)]),
  E("মুখ", "মুখে দুর্গন্ধ", [r("Mercurius", 4), r("Aurum", 3), r("Kali phos", 3), r("Pyrogenium", 3)]),
  E("মুখ", "লালাস্রাব — অতিরিক্ত", [r("Mercurius", 4), r("Iodum", 3), r("Pulsatilla", 3), r("Lyssin", 3)]),
  E("মুখ", "মুখ — শুষ্কতা", [r("Bryonia", 4), r("Belladonna", 3), r("Natrum mur", 3), r("Nux moschata", 3)]),
  E("মুখ", "স্বাদ — তিক্ত", [r("Bryonia", 4), r("Nux vomica", 3), r("Chamomilla", 3), r("Pulsatilla", 3)]),
  E("মুখ", "স্বাদ — ধাতব", [r("Mercurius", 4), r("Cuprum", 3), r("Rhus tox", 3)]),

  // ───── দাঁত (Teeth) — অতিরিক্ত ─────
  E("দাঁত", "দাঁত ব্যথা — ঠান্ডা পানিতে উপশম", [r("Coffea", 4), r("Pulsatilla", 4), r("Bismuth", 3), r("Natrum mur", 3)]),
  E("দাঁত", "দাঁত ব্যথা — গরমে বাড়ে", [r("Chamomilla", 4), r("Pulsatilla", 3), r("Coffea", 3)]),
  E("দাঁত", "দাঁত — কামড়ানো (ঘুমের সময়)", [r("Cina", 4), r("Belladonna", 3), r("Podophyllum", 3), r("Tuberculinum", 3)]),
  E("দাঁত", "মাড়ি — রক্তপাত", [r("Mercurius", 4), r("Phosphorus", 3), r("Carbo veg", 3), r("Kreosote", 3)]),
  E("দাঁত", "দাঁত — ক্ষয় (Caries)", [r("Staphysagria", 4), r("Kreosote", 4), r("Mercurius", 3), r("Calcarea phos", 3)]),

  // ───── গলা (Throat) — অতিরিক্ত ─────
  E("গলা", "গলা ব্যথা — গিলতে উপশম", [r("Ignatia", 4), r("Spongia", 3), r("Lac caninum", 3)]),
  E("গলা", "গলা ব্যথা — খালি গিলতে বাড়ে", [r("Lachesis", 4), r("Belladonna", 3), r("Hepar", 3)]),
  E("গলা", "গলা — ডান দিক থেকে শুরু", [r("Lycopodium", 4), r("Mercurius prot", 3), r("Belladonna", 3)]),
  E("গলা", "গলা — বাম দিক থেকে শুরু", [r("Lachesis", 4), r("Lac caninum", 4), r("Sabadilla", 3)]),
  E("গলা", "টনসিল ফোলা — পুঁজযুক্ত", [r("Hepar", 4), r("Silicea", 4), r("Mercurius iod fl", 3), r("Baryta carb", 3)]),
  E("গলা", "গলায় — কাঁটাবেধার অনুভূতি", [r("Hepar", 4), r("Argentum nit", 4), r("Nitric acid", 3), r("Apis", 3)]),
  E("গলা", "গলায় — দলা/পিন্ডের অনুভূতি", [r("Ignatia", 4), r("Lachesis", 4), r("Asafoetida", 3), r("Natrum mur", 3)]),
  E("গলা", "স্বরভঙ্গ — অতিরিক্ত কথা বলায়", [r("Argentum met", 4), r("Arum tri", 3), r("Phosphorus", 3), r("Causticum", 3)]),

  // ───── পাকস্থলী (Stomach) — অতিরিক্ত ─────
  E("পাকস্থলী", "ক্ষুধা — অতিরিক্ত", [r("Iodum", 4), r("Lycopodium", 3), r("Phosphorus", 3), r("Tuberculinum", 3)]),
  E("পাকস্থলী", "ক্ষুধা — হীন/নেই", [r("China", 4), r("Natrum mur", 3), r("Ignatia", 3), r("Cocculus", 3)]),
  E("পাকস্থলী", "তৃষ্ণা — অধিক ঠান্ডা পানির", [r("Phosphorus", 4), r("Bryonia", 4), r("Arsenicum", 3), r("Veratrum", 3)]),
  E("পাকস্থলী", "তৃষ্ণা — কম, শুষ্ক মুখে", [r("Pulsatilla", 4), r("Nux moschata", 3), r("Apis", 3)]),
  E("পাকস্থলী", "বমি — খাওয়ার পরই", [r("Ferrum", 4), r("Bryonia", 3), r("Phosphorus", 3), r("Nux vomica", 3)]),
  E("পাকস্থলী", "বমি — পানি পান করার পর", [r("Phosphorus", 4), r("Arsenicum", 3), r("Bismuth", 3), r("Veratrum", 3)]),
  E("পাকস্থলী", "বমি — গর্ভাবস্থায়", [r("Sepia", 4), r("Ipecac", 4), r("Symphoricarpus", 4), r("Tabacum", 3), r("Lac def", 3)]),
  E("পাকস্থলী", "আকাঙ্ক্ষা — মিষ্টির", [r("Sulphur", 4), r("Argentum nit", 4), r("Lycopodium", 3), r("China", 3)]),
  E("পাকস্থলী", "আকাঙ্ক্ষা — লবণের", [r("Natrum mur", 4), r("Phosphorus", 3), r("Carbo veg", 3), r("Calcarea", 3)]),
  E("পাকস্থলী", "আকাঙ্ক্ষা — টক/তেঁতুলের", [r("Hepar", 4), r("Antim crud", 3), r("Veratrum", 3), r("Sepia", 3)]),
  E("পাকস্থলী", "আকাঙ্ক্ষা — ডিমের", [r("Calcarea", 4), r("Pulsatilla", 3)]),
  E("পাকস্থলী", "ঘৃণা — দুধে", [r("Aethusa", 4), r("Natrum carb", 3), r("Magnesia carb", 3), r("Sepia", 3)]),
  E("পাকস্থলী", "ঘৃণা — মাংসে", [r("Pulsatilla", 4), r("Silicea", 3), r("China", 3), r("Sulphur", 3)]),
  E("পাকস্থলী", "ঘৃণা — চর্বিযুক্ত খাবারে", [r("Pulsatilla", 4), r("Carbo veg", 3), r("Hepar", 3)]),
  E("পাকস্থলী", "অম্লত্ব (Acidity)", [r("Robinia", 4), r("Iris", 4), r("Nat phos", 3), r("Carbo veg", 3), r("Lycopodium", 3)]),
  E("পাকস্থলী", "উদ্‌গার (Belching) — তিক্ত", [r("Nux vomica", 4), r("Carbo veg", 3), r("Pulsatilla", 3)]),
  E("পাকস্থলী", "হেঁচকি (Hiccough)", [r("Magnesia phos", 4), r("Nux vomica", 3), r("Cyclamen", 3), r("Hyoscyamus", 3)]),

  // ───── উদর (Abdomen) — অতিরিক্ত ─────
  E("উদর", "পেট ব্যথা — কোলিক, দ্বিভাঁজে উপশম", [r("Colocynth", 4), r("Magnesia phos", 4), r("Chamomilla", 3), r("Dioscorea", 3)]),
  E("উদর", "পেট ব্যথা — পিছনে বাঁকালে উপশম", [r("Dioscorea", 4), r("Belladonna", 3)]),
  E("উদর", "পেট — গ্যাস/ফাঁপা", [r("Lycopodium", 4), r("Carbo veg", 4), r("China", 4), r("Argentum nit", 3)]),
  E("উদর", "যকৃৎ — ফুলে যাওয়া/ব্যথা", [r("Chelidonium", 4), r("Lycopodium", 4), r("Bryonia", 3), r("Magnesia mur", 3)]),
  E("উদর", "প্লীহা — ফুলে যাওয়া", [r("Ceanothus", 4), r("China", 3), r("Natrum mur", 3), r("Polymnia", 3)]),
  E("উদর", "অ্যাপেন্ডিসাইটিস (সহায়ক)", [r("Belladonna", 4), r("Bryonia", 3), r("Iris tenax", 3), r("Lachesis", 3)]),
  E("উদর", "নাভিতে ব্যথা", [r("Cina", 4), r("Cocculus", 3), r("Spigelia", 3), r("Nux vomica", 3)]),

  // ───── পায়ুপথ (Rectum) ও পায়খানা (Stool) — অতিরিক্ত ─────
  E("পায়ু", "কোষ্ঠকাঠিন্য — পায়খানা ত্যাগে বেগ নেই", [r("Opium", 4), r("Bryonia", 3), r("Alumina", 3), r("Hydrastis", 3)]),
  E("পায়ু", "কোষ্ঠকাঠিন্য — বৃদ্ধদের", [r("Alumina", 4), r("Bryonia", 3), r("Antim crud", 3), r("Opium", 3)]),
  E("পায়ু", "কোষ্ঠকাঠিন্য — শিশুদের", [r("Alumina", 4), r("Nux vomica", 3), r("Magnesia mur", 3), r("Bryonia", 3)]),
  E("পায়ু", "ডায়রিয়া — দুর্গন্ধযুক্ত", [r("Psorinum", 4), r("Arsenicum", 4), r("Carbo veg", 3), r("Sulphur", 3)]),
  E("পায়ু", "ডায়রিয়া — দাঁত উঠার সময়", [r("Chamomilla", 4), r("Calcarea phos", 4), r("Podophyllum", 3), r("Aethusa", 3)]),
  E("পায়ু", "ডায়রিয়া — খাওয়ার পরই", [r("Argentum nit", 4), r("China", 3), r("Crot tig", 3), r("Trombidium", 3)]),
  E("পায়ু", "ডায়রিয়া — ভোরে (৪-৫ AM)", [r("Sulphur", 4), r("Aloes", 3), r("Bryonia", 3), r("Rumex", 3)]),
  E("পায়ু", "অর্শ — রক্তপাতী", [r("Hamamelis", 4), r("Phosphorus", 3), r("Millefolium", 3), r("Nitric acid", 3)]),
  E("পায়ু", "অর্শ — অরক্তপাতী, ব্যথাযুক্ত", [r("Aesculus", 4), r("Collinsonia", 4), r("Aloes", 3), r("Nux vomica", 3)]),
  E("পায়ু", "ফিসার (Fissure)", [r("Ratanhia", 4), r("Nitric acid", 4), r("Graphites", 3), r("Paeonia", 3)]),
  E("পায়ু", "মলদ্বারে চুলকানি", [r("Cina", 4), r("Teucrium", 4), r("Spigelia", 3), r("Sulphur", 3)]),

  // ───── মূত্রসংস্থান (Urinary) — অতিরিক্ত ─────
  E("মূত্র", "মূত্রকৃচ্ছ্রতা — জ্বালাকর", [r("Cantharis", 4), r("Apis", 4), r("Mercurius cor", 3), r("Sarsaparilla", 3)]),
  E("মূত্র", "মূত্র — ঘন ঘন রাতে (Nocturia)", [r("Kreosote", 4), r("Causticum", 3), r("Lycopodium", 3), r("Sulphur", 3)]),
  E("মূত্র", "মূত্র — অসাড়, শিশু (Enuresis)", [r("Causticum", 4), r("Kreosote", 4), r("Equisetum", 3), r("Sepia", 3), r("Belladonna", 3)]),
  E("মূত্র", "মূত্র — পাথুরি", [r("Berberis", 4), r("Lycopodium", 4), r("Sarsaparilla", 3), r("Ocimum", 3)]),
  E("মূত্র", "মূত্রে রক্ত", [r("Cantharis", 4), r("Terebinth", 4), r("Mercurius cor", 3), r("Hamamelis", 3)]),
  E("মূত্র", "প্রোস্টেট — বর্ধিত", [r("Sabal serr", 4), r("Conium", 3), r("Baryta carb", 3), r("Thuja", 3)]),

  // ───── পুরুষ (Male) — অতিরিক্ত ─────
  E("পুরুষ", "শুক্রপাত — অকাল", [r("Lycopodium", 4), r("Selenium", 4), r("Phosphoric acid", 3), r("Caladium", 3)]),
  E("পুরুষ", "ধ্বজভঙ্গ (Impotence)", [r("Agnus cast", 4), r("Lycopodium", 4), r("Caladium", 3), r("Selenium", 3), r("Phosphoric acid", 3)]),
  E("পুরুষ", "স্বপ্নদোষ — ঘন ঘন", [r("Conium", 4), r("Phosphoric acid", 3), r("Selenium", 3), r("Staphysagria", 3)]),
  E("পুরুষ", "অণ্ডকোষ — ফোলা/ব্যথা", [r("Pulsatilla", 4), r("Clematis", 4), r("Rhododendron", 3), r("Aurum", 3)]),
  E("পুরুষ", "হাইড্রোসিল", [r("Rhododendron", 4), r("Pulsatilla", 3), r("Apis", 3), r("Silicea", 3)]),

  // ───── স্ত্রী (Female) — অতিরিক্ত ─────
  E("স্ত্রী", "মাসিক — দেরিতে/বিলম্বিত", [r("Pulsatilla", 4), r("Kali carb", 3), r("Conium", 3), r("Senecio", 3)]),
  E("স্ত্রী", "মাসিক — অকালে/আগে", [r("Calcarea", 4), r("Belladonna", 3), r("Sabina", 3), r("Nux vomica", 3)]),
  E("স্ত্রী", "মাসিক — অত্যধিক রক্তস্রাব", [r("Sabina", 4), r("Calcarea", 4), r("Phosphorus", 3), r("Trillium", 3)]),
  E("স্ত্রী", "মাসিক — অল্প/কম", [r("Pulsatilla", 4), r("Natrum mur", 3), r("Sepia", 3), r("Graphites", 3)]),
  E("স্ত্রী", "মাসিক — কষ্টদায়ক (Dysmenorrhoea)", [r("Magnesia phos", 4), r("Colocynth", 4), r("Chamomilla", 3), r("Pulsatilla", 3), r("Caulophyllum", 3)]),
  E("স্ত্রী", "শ্বেতপ্রদর — গাঢ় হলুদ", [r("Sepia", 4), r("Hydrastis", 4), r("Kreosote", 3), r("Alumina", 3)]),
  E("স্ত্রী", "শ্বেতপ্রদর — দুধের মতো", [r("Calcarea", 4), r("Pulsatilla", 3), r("Sepia", 3)]),
  E("স্ত্রী", "শ্বেতপ্রদর — দুর্গন্ধযুক্ত, ক্ষতকর", [r("Kreosote", 4), r("Mercurius", 3), r("Nitric acid", 3)]),
  E("স্ত্রী", "মেনোপজ — হট ফ্ল্যাশ", [r("Lachesis", 4), r("Sepia", 4), r("Sulphur", 3), r("Sanguinaria", 3), r("Glonoine", 3)]),
  E("স্ত্রী", "বন্ধ্যাত্ব — সহায়ক", [r("Sepia", 4), r("Natrum mur", 3), r("Aurum mur nat", 3), r("Borax", 3)]),
  E("স্ত্রী", "জরায়ু — স্থানচ্যুতি (Prolapse)", [r("Sepia", 4), r("Lilium tig", 4), r("Belladonna", 3), r("Helonias", 3)]),
  E("স্ত্রী", "স্তন — দুধ কম/শুকিয়ে যাওয়া", [r("Asafoetida", 4), r("Lac def", 4), r("Pulsatilla", 3), r("Urtica", 3)]),
  E("স্ত্রী", "স্তন — দুধ অতিরিক্ত", [r("Calcarea", 4), r("Phytolacca", 3), r("Borax", 3)]),

  // ───── স্বরযন্ত্র ও শ্বাস (Larynx & Respiration) — অতিরিক্ত ─────
  E("শ্বাস", "কাশি — শুকনো, রাতে", [r("Hyoscyamus", 4), r("Drosera", 4), r("Conium", 3), r("Rumex", 3)]),
  E("শ্বাস", "কাশি — সবুজ কফ", [r("Pulsatilla", 4), r("Stannum", 3), r("Lycopodium", 3), r("Carbo veg", 3)]),
  E("শ্বাস", "কাশি — হাম-হুপিং (Whooping)", [r("Drosera", 4), r("Cuprum", 4), r("Coccus cacti", 4), r("Corallium", 3)]),
  E("শ্বাস", "শ্বাসকষ্ট — শুয়ে বাড়ে", [r("Arsenicum", 4), r("Spongia", 3), r("Ammon carb", 3), r("Lachesis", 3)]),
  E("শ্বাস", "হাঁপানি — বৃষ্টিতে বাড়ে", [r("Natrum sulph", 4), r("Dulcamara", 3), r("Rhus tox", 3)]),
  E("শ্বাস", "হাঁপানি — ৩ AM-এ বাড়ে", [r("Kali carb", 4), r("Arsenicum", 3), r("Sambucus", 3)]),
  E("শ্বাস", "হাঁপানি — শিশুদের", [r("Natrum sulph", 4), r("Sambucus", 4), r("Ipecac", 3), r("Chamomilla", 3)]),

  // ───── হৃৎপিণ্ড (Heart) — অতিরিক্ত ─────
  E("হৃৎপিণ্ড", "ধড়ফড়ানি — সামান্য চলায়", [r("Spigelia", 4), r("Iberis", 3), r("Digitalis", 3), r("Cactus", 3)]),
  E("হৃৎপিণ্ড", "বাম হাতে ব্যথা ছড়ায়", [r("Latrodectus", 4), r("Cactus", 4), r("Naja", 3), r("Kalmia", 3)]),
  E("হৃৎপিণ্ড", "হৃৎপিণ্ড — দম বন্ধের অনুভূতি", [r("Cactus", 4), r("Lachesis", 3), r("Aurum", 3), r("Naja", 3)]),
  E("হৃৎপিণ্ড", "উচ্চ রক্তচাপ", [r("Aurum", 4), r("Glonoine", 4), r("Lachesis", 3), r("Baryta mur", 3), r("Nat mur", 3)]),
  E("হৃৎপিণ্ড", "নিম্ন রক্তচাপ", [r("Veratrum", 4), r("Carbo veg", 4), r("China", 3), r("Adrenaline", 3)]),

  // ───── পিঠ (Back) — অতিরিক্ত ─────
  E("পিঠ", "কোমর ব্যথা — উঠতে কষ্ট", [r("Rhus tox", 4), r("Bryonia", 3), r("Causticum", 3), r("Anacardium", 3)]),
  E("পিঠ", "কোমর ব্যথা — সায়াটিকা (ডান)", [r("Magnesia phos", 4), r("Colocynth", 3), r("Ammonium mur", 3)]),
  E("পিঠ", "কোমর ব্যথা — সায়াটিকা (বাম)", [r("Colocynth", 4), r("Lachesis", 3), r("Bryonia", 3)]),
  E("পিঠ", "ঘাড় শক্ত (Stiff neck)", [r("Rhus tox", 4), r("Bryonia", 3), r("Causticum", 3), r("Lachnanthes", 3)]),

  // ───── অঙ্গপ্রত্যঙ্গ (Extremities) — অতিরিক্ত ─────
  E("অঙ্গপ্রত্যঙ্গ", "বাত — গাঁটে গাঁটে ব্যথা", [r("Rhus tox", 4), r("Bryonia", 4), r("Colchicum", 4), r("Caulophyllum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "গাউট — পায়ের বুড়ো আঙ্গুলে", [r("Colchicum", 4), r("Benzoic acid", 4), r("Ledum", 3), r("Urtica", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পায়ের তালু গরম", [r("Sulphur", 4), r("Pulsatilla", 3), r("Sanguinaria", 3), r("Medorrhinum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ে অতিরিক্ত ঘাম — দুর্গন্ধ", [r("Silicea", 4), r("Baryta carb", 3), r("Psorinum", 3), r("Graphites", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত-পা — ঠান্ডা", [r("Calcarea", 4), r("Silicea", 3), r("Sepia", 3), r("Veratrum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ে ক্র্যাম্প — রাতে", [r("Cuprum", 4), r("Calcarea", 3), r("Magnesia phos", 3), r("Veratrum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "নখ — ভঙ্গুর/বিকৃত", [r("Silicea", 4), r("Antim crud", 3), r("Thuja", 3), r("Graphites", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "Restless legs syndrome", [r("Zincum", 4), r("Tarentula", 3), r("Causticum", 3), r("Rhus tox", 3)]),

  // ───── নিদ্রা (Sleep) — অতিরিক্ত ─────
  E("নিদ্রা", "অনিদ্রা — চিন্তায়", [r("Coffea", 4), r("Nux vomica", 4), r("Kali phos", 3), r("Ambra", 3)]),
  E("নিদ্রা", "অনিদ্রা — ৩ AM-এ জাগে", [r("Kali carb", 4), r("Nux vomica", 3), r("Sulphur", 3)]),
  E("নিদ্রা", "ঘুমের মধ্যে কথা বলা", [r("Belladonna", 4), r("Lachesis", 3), r("Sulphur", 3)]),
  E("নিদ্রা", "দুঃস্বপ্ন", [r("Aconite", 4), r("Stramonium", 4), r("Belladonna", 3), r("Carbo veg", 3)]),
  E("নিদ্রা", "ঘুমে হাঁটে (Somnambulism)", [r("Kali brom", 4), r("Silicea", 3), r("Phosphorus", 3), r("Natrum mur", 3)]),
  E("নিদ্রা", "নাক ডাকা", [r("Opium", 4), r("China", 3), r("Lac caninum", 3)]),

  // ───── জ্বর (Fever) — অতিরিক্ত ─────
  E("জ্বর", "জ্বর — শীত প্রথম, তারপর তাপ, ঘাম", [r("Natrum mur", 4), r("Eupatorium perf", 4), r("China", 3), r("Sulphur", 3)]),
  E("জ্বর", "জ্বর — হাড় ভাঙ্গা ব্যথা", [r("Eupatorium perf", 4), r("Bryonia", 3), r("Pyrogenium", 3)]),
  E("জ্বর", "জ্বর — দুপুর/বিকাল ৩ টায়", [r("Apis", 4), r("Belladonna", 3), r("Thuja", 3)]),
  E("জ্বর", "জ্বর — রাতে ঘাম, দুর্বলতা", [r("China", 4), r("Phosphoric acid", 4), r("Tuberculinum", 3), r("Silicea", 3)]),
  E("জ্বর", "ম্যালেরিয়া — চক্রাকার", [r("China", 4), r("Natrum mur", 3), r("Chininum sulph", 4), r("Cedron", 3)]),
  E("জ্বর", "টাইফয়েড (সহায়ক)", [r("Baptisia", 4), r("Pyrogenium", 4), r("Arsenicum", 3), r("Rhus tox", 3)]),
  E("জ্বর", "ডেঙ্গু (সহায়ক)", [r("Eupatorium perf", 4), r("Rhus tox", 3), r("Gelsemium", 3), r("Bryonia", 3)]),

  // ───── চর্ম (Skin) — অতিরিক্ত ─────
  E("চর্ম", "চর্ম — শুষ্ক, খসখসে", [r("Arsenicum", 4), r("Petroleum", 4), r("Sulphur", 3), r("Alumina", 3)]),
  E("চর্ম", "ভিটিলিগো (Leucoderma)", [r("Arsenicum sulph fl", 4), r("Sepia", 3), r("Silicea", 3), r("Calcarea", 3)]),
  E("চর্ম", "মেছতা/Chloasma", [r("Sepia", 4), r("Lycopodium", 3), r("Sulphur", 3), r("Curare", 3)]),
  E("চর্ম", "ফোস্কা — পানিযুক্ত", [r("Rhus tox", 4), r("Cantharis", 4), r("Anthracinum", 3)]),
  E("চর্ম", "চামড়া পুড়ে যাওয়া", [r("Cantharis", 4), r("Causticum", 4), r("Urtica", 3), r("Calendula", 3)]),
  E("চর্ম", "কেলয়েড", [r("Graphites", 4), r("Silicea", 3), r("Fluoric acid", 3), r("Causticum", 3)]),

  // ───── সাধারণ (Generals) — অতিরিক্ত ─────
  E("সাধারণ", "ঋতু — বর্ষায় বাড়ে", [r("Natrum sulph", 4), r("Dulcamara", 4), r("Rhus tox", 3), r("Calcarea", 3)]),
  E("সাধারণ", "ঋতু — গ্রীষ্মে বাড়ে", [r("Antim crud", 4), r("Bryonia", 3), r("Natrum carb", 3), r("Selenium", 3)]),
  E("সাধারণ", "ঋতু — শীতে বাড়ে", [r("Aconite", 4), r("Causticum", 3), r("Hepar", 3), r("Nux vomica", 3)]),
  E("সাধারণ", "চা-কফিতে অসহ্য", [r("Nux vomica", 4), r("Chamomilla", 3), r("Ignatia", 3)]),
  E("সাধারণ", "টিকা/ভ্যাকসিনের পার্শ্বপ্রতিক্রিয়া", [r("Thuja", 4), r("Silicea", 4), r("Sulphur", 3), r("Malandrinum", 3)]),
  E("সাধারণ", "নিরাময়ের অভাব — ক্রনিক রোগ", [r("Psorinum", 4), r("Sulphur", 3), r("Tuberculinum", 3), r("Carcinosin", 3)]),
  E("সাধারণ", "ওজন কমে যাওয়া — খাওয়া সত্ত্বেও", [r("Iodum", 4), r("Natrum mur", 3), r("Tuberculinum", 3), r("Abrotanum", 3)]),
  E("সাধারণ", "স্থূলতা (Obesity)", [r("Calcarea", 4), r("Antim crud", 3), r("Graphites", 3), r("Phytolacca berry", 3)]),
  E("সাধারণ", "ডায়াবেটিস — সহায়ক", [r("Syzygium", 4), r("Uranium nit", 4), r("Phosphoric acid", 3), r("Lycopodium", 3)]),
  E("সাধারণ", "থাইরয়েড — হাইপো", [r("Calcarea", 4), r("Iodum", 3), r("Thyroidinum", 3), r("Graphites", 3)]),
  E("সাধারণ", "থাইরয়েড — হাইপার", [r("Iodum", 4), r("Lycopus", 4), r("Natrum mur", 3), r("Thyroidinum", 3)]),
  E("সাধারণ", "অ্যানিমিয়া", [r("Ferrum met", 4), r("China", 4), r("Natrum mur", 3), r("Picric acid", 3)]),
  E("সাধারণ", "এলার্জি — খাদ্যজনিত", [r("Sulphur", 4), r("Lycopodium", 3), r("Carbo veg", 3), r("Natrum carb", 3)]),

  // ───── শিশু (Children) — অতিরিক্ত ─────
  E("শিশু", "শিশু — দুধ বমি করে", [r("Aethusa", 4), r("Silicea", 3), r("Magnesia carb", 3), r("Calcarea", 3)]),
  E("শিশু", "শিশু — কোলে নিলে শান্ত", [r("Chamomilla", 4), r("Pulsatilla", 3)]),
  E("শিশু", "শিশু — ঘুমের সময় চমকে ওঠে", [r("Belladonna", 4), r("Apis", 3), r("Stramonium", 3), r("Cina", 3)]),
  E("শিশু", "শিশু — দেরিতে হাঁটা/দাঁড়ানো শেখা", [r("Calcarea", 4), r("Silicea", 4), r("Calcarea phos", 3), r("Baryta carb", 3)]),
  E("শিশু", "অটিজম স্পেকট্রাম — সহায়ক", [r("Carcinosin", 4), r("Tuberculinum", 3), r("Stramonium", 3), r("Baryta carb", 3)]),

  // ══════════════ অতিরিক্ত সম্প্রসারণ — Extended Rubrics ══════════════

  // ───── মন (Mind) — অতিরিক্ত ─────
  E("মন", "আত্মহত্যা প্রবণতা", [r("Aurum", 4), r("Natrum sulph", 4), r("Naja", 3), r("Psorinum", 3), r("Nux vomica", 2)]),
  E("মন", "আত্মহত্যা — জানালা/উচ্চতা থেকে লাফাতে চায়", [r("Aurum", 4), r("Argentum nit", 3), r("Naja", 3)]),
  E("মন", "হতাশা — গভীর", [r("Aurum", 4), r("Psorinum", 4), r("Natrum mur", 3), r("Sepia", 3), r("Ignatia", 3)]),
  E("মন", "হতাশা — মেঘলা/বৃষ্টির আবহাওয়ায়", [r("Natrum sulph", 4), r("Rhodo", 3), r("Dulcamara", 3)]),
  E("মন", "ভ্রম — দৃষ্টি", [r("Belladonna", 4), r("Stramonium", 4), r("Hyoscyamus", 4), r("Cannabis indica", 3)]),
  E("মন", "প্রলাপ — জ্বরে", [r("Belladonna", 4), r("Stramonium", 4), r("Hyoscyamus", 4), r("Rhus tox", 3), r("Bryonia", 3)]),
  E("মন", "প্রলাপ — হিংস্র", [r("Stramonium", 4), r("Hyoscyamus", 4), r("Belladonna", 3), r("Veratrum alb", 3)]),
  E("মন", "ঘুমের সময় কথা বলা", [r("Belladonna", 3), r("Bryonia", 3), r("Rhus tox", 3), r("Hyoscyamus", 3)]),
  E("মন", "মানসিক পরিশ্রমে অবসন্ন", [r("Phosphoric acid", 4), r("Picric acid", 4), r("Silicea", 3), r("Kali phos", 3)]),
  E("মন", "অপমানে অসুস্থ", [r("Staphysagria", 4), r("Colocynth", 3), r("Ignatia", 3), r("Natrum mur", 2)]),
  E("মন", "প্রেমে ব্যর্থতা থেকে অসুস্থতা", [r("Ignatia", 4), r("Natrum mur", 4), r("Phosphoric acid", 3), r("Hyoscyamus", 3)]),
  E("মন", "ভীরুতা — সংকোচ", [r("Pulsatilla", 4), r("Silicea", 3), r("Baryta carb", 4), r("Lycopodium", 3)]),
  E("মন", "অহংকার", [r("Platina", 4), r("Lycopodium", 3), r("Sulphur", 3), r("Palladium", 3)]),
  E("মন", "ধর্মীয় উন্মাদনা", [r("Aurum", 3), r("Lachesis", 3), r("Veratrum alb", 4), r("Sulphur", 3)]),
  E("মন", "অভিশাপ দেয় / গালি দেয়", [r("Anacardium", 4), r("Nitric acid", 3), r("Tuberculinum", 3)]),
  E("মন", "দ্বৈত সত্তা অনুভব", [r("Anacardium", 4), r("Cannabis indica", 3), r("Thuja", 3), r("Platina", 3)]),

  // ───── মাথা (Head/Vertigo) — অতিরিক্ত ─────
  E("মাথা", "মাথা ঘোরা — শোবার সময়", [r("Conium", 4), r("Bryonia", 3), r("Rhus tox", 2)]),
  E("মাথা", "মাথা ঘোরা — উঠে দাঁড়ালে", [r("Bryonia", 4), r("Phosphorus", 3), r("Sulphur", 3), r("Pulsatilla", 3)]),
  E("মাথা", "মাথা ঘোরা — উচ্চতায়", [r("Argentum nit", 4), r("Sulphur", 3), r("Borax", 3)]),
  E("মাথা", "মাথাব্যথা — সূর্যোদয় থেকে সূর্যাস্ত", [r("Natrum mur", 4), r("Kalmia", 3), r("Glonoine", 3)]),
  E("মাথা", "মাথাব্যথা — ঋতুস্রাবকালীন", [r("Natrum mur", 4), r("Sepia", 3), r("Pulsatilla", 3), r("Lachesis", 3)]),
  E("মাথা", "মাথাব্যথা — ক্লাস্টার / একদিকে", [r("Spigelia", 4), r("Sanguinaria", 4), r("Iris vers", 3), r("Belladonna", 3)]),
  E("মাথা", "মাথাব্যথা — কফি পানে উপশম", [r("Glonoine", 3), r("Nux vomica", 3)]),
  E("মাথা", "মাথাব্যথা — চুল আঁচড়ালে বৃদ্ধি", [r("Bryonia", 3), r("Selenium", 3), r("Hepar", 3)]),
  E("মাথা", "মাথা — ঠান্ডা প্রয়োগে উপশম", [r("Aloe", 3), r("Pulsatilla", 3), r("Ledum", 3)]),
  E("মাথা", "মাথা — গরম প্রয়োগে উপশম", [r("Silicea", 4), r("Magnesia phos", 4), r("Rhus tox", 3)]),

  // ───── চোখ (Eye) — অতিরিক্ত ─────
  E("চোখ", "চোখে জ্বালা — কম্পিউটার ব্যবহারে", [r("Ruta", 4), r("Natrum mur", 3), r("Euphrasia", 3)]),
  E("চোখ", "চোখ — কনজাংটিভাইটিস", [r("Euphrasia", 4), r("Argentum nit", 4), r("Apis", 3), r("Pulsatilla", 3)]),
  E("চোখ", "চোখ — স্টাই (অঞ্জনি)", [r("Pulsatilla", 4), r("Staphysagria", 4), r("Hepar", 3), r("Silicea", 3)]),
  E("চোখ", "দৃষ্টি — দূরের ঝাপসা (মায়োপিয়া)", [r("Physostigma", 4), r("Phosphorus", 3), r("Ruta", 3), r("Viola odorata", 3)]),
  E("চোখ", "চোখ — ছানি (ক্যাটারাক্ট)", [r("Calcarea fluor", 4), r("Silicea", 3), r("Causticum", 3), r("Phosphorus", 3)]),
  E("চোখ", "চোখ — গ্লুকোমা", [r("Phosphorus", 4), r("Physostigma", 3), r("Spigelia", 3)]),

  // ───── কান (Ear) — অতিরিক্ত ─────
  E("কান", "কানে ব্যথা — বাম দিক", [r("Pulsatilla", 4), r("Chamomilla", 3), r("Mercurius", 3)]),
  E("কান", "কানে ব্যথা — ডান দিক", [r("Belladonna", 4), r("Hepar", 3), r("Lycopodium", 3)]),
  E("কান", "কান থেকে স্রাব — দুর্গন্ধযুক্ত পুঁজ", [r("Mercurius", 4), r("Hepar", 4), r("Silicea", 3), r("Psorinum", 3)]),
  E("কান", "শ্রবণশক্তি হ্রাস — সর্দি থেকে", [r("Kali mur", 4), r("Pulsatilla", 3), r("Mercurius dulcis", 3)]),
  E("কান", "কানে গুঞ্জন (টিনিটাস)", [r("China", 4), r("Salicylic acid", 4), r("Carbo veg", 3), r("Chininum sulph", 3)]),

  // ───── নাক (Nose) — অতিরিক্ত ─────
  E("নাক", "নাক বন্ধ — রাতে", [r("Nux vomica", 4), r("Ammonium carb", 4), r("Sambucus", 3), r("Lycopodium", 3)]),
  E("নাক", "নাক — পলিপ", [r("Calcarea phos", 4), r("Teucrium", 4), r("Sanguinaria", 3), r("Phosphorus", 3)]),
  E("নাক", "নাক দিয়ে রক্তপাত (এপিস্ট্যাক্সিস)", [r("Phosphorus", 4), r("Melilotus", 4), r("Ferrum phos", 3), r("China", 3), r("Ipecac", 3)]),
  E("নাক", "হাঁচি — অনবরত", [r("Sabadilla", 4), r("Arsenicum", 3), r("Nux vomica", 3), r("Natrum mur", 3)]),
  E("নাক", "এলার্জিক রাইনাইটিস — মৌসুমি", [r("Allium cepa", 4), r("Euphrasia", 4), r("Sabadilla", 4), r("Arsenicum", 3), r("Natrum mur", 3)]),
  E("নাক", "ঘ্রাণশক্তি হ্রাস", [r("Pulsatilla", 4), r("Natrum mur", 3), r("Silicea", 3), r("Sepia", 3)]),

  // ───── মুখ (Face/Mouth) — অতিরিক্ত ─────
  E("মুখ", "মুখে ব্রণ — যৌবনকালে", [r("Sulphur", 4), r("Kali brom", 4), r("Berberis aqua", 4), r("Hepar", 3), r("Natrum mur", 3)]),
  E("মুখ", "মুখে হার্পিস (ঠোঁটে ঘা)", [r("Natrum mur", 4), r("Rhus tox", 4), r("Sepia", 3), r("Hepar", 3)]),
  E("মুখ", "মুখ ফোলা — ঘুম থেকে উঠে", [r("Kali carb", 4), r("Apis", 3), r("Phosphorus", 3)]),
  E("মুখ", "জিহ্বায় সাদা আস্তরণ", [r("Antimonium crud", 4), r("Mercurius", 3), r("Pulsatilla", 3)]),
  E("মুখ", "জিহ্বায় মানচিত্রের মতো দাগ", [r("Natrum mur", 4), r("Taraxacum", 4), r("Lachesis", 3)]),
  E("মুখ", "দাঁতে ব্যথা — ঠান্ডায় বৃদ্ধি", [r("Magnesia phos", 4), r("Calcarea carb", 3), r("Mercurius", 3)]),
  E("মুখ", "দাঁতে ব্যথা — গরম পানীয়ে বৃদ্ধি", [r("Chamomilla", 4), r("Coffea", 3), r("Pulsatilla", 3)]),
  E("মুখ", "মাড়ি থেকে রক্তপাত", [r("Mercurius", 4), r("Phosphorus", 3), r("Carbo veg", 3), r("Kreosote", 3)]),

  // ───── গলা (Throat) — অতিরিক্ত ─────
  E("গলা", "গলা ব্যথা — বাম থেকে ডান", [r("Lachesis", 4), r("Lac caninum", 3), r("Sabadilla", 3)]),
  E("গলা", "গলা ব্যথা — ডান থেকে বাম", [r("Lycopodium", 4), r("Lac caninum", 3), r("Sanguinaria", 3)]),
  E("গলা", "টনসিল — বড় হয়ে আছে", [r("Baryta carb", 4), r("Calcarea", 3), r("Tuberculinum", 3), r("Hepar", 3)]),
  E("গলা", "গলায় চাকা/গাঁট অনুভূতি", [r("Ignatia", 4), r("Lachesis", 4), r("Natrum mur", 3), r("Causticum", 3)]),
  E("গলা", "স্বরভঙ্গ — গায়ক", [r("Arum triph", 4), r("Argentum met", 3), r("Causticum", 3), r("Phosphorus", 3)]),

  // ───── পাকস্থলী (Stomach) — অতিরিক্ত ─────
  E("পাকস্থলী", "অম্বল — গর্ভাবস্থায়", [r("Natrum phos", 4), r("Pulsatilla", 3), r("Nux vomica", 3)]),
  E("পাকস্থলী", "পাকস্থলীতে জ্বালা", [r("Arsenicum", 4), r("Phosphorus", 3), r("Iris vers", 3), r("Sulphuric acid", 3)]),
  E("পাকস্থলী", "বমি — গর্ভাবস্থায়", [r("Sepia", 4), r("Symphoricarpus", 4), r("Ipecac", 3), r("Lac defloratum", 3)]),
  E("পাকস্থলী", "বমি — মোশন সিকনেস", [r("Cocculus", 4), r("Tabacum", 4), r("Petroleum", 3), r("Borax", 3)]),
  E("পাকস্থলী", "তৃষ্ণাহীনতা", [r("Pulsatilla", 4), r("Apis", 3), r("Gelsemium", 3), r("Nux mosch", 3)]),
  E("পাকস্থলী", "তৃষ্ণা — প্রবল", [r("Arsenicum", 4), r("Bryonia", 4), r("Phosphorus", 3), r("Sulphur", 3)]),
  E("পাকস্থলী", "অরুচি — সাধারণ", [r("China", 3), r("Cina", 3), r("Ignatia", 3), r("Antimonium crud", 3)]),
  E("পাকস্থলী", "ক্ষুধা — অতিরিক্ত (খাওয়ার পরও)", [r("Iodum", 4), r("Cina", 3), r("Lycopodium", 3), r("Calcarea", 3)]),

  // ───── পেট (Abdomen) — অতিরিক্ত ─────
  E("পেট", "পেট ফাঁপা — খাওয়ার পরে", [r("Lycopodium", 4), r("Carbo veg", 4), r("China", 3), r("Nux vomica", 3)]),
  E("পেট", "পেটে কোলিক — শিশু", [r("Chamomilla", 4), r("Colocynth", 4), r("Magnesia phos", 4), r("Dioscorea", 3)]),
  E("পেট", "পেটে কোলিক — বাঁকা হলে উপশম", [r("Colocynth", 4), r("Magnesia phos", 4)]),
  E("পেট", "পেটে কোলিক — পেছনের দিকে বাঁকলে উপশম", [r("Dioscorea", 4)]),
  E("পেট", "যকৃৎ — বৃদ্ধি ও ব্যথা", [r("Chelidonium", 4), r("Lycopodium", 4), r("Carduus mar", 3), r("Bryonia", 3)]),
  E("পেট", "প্লীহা ব্যথা — বাম পাশে", [r("Ceanothus", 4), r("China", 3), r("Natrum mur", 3)]),
  E("পেট", "হার্নিয়া — ইনগুইনাল", [r("Nux vomica", 3), r("Lycopodium", 3), r("Calcarea", 3), r("Aurum mur natr", 3)]),

  // ───── মলদ্বার (Rectum) — অতিরিক্ত ─────
  E("মলদ্বার", "অর্শ — রক্তপাতসহ", [r("Hamamelis", 4), r("Aesculus", 4), r("Collinsonia", 4), r("Nux vomica", 3), r("Sulphur", 3)]),
  E("মলদ্বার", "অর্শ — সুঁই ফোটানোর মতো", [r("Aesculus", 4), r("Ratanhia", 3), r("Nitric acid", 3)]),
  E("মলদ্বার", "ফিশার — মলদ্বারের ফাটল", [r("Ratanhia", 4), r("Nitric acid", 4), r("Graphites", 3), r("Paeonia", 3)]),
  E("মলদ্বার", "ফিস্টুলা ইন অ্যানো", [r("Silicea", 4), r("Calcarea sulph", 3), r("Berberis", 3), r("Causticum", 3)]),
  E("মলদ্বার", "ডায়রিয়া — সকালে ঘুম ভাঙার সাথে", [r("Sulphur", 4), r("Aloe", 3), r("Rumex", 3), r("Bryonia", 3)]),
  E("মলদ্বার", "ডায়রিয়া — দাঁত ওঠার সময়", [r("Chamomilla", 4), r("Calcarea", 3), r("Podophyllum", 3), r("Aethusa", 3)]),
  E("মলদ্বার", "কোষ্ঠকাঠিন্য — ভ্রমণে", [r("Platina", 4), r("Lycopodium", 3), r("Nux vomica", 3), r("Bryonia", 3)]),
  E("মলদ্বার", "কোষ্ঠকাঠিন্য — শিশু", [r("Nux vomica", 3), r("Bryonia", 3), r("Alumina", 4), r("Silicea", 3)]),

  // ───── মূত্র (Urinary) — অতিরিক্ত ─────
  E("মূত্র", "মূত্রনালীর সংক্রমণ — তীব্র", [r("Cantharis", 4), r("Apis", 4), r("Sarsaparilla", 3), r("Berberis", 3)]),
  E("মূত্র", "মূত্রে রক্ত (হেমাচুরিয়া)", [r("Cantharis", 4), r("Terebinthina", 4), r("Hamamelis", 3), r("Berberis", 3)]),
  E("মূত্র", "মূত্রপাথর / কিডনি স্টোন", [r("Berberis", 4), r("Lycopodium", 4), r("Sarsaparilla", 3), r("Ocimum can", 3), r("Hydrangea", 3)]),
  E("মূত্র", "মূত্র ধরে রাখতে অক্ষম — হাসিতে", [r("Causticum", 4), r("Pulsatilla", 4), r("Natrum mur", 3)]),
  E("মূত্র", "মূত্র ধরে রাখতে অক্ষম — বৃদ্ধবয়সে", [r("Causticum", 4), r("Conium", 3), r("Baryta carb", 3), r("Ferrum phos", 3)]),
  E("মূত্র", "রাতে শয্যামূত্র — শিশু", [r("Equisetum", 4), r("Causticum", 4), r("Kreosote", 4), r("Sepia", 3), r("Belladonna", 3)]),

  // ───── পুরুষ যৌনাঙ্গ (Male) — অতিরিক্ত ─────
  E("পুরুষ", "যৌন দুর্বলতা — অতিরিক্ত হস্তমৈথুনে", [r("Phosphoric acid", 4), r("Staphysagria", 4), r("China", 3), r("Selenium", 3)]),
  E("পুরুষ", "অকাল বীর্যপাত", [r("Selenium", 4), r("Phosphoric acid", 3), r("Lycopodium", 3), r("Caladium", 3)]),
  E("পুরুষ", "প্রোস্টেট — বৃদ্ধি", [r("Sabal serr", 4), r("Conium", 4), r("Thuja", 3), r("Baryta carb", 3)]),
  E("পুরুষ", "হাইড্রোসিল", [r("Rhododendron", 4), r("Pulsatilla", 3), r("Clematis", 3), r("Apis", 3)]),
  E("পুরুষ", "ভ্যারিকোসিল", [r("Hamamelis", 4), r("Pulsatilla", 3), r("Aurum", 3)]),

  // ───── স্ত্রী যৌনাঙ্গ (Female) — অতিরিক্ত ─────
  E("স্ত্রী", "ঋতুস্রাব — অনিয়মিত", [r("Pulsatilla", 4), r("Sepia", 4), r("Sulphur", 3), r("Calcarea", 3)]),
  E("স্ত্রী", "ঋতুস্রাব — অতিরিক্ত রক্তপাত", [r("Sabina", 4), r("Trillium", 4), r("Ipecac", 3), r("China", 3), r("Phosphorus", 3)]),
  E("স্ত্রী", "ঋতুস্রাব — বেদনাদায়ক", [r("Magnesia phos", 4), r("Colocynth", 4), r("Belladonna", 3), r("Chamomilla", 3), r("Caulophyllum", 3)]),
  E("স্ত্রী", "ঋতুস্রাব — দেরিতে", [r("Pulsatilla", 4), r("Senecio", 3), r("Kali carb", 3), r("Conium", 3)]),
  E("স্ত্রী", "শ্বেতপ্রদর — দুর্গন্ধযুক্ত", [r("Kreosote", 4), r("Sepia", 3), r("Nitric acid", 3), r("Hydrastis", 3)]),
  E("স্ত্রী", "মেনোপজ — হট ফ্লাশ", [r("Lachesis", 4), r("Sepia", 4), r("Sulphuric acid", 3), r("Glonoine", 3), r("Sanguinaria", 3)]),
  E("স্ত্রী", "ডিম্বাশয় — সিস্ট", [r("Apis", 4), r("Lachesis", 3), r("Lycopodium", 3), r("Palladium", 3), r("Iodum", 3)]),
  E("স্ত্রী", "ফাইব্রয়েড — জরায়ুর", [r("Calcarea fluor", 4), r("Aurum mur natr", 4), r("Thlaspi", 3), r("Phosphorus", 3)]),
  E("স্ত্রী", "গর্ভস্রাব প্রবণতা", [r("Sabina", 4), r("Sepia", 3), r("Caulophyllum", 3), r("Viburnum op", 4)]),
  E("স্ত্রী", "স্তনে গাঁট/চাকা", [r("Conium", 4), r("Phytolacca", 4), r("Carbo animalis", 3), r("Bryonia", 3)]),

  // ───── শ্বাসযন্ত্র (Respiratory) — অতিরিক্ত ─────
  E("শ্বাসযন্ত্র", "হাঁপানি — শিশু", [r("Natrum sulph", 4), r("Sambucus", 4), r("Antimonium tart", 3), r("Ipecac", 3)]),
  E("শ্বাসযন্ত্র", "হাঁপানি — শুয়ে থাকলে বৃদ্ধি", [r("Arsenicum", 4), r("Kali carb", 4), r("Spongia", 3), r("Carbo veg", 3)]),
  E("শ্বাসযন্ত্র", "কাশি — শুকনো, রাতে", [r("Drosera", 4), r("Hyoscyamus", 4), r("Rumex", 3), r("Bryonia", 3)]),
  E("শ্বাসযন্ত্র", "কাশি — হুপিং কাশি", [r("Drosera", 4), r("Cuprum met", 4), r("Coccus cacti", 4), r("Corallium", 3)]),
  E("শ্বাসযন্ত্র", "কাশি — কফসহ, হলুদ", [r("Pulsatilla", 4), r("Hepar", 3), r("Kali sulph", 3)]),
  E("শ্বাসযন্ত্র", "ব্রঙ্কাইটিস — দীর্ঘস্থায়ী", [r("Antimonium tart", 4), r("Hepar", 3), r("Silicea", 3), r("Causticum", 3)]),
  E("শ্বাসযন্ত্র", "নিউমোনিয়া — প্রাথমিক স্তর", [r("Aconite", 4), r("Bryonia", 4), r("Phosphorus", 4), r("Ferrum phos", 3)]),

  // ───── হৃদয় (Heart) — অতিরিক্ত ─────
  E("হৃদয়", "ধড়ফড় — মানসিক উত্তেজনায়", [r("Aconite", 4), r("Gelsemium", 4), r("Argentum nit", 3), r("Coffea", 3)]),
  E("হৃদয়", "ধড়ফড় — বাঁ পাশে শুলে", [r("Phosphorus", 4), r("Lachesis", 4), r("Spigelia", 3)]),
  E("হৃদয়", "এনজাইনা পেক্টোরিস", [r("Cactus", 4), r("Spigelia", 4), r("Latrodectus", 3), r("Glonoine", 3), r("Aconite", 3)]),
  E("হৃদয়", "উচ্চ রক্তচাপ", [r("Glonoine", 4), r("Aurum", 4), r("Natrum mur", 3), r("Baryta mur", 3), r("Crataegus", 3)]),
  E("হৃদয়", "নিম্ন রক্তচাপ", [r("Veratrum alb", 4), r("Carbo veg", 4), r("China", 3), r("Camphor", 3)]),

  // ───── পিঠ ও মেরুদণ্ড (Back) — অতিরিক্ত ─────
  E("পিঠ", "কোমর ব্যথা — সকালে শয্যা ছাড়ার সময়", [r("Rhus tox", 4), r("Calcarea fluor", 3), r("Sulphur", 3)]),
  E("পিঠ", "ঘাড় শক্ত — সকালে", [r("Rhus tox", 4), r("Lachnanthes", 4), r("Bryonia", 3)]),
  E("পিঠ", "সায়াটিকা — ডান পা", [r("Colocynth", 4), r("Magnesia phos", 4), r("Lycopodium", 3)]),
  E("পিঠ", "সায়াটিকা — বাম পা", [r("Ammonium mur", 4), r("Kali iod", 3), r("Lachesis", 3)]),
  E("পিঠ", "ডিস্ক প্রোলাপ্স / স্পন্ডিলোসিস", [r("Rhus tox", 4), r("Bryonia", 3), r("Calcarea fluor", 4), r("Hypericum", 3)]),

  // ───── হাত-পা (Extremities) — অতিরিক্ত ─────
  E("হাত-পা", "গাঁটে বাত — তীব্র", [r("Bryonia", 4), r("Colchicum", 4), r("Rhus tox", 4), r("Benzoic acid", 3), r("Ledum", 3)]),
  E("হাত-পা", "গাউট — পায়ের বুড়ো আঙুল", [r("Colchicum", 4), r("Benzoic acid", 4), r("Urtica urens", 4), r("Ledum", 3), r("Sabina", 3)]),
  E("হাত-পা", "হাত-পা ঠান্ডা — সবসময়", [r("Silicea", 4), r("Sepia", 3), r("Calcarea", 4), r("Sulphur", 2)]),
  E("হাত-পা", "হাত-পা — অসাড়/ঝিনঝিন", [r("Causticum", 4), r("Aconite", 3), r("Kali phos", 3), r("Hypericum", 3)]),
  E("হাত-পা", "পায়ের তলায় ঘাম — দুর্গন্ধযুক্ত", [r("Silicea", 4), r("Psorinum", 4), r("Graphites", 3), r("Baryta carb", 3)]),
  E("হাত-পা", "পেশীতে ক্র্যাম্প — রাতে", [r("Cuprum met", 4), r("Magnesia phos", 4), r("Calcarea", 3), r("Nux vomica", 3)]),
  E("হাত-পা", "কার্পাল টানেল সিনড্রোম", [r("Hypericum", 4), r("Ruta", 4), r("Causticum", 3), r("Arnica", 3)]),

  // ───── ঘুম (Sleep) — অতিরিক্ত ─────
  E("ঘুম", "অনিদ্রা — মানসিক চিন্তায়", [r("Coffea", 4), r("Nux vomica", 4), r("Ignatia", 3), r("Kali phos", 3)]),
  E("ঘুম", "অনিদ্রা — ৩টার পরে ঘুম ভেঙে যায়", [r("Nux vomica", 4), r("Kali carb", 4), r("Arsenicum", 3), r("Sulphur", 3)]),
  E("ঘুম", "দুঃস্বপ্ন", [r("Aconite", 3), r("Stramonium", 4), r("Belladonna", 3), r("Kali brom", 3)]),
  E("ঘুম", "নাক ডাকা", [r("Opium", 4), r("China", 3), r("Lachesis", 3), r("Sulphur", 3)]),
  E("ঘুম", "ঘুমে হাঁটা (সোমন্যাম্বুলিজম)", [r("Kali brom", 4), r("Silicea", 3), r("Natrum mur", 3), r("Phosphorus", 3)]),

  // ───── জ্বর (Fever) — অতিরিক্ত ─────
  E("জ্বর", "জ্বর — প্রতি বিকাল ৩-৪টায়", [r("Lycopodium", 4), r("Apis", 3), r("Belladonna", 3)]),
  E("জ্বর", "জ্বর — প্রতি রাত ৯-১১টায়", [r("Bryonia", 4), r("Sulphur", 3)]),
  E("জ্বর", "জ্বর — পর্যায়ক্রমিক (ম্যালেরিয়াল)", [r("China", 4), r("Natrum mur", 4), r("Eupatorium perf", 4), r("Arsenicum", 3)]),
  E("জ্বর", "জ্বর — হাড় ভাঙার মতো ব্যথা সহ (ডেঙ্গু)", [r("Eupatorium perf", 4), r("Rhus tox", 3), r("Bryonia", 3), r("Gelsemium", 3)]),
  E("জ্বর", "টাইফয়েড — প্রথম সপ্তাহ", [r("Baptisia", 4), r("Bryonia", 4), r("Gelsemium", 3), r("Arnica", 3)]),
  E("জ্বর", "টাইফয়েড — দ্বিতীয় সপ্তাহ", [r("Rhus tox", 4), r("Baptisia", 4), r("Hyoscyamus", 3), r("Muriatic acid", 3)]),

  // ───── চামড়া (Skin) — অতিরিক্ত ─────
  E("চামড়া", "একজিমা — শুষ্ক", [r("Sulphur", 4), r("Arsenicum", 4), r("Psorinum", 3), r("Graphites", 3)]),
  E("চামড়া", "একজিমা — ভেজা, রসপূর্ণ", [r("Graphites", 4), r("Rhus tox", 3), r("Mezereum", 4), r("Petroleum", 3)]),
  E("চামড়া", "সোরিয়াসিস", [r("Arsenicum", 4), r("Sulphur", 3), r("Petroleum", 3), r("Thyroidinum", 3), r("Kali ars", 3)]),
  E("চামড়া", "চুলকানি — রাতে শয্যাশুয়ে", [r("Sulphur", 4), r("Mercurius", 3), r("Psorinum", 3)]),
  E("চামড়া", "আমবাত (Urticaria)", [r("Apis", 4), r("Urtica urens", 4), r("Natrum mur", 3), r("Astacus", 3)]),
  E("চামড়া", "ফোড়া — পুঁজযুক্ত", [r("Hepar", 4), r("Silicea", 4), r("Mercurius", 3), r("Calcarea sulph", 3)]),
  E("চামড়া", "আঁচিল (Warts)", [r("Thuja", 4), r("Causticum", 4), r("Antimonium crud", 3), r("Nitric acid", 3), r("Dulcamara", 3)]),
  E("চামড়া", "চুল পড়া", [r("Phosphoric acid", 4), r("Lycopodium", 3), r("Fluoric acid", 3), r("Selenium", 3), r("Natrum mur", 3)]),
  E("চামড়া", "ভিটিলিগো (শ্বেতী)", [r("Arsenicum sulph flav", 4), r("Natrum mur", 3), r("Sepia", 3), r("Silicea", 3)]),

  // ───── সাধারণ (Generals) — অতিরিক্ত ─────
  E("সাধারণ", "ক্লান্তি — সকালে উঠে", [r("Sulphur", 4), r("Nux vomica", 3), r("Phosphoric acid", 3), r("Lycopodium", 3)]),
  E("সাধারণ", "শীতকাতর — সাধারণ", [r("Silicea", 4), r("Calcarea", 4), r("Hepar", 3), r("Psorinum", 4)]),
  E("সাধারণ", "গরমকাতর", [r("Pulsatilla", 4), r("Sulphur", 4), r("Lachesis", 4), r("Apis", 3), r("Iodum", 3)]),
  E("সাধারণ", "ডায়াবেটিস — সহায়ক", [r("Syzygium", 4), r("Uranium nit", 3), r("Phosphoric acid", 3), r("Lycopodium", 3)]),
  E("সাধারণ", "থাইরয়েড — হাইপো", [r("Calcarea", 4), r("Thyroidinum", 4), r("Iodum", 3), r("Natrum mur", 3)]),
  E("সাধারণ", "থাইরয়েড — হাইপার", [r("Iodum", 4), r("Lycopus", 4), r("Natrum mur", 3), r("Spongia", 3)]),
  E("সাধারণ", "স্থূলতা", [r("Calcarea", 4), r("Antimonium crud", 3), r("Phytolacca berry", 4), r("Graphites", 3)]),
  E("সাধারণ", "অস্থি ভাঙনে দ্রুত আরোগ্য", [r("Symphytum", 4), r("Calcarea phos", 4), r("Arnica", 3)]),
  E("সাধারণ", "অপারেশন পরবর্তী যত্ন", [r("Arnica", 4), r("Staphysagria", 4), r("Calendula", 3), r("Hypericum", 3)]),
  E("সাধারণ", "টিকা পরবর্তী জটিলতা", [r("Thuja", 4), r("Silicea", 4), r("Sulphur", 3), r("Malandrinum", 3)]),
  E("সাধারণ", "কেমোথেরাপির পার্শ্বপ্রতিক্রিয়া", [r("Cadmium sulph", 4), r("Ipecac", 3), r("Nux vomica", 3), r("Arsenicum alb", 3)]),

  // ═════════════════ অতিরিক্ত সম্প্রসারণ — তৃতীয় ব্যাচ ═════════════════

  // ───── মন (Mind) — আরও ─────
  E("মন", "ভয় — একা থাকার", [r("Arsenicum", 4), r("Phosphorus", 4), r("Stramonium", 4), r("Lycopodium", 3)]),
  E("মন", "ভয় — অন্ধকারে", [r("Stramonium", 4), r("Phosphorus", 3), r("Calcarea", 3), r("Causticum", 3)]),
  E("মন", "ভয় — মৃত্যুর", [r("Aconite", 4), r("Arsenicum", 4), r("Phosphorus", 3), r("Gelsemium", 3)]),
  E("মন", "ভয় — জনসমক্ষে কথা বলার", [r("Gelsemium", 4), r("Argentum nit", 4), r("Lycopodium", 4), r("Silicea", 3)]),
  E("মন", "ক্রোধ — সামান্যেই উত্তেজিত", [r("Nux vomica", 4), r("Chamomilla", 4), r("Bryonia", 3), r("Hepar", 3)]),
  E("মন", "ক্রোধ — পরে অনুতাপ", [r("Staphysagria", 4), r("Nux vomica", 3), r("Ignatia", 3)]),
  E("মন", "শোক — প্রিয়জন হারানোর পর", [r("Ignatia", 4), r("Natrum mur", 4), r("Phosphoric acid", 4), r("Causticum", 3)]),
  E("মন", "ঈর্ষাপরায়ণতা", [r("Hyoscyamus", 4), r("Lachesis", 4), r("Apis", 3), r("Nux vomica", 3)]),
  E("মন", "একাকীত্ব ভাল লাগে", [r("Natrum mur", 4), r("Sepia", 4), r("Ignatia", 3), r("Aurum", 3)]),
  E("মন", "সঙ্গ চায়", [r("Arsenicum", 4), r("Phosphorus", 4), r("Pulsatilla", 4), r("Stramonium", 3)]),
  E("মন", "সিদ্ধান্ত নিতে অপারগ", [r("Pulsatilla", 4), r("Graphites", 3), r("Baryta carb", 3), r("Lycopodium", 3)]),
  E("মন", "অলীক দৃষ্টি (Hallucinations)", [r("Belladonna", 4), r("Stramonium", 4), r("Hyoscyamus", 4), r("Cannabis ind", 3)]),
  E("মন", "আত্মহত্যার চিন্তা", [r("Aurum", 4), r("Natrum sulph", 4), r("Nux vomica", 3), r("China", 3)]),
  E("মন", "পরীক্ষার আগে দুশ্চিন্তা", [r("Argentum nit", 4), r("Gelsemium", 4), r("Lycopodium", 4), r("Silicea", 3)]),

  // ───── মাথা (Head) — আরও ─────
  E("মাথা", "মাথাব্যথা — সূর্যের সাথে বাড়ে কমে", [r("Natrum mur", 4), r("Glonoine", 4), r("Sanguinaria", 3)]),
  E("মাথা", "মাথাব্যথা — কপালে, ডান পাশে", [r("Sanguinaria", 4), r("Belladonna", 3), r("Iris vers", 3)]),
  E("মাথা", "মাথাব্যথা — কপালে, বাম পাশে", [r("Spigelia", 4), r("Iris vers", 3), r("Cedron", 3)]),
  E("মাথা", "মাথাব্যথা — পিছনে (occipital)", [r("Gelsemium", 4), r("Silicea", 3), r("Picric acid", 3)]),
  E("মাথা", "মাথা ঘোরা — উঠতে গেলে", [r("Bryonia", 4), r("Phosphorus", 3), r("Cocculus", 3)]),
  E("মাথা", "মাথা ঘোরা — চোখ বন্ধ করলে", [r("Theridion", 4), r("Argentum nit", 3), r("Gelsemium", 3)]),
  E("মাথা", "খুশকি — শুষ্ক", [r("Arsenicum", 4), r("Phosphorus", 3), r("Thuja", 3), r("Kali sulph", 3)]),
  E("মাথা", "খুশকি — তৈলাক্ত", [r("Bryonia", 4), r("Mezereum", 3), r("Natrum mur", 3)]),

  // ───── চোখ (Eye) — আরও ─────
  E("চোখ", "চোখে ঝাপসা দেখা — পড়ার সময়", [r("Ruta", 4), r("Natrum mur", 3), r("Phosphorus", 3), r("Jaborandi", 3)]),
  E("চোখ", "চোখে ব্যথা — কম্পিউটার ব্যবহারে", [r("Ruta", 4), r("Natrum mur", 3), r("Argentum nit", 3)]),
  E("চোখ", "চোখের পাতা ফোলা — সকালে", [r("Apis", 4), r("Kali carb", 4), r("Phosphorus", 3)]),
  E("চোখ", "চোখ থেকে পানি পড়া", [r("Euphrasia", 4), r("Allium cepa", 4), r("Pulsatilla", 3)]),
  E("চোখ", "অঞ্জনি (Stye)", [r("Pulsatilla", 4), r("Staphysagria", 4), r("Hepar", 3), r("Silicea", 3)]),
  E("চোখ", "ছানি (Cataract) — প্রাথমিক", [r("Calcarea", 4), r("Silicea", 3), r("Causticum", 3), r("Phosphorus", 3)]),
  E("চোখ", "গ্লুকোমা — সহায়ক", [r("Phosphorus", 4), r("Spigelia", 3), r("Prunus spin", 3)]),

  // ───── কান (Ear) — আরও ─────
  E("কান", "কানে শোঁ শোঁ শব্দ", [r("China", 4), r("Salicylic acid", 4), r("Chenopodium", 3), r("Causticum", 3)]),
  E("কান", "শ্রবণশক্তি কমে যাওয়া", [r("Causticum", 4), r("Silicea", 3), r("Kali mur", 3), r("Chenopodium", 3)]),
  E("কান", "কানে চুলকানি", [r("Sulphur", 4), r("Tellurium", 3), r("Hepar", 3)]),
  E("কান", "কানের ভিতরে ব্যথা — শিশুদের", [r("Belladonna", 4), r("Chamomilla", 4), r("Pulsatilla", 4), r("Hepar", 3)]),

  // ───── নাক (Nose) — আরও ─────
  E("নাক", "সর্দি — হলুদ-সবুজ ঘন স্রাব", [r("Pulsatilla", 4), r("Kali bich", 4), r("Hepar", 3), r("Hydrastis", 3)]),
  E("নাক", "সর্দি — পাতলা, পানির মতো", [r("Allium cepa", 4), r("Natrum mur", 4), r("Arsenicum", 3), r("Aconite", 3)]),
  E("নাক", "নাকের পলিপ", [r("Calcarea", 4), r("Phosphorus", 3), r("Sanguinaria", 3), r("Teucrium", 4)]),
  E("নাক", "অ্যালার্জিক রাইনাইটিস", [r("Sabadilla", 4), r("Arundo", 4), r("Allium cepa", 3), r("Natrum mur", 3)]),
  E("নাক", "নাক বন্ধ — রাতে", [r("Nux vomica", 4), r("Ammonium carb", 4), r("Lycopodium", 3), r("Sambucus", 3)]),

  // ───── মুখ ও মুখগহ্বর (Mouth) — আরও ─────
  E("মুখ", "মাড়ি থেকে রক্ত পড়া", [r("Mercurius", 4), r("Phosphorus", 4), r("Carbo veg", 3), r("Kreosotum", 3)]),
  E("মুখ", "মুখে ঘা (Aphthae)", [r("Borax", 4), r("Mercurius", 4), r("Nitric acid", 3), r("Sulphuric acid", 3)]),
  E("মুখ", "জিহ্বায় সাদা প্রলেপ", [r("Antimonium crud", 4), r("Mercurius", 3), r("Bryonia", 3)]),
  E("মুখ", "জিহ্বার মানচিত্র (Geographical tongue)", [r("Natrum mur", 4), r("Taraxacum", 4), r("Lachesis", 3)]),
  E("মুখ", "দাঁতের ব্যথা — ঠান্ডা পানিতে বাড়ে", [r("Antimonium crud", 4), r("Magnesia phos", 3), r("Mercurius", 3)]),
  E("মুখ", "দাঁতের ব্যথা — গরমে বাড়ে", [r("Chamomilla", 4), r("Pulsatilla", 3), r("Coffea", 3)]),

  // ───── গলা (Throat) — আরও ─────
  E("গলা", "গলা ব্যথা — গিলতে কষ্ট", [r("Belladonna", 4), r("Mercurius", 4), r("Hepar", 3), r("Phytolacca", 4)]),
  E("গলা", "টনসিল ফোলা — বাম দিকে শুরু", [r("Lachesis", 4), r("Lac caninum", 4), r("Sabadilla", 3)]),
  E("গলা", "টনসিল ফোলা — ডান দিকে শুরু", [r("Lycopodium", 4), r("Belladonna", 4), r("Phytolacca", 3)]),
  E("গলা", "স্বরভঙ্গ — গায়ক", [r("Arum triph", 4), r("Causticum", 4), r("Argentum metal", 3), r("Phosphorus", 3)]),
  E("গলা", "গলায় পিণ্ডের অনুভূতি", [r("Ignatia", 4), r("Lachesis", 4), r("Asafoetida", 3), r("Natrum mur", 3)]),

  // ───── পাকস্থলী (Stomach) — আরও ─────
  E("পাকস্থলী", "অম্ল-উদ্গার (Acid eructations)", [r("Robinia", 4), r("Natrum phos", 4), r("Nux vomica", 3), r("Lycopodium", 3)]),
  E("পাকস্থলী", "বমি — খাওয়ার পরপরই", [r("Ferrum metal", 4), r("Phosphorus", 3), r("Bismuth", 3)]),
  E("পাকস্থলী", "বমি — গর্ভাবস্থায়", [r("Symphoricarpus", 4), r("Ipecac", 4), r("Sepia", 3), r("Nux vomica", 3)]),
  E("পাকস্থলী", "ক্ষুধামন্দা — শিশুদের", [r("Calcarea", 4), r("Natrum mur", 3), r("Lycopodium", 3), r("Alfalfa", 3)]),
  E("পাকস্থলী", "অতিরিক্ত ক্ষুধা — তবু রোগা", [r("Iodum", 4), r("Natrum mur", 4), r("Sulphur", 3), r("Tuberculinum", 3)]),
  E("পাকস্থলী", "গ্যাসট্রাইটিস — দীর্ঘস্থায়ী", [r("Argentum nit", 4), r("Carbo veg", 4), r("Nux vomica", 3), r("Lycopodium", 3)]),

  // ───── পেট (Abdomen) — আরও ─────
  E("পেট", "নাভির চারপাশে ব্যথা — শিশু", [r("Spigelia", 4), r("Cina", 4), r("Chamomilla", 3), r("Stannum", 3)]),
  E("পেট", "যকৃৎ বৃদ্ধি (Hepatomegaly)", [r("Chelidonium", 4), r("Carduus mar", 4), r("Lycopodium", 3), r("Mercurius", 3)]),
  E("পেট", "প্লীহা বৃদ্ধি", [r("Ceanothus", 4), r("China", 3), r("Natrum mur", 3)]),
  E("পেট", "ইনগুইনাল হার্নিয়া", [r("Nux vomica", 4), r("Lycopodium", 4), r("Cocculus", 3), r("Aesculus", 3)]),
  E("পেট", "অগ্ন্যাশয় প্রদাহ (Pancreatitis)", [r("Iodum", 4), r("Phosphorus", 3), r("Iris vers", 3)]),

  // ───── মলদ্বার (Rectum) — আরও ─────
  E("মলদ্বার", "অর্শ — রক্তপাত", [r("Hamamelis", 4), r("Millefolium", 4), r("Phosphorus", 3), r("Nitric acid", 3)]),
  E("মলদ্বার", "অর্শ — ব্যথাহীন, বাহ্যিক", [r("Aesculus", 4), r("Collinsonia", 4), r("Aloe", 3)]),
  E("মলদ্বার", "ফিসচুলা", [r("Berberis", 4), r("Silicea", 4), r("Causticum", 3), r("Calcarea fluor", 3)]),
  E("মলদ্বার", "মলদ্বারে চুলকানি — কৃমির কারণে", [r("Cina", 4), r("Teucrium", 4), r("Spigelia", 3), r("Santoninum", 3)]),
  E("মলদ্বার", "পায়খানার পর দুর্বলতা", [r("China", 4), r("Phosphoric acid", 3), r("Veratrum alb", 3)]),

  // ───── মূত্র (Urinary) — আরও ─────
  E("মূত্র", "মূত্রথলিতে পাথর", [r("Berberis", 4), r("Sarsaparilla", 4), r("Cantharis", 3), r("Lycopodium", 3)]),
  E("মূত্র", "মূত্রে রক্ত", [r("Cantharis", 4), r("Terebinth", 4), r("Hamamelis", 3), r("Millefolium", 3)]),
  E("মূত্র", "প্রস্রাবে জ্বালা — শেষে", [r("Sarsaparilla", 4), r("Cantharis", 4), r("Berberis", 3)]),
  E("মূত্র", "রাতে বিছানায় প্রস্রাব (শিশু)", [r("Equisetum", 4), r("Causticum", 4), r("Kreosotum", 4), r("Belladonna", 3)]),
  E("মূত্র", "প্রস্রাব ধরে রাখতে অপারগ — কাশিতে", [r("Causticum", 4), r("Natrum mur", 4), r("Pulsatilla", 3), r("Squilla", 3)]),

  // ───── পুরুষ (Male) — আরও ─────
  E("পুরুষ", "প্রস্টেট বৃদ্ধি — বৃদ্ধ", [r("Sabal serr", 4), r("Conium", 4), r("Baryta carb", 3), r("Thuja", 3)]),
  E("পুরুষ", "অকাল বীর্যপাত", [r("Lycopodium", 4), r("Selenium", 4), r("Caladium", 3), r("Phosphoric acid", 3)]),
  E("পুরুষ", "যৌন দুর্বলতা — অতিরিক্ত স্বমেহনের ফলে", [r("Selenium", 4), r("Staphysagria", 4), r("Phosphoric acid", 3), r("China", 3)]),
  E("পুরুষ", "অণ্ডকোষ ফোলা (Hydrocele)", [r("Rhododendron", 4), r("Pulsatilla", 3), r("Clematis", 3), r("Iodum", 3)]),
  E("পুরুষ", "ভ্যারিকোসিল", [r("Hamamelis", 4), r("Pulsatilla", 3), r("Nux vomica", 3), r("Arnica", 3)]),

  // ───── স্ত্রী (Female) — আরও ─────
  E("স্ত্রী", "ঋতুস্রাব — বিলম্বিত", [r("Pulsatilla", 4), r("Sepia", 4), r("Natrum mur", 3), r("Graphites", 3)]),
  E("স্ত্রী", "ঋতুস্রাব — অতিরিক্ত", [r("Calcarea", 4), r("Sabina", 4), r("Trillium", 3), r("Erigeron", 3)]),
  E("স্ত্রী", "ঋতুস্রাবে ব্যথা — কমর ছিঁড়ে যাওয়ার মতো", [r("Sepia", 4), r("Cimicifuga", 4), r("Viburnum", 3)]),
  E("স্ত্রী", "শ্বেতস্রাব — হলুদ, ঘন", [r("Sepia", 4), r("Kreosotum", 4), r("Hydrastis", 3), r("Pulsatilla", 3)]),
  E("স্ত্রী", "শ্বেতস্রাব — পানির মতো, জ্বালাকর", [r("Kreosotum", 4), r("Sulphuric acid", 3), r("Alumina", 3)]),
  E("স্ত্রী", "জরায়ুর ফাইব্রয়েড", [r("Calcarea", 4), r("Thuja", 3), r("Aurum mur natr", 4), r("Fraxinus amer", 3)]),
  E("স্ত্রী", "ডিম্বাশয়ের সিস্ট", [r("Apis", 4), r("Lachesis", 3), r("Lycopodium", 3), r("Iodum", 3)]),
  E("স্ত্রী", "মেনোপজ — গরম ভাপ (Hot flashes)", [r("Lachesis", 4), r("Sepia", 4), r("Sulphuric acid", 3), r("Glonoine", 3)]),
  E("স্ত্রী", "স্তনে গাঁট", [r("Conium", 4), r("Phytolacca", 4), r("Calcarea fluor", 3), r("Carbo animalis", 3)]),
  E("স্ত্রী", "দুধ কমে যাওয়া — স্তন্যদানে", [r("Pulsatilla", 4), r("Calcarea", 3), r("Asafoetida", 3), r("Urtica urens", 4)]),

  // ───── শ্বাসযন্ত্র (Respiratory) — আরও ─────
  E("শ্বাসযন্ত্র", "হাঁপানি — শুকনো, রাতে বাড়ে", [r("Arsenicum", 4), r("Sambucus", 4), r("Kali carb", 4), r("Spongia", 3)]),
  E("শ্বাসযন্ত্র", "হাঁপানি — কফসহ", [r("Antimonium tart", 4), r("Ipecac", 4), r("Blatta", 4), r("Natrum sulph", 3)]),
  E("শ্বাসযন্ত্র", "কাশি — শুকনো, খিঁচুনির মতো", [r("Drosera", 4), r("Cuprum", 4), r("Coccus cacti", 4), r("Corallium", 3)]),
  E("শ্বাসযন্ত্র", "কাশি — কফসহ, সকালে", [r("Pulsatilla", 4), r("Coccus cacti", 3), r("Hyoscyamus", 3)]),
  E("শ্বাসযন্ত্র", "ব্রঙ্কাইটিস — দীর্ঘস্থায়ী", [r("Hepar", 4), r("Kali bich", 4), r("Antimonium tart", 3), r("Senega", 3)]),
  E("শ্বাসযন্ত্র", "নিউমোনিয়া — প্রথম স্তর", [r("Aconite", 4), r("Bryonia", 4), r("Ferrum phos", 4)]),
  E("শ্বাসযন্ত্র", "নিউমোনিয়া — দ্বিতীয় স্তর", [r("Phosphorus", 4), r("Antimonium tart", 4), r("Chelidonium", 3)]),

  // ───── হৃদয় (Heart) — আরও ─────
  E("হৃদয়", "হৃদকম্প — সিঁড়ি ভাঙার পর", [r("Iberis", 4), r("Spongia", 3), r("Arsenicum", 3)]),
  E("হৃদয়", "উচ্চ রক্তচাপ — বৃদ্ধ", [r("Baryta mur", 4), r("Aurum", 4), r("Crataegus", 4), r("Rauwolfia", 4)]),
  E("হৃদয়", "নিম্ন রক্তচাপ", [r("Gelsemium", 4), r("Veratrum alb", 4), r("China", 3), r("Carbo veg", 3)]),
  E("হৃদয়", "অ্যানজাইনা — বাম বাহু পর্যন্ত", [r("Latrodectus", 4), r("Cactus", 4), r("Spigelia", 3), r("Aconite", 3)]),
  E("হৃদয়", "অনিয়মিত হৃদস্পন্দন", [r("Digitalis", 4), r("Crataegus", 3), r("Naja", 3), r("Adonis", 3)]),

  // ───── পিঠ ও মেরুদণ্ড (Back) — আরও ─────
  E("পিঠ", "কোমর ব্যথা — তোলার পর", [r("Rhus tox", 4), r("Calcarea", 3), r("Bryonia", 3)]),
  E("পিঠ", "ঘাড় শক্ত — সকালে", [r("Rhus tox", 4), r("Lachnanthes", 4), r("Cimicifuga", 3)]),
  E("পিঠ", "সায়াটিকা — ডান পাশে", [r("Magnesia phos", 4), r("Colocynth", 4), r("Lycopodium", 3)]),
  E("পিঠ", "সায়াটিকা — বাম পাশে", [r("Colocynth", 4), r("Gnaphalium", 4), r("Kali iod", 3)]),
  E("পিঠ", "মেরুদণ্ডে আঘাত", [r("Hypericum", 4), r("Arnica", 4), r("Natrum sulph", 3)]),

  // ───── হাত-পা (Extremities) — আরও ─────
  E("হাত-পা", "হাঁটুর ব্যথা — সিঁড়ি নামতে", [r("Rhus tox", 4), r("Bryonia", 3), r("Calcarea", 3)]),
  E("হাত-পা", "বাত — গাঁট ফোলা ও লাল", [r("Apis", 4), r("Belladonna", 4), r("Bryonia", 3), r("Rhus tox", 3)]),
  E("হাত-পা", "গাউট — পায়ের বুড়ো আঙুল", [r("Colchicum", 4), r("Benzoic acid", 4), r("Urtica", 3), r("Ledum", 4)]),
  E("হাত-পা", "পায়ে ক্র্যাম্প — রাতে", [r("Cuprum", 4), r("Magnesia phos", 4), r("Causticum", 3), r("Calcarea", 3)]),
  E("হাত-পা", "হাত-পা ঘামা — ঠান্ডা", [r("Calcarea", 4), r("Silicea", 4), r("Sulphur", 3)]),
  E("হাত-পা", "ভ্যারিকোস ভেইন", [r("Hamamelis", 4), r("Pulsatilla", 4), r("Calcarea fluor", 4), r("Vipera", 3)]),
  E("হাত-পা", "হাত কাঁপা", [r("Gelsemium", 4), r("Mercurius", 3), r("Zincum", 3), r("Agaricus", 3)]),

  // ───── ঘুম (Sleep) — আরও ─────
  E("ঘুম", "অনিদ্রা — চিন্তা ভিড় করে", [r("Coffea", 4), r("Nux vomica", 4), r("Kali phos", 3), r("Ambra", 3)]),
  E("ঘুম", "ঘুমের মধ্যে কথা বলা", [r("Belladonna", 4), r("Hyoscyamus", 3), r("Sulphur", 3)]),
  E("ঘুম", "দুঃস্বপ্ন", [r("Aconite", 4), r("Stramonium", 4), r("Kali brom", 3), r("Belladonna", 3)]),
  E("ঘুম", "নিদ্রালুতা — দিনে", [r("Nux moschata", 4), r("Antimonium tart", 3), r("Opium", 3)]),
  E("ঘুম", "নাক ডাকা", [r("Opium", 4), r("Lac caninum", 3), r("China", 3)]),

  // ───── জ্বর (Fever) — আরও ─────
  E("জ্বর", "জ্বর — কাঁপুনি দিয়ে আসে", [r("Eupatorium perf", 4), r("China", 4), r("Natrum mur", 3), r("Arsenicum", 3)]),
  E("জ্বর", "জ্বর — সকাল ৩-৪টায়", [r("Kali carb", 4), r("Nux vomica", 3)]),
  E("জ্বর", "জ্বর — সন্ধ্যায় ৪-৮টায়", [r("Lycopodium", 4), r("Pulsatilla", 3)]),
  E("জ্বর", "জ্বর — ম্যালেরিয়া, প্রতিদিন", [r("China", 4), r("Natrum mur", 4), r("Chininum sulph", 4)]),
  E("জ্বর", "জ্বর — ঘামের সাথে দুর্বলতা", [r("China", 4), r("Phosphoric acid", 3), r("Veratrum alb", 3)]),

  // ───── চামড়া (Skin) — আরও ─────
  E("চামড়া", "ব্রণ — কিশোর", [r("Kali brom", 4), r("Sulphur", 4), r("Hepar", 3), r("Berberis aq", 4)]),
  E("চামড়া", "ব্রণ — ঋতুস্রাবের সময়", [r("Pulsatilla", 4), r("Sepia", 3), r("Eugenia jamb", 3)]),
  E("চামড়া", "দাদ (Ringworm)", [r("Sepia", 4), r("Tellurium", 4), r("Bacillinum", 4), r("Chrysarobinum", 3)]),
  E("চামড়া", "হার্পিস — ঠোঁটে", [r("Natrum mur", 4), r("Rhus tox", 4), r("Sepia", 3)]),
  E("চামড়া", "হার্পিস — যৌনাঙ্গে", [r("Natrum mur", 4), r("Rhus tox", 4), r("Petroleum", 3), r("Croton tig", 3)]),
  E("চামড়া", "জ্বরঠোসা (Cold sore)", [r("Natrum mur", 4), r("Rhus tox", 3), r("Hepar", 3)]),
  E("চামড়া", "তিল-আঁচিল বৃদ্ধি", [r("Thuja", 4), r("Calcarea", 3), r("Causticum", 3)]),
  E("চামড়া", "পোড়া — প্রথম স্তর", [r("Cantharis", 4), r("Urtica urens", 4), r("Causticum", 3)]),
  E("চামড়া", "ক্ষত — শুকায় না", [r("Silicea", 4), r("Calendula", 4), r("Hepar", 3), r("Hydrastis", 3)]),

  // ───── সাধারণ (Generals) — আরও ─────
  E("সাধারণ", "রক্তস্বল্পতা (Anemia)", [r("Ferrum metal", 4), r("China", 4), r("Natrum mur", 3), r("Calcarea phos", 3)]),
  E("সাধারণ", "দুর্বলতা — দীর্ঘ অসুস্থতার পর", [r("China", 4), r("Phosphoric acid", 4), r("Carbo veg", 3), r("Kali phos", 3)]),
  E("সাধারণ", "ঠান্ডা ঘাম — কপালে", [r("Veratrum alb", 4), r("Camphora", 3), r("Carbo veg", 3)]),
  E("সাধারণ", "যাত্রার সময় বমি ভাব (Motion sickness)", [r("Cocculus", 4), r("Tabacum", 4), r("Petroleum", 3), r("Borax", 3)]),
  E("সাধারণ", "তামাক ত্যাগ — সহায়ক", [r("Caladium", 4), r("Tabacum", 4), r("Plantago", 3), r("Nux vomica", 3)]),
  E("সাধারণ", "মদ্যপান ত্যাগ — সহায়ক", [r("Sulphuric acid", 4), r("Nux vomica", 4), r("Quercus", 3), r("Strychninum", 3)]),
  E("সাধারণ", "ক্যান্সার — সহায়ক (পরামর্শসাপেক্ষ)", [r("Carcinosin", 4), r("Conium", 3), r("Hydrastis", 3), r("Phytolacca", 3)]),
  E("সাধারণ", "ডেঙ্গু পরবর্তী দুর্বলতা", [r("Carica papaya", 4), r("Eupatorium perf", 3), r("China", 3)]),
  E("সাধারণ", "কোভিড পরবর্তী দুর্বলতা ও কাশি", [r("Bryonia", 4), r("Arsenicum", 4), r("Phosphorus", 3), r("Carbo veg", 3)]),
  E("সাধারণ", "অতিরিক্ত ঘাম — মাথায়", [r("Calcarea", 4), r("Silicea", 4), r("Sanicula", 3)]),
  E("সাধারণ", "অতিরিক্ত ঘাম — পায়ের তলায়, দুর্গন্ধযুক্ত", [r("Silicea", 4), r("Graphites", 3), r("Psorinum", 3), r("Sanicula", 3)]),

  // ═════════════════ চতুর্থ ব্যাচ — নতুন রুব্রিক ও ঔষধ ═════════════════

  // ───── মন ─────
  E("মন", "মনোযোগের অভাব — শিশুদের (ADHD)", [r("Tarentula hisp", 4), r("Hyoscyamus", 4), r("Stramonium", 3), r("Tuberculinum", 3), r("Cina", 3)]),
  E("মন", "অটিজম — সহায়ক", [r("Carcinosin", 4), r("Baryta carb", 4), r("Helleborus", 3), r("Bufo", 3)]),
  E("মন", "অবসাদ — প্রসব পরবর্তী", [r("Sepia", 4), r("Natrum mur", 4), r("Pulsatilla", 3), r("Cimicifuga", 4)]),
  E("মন", "প্যানিক অ্যাটাক", [r("Aconite", 4), r("Argentum nit", 4), r("Arsenicum", 3), r("Kali phos", 3)]),
  E("মন", "আবেগে কান্না — সঙ্গীত শুনে", [r("Natrum mur", 4), r("Graphites", 3), r("Tarentula", 3)]),
  E("মন", "অপমানে অসুস্থতা", [r("Staphysagria", 4), r("Colocynth", 3), r("Ignatia", 3)]),
  E("মন", "প্রেমে ব্যর্থতার পর", [r("Ignatia", 4), r("Natrum mur", 4), r("Hyoscyamus", 3), r("Aurum", 3)]),
  E("মন", "স্মৃতিশক্তির দুর্বলতা — বৃদ্ধে", [r("Baryta carb", 4), r("Anacardium", 4), r("Alumina", 3), r("Conium", 3), r("Lycopodium", 3)]),

  // ───── মাথা ─────
  E("মাথা", "মাইগ্রেন — মাসিকের সাথে সম্পর্কিত", [r("Sepia", 4), r("Cyclamen", 4), r("Lac defloratum", 3), r("Cimicifuga", 3)]),
  E("মাথা", "মাথাব্যথা — উপবাসে", [r("Cactus", 4), r("Sulphur", 3), r("Lycopodium", 3), r("Anacardium", 3)]),
  E("মাথা", "মাথাব্যথা — ঠান্ডা বাতাসে", [r("Belladonna", 4), r("Hepar", 3), r("Silicea", 3)]),
  E("মাথা", "ক্লাস্টার মাথাব্যথা", [r("Melilotus", 4), r("Glonoine", 3), r("Sanguinaria", 3)]),

  // ───── চোখ ─────
  E("চোখ", "কনজাংটিভাইটিস — ভাইরাল", [r("Euphrasia", 4), r("Pulsatilla", 4), r("Argentum nit", 3), r("Apis", 3)]),
  E("চোখ", "চোখে কালো দাগ ভাসা (Floaters)", [r("Phosphorus", 4), r("Physostigma", 3), r("Causticum", 3)]),
  E("চোখ", "নাইট ব্লাইন্ডনেস", [r("Lycopodium", 4), r("Phosphorus", 3), r("Hyoscyamus", 3), r("Belladonna", 3)]),

  // ───── কান ─────
  E("কান", "কানে পুঁজ — দীর্ঘস্থায়ী", [r("Pulsatilla", 4), r("Hepar", 4), r("Silicea", 3), r("Mercurius dulcis", 3), r("Calcarea sulph", 3)]),
  E("কান", "মেনিয়ার সিনড্রোম", [r("Chininum sulph", 4), r("Salicylic acid", 4), r("Theridion", 3), r("Conium", 3)]),

  // ───── নাক ─────
  E("নাক", "সাইনাসাইটিস — ফ্রন্টাল", [r("Kali bich", 4), r("Hepar", 4), r("Silicea", 3), r("Hydrastis", 3), r("Mercurius", 3)]),
  E("নাক", "নাক দিয়ে রক্ত পড়া — শিশু", [r("Phosphorus", 4), r("Ferrum phos", 4), r("Hamamelis", 3), r("Millefolium", 3), r("Erigeron", 3)]),
  E("নাক", "ঘ্রাণশক্তি লোপ", [r("Natrum mur", 4), r("Pulsatilla", 3), r("Silicea", 3), r("Hepar", 3)]),

  // ───── মুখ ─────
  E("মুখ", "ঠোঁট ফাটা — কোণায়", [r("Natrum mur", 4), r("Arum triph", 3), r("Condurango", 4), r("Graphites", 3)]),
  E("মুখ", "মুখে দুর্গন্ধ", [r("Mercurius", 4), r("Kali phos", 3), r("Aurum", 3), r("Carbo veg", 3)]),
  E("মুখ", "দাঁত কিড়মিড় — ঘুমে", [r("Cina", 4), r("Belladonna", 3), r("Santoninum", 3), r("Tuberculinum", 3)]),

  // ───── গলা ─────
  E("গলা", "ডিপথেরিয়া — সহায়ক", [r("Diphtherinum", 4), r("Lac caninum", 4), r("Mercurius cyanatus", 4), r("Apis", 3)]),
  E("গলা", "থাইরয়েড গাঁট (Goiter)", [r("Iodum", 4), r("Spongia", 4), r("Calcarea iod", 4), r("Fucus ves", 3)]),

  // ───── পাকস্থলী ─────
  E("পাকস্থলী", "পেপটিক আলসার", [r("Argentum nit", 4), r("Kali bich", 4), r("Anacardium", 3), r("Uranium nit", 3), r("Lycopodium", 3)]),
  E("পাকস্থলী", "হিক্কা — অবিরাম", [r("Cuprum", 4), r("Hyoscyamus", 4), r("Nux vomica", 3), r("Magnesia phos", 3)]),
  E("পাকস্থলী", "খাবারের প্রতি অরুচি — মাংস", [r("Pulsatilla", 4), r("Silicea", 3), r("Nitric acid", 3), r("China", 3)]),
  E("পাকস্থলী", "চিনি/মিষ্টির প্রতি প্রবল ইচ্ছা", [r("Argentum nit", 4), r("Sulphur", 4), r("Lycopodium", 3), r("Saccharum off", 3)]),
  E("পাকস্থলী", "লবণের প্রতি প্রবল ইচ্ছা", [r("Natrum mur", 4), r("Calcarea", 3), r("Phosphorus", 3), r("Veratrum alb", 3)]),

  // ───── পেট ─────
  E("পেট", "অ্যাপেন্ডিসাইটিস — প্রাথমিক", [r("Bryonia", 4), r("Belladonna", 4), r("Iris tenax", 4), r("Lachesis", 3), r("Echinacea", 3)]),
  E("পেট", "পেটে কৃমি — গোলকৃমি", [r("Cina", 4), r("Santoninum", 4), r("Spigelia", 3), r("Teucrium", 3)]),
  E("পেট", "ফ্যাটি লিভার", [r("Chelidonium", 4), r("Carduus mar", 4), r("Phosphorus", 3), r("Lycopodium", 3), r("Cholesterinum", 3)]),
  E("পেট", "জন্ডিস — হেপাটাইটিস", [r("Chelidonium", 4), r("Phosphorus", 4), r("Mercurius", 3), r("Crotalus horridus", 3), r("Picric acid", 3)]),

  // ───── মলদ্বার ─────
  E("মলদ্বার", "কোষ্ঠকাঠিন্য — গর্ভাবস্থায়", [r("Sepia", 4), r("Alumina", 4), r("Nux vomica", 3), r("Collinsonia", 3)]),
  E("মলদ্বার", "ডায়রিয়া — খাদ্য বিষক্রিয়া", [r("Arsenicum", 4), r("Veratrum alb", 4), r("Carbo veg", 3), r("Croton tig", 3)]),
  E("মলদ্বার", "আমাশয় — রক্ত-আমিযুক্ত", [r("Mercurius cor", 4), r("Aloe", 3), r("Cantharis", 3), r("Ipecac", 3)]),

  // ───── মূত্র ─────
  E("মূত্র", "মূত্রনালীর সংক্রমণ — মহিলা", [r("Cantharis", 4), r("Apis", 4), r("Staphysagria", 4), r("Sarsaparilla", 3), r("Sepia", 3)]),
  E("মূত্র", "কিডনিতে পাথর — ব্যথা সহ", [r("Berberis", 4), r("Lycopodium", 4), r("Hydrangea", 4), r("Ocimum can", 4), r("Pareira brava", 3)]),
  E("মূত্র", "প্রোটিনিউরিয়া", [r("Phosphorus", 4), r("Apis", 3), r("Cantharis", 3), r("Mercurius cor", 3)]),

  // ───── পুরুষ ─────
  E("পুরুষ", "প্রোস্টেট প্রদাহ — তীব্র", [r("Pulsatilla", 4), r("Chimaphila", 4), r("Sabal serr", 3), r("Thuja", 3)]),
  E("পুরুষ", "শুক্রাণু সংখ্যা কম (Oligospermia)", [r("Damiana", 4), r("X-ray", 3), r("Selenium", 3), r("Acid phos", 3), r("Zincum", 3)]),

  // ───── স্ত্রী ─────
  E("স্ত্রী", "PCOD/PCOS — সহায়ক", [r("Pulsatilla", 4), r("Sepia", 4), r("Thuja", 3), r("Apis", 3), r("Lachesis", 3)]),
  E("স্ত্রী", "বন্ধ্যাত্ব — সহায়ক", [r("Sepia", 4), r("Pulsatilla", 4), r("Aurum mur natr", 4), r("Borax", 3), r("Phosphorus", 3)]),
  E("স্ত্রী", "গর্ভপাতের প্রবণতা", [r("Sabina", 4), r("Sepia", 4), r("Viburnum opulus", 4), r("Caulophyllum", 3), r("Aletris far", 3)]),
  E("স্ত্রী", "প্রসব বেদনা — দুর্বল", [r("Caulophyllum", 4), r("Pulsatilla", 4), r("Gelsemium", 3), r("Cimicifuga", 3)]),

  // ───── শ্বাসযন্ত্র ─────
  E("শ্বাসযন্ত্র", "যক্ষ্মা — সহায়ক", [r("Tuberculinum", 4), r("Bacillinum", 4), r("Phosphorus", 3), r("Stannum", 3), r("Calcarea", 3)]),
  E("শ্বাসযন্ত্র", "শ্বাসকষ্ট — সিঁড়ি বেয়ে উঠতে", [r("Arsenicum", 4), r("Calcarea", 3), r("Spongia", 3), r("Iberis", 3)]),
  E("শ্বাসযন্ত্র", "হুপিং কাশি", [r("Drosera", 4), r("Coccus cacti", 4), r("Pertussin", 4), r("Cuprum", 3), r("Corallium", 3)]),

  // ───── হৃদয় ─────
  E("হৃদয়", "কোলেস্টেরল বৃদ্ধি", [r("Cholesterinum", 4), r("Aurum", 3), r("Crataegus", 3), r("Allium sativa", 3), r("Strophanthus", 3)]),
  E("হৃদয়", "হৃদরোগ পরবর্তী দুর্বলতা", [r("Crataegus", 4), r("Cactus", 4), r("Digitalis", 3), r("Naja", 3)]),
  E("হৃদয়", "পায়ে শোথ (Edema) — হৃদ্‌দৌর্বল্যজনিত", [r("Digitalis", 4), r("Apocynum", 4), r("Apis", 3), r("Lycopus", 3)]),

  // ───── পিঠ ─────
  E("পিঠ", "স্পন্ডিলোসিস — সার্ভিক্যাল", [r("Cimicifuga", 4), r("Lachnanthes", 4), r("Calcarea fluor", 3), r("Hypericum", 3)]),
  E("পিঠ", "ডিস্ক প্রোল্যাপ্স — কটিদেশ", [r("Hypericum", 4), r("Rhus tox", 4), r("Bryonia", 3), r("Calcarea fluor", 3)]),

  // ───── হাত-পা ─────
  E("হাত-পা", "কারপাল টানেল সিনড্রোম", [r("Causticum", 4), r("Hypericum", 4), r("Ruta", 4), r("Arnica", 3)]),
  E("হাত-পা", "ফ্রোজেন শোল্ডার", [r("Ferrum metal", 4), r("Sanguinaria", 4), r("Rhus tox", 3), r("Bryonia", 3)]),
  E("হাত-পা", "টেনিস এলবো", [r("Ruta", 4), r("Rhus tox", 3), r("Arnica", 3), r("Calcarea fluor", 3)]),
  E("হাত-পা", "প্ল্যান্টার ফ্যাসাইটিস", [r("Rhus tox", 4), r("Ruta", 4), r("Calcarea fluor", 3), r("Aranea diadema", 3)]),
  E("হাত-পা", "অসাড়তা ও ঝিনঝিন (Neuropathy)", [r("Hypericum", 4), r("Kalmia", 4), r("Aconite", 3), r("Secale", 3), r("Causticum", 3)]),

  // ───── ঘুম ─────
  E("ঘুম", "ঘুমে হাঁটা (Somnambulism)", [r("Kali brom", 4), r("Silicea", 3), r("Phosphorus", 3), r("Natrum mur", 3)]),
  E("ঘুম", "নিদ্রাহীনতা — মেনোপজে", [r("Lachesis", 4), r("Sepia", 4), r("Pulsatilla", 3), r("Coffea", 3)]),

  // ───── জ্বর ─────
  E("জ্বর", "চিকুনগুনিয়া", [r("Polyporus pinicola", 4), r("Eupatorium perf", 4), r("Rhus tox", 4), r("Bryonia", 3)]),
  E("জ্বর", "ভাইরাল জ্বর — মৌসুমি", [r("Eupatorium perf", 4), r("Gelsemium", 4), r("Rhus tox", 3), r("Ferrum phos", 3), r("Influenzinum", 3)]),

  // ───── চামড়া ─────
  E("চামড়া", "শ্বেতী (Leucoderma)", [r("Arsenicum sulph flav", 4), r("Hydrocotyle", 4), r("Natrum mur", 3), r("Silicea", 3)]),
  E("চামড়া", "চিকেন পক্স", [r("Rhus tox", 4), r("Antimonium tart", 4), r("Variolinum", 3), r("Mercurius", 3)]),
  E("চামড়া", "হাম (Measles)", [r("Pulsatilla", 4), r("Morbillinum", 4), r("Euphrasia", 3), r("Gelsemium", 3)]),
  E("চামড়া", "ত্বকের ক্যান্সার — সহায়ক", [r("Arsenicum", 4), r("Hydrastis", 3), r("Conium", 3), r("Radium brom", 3)]),
  E("চামড়া", "কেলয়েড (Keloid)", [r("Graphites", 4), r("Fluoric acid", 4), r("Silicea", 3), r("Thiosinaminum", 3)]),

  // ───── সাধারণ ─────
  E("সাধারণ", "অ্যালার্জি — ধুলো", [r("Histaminum", 4), r("Blatta", 4), r("Arsenicum", 3), r("Sabadilla", 3)]),
  E("সাধারণ", "অ্যালার্জি — খাবারের", [r("Histaminum", 4), r("Sulphur", 3), r("Lycopodium", 3), r("Carcinosin", 3)]),
  E("সাধারণ", "অস্টিওপোরোসিস", [r("Calcarea phos", 4), r("Symphytum", 4), r("Calcarea fluor", 3), r("Silicea", 3)]),
  E("সাধারণ", "গাউট — দীর্ঘস্থায়ী", [r("Lycopodium", 4), r("Urtica urens", 4), r("Benzoic acid", 3), r("Lithium carb", 3)]),
  E("সাধারণ", "ভ্যাকসিনের পর জ্বর", [r("Thuja", 4), r("Belladonna", 3), r("Aconite", 3), r("Sulphur", 3)]),
  E("সাধারণ", "মৌমাছি/ভিমরুলের কামড়", [r("Apis", 4), r("Ledum", 4), r("Urtica urens", 3), r("Hypericum", 3)]),
  E("সাধারণ", "সাপের কামড় — সহায়ক", [r("Lachesis", 4), r("Crotalus horridus", 4), r("Naja", 3), r("Echinacea", 3)]),
  E("সাধারণ", "কুকুরের কামড়ের পর", [r("Hydrophobinum", 4), r("Belladonna", 3), r("Stramonium", 3), r("Ledum", 3)]),
  E("সাধারণ", "ক্ষুধা ছাড়াই ওজন বাড়া", [r("Calcarea", 4), r("Graphites", 3), r("Antimonium crud", 3)]),
  E("সাধারণ", "ওজন কমা — অজানা কারণে", [r("Iodum", 4), r("Natrum mur", 4), r("Tuberculinum", 3), r("Abrotanum", 3)]),

  // ══════════════════════════════════════════════════════════════════
  // ওপেন-সোর্স কেন্ট রিপার্টরি সম্প্রসারণ (Public-domain, Kent 6th Ed.)
  // ══════════════════════════════════════════════════════════════════

  // ───── মন (Mind) — সম্প্রসারিত ─────
  E("মন", "অবসাদ — ধর্মীয় বিষাদ", [r("Aurum", 4), r("Veratrum", 3), r("Lilium tig", 3), r("Pulsatilla", 2), r("Sulphur", 2)]),
  E("মন", "অবসাদ — প্রসবোত্তর", [r("Sepia", 4), r("Natrum mur", 3), r("Pulsatilla", 3), r("Aurum", 3), r("Cimicifuga", 3)]),
  E("মন", "ভয় — কুকুরের", [r("Belladonna", 4), r("Tuberculinum", 3), r("Hyoscyamus", 3), r("Stramonium", 3)]),
  E("মন", "ভয় — দুর্ঘটনার", [r("Arnica", 4), r("Aconite", 3), r("Stramonium", 3)]),
  E("মন", "ভয় — সরু জায়গার (Claustrophobia)", [r("Argentum nit", 4), r("Stramonium", 3), r("Pulsatilla", 2), r("Lycopodium", 2)]),
  E("মন", "ভয় — খোলা জায়গার (Agoraphobia)", [r("Aconite", 4), r("Argentum nit", 3), r("Gelsemium", 3)]),
  E("মন", "প্রলাপ — জ্বরে", [r("Belladonna", 4), r("Hyoscyamus", 4), r("Stramonium", 4), r("Rhus tox", 3), r("Bryonia", 3)]),
  E("মন", "প্রলাপ — মদ্যপানে", [r("Stramonium", 4), r("Hyoscyamus", 4), r("Opium", 3), r("Nux vomica", 3)]),
  E("মন", "অভিমান — সহজে", [r("Natrum mur", 4), r("Ignatia", 4), r("Staphysagria", 4), r("Sepia", 3)]),
  E("মন", "ঘৃণা — জীবনের প্রতি", [r("Aurum", 4), r("Nux vomica", 3), r("Mercurius", 2)]),
  E("মন", "তাড়াহুড়া — সবকিছুতে", [r("Argentum nit", 4), r("Lilium tig", 4), r("Sulphuric acid", 3), r("Tarentula", 3)]),
  E("মন", "অমনোযোগ", [r("Phosphoric acid", 4), r("Lycopodium", 3), r("Hyoscyamus", 3), r("Baryta carb", 3)]),
  E("মন", "শিশুর কান্না — অবিরাম", [r("Chamomilla", 4), r("Cina", 4), r("Jalapa", 3), r("Borax", 3)]),
  E("মন", "শিশুর জেদ", [r("Chamomilla", 4), r("Cina", 4), r("Tuberculinum", 3), r("Tarentula", 3)]),
  E("মন", "মানসিক ক্লান্তি — অধ্যয়নের পর", [r("Picric acid", 4), r("Phosphoric acid", 4), r("Anacardium", 3), r("Calcarea phos", 3)]),
  E("মন", "ক্রোধ — অপমানে", [r("Staphysagria", 4), r("Colocynth", 3), r("Aurum", 3), r("Lycopodium", 3)]),
  E("মন", "মানসিক রোগ — উন্মাদনা", [r("Hyoscyamus", 4), r("Stramonium", 4), r("Belladonna", 3), r("Veratrum", 3)]),
  E("মন", "আত্মবিশ্বাসের অভাব", [r("Anacardium", 4), r("Silicea", 4), r("Lycopodium", 4), r("Baryta carb", 3)]),
  E("মন", "অহংকার", [r("Platina", 4), r("Lycopodium", 4), r("Palladium", 3), r("Veratrum", 3)]),
  E("মন", "কর্মে অনীহা", [r("Sepia", 4), r("Phosphoric acid", 4), r("Pulsatilla", 3), r("Sulphur", 3)]),

  // ───── মাথা (Head) — সম্প্রসারিত ─────
  E("মাথা", "মাথাব্যথা — সূর্যোদয় থেকে সূর্যাস্ত পর্যন্ত", [r("Natrum mur", 4), r("Glonoine", 4), r("Sanguinaria", 3), r("Kalmia", 3)]),
  E("মাথা", "মাথাব্যথা — মাসিকের আগে/পরে", [r("Sepia", 4), r("Natrum mur", 4), r("Pulsatilla", 3), r("Lachesis", 3), r("Cyclamen", 3)]),
  E("মাথা", "মাথাব্যথা — বমির পর উপশম", [r("Iris vers", 4), r("Sanguinaria", 3), r("Veratrum", 3)]),
  E("মাথা", "মাথাব্যথা — চাপ দিলে উপশম", [r("Bryonia", 4), r("Belladonna", 3), r("Silicea", 3), r("Pulsatilla", 3)]),
  E("মাথা", "মাথাব্যথা — খালি পেটে", [r("Sulphur", 4), r("Cactus", 3), r("Anacardium", 3)]),
  E("মাথা", "মাথাব্যথা — গরম পানিতে উপশম", [r("Pulsatilla", 4), r("Bryonia", 3), r("Sanguinaria", 3)]),
  E("মাথা", "মাথা — চুল উঠে যাওয়া", [r("Phosphorus", 4), r("Silicea", 3), r("Natrum mur", 3), r("Selenium", 3), r("Thallium", 3)]),
  E("মাথা", "মাথা — খুশকি", [r("Sulphur", 4), r("Mezereum", 4), r("Graphites", 3), r("Thuja", 3)]),
  E("মাথা", "মাথা — চুল পেকে যাওয়া অল্প বয়সে", [r("Lycopodium", 4), r("Phosphoric acid", 3), r("Natrum mur", 3)]),
  E("মাথা", "মাইগ্রেন — বাঁ পাশ", [r("Spigelia", 4), r("Sepia", 3), r("Lachesis", 3), r("Sulphur", 3)]),
  E("মাথা", "মাইগ্রেন — ডান পাশ", [r("Sanguinaria", 4), r("Belladonna", 3), r("Iris vers", 3), r("Chelidonium", 3)]),
  E("মাথা", "মাথাব্যথা — চশমার প্রয়োজনীয়তা থেকে", [r("Ruta", 4), r("Natrum mur", 3), r("Onosmodium", 3)]),
  E("মাথা", "মাথাব্যথা — ঠান্ডা প্রয়োগে উপশম", [r("Pulsatilla", 4), r("Glonoine", 3), r("Belladonna", 3), r("Apis", 3)]),

  // ───── চোখ (Eye) — সম্প্রসারিত ─────
  E("চোখ", "ছানি (Cataract)", [r("Calcarea", 4), r("Silicea", 4), r("Phosphorus", 3), r("Calcarea fluor", 3), r("Naphthalin", 3)]),
  E("চোখ", "গ্লুকোমা", [r("Phosphorus", 4), r("Spigelia", 3), r("Prunus", 3), r("Osmium", 3)]),
  E("চোখ", "চোখে শুষ্কতা", [r("Bryonia", 4), r("Alumina", 3), r("Natrum mur", 3), r("Zincum", 3)]),
  E("চোখ", "চোখে অস্পষ্ট দৃষ্টি — পড়ার সময়", [r("Ruta", 4), r("Natrum mur", 3), r("Calcarea", 3), r("Lycopodium", 2)]),
  E("চোখ", "চোখের পাতা কাঁপে", [r("Agaricus", 4), r("Codeinum", 3), r("Mygale", 3), r("Magnesia phos", 3)]),
  E("চোখ", "চোখে আঘাত — কালশিটে", [r("Arnica", 4), r("Symphytum", 4), r("Ledum", 3), r("Hamamelis", 3)]),
  E("চোখ", "চোখ লাল ও পুঁজ", [r("Argentum nit", 4), r("Mercurius cor", 3), r("Pulsatilla", 3), r("Hepar", 3)]),
  E("চোখ", "চোখের নিচে কালি", [r("China", 4), r("Phosphoric acid", 3), r("Sepia", 3), r("Cina", 3)]),
  E("চোখ", "রাতকানা (Night blindness)", [r("Lycopodium", 4), r("Hyoscyamus", 3), r("Belladonna", 3), r("Phosphorus", 3)]),
  E("চোখ", "রং দেখার সমস্যা", [r("Santoninum", 4), r("Digitalis", 3), r("Phosphorus", 3)]),

  // ───── কান (Ear) — সম্প্রসারিত ─────
  E("কান", "কানে ব্যথা — ডান", [r("Belladonna", 4), r("Chamomilla", 4), r("Hepar", 3), r("Pulsatilla", 3)]),
  E("কান", "কানে ব্যথা — বাঁ", [r("Asafoetida", 4), r("Sulphur", 3), r("Graphites", 3)]),
  E("কান", "কানে পুঁজ স্রাব", [r("Pulsatilla", 4), r("Mercurius", 4), r("Hepar", 3), r("Silicea", 3), r("Calcarea sulph", 3)]),
  E("কান", "কান বন্ধ ভাব", [r("Silicea", 4), r("Kali mur", 3), r("Pulsatilla", 3), r("Lycopodium", 3)]),
  E("কান", "কানে বাজনা (Tinnitus)", [r("China", 4), r("Salicylic acid", 4), r("Chininum sulph", 4), r("Carbo veg", 3), r("Natrum sal", 3)]),
  E("কান", "বধিরতা — বার্ধক্যজনিত", [r("Baryta carb", 4), r("Phosphorus", 3), r("Causticum", 3), r("Silicea", 3)]),
  E("কান", "কানে চুলকানি — ভেতরে", [r("Sulphur", 4), r("Conium", 3), r("Tellurium", 3)]),
  E("কান", "কানে শব্দ — ধাতুর মতো", [r("China", 4), r("Lycopodium", 3), r("Graphites", 3)]),

  // ───── নাক (Nose) — সম্প্রসারিত ─────
  E("নাক", "নাক ডাকা", [r("Opium", 4), r("Lac caninum", 3), r("Chloralum", 3)]),
  E("নাক", "নাক থেকে রক্ত — সকালে", [r("Bryonia", 4), r("Carbo veg", 3), r("Ferrum", 3), r("Phosphorus", 3)]),
  E("নাক", "সাইনাস — সামনের", [r("Kali bich", 4), r("Hepar", 4), r("Hydrastis", 3), r("Silicea", 3), r("Pulsatilla", 3)]),
  E("নাক", "সাইনাস — ম্যাক্সিলারি", [r("Kali bich", 4), r("Mercurius", 3), r("Cinnabaris", 3), r("Lemna minor", 3)]),
  E("নাক", "নাক বন্ধ — রাতে", [r("Nux vomica", 4), r("Ammonium carb", 4), r("Sambucus", 3), r("Lycopodium", 3)]),
  E("নাক", "নাক বন্ধ — খোলা বাতাসে উপশম", [r("Pulsatilla", 4), r("Allium cepa", 3)]),
  E("নাক", "নাকে শুষ্কতা", [r("Bryonia", 4), r("Sticta", 4), r("Natrum mur", 3), r("Lycopodium", 3)]),
  E("নাক", "নাক — পলিপ", [r("Calcarea", 4), r("Sanguinaria", 4), r("Teucrium", 4), r("Phosphorus", 3), r("Thuja", 3)]),
  E("নাক", "হাঁচি — অবিরাম", [r("Sabadilla", 4), r("Arsenicum", 3), r("Natrum mur", 3), r("Allium cepa", 3)]),

  // ───── মুখ (Face) — সম্প্রসারিত ─────
  E("মুখমণ্ডল", "মুখে ব্রণ (Acne) — মেয়েদের", [r("Sulphur", 4), r("Kali brom", 4), r("Berberis aq", 4), r("Pulsatilla", 3), r("Hepar", 3)]),
  E("মুখমণ্ডল", "মুখে ছোপ (Chloasma)", [r("Sepia", 4), r("Sulphur", 3), r("Curare", 3), r("Caulophyllum", 3)]),
  E("মুখমণ্ডল", "মুখ — ফ্যাকাশে", [r("Ferrum", 4), r("China", 3), r("Calcarea", 3), r("Veratrum", 3)]),
  E("মুখমণ্ডল", "মুখ — হলুদ", [r("Chelidonium", 4), r("Sepia", 3), r("Natrum sulph", 3), r("China", 3)]),
  E("মুখমণ্ডল", "মুখে নীলাভ", [r("Carbo veg", 4), r("Digitalis", 3), r("Lachesis", 3), r("Veratrum", 3)]),
  E("মুখমণ্ডল", "ঠোঁট ফাটা — কোণে", [r("Natrum mur", 4), r("Condurango", 4), r("Arum tri", 3), r("Graphites", 3)]),
  E("মুখমণ্ডল", "মুখের পক্ষাঘাত (Bell's palsy)", [r("Causticum", 4), r("Aconite", 3), r("Cadmium sulph", 3), r("Kali phos", 3)]),
  E("মুখমণ্ডল", "মুখে স্নায়ুশূল (Trigeminal neuralgia)", [r("Spigelia", 4), r("Magnesia phos", 4), r("Verbascum", 3), r("Cedron", 3), r("Colocynth", 3)]),
  E("মুখমণ্ডল", "চোয়াল আঁটকে যাওয়া", [r("Cuprum", 4), r("Cicuta", 3), r("Strychninum", 3)]),

  // ───── মুখগহ্বর (Mouth) — সম্প্রসারিত ─────
  E("মুখ", "জিভে আলসার", [r("Mercurius", 4), r("Nitric acid", 4), r("Borax", 3), r("Sulphuric acid", 3)]),
  E("মুখ", "জিভে সাদা প্রলেপ", [r("Antim crud", 4), r("Mercurius", 3), r("Pulsatilla", 3), r("Kali mur", 3)]),
  E("মুখ", "মুখে দুর্গন্ধ", [r("Mercurius", 4), r("Aurum", 3), r("Carbo veg", 3), r("Nux vomica", 3), r("Pulsatilla", 3)]),
  E("মুখ", "মুখে স্বাদ — তিক্ত", [r("Bryonia", 4), r("China", 3), r("Pulsatilla", 3), r("Natrum mur", 3)]),
  E("মুখ", "মুখে স্বাদ — টক", [r("Natrum phos", 4), r("Calcarea", 3), r("Sulphur", 3), r("Robinia", 3)]),
  E("মুখ", "মুখে স্বাদ — ধাতব", [r("Mercurius", 4), r("Cuprum", 3), r("Rhus tox", 3), r("Coccus", 3)]),
  E("মুখ", "দাঁত শিরশির — ঠান্ডায়", [r("Mercurius", 4), r("Natrum carb", 3), r("Calcarea", 3), r("Bryonia", 3)]),
  E("মুখ", "দাঁতে ক্ষয় (Caries)", [r("Calcarea", 4), r("Silicea", 4), r("Staphysagria", 3), r("Mercurius", 3), r("Kreosotum", 3)]),
  E("মুখ", "দাঁত উঠতে দেরি (শিশু)", [r("Calcarea phos", 4), r("Calcarea carb", 3), r("Silicea", 3)]),
  E("মুখ", "মাড়ি থেকে রক্ত", [r("Mercurius", 4), r("Phosphorus", 4), r("Carbo veg", 3), r("Lachesis", 3), r("Kreosotum", 3)]),

  // ───── গলা (Throat) — সম্প্রসারিত ─────
  E("গলা", "টনসিল — ফোলা ও পুঁজ", [r("Hepar", 4), r("Silicea", 4), r("Mercurius", 4), r("Belladonna", 3), r("Baryta carb", 3)]),
  E("গলা", "গলা — খুসখুস", [r("Rumex", 4), r("Phosphorus", 3), r("Ipecac", 3), r("Drosera", 3)]),
  E("গলা", "গলা — পান করতে কষ্ট", [r("Lachesis", 4), r("Lac caninum", 3), r("Apis", 3), r("Belladonna", 3)]),
  E("গলা", "গলা — গরম পানিতে উপশম", [r("Lycopodium", 4), r("Arsenicum", 3), r("Rhus tox", 3)]),
  E("গলা", "গলা — ঠান্ডা পানিতে উপশম", [r("Phosphorus", 4), r("Pulsatilla", 3), r("Bryonia", 3), r("Lachesis", 3)]),
  E("গলা", "গলায় পিণ্ড অনুভূতি (Globus)", [r("Ignatia", 4), r("Lachesis", 4), r("Natrum mur", 3), r("Hyoscyamus", 3)]),
  E("গলা", "ডিপথেরিয়া", [r("Diphtherinum", 4), r("Lac caninum", 4), r("Mercurius cyan", 4), r("Apis", 3)]),
  E("গলা", "স্বরভঙ্গ — অভ্যাসগত", [r("Causticum", 4), r("Argentum met", 4), r("Phosphorus", 3), r("Selenium", 3), r("Arum tri", 3)]),

  // ───── পাকস্থলী (Stomach) — সম্প্রসারিত ─────
  E("পাকস্থলী", "ক্ষুধা — খাওয়ার পরই পুনরায়", [r("Iodum", 4), r("Lycopodium", 3), r("China", 3), r("Cina", 3)]),
  E("পাকস্থলী", "তৃষ্ণা — সামান্য পানির জন্য বারবার", [r("Arsenicum", 4), r("Pulsatilla", 3), r("Bismuth", 3)]),
  E("পাকস্থলী", "তৃষ্ণা — বরফের জন্য", [r("Phosphorus", 4), r("Mercurius", 3), r("Veratrum", 3)]),
  E("পাকস্থলী", "বমি — পিত্ত", [r("Iris vers", 4), r("Chelidonium", 4), r("Pulsatilla", 3), r("Bryonia", 3)]),
  E("পাকস্থলী", "বমি — রক্ত", [r("Ipecac", 4), r("Hamamelis", 4), r("Phosphorus", 3), r("Crotalus", 3), r("Millefolium", 3)]),
  E("পাকস্থলী", "বমি — গর্ভাবস্থায়", [r("Symphoricarpus", 4), r("Tabacum", 4), r("Ipecac", 4), r("Sepia", 3), r("Cocculus", 3)]),
  E("পাকস্থলী", "আলসার — পেপটিক", [r("Argentum nit", 4), r("Kali bich", 4), r("Atropinum", 3), r("Geranium", 3), r("Symphytum", 3)]),
  E("পাকস্থলী", "পেটে চাপ — খাওয়ার পর", [r("Nux vomica", 4), r("Lycopodium", 4), r("Carbo veg", 3), r("China", 3)]),
  E("পাকস্থলী", "অম্ল — ঢেঁকুরে জ্বালা", [r("Iris vers", 4), r("Robinia", 4), r("Sulphuric acid", 3), r("Capsicum", 3)]),

  // ───── পেট (Abdomen) — সম্প্রসারিত ─────
  E("পেট", "যকৃৎ — বর্ধিত", [r("Chelidonium", 4), r("Carduus mar", 4), r("Lycopodium", 3), r("Bryonia", 3), r("Magnesia mur", 3)]),
  E("পেট", "জন্ডিস — সাধারণ", [r("Chelidonium", 4), r("Carduus", 4), r("Chionanthus", 3), r("Natrum sulph", 3), r("Phosphorus", 3)]),
  E("পেট", "প্লীহা — বর্ধিত", [r("China", 4), r("Ceanothus", 4), r("Natrum mur", 3), r("Iberis", 3), r("Quinine", 3)]),
  E("পেট", "পেটে কোলিক — শিশুর", [r("Colocynth", 4), r("Magnesia phos", 4), r("Chamomilla", 4), r("Dioscorea", 3)]),
  E("পেট", "পেটে কোলিক — গরম প্রয়োগে উপশম", [r("Magnesia phos", 4), r("Colocynth", 3), r("Nux mosch", 3), r("Arsenicum", 3)]),
  E("পেট", "পেটে কোলিক — সামনে ঝুঁকলে উপশম", [r("Colocynth", 4), r("Magnesia phos", 3), r("Chamomilla", 3)]),
  E("পেট", "নাভিতে ব্যথা", [r("Nux vomica", 3), r("Cina", 4), r("Granatum", 3), r("Spigelia", 3)]),
  E("পেট", "তলপেট — ভারী অনুভূতি", [r("Sepia", 4), r("Murex", 3), r("Helonias", 3), r("Lilium tig", 3)]),

  // ───── মলদ্বার (Rectum) — সম্প্রসারিত ─────
  E("পরিপাকতন্ত্র", "ডায়রিয়া — ভয়ের পর", [r("Gelsemium", 4), r("Argentum nit", 4), r("Opium", 3), r("Aconite", 3)]),
  E("পরিপাকতন্ত্র", "ডায়রিয়া — দাঁত ওঠার সময়", [r("Chamomilla", 4), r("Calcarea phos", 4), r("Podophyllum", 3), r("Mercurius", 3)]),
  E("পরিপাকতন্ত্র", "ডায়রিয়া — দুধে অসহিষ্ণুতা", [r("Magnesia carb", 4), r("Aethusa", 4), r("Calcarea", 3), r("Natrum carb", 3)]),
  E("পরিপাকতন্ত্র", "ডায়রিয়া — প্রবল আকস্মিক, জলবৎ", [r("Veratrum", 4), r("Croton tig", 4), r("Podophyllum", 3), r("Jatropha", 3)]),
  E("পরিপাকতন্ত্র", "মলদ্বারে কুঁকড়ে যাওয়া অনুভূতি", [r("Nux vomica", 4), r("Ignatia", 3), r("Aesculus", 3)]),
  E("পরিপাকতন্ত্র", "মলদ্বারে ফিস্টুলা", [r("Berberis", 4), r("Silicea", 4), r("Calcarea sulph", 3), r("Causticum", 3), r("Hydrastis", 3)]),
  E("পরিপাকতন্ত্র", "কোষ্ঠকাঠিন্য — গর্ভাবস্থায়", [r("Sepia", 4), r("Alumina", 4), r("Nux vomica", 3), r("Collinsonia", 3)]),
  E("পরিপাকতন্ত্র", "মল — শক্ত কালো বল", [r("Opium", 4), r("Plumbum", 4), r("Magnesia mur", 3)]),
  E("পরিপাকতন্ত্র", "মল — পাতলা ঘিয়ের মতো", [r("Aloe", 4), r("Podophyllum", 4), r("Sulphur", 3)]),

  // ───── মূত্রতন্ত্র (Urinary) — সম্প্রসারিত ─────
  E("মূত্রতন্ত্র", "প্রস্রাব — অনিয়ন্ত্রিত (কাশি/হাঁচিতে)", [r("Causticum", 4), r("Natrum mur", 3), r("Pulsatilla", 3), r("Sepia", 3), r("Squilla", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাব — শয্যামূত্র (Bedwetting)", [r("Equisetum", 4), r("Causticum", 4), r("Kreosotum", 4), r("Sepia", 3), r("Belladonna", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাব — ঘন ঘন রাতে", [r("Phosphoric acid", 4), r("Kreosotum", 3), r("Lycopodium", 3), r("Pulsatilla", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাব — ধরে রাখতে অপারগ", [r("Causticum", 4), r("Apis", 3), r("Gelsemium", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাব — শুরু করতে কষ্ট", [r("Causticum", 4), r("Conium", 3), r("Hepar", 3), r("Clematis", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাবে আমিষ (Albuminuria)", [r("Apis", 4), r("Arsenicum", 4), r("Mercurius cor", 3), r("Terebinthina", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাবে রক্ত (Hematuria)", [r("Terebinthina", 4), r("Cantharis", 4), r("Hamamelis", 3), r("Phosphorus", 3), r("Millefolium", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাবে পুঁজ", [r("Hepar", 4), r("Mercurius cor", 3), r("Sarsaparilla", 3), r("Hydrastis", 3)]),
  E("মূত্রতন্ত্র", "প্রস্রাবে চিনি (Diabetes)", [r("Syzygium", 4), r("Phosphoric acid", 4), r("Uranium nit", 4), r("Cephalandra", 3), r("Insulinum", 3)]),

  // ───── পুরুষ জননাঙ্গ ─────
  E("পুরুষাঙ্গ", "প্রস্টেট — বর্ধিত", [r("Sabal serr", 4), r("Conium", 4), r("Thuja", 3), r("Pulsatilla", 3), r("Chimaphila", 3)]),
  E("পুরুষাঙ্গ", "শুক্রাণু দুর্বলতা", [r("Damiana", 4), r("Selenium", 4), r("Lycopodium", 3), r("Phosphoric acid", 3), r("X-ray", 3)]),
  E("পুরুষাঙ্গ", "যৌন দুর্বলতা — অতিভোগের পর", [r("Phosphoric acid", 4), r("Selenium", 4), r("Lycopodium", 3), r("Agnus", 3), r("China", 3)]),
  E("পুরুষাঙ্গ", "ধাতু ক্ষরণ — স্বপ্নদোষ", [r("Selenium", 4), r("Phosphoric acid", 4), r("Conium", 3), r("Natrum phos", 3), r("Staphysagria", 3)]),
  E("পুরুষাঙ্গ", "অণ্ডকোষ — ফোলা", [r("Pulsatilla", 4), r("Rhododendron", 4), r("Hamamelis", 3), r("Clematis", 3), r("Spongia", 3)]),
  E("পুরুষাঙ্গ", "শিশ্নচর্ম প্রদাহ (Balanitis)", [r("Mercurius", 4), r("Cinnabaris", 3), r("Thuja", 3), r("Nitric acid", 3)]),
  E("পুরুষাঙ্গ", "নপুংসকতা — মানসিক কারণে", [r("Lycopodium", 4), r("Argentum nit", 3), r("Caladium", 3), r("Selenium", 3)]),

  // ───── স্ত্রী জননাঙ্গ ─────
  E("স্ত্রী", "মাসিক — অনিয়মিত", [r("Pulsatilla", 4), r("Sepia", 4), r("Natrum mur", 3), r("Caulophyllum", 3), r("Calcarea", 3)]),
  E("স্ত্রী", "মাসিক — অতিরিক্ত স্রাব", [r("China", 4), r("Sabina", 4), r("Trillium", 4), r("Ipecac", 3), r("Calcarea", 3)]),
  E("স্ত্রী", "মাসিক — কম স্রাব", [r("Pulsatilla", 4), r("Graphites", 3), r("Senecio", 3), r("Conium", 3)]),
  E("স্ত্রী", "মাসিক — দেরিতে শুরু", [r("Pulsatilla", 4), r("Calcarea phos", 4), r("Senecio", 3), r("Natrum mur", 3)]),
  E("স্ত্রী", "মাসিকের আগে স্তন ব্যথা", [r("Conium", 4), r("Lac caninum", 4), r("Pulsatilla", 3), r("Calcarea", 3)]),
  E("স্ত্রী", "মাসিক ব্যথা (Dysmenorrhea)", [r("Magnesia phos", 4), r("Colocynth", 4), r("Chamomilla", 3), r("Caulophyllum", 3), r("Viburnum op", 3)]),
  E("স্ত্রী", "শ্বেতপ্রদর — ঘন হলুদ", [r("Pulsatilla", 4), r("Sepia", 4), r("Kreosotum", 3), r("Hydrastis", 3), r("Alumina", 3)]),
  E("স্ত্রী", "শ্বেতপ্রদর — পাতলা সবুজ", [r("Mercurius", 4), r("Natrum mur", 3), r("Sepia", 3)]),
  E("স্ত্রী", "জরায়ু — প্রোল্যাপ্স", [r("Sepia", 4), r("Helonias", 4), r("Lilium tig", 4), r("Aurum mur nat", 3), r("Podophyllum", 3)]),
  E("স্ত্রী", "ডিম্বাশয় — সিস্ট", [r("Apis", 4), r("Lachesis", 4), r("Pulsatilla", 3), r("Iodum", 3), r("Palladium", 3)]),
  E("স্ত্রী", "ফাইব্রয়েড", [r("Calcarea", 4), r("Aurum mur", 4), r("Phosphorus", 3), r("Thlaspi", 3), r("Fraxinus", 3)]),
  E("স্ত্রী", "বন্ধ্যাত্ব — অজানা কারণে", [r("Sepia", 4), r("Aurum mur nat", 4), r("Borax", 3), r("Natrum mur", 3), r("Phosphorus", 3)]),
  E("স্ত্রী", "গর্ভপাত — অভ্যাসগত", [r("Sabina", 4), r("Caulophyllum", 4), r("Sepia", 3), r("Viburnum op", 3), r("Aletris", 3)]),
  E("স্ত্রী", "প্রসব ব্যথা — দুর্বল", [r("Caulophyllum", 4), r("Pulsatilla", 4), r("Cimicifuga", 3), r("Gelsemium", 3)]),
  E("স্ত্রী", "স্তনে দুধ — কম", [r("Lac defloratum", 4), r("Pulsatilla", 3), r("Calcarea", 3), r("Urtica urens", 3)]),
  E("স্ত্রী", "স্তনে দুধ — শুকিয়ে দিতে", [r("Lac caninum", 4), r("Pulsatilla", 3), r("Urtica urens", 4)]),
  E("স্ত্রী", "মেনোপজ — গরম ঝলকানি (Hot flashes)", [r("Lachesis", 4), r("Sepia", 4), r("Sulphur", 3), r("Sanguinaria", 3), r("Glonoine", 3)]),

  // ───── স্বরযন্ত্র, শ্বাস, কাশি (Larynx/Respiration/Cough) — সম্প্রসারিত ─────
  E("শ্বাসতন্ত্র", "কাশি — শুকনো রাতে", [r("Hyoscyamus", 4), r("Drosera", 4), r("Conium", 3), r("Belladonna", 3)]),
  E("শ্বাসতন্ত্র", "কাশি — শয্যাগ্রহণে শুরু", [r("Hyoscyamus", 4), r("Drosera", 3), r("Phosphorus", 3), r("Conium", 3)]),
  E("শ্বাসতন্ত্র", "কাশি — মাথা ঠান্ডা হলে বৃদ্ধি", [r("Phosphorus", 4), r("Rumex", 4), r("Hepar", 3)]),
  E("শ্বাসতন্ত্র", "কাশি — হুপিং (Whooping cough)", [r("Drosera", 4), r("Cuprum", 4), r("Pertussinum", 4), r("Coccus cacti", 4), r("Mephitis", 3)]),
  E("শ্বাসতন্ত্র", "কাশি — কথা বললে বৃদ্ধি", [r("Phosphorus", 4), r("Stannum", 3), r("Hyoscyamus", 3)]),
  E("শ্বাসতন্ত্র", "কফ — হলুদ ঘন", [r("Pulsatilla", 4), r("Hydrastis", 4), r("Kali sulph", 3), r("Hepar", 3)]),
  E("শ্বাসতন্ত্র", "কফ — সবুজ আঠালো", [r("Kali bich", 4), r("Pulsatilla", 3), r("Mercurius", 3)]),
  E("শ্বাসতন্ত্র", "কফ — রক্তযুক্ত", [r("Phosphorus", 4), r("Ipecac", 4), r("Millefolium", 3), r("Ferrum phos", 3), r("Acalypha", 3)]),
  E("শ্বাসতন্ত্র", "ব্রংকাইটিস — শিশুর", [r("Antim tart", 4), r("Ipecac", 4), r("Phosphorus", 3), r("Bryonia", 3), r("Hepar", 3)]),
  E("শ্বাসতন্ত্র", "নিউমোনিয়া — শুরুর পর্যায়", [r("Aconite", 4), r("Ferrum phos", 4), r("Bryonia", 3), r("Phosphorus", 3)]),
  E("শ্বাসতন্ত্র", "নিউমোনিয়া — হেপাটাইজেশন", [r("Bryonia", 4), r("Phosphorus", 4), r("Chelidonium", 3), r("Sanguinaria", 3)]),
  E("শ্বাসতন্ত্র", "যক্ষ্মা (Tuberculosis)", [r("Tuberculinum", 4), r("Phosphorus", 4), r("Calcarea phos", 3), r("Stannum", 3), r("Bacillinum", 3)]),
  E("শ্বাসতন্ত্র", "শ্বাসকষ্ট — শোয়া অবস্থায় বৃদ্ধি", [r("Arsenicum", 4), r("Carbo veg", 4), r("Lachesis", 3), r("Spongia", 3)]),
  E("শ্বাসতন্ত্র", "শ্বাসকষ্ট — সিঁড়ি বাইতে গেলে", [r("Iodum", 4), r("Coca", 3), r("Calcarea", 3), r("Arsenicum", 3)]),

  // ───── বুক (Chest) ─────
  E("বুক", "বুক ধড়ফড় (Palpitation) — সামান্য পরিশ্রমে", [r("Spigelia", 4), r("Iodum", 4), r("Cactus", 4), r("Digitalis", 3), r("Aurum", 3)]),
  E("বুক", "বুক ধড়ফড় — শুয়ে বাঁ পাশে", [r("Phosphorus", 4), r("Lachesis", 3), r("Natrum mur", 3)]),
  E("বুক", "বুকে ব্যথা — বাঁ হাতে ছড়ায়", [r("Latrodectus", 4), r("Cactus", 4), r("Aconite", 3), r("Glonoine", 3)]),
  E("বুক", "এনজাইনা পেক্টোরিস", [r("Cactus", 4), r("Latrodectus", 4), r("Aurum", 3), r("Spigelia", 3), r("Naja", 3)]),
  E("বুক", "স্তনে গুটি", [r("Conium", 4), r("Phytolacca", 4), r("Asterias", 4), r("Carbo animalis", 3), r("Hydrastis", 3)]),
  E("বুক", "স্তনে ফোড়া (Mastitis)", [r("Phytolacca", 4), r("Belladonna", 4), r("Hepar", 3), r("Silicea", 3)]),

  // ───── পিঠ (Back) — সম্প্রসারিত ─────
  E("পিঠ", "কোমর ব্যথা — সকালে শয্যা ত্যাগে", [r("Rhus tox", 4), r("Sulphur", 3), r("Calcarea fluor", 3), r("Staphysagria", 3)]),
  E("পিঠ", "কোমর ব্যথা — দাঁড়ালে বৃদ্ধি", [r("Sulphur", 4), r("Aesculus", 4), r("Berberis", 3), r("Calcarea fluor", 3)]),
  E("পিঠ", "ঘাড় শক্ত", [r("Lachnanthes", 4), r("Cimicifuga", 4), r("Rhus tox", 3), r("Bryonia", 3), r("Dulcamara", 3)]),
  E("পিঠ", "সায়াটিকা — বাঁ পাশ", [r("Colocynth", 4), r("Magnesia phos", 3), r("Ammonium mur", 3)]),
  E("পিঠ", "সায়াটিকা — ডান পাশ", [r("Rhus tox", 4), r("Magnesia phos", 4), r("Lycopodium", 3), r("Bryonia", 3)]),
  E("পিঠ", "মেরুদণ্ড ব্যথা — স্পর্শে বৃদ্ধি", [r("Tarentula", 4), r("Theridion", 3), r("Phosphorus", 3), r("Chininum sulph", 3)]),
  E("পিঠ", "কোমর — স্ট্রেইন (ভারী ওঠানোর পর)", [r("Rhus tox", 4), r("Arnica", 4), r("Calcarea fluor", 3), r("Ruta", 3)]),

  // ───── অঙ্গপ্রত্যঙ্গ (Extremities) — সম্প্রসারিত ─────
  E("অঙ্গপ্রত্যঙ্গ", "জয়েন্ট — ঠান্ডা স্যাঁতসেঁতে আবহাওয়ায় বৃদ্ধি", [r("Rhus tox", 4), r("Dulcamara", 4), r("Calcarea", 3), r("Natrum sulph", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "জয়েন্ট — চলাচলে উপশম", [r("Rhus tox", 4), r("Pulsatilla", 3), r("Dulcamara", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "জয়েন্ট — বিশ্রামে উপশম", [r("Bryonia", 4), r("Colchicum", 3), r("Ledum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "কনুই — টেনিস এলবো", [r("Rhus tox", 4), r("Ruta", 4), r("Bryonia", 3), r("Calcarea fluor", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাঁটুর গভীরে ব্যথা", [r("Rhus tox", 4), r("Sticta", 3), r("Bryonia", 3), r("Iodum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ের গোড়ালিতে ব্যথা — সকালে প্রথম পদক্ষেপে", [r("Rhus tox", 4), r("Ammonium mur", 4), r("Aranea diadema", 3), r("Pulsatilla", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "হাত ঘামা", [r("Calcarea", 4), r("Silicea", 4), r("Sulphur", 3), r("Sepia", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "পা ঘামা — দুর্গন্ধযুক্ত", [r("Silicea", 4), r("Psorinum", 4), r("Graphites", 3), r("Baryta carb", 3), r("Sanicula", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "পা — ভেরিকোজ ভেইন", [r("Hamamelis", 4), r("Pulsatilla", 4), r("Calcarea fluor", 3), r("Lachesis", 3), r("Carbo veg", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "পায়ের গোছায় শিরায় টান (Cramps)", [r("Cuprum", 4), r("Magnesia phos", 4), r("Calcarea", 3), r("Veratrum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "নখ — ভেঙে যায়", [r("Silicea", 4), r("Antim crud", 3), r("Thuja", 3), r("Graphites", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "নখকুনি (Whitlow/Paronychia)", [r("Hepar", 4), r("Silicea", 4), r("Myristica", 4), r("Tarentula cub", 3), r("Anthracinum", 3)]),
  E("অঙ্গপ্রত্যঙ্গ", "অস্থিরতা — পায়ে (Restless legs)", [r("Zincum", 4), r("Tarentula", 4), r("Causticum", 3), r("Rhus tox", 3), r("Arsenicum", 3)]),

  // ───── ঘুম (Sleep) — সম্প্রসারিত ─────
  E("ঘুম", "ঘুমে দাঁত কিড়মিড়", [r("Cina", 4), r("Tuberculinum", 3), r("Santoninum", 3), r("Phytolacca", 3)]),
  E("ঘুম", "ঘুম — বহু স্বপ্ন", [r("Sulphur", 4), r("Natrum mur", 3), r("Cannabis ind", 3), r("Silicea", 3)]),
  E("ঘুম", "ঘুম — ভোরে শুধু গভীর", [r("Sulphur", 4), r("Natrum mur", 3), r("Lachesis", 3)]),
  E("ঘুম", "ঘুমে চমকে ওঠা", [r("Belladonna", 4), r("Hyoscyamus", 3), r("Aconite", 3), r("Stramonium", 3)]),
  E("ঘুম", "অনিদ্রা — রক্তচাপজনিত", [r("Aurum", 4), r("Glonoine", 3), r("Veratrum vir", 3)]),
  E("ঘুম", "অনিদ্রা — অতিরিক্ত আনন্দে", [r("Coffea", 4), r("Opium", 3)]),

  // ───── জ্বর (Fever) — সম্প্রসারিত ─────
  E("জ্বর", "ম্যালেরিয়া — প্রতিদিন (Quotidian)", [r("China", 4), r("Natrum mur", 4), r("Chininum sulph", 4), r("Arsenicum", 3)]),
  E("জ্বর", "ম্যালেরিয়া — তৃতীয় দিন (Tertian)", [r("Natrum mur", 4), r("China", 4), r("Arsenicum", 3), r("Cedron", 3)]),
  E("জ্বর", "ম্যালেরিয়া — চতুর্থ দিন (Quartan)", [r("China", 4), r("Eupatorium", 3), r("Pulsatilla", 3), r("Lycopodium", 3)]),
  E("জ্বর", "ডেঙ্গু জ্বর", [r("Eupatorium perf", 4), r("Rhus tox", 4), r("Bryonia", 3), r("Gelsemium", 3), r("China", 3)]),
  E("জ্বর", "টাইফয়েড — প্রথম সপ্তাহ", [r("Baptisia", 4), r("Bryonia", 4), r("Gelsemium", 3), r("Rhus tox", 3)]),
  E("জ্বর", "টাইফয়েড — দ্বিতীয় সপ্তাহ", [r("Bryonia", 4), r("Rhus tox", 4), r("Phosphorus", 3), r("Arsenicum", 3)]),
  E("জ্বর", "জ্বর — হাড়ে ব্যথাসহ", [r("Eupatorium perf", 4), r("Pyrogenium", 3), r("Rhus tox", 3)]),
  E("জ্বর", "জ্বর — ভয়ানক দুর্গন্ধযুক্ত ঘাম", [r("Pyrogenium", 4), r("Mercurius", 3), r("Psorinum", 3)]),
  E("জ্বর", "জ্বর — অবিরত উচ্চ তাপ", [r("Belladonna", 4), r("Aconite", 4), r("Pyrogenium", 3), r("Baptisia", 3)]),

  // ───── ঘাম (Perspiration) ─────
  E("ঘাম", "ঘাম — মাথায় শুধু (শিশু)", [r("Calcarea", 4), r("Silicea", 4), r("Sanicula", 3), r("Sulphur", 3)]),
  E("ঘাম", "ঘাম — একপাশে শরীরে", [r("Pulsatilla", 4), r("Nux vomica", 3), r("Sulphur", 3)]),
  E("ঘাম", "ঘাম — দুর্গন্ধযুক্ত (টক)", [r("Hepar", 4), r("Rheum", 3), r("Magnesia carb", 3), r("Silicea", 3)]),
  E("ঘাম", "ঘাম — উপশমহীন (Doesn't relieve)", [r("Mercurius", 4), r("Stannum", 3), r("Hepar", 3)]),
  E("ঘাম", "ঘাম — সামান্য পরিশ্রমে অতিরিক্ত", [r("Psorinum", 4), r("Sambucus", 3), r("Sepia", 3), r("China", 3)]),
  E("ঘাম", "রাতের ঘাম (Night sweats)", [r("Tuberculinum", 4), r("China", 4), r("Phosphorus", 3), r("Silicea", 3), r("Sambucus", 3)]),

  // ───── চামড়া (Skin) — সম্প্রসারিত ─────
  E("চামড়া", "একজিমা — শুষ্ক ফাটা", [r("Petroleum", 4), r("Graphites", 4), r("Sulphur", 3), r("Arsenicum", 3), r("Psorinum", 3)]),
  E("চামড়া", "একজিমা — কান্নাযুক্ত", [r("Graphites", 4), r("Mezereum", 4), r("Rhus tox", 3), r("Antim crud", 3)]),
  E("চামড়া", "সোরিয়াসিস", [r("Arsenicum iod", 4), r("Sepia", 4), r("Sulphur", 3), r("Psorinum", 3), r("Thyroidinum", 3), r("Petroleum", 3)]),
  E("চামড়া", "আমবাত (Urticaria)", [r("Apis", 4), r("Urtica urens", 4), r("Natrum mur", 3), r("Astacus", 3), r("Bovista", 3)]),
  E("চামড়া", "আমবাত — পরিশ্রমে", [r("Urtica urens", 4), r("Natrum mur", 3), r("Apis", 3), r("Sanguinaria", 3)]),
  E("চামড়া", "আঁচিল (Warts)", [r("Thuja", 4), r("Causticum", 4), r("Nitric acid", 3), r("Antim crud", 3), r("Dulcamara", 3)]),
  E("চামড়া", "কর্ন (Corn)", [r("Antim crud", 4), r("Silicea", 3), r("Ranunculus bulb", 3), r("Sulphur", 3)]),
  E("চামড়া", "পাঁচড়া (Scabies)", [r("Sulphur", 4), r("Psorinum", 4), r("Mercurius", 3), r("Sepia", 3)]),
  E("চামড়া", "ফোড়া — বারবার", [r("Silicea", 4), r("Hepar", 4), r("Sulphur", 3), r("Tarentula cub", 3), r("Anthracinum", 3)]),
  E("চামড়া", "দাদ (Ringworm)", [r("Sepia", 4), r("Tellurium", 4), r("Bacillinum", 4), r("Sulphur", 3), r("Chrysarobin", 3)]),
  E("চামড়া", "ত্বকে চুলকানি — রাতে শয্যার গরমে", [r("Sulphur", 4), r("Mercurius", 3), r("Mezereum", 3), r("Psorinum", 3)]),
  E("চামড়া", "শ্বেতী (Vitiligo)", [r("Arsenicum sulph flav", 4), r("Hydrocotyle", 4), r("Natrum mur", 3), r("Silicea", 3)]),
  E("চামড়া", "হার্পিস জোস্টার (Shingles)", [r("Rhus tox", 4), r("Mezereum", 4), r("Ranunculus bulb", 4), r("Arsenicum", 3), r("Variolinum", 3)]),
  E("চামড়া", "অ্যালোপেসিয়া এরিয়াটা", [r("Phosphorus", 4), r("Fluoric acid", 4), r("Vinca minor", 3), r("Selenium", 3)]),

  // ───── সাধারণ (Generalities) — সম্প্রসারিত ─────
  E("সাধারণ", "ঠান্ডা লাগে — অসহ্য", [r("Silicea", 4), r("Psorinum", 4), r("Calcarea", 3), r("Sepia", 3), r("Hepar", 3)]),
  E("সাধারণ", "গরম সহ্য হয় না", [r("Pulsatilla", 4), r("Sulphur", 4), r("Lachesis", 3), r("Apis", 3), r("Iodum", 3)]),
  E("সাধারণ", "ডান পাশের লক্ষণ প্রবণ", [r("Lycopodium", 4), r("Belladonna", 3), r("Apis", 3), r("Chelidonium", 3)]),
  E("সাধারণ", "বাঁ পাশের লক্ষণ প্রবণ", [r("Lachesis", 4), r("Sepia", 3), r("Phosphorus", 3), r("Spigelia", 3)]),
  E("সাধারণ", "ঠান্ডা পানি — তীব্র ইচ্ছা", [r("Phosphorus", 4), r("Bryonia", 4), r("Veratrum", 3), r("Sulphur", 3)]),
  E("সাধারণ", "মিষ্টি — তীব্র ইচ্ছা", [r("Argentum nit", 4), r("Sulphur", 4), r("Lycopodium", 3), r("China", 3)]),
  E("সাধারণ", "মিষ্টি — অরুচি", [r("Graphites", 4), r("Sulphur", 3), r("Natrum mur", 3)]),
  E("সাধারণ", "লবণ — তীব্র ইচ্ছা", [r("Natrum mur", 4), r("Calcarea", 3), r("Phosphorus", 3), r("Veratrum", 3)]),
  E("সাধারণ", "ডিম — তীব্র ইচ্ছা", [r("Calcarea", 4), r("Pulsatilla", 3)]),
  E("সাধারণ", "মাছ — অরুচি", [r("Colchicum", 4), r("Graphites", 3), r("Silicea", 3)]),
  E("সাধারণ", "টক — তীব্র ইচ্ছা", [r("Hepar", 4), r("Veratrum", 3), r("Antim crud", 3), r("Natrum phos", 3)]),
  E("সাধারণ", "দুধে অসহিষ্ণুতা", [r("Magnesia carb", 4), r("Aethusa", 4), r("Calcarea", 3), r("Natrum carb", 3), r("Lac defloratum", 3)]),
  E("সাধারণ", "মাংসে অরুচি", [r("Silicea", 4), r("Sulphur", 3), r("Pulsatilla", 3), r("Calcarea", 3)]),
  E("সাধারণ", "চর্বিযুক্ত খাবারে অরুচি", [r("Pulsatilla", 4), r("Hepar", 3), r("Natrum mur", 3), r("Sepia", 3)]),
  E("সাধারণ", "অতিকায় স্থূলতা (Obesity)", [r("Calcarea", 4), r("Antim crud", 4), r("Graphites", 3), r("Fucus", 3), r("Phytolacca berry", 3)]),
  E("সাধারণ", "রক্তাল্পতা (Anemia)", [r("Ferrum", 4), r("China", 4), r("Natrum mur", 3), r("Picric acid", 3), r("Cinchona", 3)]),
  E("সাধারণ", "উচ্চ রক্তচাপ", [r("Aurum", 4), r("Glonoine", 4), r("Veratrum vir", 4), r("Rauwolfia", 4), r("Natrum mur", 3), r("Crataegus", 3)]),
  E("সাধারণ", "নিম্ন রক্তচাপ", [r("Gelsemium", 4), r("Naja", 3), r("Viscum alb", 3), r("Veratrum", 3)]),
  E("সাধারণ", "ক্যান্সার — সহায়ক চিকিৎসা", [r("Carcinosin", 4), r("Conium", 4), r("Hydrastis", 3), r("Arsenicum", 3), r("Thuja", 3), r("Scirrhinum", 3)]),
  E("সাধারণ", "অস্ত্রোপচারের পর কাটা ব্যথা", [r("Staphysagria", 4), r("Arnica", 4), r("Calendula", 4), r("Hypericum", 3)]),
  E("সাধারণ", "আঘাত — চূর্ণ", [r("Arnica", 4), r("Bellis per", 4), r("Hamamelis", 3), r("Rhus tox", 3)]),
  E("সাধারণ", "আঘাত — মেরুদণ্ড", [r("Hypericum", 4), r("Arnica", 4), r("Bellis per", 3), r("Natrum sulph", 3)]),
  E("সাধারণ", "ধাক্কা/শক", [r("Aconite", 4), r("Arnica", 4), r("Camphora", 3), r("Veratrum", 3), r("Carbo veg", 3)]),
  E("সাধারণ", "টিকার পর জটিলতা", [r("Thuja", 4), r("Silicea", 4), r("Sulphur", 3), r("Malandrinum", 3)]),
  E("সাধারণ", "অ্যানাফাইলেক্সিস", [r("Apis", 4), r("Carbolic acid", 4), r("Histaminum", 3), r("Adrenalinum", 3)]),
];

export default BUILTIN_RUBRICS;

