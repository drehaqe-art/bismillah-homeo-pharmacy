// ─── বাংলা ব্যবহারিক রিপার্টরি ─────────────────────────────────────
// উৎস: Boericke, Kent, Allen's Keynotes, Lippe — বাংলায় ব্যবহারিকভাবে সংকলিত।
// লক্ষ্য: বাংলাদেশ/ভারতের সাধারণ রোগ-লক্ষণ অনুযায়ী দ্রুত প্রেসক্রাইবিং সহায়িকা।

export type BanglaGrade = 1 | 2 | 3 | 4;
export type BanglaRemedy = { name: string; grade: BanglaGrade };
export type BanglaEntry = {
  id: string;
  symptom: string;
  category: string;
  remedies: BanglaRemedy[];
  note?: string;
};

const r = (name: string, grade: BanglaGrade = 2): BanglaRemedy => ({ name, grade });

let _id = 0;
const E = (
  category: string,
  symptom: string,
  remedies: BanglaRemedy[],
  note?: string,
): BanglaEntry => ({
  id: `bn-${(++_id).toString().padStart(4, "0")}`,
  category,
  symptom,
  remedies,
  note,
});

export const BANGLA_REPERTORY: BanglaEntry[] = [
  // ───── জ্বর ─────
  E("জ্বর", "হঠাৎ উচ্চ জ্বর — ঠাণ্ডা লেগে", [r("Aconite", 4), r("Belladonna", 4), r("Ferrum phos", 3)]),
  E("জ্বর", "জ্বরের সাথে কাঁপুনি", [r("China", 4), r("Nat mur", 3), r("Eupatorium perf", 4), r("Arsenicum", 3)]),
  E("জ্বর", "ম্যালেরিয়া জ্বর — পর্যায়ক্রমিক", [r("China", 4), r("Nat mur", 4), r("Chininum sulph", 4), r("Cedron", 3)]),
  E("জ্বর", "টাইফয়েড জ্বর — দুর্বলতা সহ", [r("Baptisia", 4), r("Pyrogenium", 4), r("Arsenicum", 4), r("Muriatic acid", 3)]),
  E("জ্বর", "ডেঙ্গু — হাড়ে ব্যথা", [r("Eupatorium perf", 4), r("Rhus tox", 3), r("Bryonia", 3), r("Gelsemium", 3)]),
  E("জ্বর", "চিকুনগুনিয়া — অস্থিসন্ধিতে তীব্র ব্যথা", [r("Eupatorium perf", 4), r("Polyporus pinicola", 3), r("Rhus tox", 3), r("Bryonia", 3)]),
  E("জ্বর", "ভাইরাল জ্বর — অলসতা সহ", [r("Gelsemium", 4), r("Bryonia", 3), r("Rhus tox", 3)]),
  E("জ্বর", "জ্বর ঘামের পর কমে না", [r("Mercurius", 4), r("Calcarea", 3), r("Sambucus", 3)]),

  // ───── সর্দি–কাশি ─────
  E("সর্দি–কাশি", "সর্দি — পানির মত, হাঁচি সহ", [r("Allium cepa", 4), r("Nat mur", 3), r("Arsenicum", 3)]),
  E("সর্দি–কাশি", "সর্দি — নাক বন্ধ, রাত্রে বাড়ে", [r("Nux vomica", 4), r("Sambucus", 4), r("Lycopodium", 3)]),
  E("সর্দি–কাশি", "সর্দি — গাঢ় হলুদ-সবুজ", [r("Pulsatilla", 4), r("Kali bich", 4), r("Hydrastis", 3)]),
  E("সর্দি–কাশি", "শুকনো কাশি — রাত্রে", [r("Drosera", 4), r("Hyoscyamus", 3), r("Rumex", 3)]),
  E("সর্দি–কাশি", "কাশি — কথা বললে বাড়ে", [r("Phosphorus", 4), r("Rumex", 4), r("Spongia", 3)]),
  E("সর্দি–কাশি", "কাশি — শুয়ে পড়লে বাড়ে", [r("Drosera", 4), r("Hyoscyamus", 4), r("Pulsatilla", 3)]),
  E("সর্দি–কাশি", "হুপিং কাশি", [r("Drosera", 4), r("Coccus cacti", 4), r("Cuprum met", 3), r("Mephitis", 3)]),
  E("সর্দি–কাশি", "শ্বাসকষ্ট — হাঁপানি, রাতে ২–৪টায়", [r("Kali carb", 4), r("Arsenicum", 4), r("Sambucus", 3)]),
  E("সর্দি–কাশি", "শ্বাসকষ্ট — গরমে বাড়ে", [r("Pulsatilla", 4), r("Apis", 3), r("Sulphur", 3)]),
  E("সর্দি–কাশি", "গলায় খুসখুস — কথা বললে কাশি", [r("Rumex", 4), r("Phosphorus", 4), r("Hyoscyamus", 3)]),

  // ───── পেটের সমস্যা ─────
  E("পেটের সমস্যা", "অম্ল — ঢেকুর সহ", [r("Nux vomica", 4), r("Carbo veg", 4), r("Robinia", 4), r("Iris vers", 3)]),
  E("পেটের সমস্যা", "অম্ল — রাত্রে শুলে গলায়", [r("Robinia", 4), r("Sulphuric acid", 3), r("Phosphorus", 3)]),
  E("পেটের সমস্যা", "গ্যাস্ট্রিক — খাওয়ার পর পেট ফাঁপা", [r("Carbo veg", 4), r("Lycopodium", 4), r("China", 3)]),
  E("পেটের সমস্যা", "বমি — পানি পান করার পর", [r("Phosphorus", 4), r("Bismuth", 3), r("Arsenicum", 3)]),
  E("পেটের সমস্যা", "বমি — গর্ভাবস্থায়", [r("Symphoricarpus", 4), r("Ipecac", 4), r("Nux vomica", 3), r("Sepia", 3)]),
  E("পেটের সমস্যা", "ডায়রিয়া — খাবার বিষক্রিয়া", [r("Arsenicum", 4), r("Veratrum alb", 4), r("Carbo veg", 3)]),
  E("পেটের সমস্যা", "ডায়রিয়া — সকালে বিছানা থেকে উঠেই", [r("Sulphur", 4), r("Aloe", 4), r("Bryonia", 3), r("Podophyllum", 4)]),
  E("পেটের সমস্যা", "শিশুর দাঁত উঠাকালীন ডায়রিয়া", [r("Chamomilla", 4), r("Calcarea phos", 4), r("Aethusa", 3)]),
  E("পেটের সমস্যা", "আমাশয় — কোঁথ সহ", [r("Mercurius cor", 4), r("Mercurius sol", 4), r("Aloe", 3), r("Capsicum", 3)]),
  E("পেটের সমস্যা", "কোষ্ঠকাঠিন্য — মলত্যাগের ইচ্ছা নেই", [r("Opium", 4), r("Bryonia", 3), r("Alumina", 3)]),
  E("পেটের সমস্যা", "কোষ্ঠকাঠিন্য — শক্ত, শুষ্ক মল", [r("Bryonia", 4), r("Nat mur", 3), r("Alumina", 3)]),
  E("পেটের সমস্যা", "কোষ্ঠকাঠিন্য — অসম্পূর্ণ মলত্যাগ", [r("Nux vomica", 4), r("Lycopodium", 3), r("Sepia", 3)]),
  E("পেটের সমস্যা", "পেটে কৃমি", [r("Cina", 4), r("Santoninum", 4), r("Teucrium", 3), r("Spigelia", 3)]),
  E("পেটের সমস্যা", "অর্শ — রক্তস্রাব সহ", [r("Hamamelis", 4), r("Millefolium", 3), r("Phosphorus", 3)]),
  E("পেটের সমস্যা", "অর্শ — ব্যথাযুক্ত, জ্বালা", [r("Aesculus", 4), r("Ratanhia", 4), r("Nitric acid", 3)]),
  E("পেটের সমস্যা", "ফিসচুলা — মলদ্বারে", [r("Berberis vulg", 4), r("Silicea", 4), r("Calcarea phos", 3)]),

  // ───── যকৃৎ ─────
  E("যকৃৎ", "জন্ডিস — তীব্র", [r("Chelidonium", 4), r("Carduus mar", 4), r("Phosphorus", 3), r("Mercurius", 3)]),
  E("যকৃৎ", "ফ্যাটি লিভার", [r("Chelidonium", 4), r("Carduus mar", 4), r("Lycopodium", 3), r("Nux vomica", 3)]),
  E("যকৃৎ", "যকৃতের ব্যথা — ডান কাঁধে ছড়ায়", [r("Chelidonium", 4), r("Bryonia", 3), r("Sanguinaria", 3)]),

  // ───── কিডনি ও মূত্র ─────
  E("কিডনি ও মূত্র", "কিডনিতে পাথর — তীব্র শূল", [r("Berberis vulg", 4), r("Cantharis", 4), r("Lycopodium", 3), r("Sarsaparilla", 3)]),
  E("কিডনি ও মূত্র", "মূত্রনালীর সংক্রমণ — জ্বালাপোড়া", [r("Cantharis", 4), r("Apis", 4), r("Sarsaparilla", 3)]),
  E("কিডনি ও মূত্র", "ঘন ঘন প্রস্রাব — ডায়াবেটিসে", [r("Syzygium", 4), r("Phosphoric acid", 3), r("Uranium nit", 3)]),
  E("কিডনি ও মূত্র", "রাত্রে প্রস্রাব — বার বার", [r("Lycopodium", 4), r("Causticum", 3), r("Kali phos", 3)]),
  E("কিডনি ও মূত্র", "শিশুর শয্যা–প্রস্রাব (bed-wetting)", [r("Causticum", 4), r("Equisetum", 4), r("Kreosote", 3), r("Sepia", 3)]),
  E("কিডনি ও মূত্র", "প্রস্টেটে বৃদ্ধি — বৃদ্ধ পুরুষ", [r("Sabal serr", 4), r("Conium", 3), r("Thuja", 3), r("Selenium", 3)]),

  // ───── স্ত্রীরোগ ─────
  E("স্ত্রীরোগ", "ঋতুস্রাব — দেরিতে, কম", [r("Pulsatilla", 4), r("Kali carb", 3), r("Senecio", 3)]),
  E("স্ত্রীরোগ", "ঋতুস্রাব — অতিরিক্ত, রক্তস্রাব", [r("Sabina", 4), r("Trillium", 4), r("Ipecac", 3), r("China", 3)]),
  E("স্ত্রীরোগ", "ঋতুস্রাব — ব্যথাযুক্ত (dysmenorrhea)", [r("Magnesia phos", 4), r("Colocynth", 4), r("Viburnum op", 3), r("Cimicifuga", 3)]),
  E("স্ত্রীরোগ", "শ্বেতপ্রদর — ঘন, হলুদ", [r("Pulsatilla", 4), r("Kreosote", 3), r("Sepia", 3)]),
  E("স্ত্রীরোগ", "শ্বেতপ্রদর — জ্বালাযুক্ত, ক্ষারক", [r("Kreosote", 4), r("Sepia", 4), r("Borax", 3)]),
  E("স্ত্রীরোগ", "মেনোপজ — গরম ঝলকানি (hot flush)", [r("Lachesis", 4), r("Sepia", 4), r("Sulphur", 3), r("Sanguinaria", 3)]),
  E("স্ত্রীরোগ", "জরায়ুর টিউমার / ফাইব্রয়েড", [r("Aurum mur nat", 4), r("Thlaspi", 3), r("Fraxinus amer", 3), r("Calcarea fluor", 3)]),
  E("স্ত্রীরোগ", "ডিম্বাশয়ে সিস্ট (PCOS)", [r("Apis", 3), r("Lachesis", 3), r("Pulsatilla", 4), r("Sepia", 4)]),
  E("স্ত্রীরোগ", "বন্ধ্যাত্ব — ঋতু অনিয়মিত", [r("Pulsatilla", 4), r("Sepia", 4), r("Aurum mur nat", 3)]),
  E("স্ত্রীরোগ", "গর্ভস্রাব প্রবণতা", [r("Sabina", 4), r("Sepia", 3), r("Viburnum op", 3), r("Caulophyllum", 3)]),
  E("স্ত্রীরোগ", "প্রসব–ব্যথা দুর্বল", [r("Caulophyllum", 4), r("Pulsatilla", 3), r("Cimicifuga", 3)]),
  E("স্ত্রীরোগ", "স্তনে পিণ্ড — ব্যথাযুক্ত", [r("Conium", 4), r("Phytolacca", 4), r("Bellis per", 3)]),
  E("স্ত্রীরোগ", "দুধ কমে যাওয়া", [r("Urtica urens", 4), r("Pulsatilla", 3), r("Asafoetida", 3)]),

  // ───── ত্বক ─────
  E("ত্বক", "একজিমা — শুষ্ক, ফাটা", [r("Petroleum", 4), r("Graphites", 4), r("Sulphur", 3)]),
  E("ত্বক", "একজিমা — ভেজা, রস ক্ষরণ", [r("Graphites", 4), r("Mezereum", 4), r("Rhus tox", 3)]),
  E("ত্বক", "সোরিয়াসিস", [r("Arsenicum alb", 4), r("Sulphur", 3), r("Petroleum", 3), r("Thyroidinum", 3)]),
  E("ত্বক", "চুলকানি — রাত্রে বাড়ে", [r("Sulphur", 4), r("Mezereum", 3), r("Rhus tox", 3)]),
  E("ত্বক", "আমবাত (Urticaria)", [r("Apis", 4), r("Urtica urens", 4), r("Astacus", 3)]),
  E("ত্বক", "ব্রণ — কিশোরী", [r("Berberis aqui", 4), r("Sulphur iod", 3), r("Kali brom", 3), r("Hepar sulph", 3)]),
  E("ত্বক", "ফোঁড়া — পুনরাবৃত্ত", [r("Silicea", 4), r("Hepar sulph", 4), r("Calcarea sulph", 3)]),
  E("ত্বক", "দাদ (Ringworm)", [r("Tellurium", 4), r("Sepia", 4), r("Bacillinum", 3), r("Chrysarobinum", 3)]),
  E("ত্বক", "শ্বেতী (Vitiligo / লিউকোডার্মা)", [r("Arsenicum sulph flav", 4), r("Nat mur", 3), r("Sepia", 3), r("Calcarea carb", 3)]),
  E("ত্বক", "আঁচিল (Warts)", [r("Thuja", 4), r("Causticum", 4), r("Antim crud", 3)]),
  E("ত্বক", "হাত-পা ফাটা — শীতে", [r("Petroleum", 4), r("Graphites", 3), r("Sarsaparilla", 3)]),

  // ───── মানসিক ─────
  E("মানসিক", "উদ্বেগ — পরীক্ষার আগে", [r("Argentum nit", 4), r("Gelsemium", 4), r("Lycopodium", 3)]),
  E("মানসিক", "মৃত্যুর ভয় — হঠাৎ", [r("Aconite", 4), r("Arsenicum", 4)]),
  E("মানসিক", "শোক — প্রিয়জনের হারানো", [r("Ignatia", 4), r("Nat mur", 4), r("Phosphoric acid", 3)]),
  E("মানসিক", "অনিদ্রা — চিন্তায়", [r("Coffea", 4), r("Nux vomica", 3), r("Kali phos", 3)]),
  E("মানসিক", "অনিদ্রা — দুঃস্বপ্ন", [r("Kali brom", 4), r("Stramonium", 3), r("Aconite", 3)]),
  E("মানসিক", "অমনোযোগ — শিশু পড়াশোনায়", [r("Baryta carb", 4), r("Calcarea phos", 4), r("Anacardium", 3)]),
  E("মানসিক", "রাগ — সামান্য কারণে", [r("Nux vomica", 4), r("Chamomilla", 4), r("Staphysagria", 3)]),
  E("মানসিক", "বিষাদ (Depression) — কাঁদে না", [r("Nat mur", 4), r("Sepia", 4), r("Aurum met", 4)]),
  E("মানসিক", "আত্মহত্যার চিন্তা", [r("Aurum met", 4), r("Nat sulph", 4), r("Psorinum", 3)]),

  // ───── শিশুরোগ ─────
  E("শিশুরোগ", "দাঁত উঠাকালীন কান্না, জ্বর", [r("Chamomilla", 4), r("Calcarea phos", 4), r("Belladonna", 3)]),
  E("শিশুরোগ", "শিশু কোলে নিলে শান্ত", [r("Chamomilla", 4), r("Pulsatilla", 3)]),
  E("শিশুরোগ", "অপুষ্টি — দুর্বল হাড়", [r("Calcarea phos", 4), r("Silicea", 3), r("Calcarea carb", 3)]),
  E("শিশুরোগ", "হাম (Measles)", [r("Pulsatilla", 4), r("Aconite", 3), r("Bryonia", 3), r("Morbillinum", 3)]),
  E("শিশুরোগ", "মাম্পস", [r("Mercurius", 4), r("Pilocarpus", 4), r("Belladonna", 3)]),
  E("শিশুরোগ", "চিকেন পক্স", [r("Rhus tox", 4), r("Antim tart", 4), r("Variolinum", 3)]),
  E("শিশুরোগ", "শিশুর রাত্রিকালীন ভয়", [r("Stramonium", 4), r("Aconite", 3), r("Kali brom", 3)]),

  // ───── পুরুষরোগ ─────
  E("পুরুষরোগ", "যৌন দুর্বলতা — মানসিক চাপে", [r("Lycopodium", 4), r("Caladium", 3), r("Selenium", 3), r("Agnus cast", 3)]),
  E("পুরুষরোগ", "শীঘ্রপতন", [r("Selenium", 4), r("Lycopodium", 3), r("Phosphoric acid", 3), r("Conium", 3)]),
  E("পুরুষরোগ", "স্বপ্নদোষ (Spermatorrhoea)", [r("Phosphoric acid", 4), r("China", 3), r("Selenium", 3), r("Conium", 3)]),
  E("পুরুষরোগ", "হাইড্রোসিল", [r("Rhododendron", 4), r("Pulsatilla", 3), r("Clematis", 3), r("Iodum", 3)]),
  E("পুরুষরোগ", "ভেরিকোসিল", [r("Hamamelis", 4), r("Pulsatilla", 3), r("Aurum met", 3)]),

  // ───── বাত–ব্যথা ─────
  E("বাত–ব্যথা", "বাত — ঠাণ্ডা ও স্যাঁতস্যাঁতে আবহাওয়ায় বাড়ে", [r("Rhus tox", 4), r("Dulcamara", 4), r("Rhododendron", 3)]),
  E("বাত–ব্যথা", "বাত — নড়াচড়ায় বাড়ে, বিশ্রামে কমে", [r("Bryonia", 4), r("Colchicum", 3)]),
  E("বাত–ব্যথা", "বাত — নড়াচড়া শুরু করলে কমে", [r("Rhus tox", 4), r("Pulsatilla", 3)]),
  E("বাত–ব্যথা", "গাউট — মেটাটারসাল জয়েন্টে", [r("Colchicum", 4), r("Benzoic acid", 4), r("Urtica urens", 3), r("Ledum", 3)]),
  E("বাত–ব্যথা", "সায়াটিকা — ডান পাশে", [r("Mag phos", 4), r("Colocynth", 4), r("Rhus tox", 3)]),
  E("বাত–ব্যথা", "সায়াটিকা — বাম পাশে", [r("Colocynth", 4), r("Gnaphalium", 3), r("Hypericum", 3)]),
  E("বাত–ব্যথা", "কোমর ব্যথা — ভারী জিনিস ওঠানোর পর", [r("Rhus tox", 4), r("Calcarea carb", 3), r("Arnica", 3)]),
  E("বাত–ব্যথা", "ঘাড় ব্যথা — কম্পিউটার ব্যবহারে", [r("Cimicifuga", 4), r("Rhus tox", 3), r("Lachnanthes", 3)]),
  E("বাত–ব্যথা", "হিল স্পার (Calcaneal spur)", [r("Calcarea fluor", 4), r("Ammonium mur", 3), r("Rhus tox", 3)]),

  // ───── ডায়াবেটিস ─────
  E("ডায়াবেটিস", "ডায়াবেটিস — ঘন ঘন প্রস্রাব ও তৃষ্ণা", [r("Syzygium", 4), r("Cephalandra", 4), r("Uranium nit", 3), r("Phosphoric acid", 3)]),
  E("ডায়াবেটিস", "ডায়াবেটিক নিউরোপ্যাথি", [r("Phosphoric acid", 4), r("Plumbum met", 3), r("Kali phos", 3)]),
  E("ডায়াবেটিস", "ডায়াবেটিক ক্ষত — সারে না", [r("Secale cor", 4), r("Arsenicum", 4), r("Silicea", 3)]),

  // ───── রক্তচাপ ও হৃদরোগ ─────
  E("রক্তচাপ ও হৃদরোগ", "উচ্চ রক্তচাপ — মাথাব্যথা সহ", [r("Glonoine", 4), r("Belladonna", 3), r("Aurum met", 3), r("Nat mur", 3)]),
  E("রক্তচাপ ও হৃদরোগ", "নিম্ন রক্তচাপ — দুর্বলতা", [r("Gelsemium", 4), r("China", 3), r("Veratrum alb", 3)]),
  E("রক্তচাপ ও হৃদরোগ", "হৃদকম্পন — উদ্বেগে", [r("Aconite", 4), r("Cactus", 4), r("Spigelia", 3)]),
  E("রক্তচাপ ও হৃদরোগ", "এনজাইনা — বুকে চাপা ব্যথা", [r("Cactus", 4), r("Latrodectus", 3), r("Spigelia", 3), r("Glonoine", 3)]),
  E("রক্তচাপ ও হৃদরোগ", "কোলেস্টেরল বৃদ্ধি", [r("Allium sativum", 4), r("Aurum met", 3), r("Cholesterinum", 3)]),

  // ───── থাইরয়েড ─────
  E("থাইরয়েড", "হাইপোথাইরয়েড — মোটা, ঠাণ্ডা সহ্য নয়", [r("Calcarea carb", 4), r("Graphites", 3), r("Thyroidinum", 4)]),
  E("থাইরয়েড", "হাইপারথাইরয়েড — পাতলা, কাঁপুনি", [r("Iodum", 4), r("Lycopus", 4), r("Natrum mur", 3), r("Thyroidinum", 3)]),
  E("থাইরয়েড", "গলগণ্ড (Goitre)", [r("Iodum", 4), r("Calcarea iod", 4), r("Fucus ves", 3), r("Spongia", 3)]),

  // ───── চোখ-কান-নাক-গলা ─────
  E("চোখ-কান-নাক-গলা", "চোখে কনজাঙ্কটিভাইটিস", [r("Euphrasia", 4), r("Pulsatilla", 3), r("Argentum nit", 3)]),
  E("চোখ-কান-নাক-গলা", "অঞ্জনি (Stye)", [r("Pulsatilla", 4), r("Staphysagria", 4), r("Silicea", 3)]),
  E("চোখ-কান-নাক-গলা", "কানে পুঁজ — দীর্ঘস্থায়ী", [r("Mercurius", 4), r("Hepar sulph", 4), r("Psorinum", 3), r("Tellurium", 3)]),
  E("চোখ-কান-নাক-গলা", "টনসিল বৃদ্ধি — বার বার", [r("Baryta carb", 4), r("Hepar sulph", 4), r("Calcarea carb", 3), r("Tuberculinum", 3)]),
  E("চোখ-কান-নাক-গলা", "গলায় কাঁটা–বিদ্ধবৎ ব্যথা", [r("Hepar sulph", 4), r("Argentum nit", 3), r("Nitric acid", 3)]),
  E("চোখ-কান-নাক-গলা", "সাইনোসাইটিস — কপালে চাপা ব্যথা", [r("Kali bich", 4), r("Hydrastis", 3), r("Silicea", 3), r("Hepar sulph", 3)]),
  E("চোখ-কান-নাক-গলা", "নাকে পলিপ", [r("Teucrium", 4), r("Sanguinaria nit", 3), r("Calcarea carb", 3), r("Thuja", 3)]),
  E("চোখ-কান-নাক-গলা", "এডিনয়েড — শিশু", [r("Agraphis nut", 4), r("Baryta carb", 3), r("Calcarea carb", 3)]),

  // ───── জরুরি ─────
  E("জরুরি", "আঘাত / মার লাগা (trauma)", [r("Arnica", 4), r("Bellis per", 3), r("Hypericum", 3)]),
  E("জরুরি", "স্নায়ুতে আঘাত — হাত/পায়ের আঙুল", [r("Hypericum", 4), r("Arnica", 3), r("Ledum", 3)]),
  E("জরুরি", "পোড়া (Burns)", [r("Cantharis", 4), r("Causticum", 3), r("Urtica urens", 3)]),
  E("জরুরি", "কুকুরে কামড়", [r("Hypericum", 4), r("Belladonna", 3), r("Lyssin", 4)]),
  E("জরুরি", "সাপের কামড়", [r("Lachesis", 4), r("Naja", 4), r("Crotalus h", 3)]),
  E("জরুরি", "মৌমাছি/বোলতার হুল", [r("Apis", 4), r("Ledum", 3), r("Urtica urens", 3)]),
  E("জরুরি", "অজ্ঞান — দুর্বলতা থেকে", [r("Carbo veg", 4), r("China", 3), r("Veratrum alb", 3)]),
  E("জরুরি", "শক — তীব্র ভয়ের পর", [r("Aconite", 4), r("Opium", 3), r("Gelsemium", 3)]),
  E("জরুরি", "লু লাগা (Sunstroke)", [r("Glonoine", 4), r("Belladonna", 4), r("Natrum carb", 3), r("Amyl nit", 3)]),
  E("জরুরি", "রক্তক্ষরণ — উজ্জ্বল লাল", [r("Ipecac", 4), r("Millefolium", 4), r("Phosphorus", 3), r("Ferrum phos", 3)]),
  E("জরুরি", "রক্তক্ষরণ — কালচে, চাপ চাপ", [r("Crotalus h", 4), r("Lachesis", 3), r("Secale cor", 3)]),
  E("জরুরি", "অপারেশন–পরবর্তী দুর্বলতা", [r("Arnica", 4), r("Staphysagria", 4), r("Calendula", 3), r("Bellis per", 3)]),
  E("জরুরি", "মচকে যাওয়া (Sprain)", [r("Rhus tox", 4), r("Ruta", 4), r("Arnica", 3), r("Bryonia", 3)]),
  E("জরুরি", "হাড় ভাঙা — জোড় লাগানোয়", [r("Symphytum", 4), r("Calcarea phos", 4), r("Arnica", 3)]),
  E("জরুরি", "মোটরযান/ভ্রমণ বমি", [r("Cocculus", 4), r("Tabacum", 4), r("Petroleum", 3), r("Nux vomica", 3)]),

  // ───── মাথাব্যথা ─────
  E("মাথাব্যথা", "মাইগ্রেন — ডান পাশে, সূর্যোদয়ে বাড়ে", [r("Sanguinaria", 4), r("Iris vers", 4), r("Belladonna", 3), r("Silicea", 3)]),
  E("মাথাব্যথা", "মাইগ্রেন — বাম পাশে", [r("Spigelia", 4), r("Sepia", 3), r("Lachesis", 3)]),
  E("মাথাব্যথা", "মাথাব্যথা — রোদে বেড়ে", [r("Glonoine", 4), r("Belladonna", 4), r("Natrum carb", 3)]),
  E("মাথাব্যথা", "মাথাব্যথা — ক্ষুধায়, খেলে কমে", [r("Anacardium", 4), r("Sulphur", 3), r("Phosphorus", 3)]),
  E("মাথাব্যথা", "মাথাব্যথা — চোখের উপর, চশমার প্রয়োজন", [r("Ruta", 4), r("Onosmodium", 3), r("Natrum mur", 3)]),
  E("মাথাব্যথা", "টেনশন মাথাব্যথা — মাথায় বাঁধনের মত", [r("Gelsemium", 4), r("Nux vomica", 3), r("Kali phos", 3)]),
  E("মাথাব্যথা", "মাথায় ভার — ঠাণ্ডা লেগে", [r("Bryonia", 4), r("Nux vomica", 3), r("Belladonna", 3)]),

  // ───── ভার্টিগো ─────
  E("ভার্টিগো", "মাথা ঘোরা — শুয়ে পাশ ফিরলে", [r("Conium", 4), r("Bryonia", 3), r("Belladonna", 3)]),
  E("ভার্টিগো", "মাথা ঘোরা — চোখ বন্ধ করলে বাড়ে", [r("Argentum nit", 4), r("Theridion", 3), r("Lachesis", 3)]),
  E("ভার্টিগো", "মাথা ঘোরা — বৃদ্ধ বয়সে", [r("Conium", 4), r("Baryta carb", 3), r("Ambra grisea", 3)]),

  // ───── স্নায়বিক ─────
  E("স্নায়বিক", "মৃগী (Epilepsy) — খিঁচুনি", [r("Cuprum met", 4), r("Bufo rana", 4), r("Cicuta", 3), r("Hyoscyamus", 3)]),
  E("স্নায়বিক", "পক্ষাঘাত (Paralysis) — একপাশে", [r("Causticum", 4), r("Plumbum met", 3), r("Gelsemium", 3)]),
  E("স্নায়বিক", "মুখমণ্ডলের পক্ষাঘাত (Bell's palsy)", [r("Causticum", 4), r("Aconite", 3), r("Kali phos", 3)]),
  E("স্নায়বিক", "কাঁপুনি (Parkinson-সদৃশ)", [r("Mercurius", 4), r("Zincum met", 3), r("Gelsemium", 3), r("Agaricus", 3)]),
  E("স্নায়বিক", "ট্রাইজেমিনাল নিউরালজিয়া", [r("Spigelia", 4), r("Mag phos", 4), r("Verbascum", 3), r("Kalmia", 3)]),
  E("স্নায়বিক", "হাত–পা অসাড় (Numbness)", [r("Aconite", 4), r("Kali phos", 3), r("Hypericum", 3)]),

  // ───── অ্যালার্জি ─────
  E("অ্যালার্জি", "ধুলাবালিতে হাঁচি", [r("Arsenicum iod", 4), r("Sabadilla", 4), r("Allium cepa", 3)]),
  E("অ্যালার্জি", "ফুলের রেণুতে অ্যালার্জি", [r("Sabadilla", 4), r("Wyethia", 4), r("Arundo mauri", 3)]),
  E("অ্যালার্জি", "খাদ্য অ্যালার্জি — ঝিনুক/মাছে", [r("Urtica urens", 4), r("Astacus", 4), r("Carbo veg", 3)]),
  E("অ্যালার্জি", "দুধে অ্যালার্জি (Lactose)", [r("Aethusa", 4), r("Magnesia carb", 3), r("Natrum carb", 3)]),

  // ───── চুল ও নখ ─────
  E("চুল ও নখ", "চুল পড়া — সন্তান জন্মের পর", [r("Sepia", 4), r("Natrum mur", 3), r("Lycopodium", 3)]),
  E("চুল ও নখ", "টাক (Alopecia areata)", [r("Fluoric acid", 4), r("Phosphorus", 3), r("Vinca minor", 3), r("Thallium", 3)]),
  E("চুল ও নখ", "খুশকি (Dandruff)", [r("Thuja", 4), r("Kali sulph", 3), r("Graphites", 3), r("Sepia", 3)]),
  E("চুল ও নখ", "নখ ভঙ্গুর, ফাটে", [r("Silicea", 4), r("Antim crud", 3), r("Thuja", 3)]),
  E("চুল ও নখ", "নখের ছত্রাক (Fungus)", [r("Antim crud", 4), r("Silicea", 3), r("Thuja", 3), r("Graphites", 3)]),
  E("চুল ও নখ", "পাকা চুল — অকাল", [r("Lycopodium", 4), r("Phosphoric acid", 3), r("Natrum mur", 3)]),

  // ───── দাঁত ও মুখ ─────
  E("দাঁত ও মুখ", "দাঁতে ব্যথা — ঠাণ্ডা পানিতে বাড়ে", [r("Antim crud", 4), r("Coffea", 3), r("Mercurius", 3)]),
  E("দাঁত ও মুখ", "দাঁতে ব্যথা — গরম পানিতে বাড়ে", [r("Pulsatilla", 4), r("Chamomilla", 3), r("Bryonia", 3)]),
  E("দাঁত ও মুখ", "মাড়ি থেকে রক্ত", [r("Mercurius", 4), r("Kreosote", 4), r("Phosphorus", 3), r("Carbo veg", 3)]),
  E("দাঁত ও মুখ", "মুখে ঘা (Aphthae)", [r("Borax", 4), r("Mercurius", 4), r("Nitric acid", 3), r("Kali mur", 3)]),
  E("দাঁত ও মুখ", "মুখে দুর্গন্ধ", [r("Mercurius", 4), r("Kreosote", 3), r("Carbo veg", 3), r("Pulsatilla", 3)]),
  E("দাঁত ও মুখ", "জিহ্বায় সাদা প্রলেপ", [r("Antim crud", 4), r("Mercurius", 3), r("Kali mur", 3)]),

  // ───── ঘুম ─────
  E("ঘুম", "ঘুমের মধ্যে দাঁত কড়মড়", [r("Cina", 4), r("Santoninum", 3), r("Podophyllum", 3)]),
  E("ঘুম", "ঘুমের মধ্যে হাঁটা (Somnambulism)", [r("Kali brom", 4), r("Silicea", 3), r("Natrum mur", 3)]),
  E("ঘুম", "নাক ডাকা", [r("Opium", 4), r("Lac caninum", 3), r("Chinin sulph", 3)]),
  E("ঘুম", "ঘুম ভেঙে যায় ৩টায়", [r("Nux vomica", 4), r("Kali carb", 4), r("Sulphur", 3)]),

  // ───── ওজন ও শক্তি ─────
  E("ওজন ও শক্তি", "মেদ বৃদ্ধি — পেটে ও কোমরে", [r("Calcarea carb", 4), r("Phytolacca berry", 4), r("Fucus ves", 3), r("Antimon crud", 3)]),
  E("ওজন ও শক্তি", "রুচিহীনতা", [r("Alfalfa", 4), r("China", 3), r("Nux vomica", 3), r("Lycopodium", 3)]),
  E("ওজন ও শক্তি", "সাধারণ দুর্বলতা — অসুস্থতার পর", [r("China", 4), r("Alfalfa", 4), r("Kali phos", 3), r("Avena sat", 3)]),
  E("ওজন ও শক্তি", "শিশুর ওজন বাড়ে না", [r("Calcarea phos", 4), r("Natrum mur", 3), r("Silicea", 3), r("Tuberculinum", 3)]),

  // ───── মৌসুমি ও সংক্রামক ─────
  E("মৌসুমি ও সংক্রামক", "কোভিড–পরবর্তী দুর্বলতা", [r("Gelsemium", 4), r("Phosphoric acid", 4), r("China", 3), r("Arsenicum", 3)]),
  E("মৌসুমি ও সংক্রামক", "স্বাদ/গন্ধ চলে যাওয়া", [r("Natrum mur", 4), r("Pulsatilla", 3), r("Sepia", 3), r("Anosmia — Silicea", 3)]),
  E("মৌসুমি ও সংক্রামক", "হেপাটাইটিস (Viral)", [r("Chelidonium", 4), r("Phosphorus", 3), r("Carduus mar", 3), r("Bryonia", 3)]),
  E("মৌসুমি ও সংক্রামক", "যক্ষ্মা (TB) — কাশি সহ", [r("Tuberculinum", 4), r("Phosphorus", 3), r("Calcarea phos", 3), r("Stannum", 3)]),
];

export const BANGLA_CHAPTERS = Array.from(new Set(BANGLA_REPERTORY.map((e) => e.category)));
