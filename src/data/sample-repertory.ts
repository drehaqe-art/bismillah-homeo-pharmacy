// Curated Bengali repertory starter dataset.
// Source attribution defaults to Kent's Repertory of the Homœopathic Materia Medica
// (J. T. Kent, 6th ed.). Grades follow Kent's convention: 3 = bold (most reliable),
// 2 = italic, 1 = plain. Notes capture keynotes and modalities (< worse, > better).
export type SampleRemedy = { name: string; grade: 1 | 2 | 3; note?: string };
export type SampleEntry = {
  symptom: string;
  category: string;
  remedies: SampleRemedy[];
  source?: string;
  notes?: string;
};


export const sampleRepertory: SampleEntry[] = [
  // মাথা
  { symptom: "মাথাব্যথা — ঠান্ডা প্রয়োগে উপশম", category: "মাথা", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Apis Mel", grade: 2 }, { name: "Aloe", grade: 2 }] },
  { symptom: "মাথাব্যথা — গরম প্রয়োগে উপশম", category: "মাথা", remedies: [{ name: "Silicea", grade: 3 }, { name: "Magnesia Phos", grade: 3 }, { name: "Rhus Tox", grade: 2 }] },
  { symptom: "মাথাব্যথা — মাসিকের সময়", category: "মাথা", remedies: [{ name: "Sepia", grade: 3 }, { name: "Cyclamen", grade: 3 }, { name: "Lachesis", grade: 2 }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "মাথাব্যথা — ক্ষুধার্ত অবস্থায়", category: "মাথা", remedies: [{ name: "Sulphur", grade: 3 }, { name: "Cactus", grade: 2 }, { name: "Lycopodium", grade: 2 }] },
  { symptom: "মাথা ঝিমঝিম — দুর্বলতাজনিত", category: "মাথা", remedies: [{ name: "China", grade: 3 }, { name: "Phosphoric Acid", grade: 3 }, { name: "Gelsemium", grade: 2 }] },
  { symptom: "মাথার ত্বকে চুলকানি", category: "মাথা", remedies: [{ name: "Sulphur", grade: 3 }, { name: "Graphites", grade: 2 }, { name: "Mezereum", grade: 2 }] },
  { symptom: "চুল পড়া — মাসিকের পর", category: "মাথা", remedies: [{ name: "Sepia", grade: 3 }, { name: "Natrum Mur", grade: 2 }, { name: "Lycopodium", grade: 2 }] },
  { symptom: "টাক — গুচ্ছাকারে", category: "মাথা", remedies: [{ name: "Phosphorus", grade: 3 }, { name: "Fluoric Acid", grade: 3 }, { name: "Selenium", grade: 2 }] },
  // চোখ
  { symptom: "চোখ লাল — জ্বালাযুক্ত", category: "চোখ", remedies: [{ name: "Belladonna", grade: 3 }, { name: "Euphrasia", grade: 3 }, { name: "Argentum Nit", grade: 2 }] },
  { symptom: "চোখের পানি — জ্বালাযুক্ত", category: "চোখ", remedies: [{ name: "Euphrasia", grade: 3 }, { name: "Allium Cepa", grade: 2 }, { name: "Arsenicum Album", grade: 2 }] },
  { symptom: "চোখের পাতা ফোলা", category: "চোখ", remedies: [{ name: "Apis Mel", grade: 3 }, { name: "Kali Carb", grade: 3 }, { name: "Arsenicum Album", grade: 2 }] },
  { symptom: "কনজাংকটিভাইটিস — পুঁজযুক্ত", category: "চোখ", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Argentum Nit", grade: 3 }, { name: "Mercurius", grade: 2 }] },
  { symptom: "চোখের অঞ্জনি (Stye)", category: "চোখ", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Staphysagria", grade: 3 }, { name: "Hepar Sulph", grade: 2 }] },
  { symptom: "দৃষ্টি ঝাপসা — পড়ার সময়", category: "চোখ", remedies: [{ name: "Ruta", grade: 3 }, { name: "Natrum Mur", grade: 2 }, { name: "Phosphorus", grade: 2 }] },
  { symptom: "চোখে ব্যথা — মাথাব্যথার সাথে", category: "চোখ", remedies: [{ name: "Spigelia", grade: 3 }, { name: "Gelsemium", grade: 2 }, { name: "Sanguinaria", grade: 2 }] },
  // কান
  { symptom: "কান ব্যথা — হঠাৎ, লাল", category: "কান", remedies: [{ name: "Belladonna", grade: 3 }, { name: "Aconite", grade: 2 }, { name: "Ferrum Phos", grade: 2 }] },
  { symptom: "কান ব্যথা — ছুঁলে অসহ্য", category: "কান", remedies: [{ name: "Hepar Sulph", grade: 3 }, { name: "Chamomilla", grade: 3 }, { name: "Mercurius", grade: 2 }] },
  { symptom: "কান থেকে পুঁজ স্রাব", category: "কান", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Hepar Sulph", grade: 3 }, { name: "Silicea", grade: 2 }, { name: "Mercurius", grade: 2 }] },
  { symptom: "কানে শব্দ (Tinnitus)", category: "কান", remedies: [{ name: "China", grade: 3 }, { name: "Salicylic Acid", grade: 3 }, { name: "Chininum Sulph", grade: 2 }] },
  { symptom: "শ্রবণশক্তি কমে যাওয়া", category: "কান", remedies: [{ name: "Causticum", grade: 3 }, { name: "Kali Mur", grade: 2 }, { name: "Pulsatilla", grade: 2 }] },
  // নাক
  { symptom: "সর্দি — ঘন হলুদ স্রাব", category: "নাক", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Kali Bich", grade: 3 }, { name: "Hydrastis", grade: 2 }] },
  { symptom: "নাক বন্ধ — রাতে বৃদ্ধি", category: "নাক", remedies: [{ name: "Nux Vomica", grade: 3 }, { name: "Ammonium Carb", grade: 3 }, { name: "Lycopodium", grade: 2 }] },
  { symptom: "ঘ্রাণশক্তি লোপ", category: "নাক", remedies: [{ name: "Natrum Mur", grade: 3 }, { name: "Pulsatilla", grade: 2 }, { name: "Silicea", grade: 2 }] },
  { symptom: "হাঁচি — সকালে বারবার", category: "নাক", remedies: [{ name: "Arsenicum Album", grade: 3 }, { name: "Nux Vomica", grade: 3 }, { name: "Sabadilla", grade: 2 }] },
  { symptom: "নাকে চুলকানি", category: "নাক", remedies: [{ name: "Cina", grade: 3 }, { name: "Sulphur", grade: 2 }, { name: "Arum Triph", grade: 2 }] },
  // মুখ
  { symptom: "মুখে ঘা (Aphthae)", category: "মুখ", remedies: [{ name: "Borax", grade: 3 }, { name: "Mercurius", grade: 3 }, { name: "Nitric Acid", grade: 2 }, { name: "Kali Mur", grade: 2 }] },
  { symptom: "জিভে সাদা প্রলেপ", category: "মুখ", remedies: [{ name: "Antim Crud", grade: 3 }, { name: "Mercurius", grade: 2 }, { name: "Kali Mur", grade: 2 }] },
  { symptom: "জিভ লাল ও পরিষ্কার", category: "মুখ", remedies: [{ name: "Crotalus", grade: 3 }, { name: "Pyrogen", grade: 2 }, { name: "Rhus Tox", grade: 2 }] },
  { symptom: "জিভে মানচিত্রের মত দাগ", category: "মুখ", remedies: [{ name: "Natrum Mur", grade: 3 }, { name: "Taraxacum", grade: 3 }, { name: "Mercurius", grade: 2 }] },
  { symptom: "মুখ থেকে দুর্গন্ধ", category: "মুখ", remedies: [{ name: "Mercurius", grade: 3 }, { name: "Kreosote", grade: 3 }, { name: "Nitric Acid", grade: 2 }, { name: "Carbo Veg", grade: 2 }] },
  { symptom: "লালা ঝরা — অতিরিক্ত", category: "মুখ", remedies: [{ name: "Mercurius", grade: 3 }, { name: "Lyssin", grade: 2 }, { name: "Iodum", grade: 2 }] },
  { symptom: "দাঁত ব্যথা — ঠান্ডা পানিতে উপশম", category: "মুখ", remedies: [{ name: "Coffea Cruda", grade: 3 }, { name: "Bismuth", grade: 2 }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "দাঁত ব্যথা — গরমে বৃদ্ধি", category: "মুখ", remedies: [{ name: "Chamomilla", grade: 3 }, { name: "Coffea Cruda", grade: 2 }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "মাড়ি থেকে রক্ত", category: "মুখ", remedies: [{ name: "Mercurius", grade: 3 }, { name: "Phosphorus", grade: 3 }, { name: "Kreosote", grade: 2 }, { name: "Carbo Veg", grade: 2 }] },
  // গলা
  { symptom: "গলা ব্যথা — ডান পাশে শুরু", category: "গলা", remedies: [{ name: "Lycopodium", grade: 3 }, { name: "Belladonna", grade: 2 }, { name: "Apis Mel", grade: 2 }] },
  { symptom: "গলা ব্যথা — বাম পাশে শুরু", category: "গলা", remedies: [{ name: "Lachesis", grade: 3 }, { name: "Sabadilla", grade: 2 }, { name: "Lac Caninum", grade: 2 }] },
  { symptom: "গলা ব্যথা — গরম পানীয়ে উপশম", category: "গলা", remedies: [{ name: "Lycopodium", grade: 3 }, { name: "Arsenicum Album", grade: 2 }, { name: "Rhus Tox", grade: 2 }] },
  { symptom: "গলা ব্যথা — ঠান্ডা পানীয়ে উপশম", category: "গলা", remedies: [{ name: "Apis Mel", grade: 3 }, { name: "Lachesis", grade: 2 }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "টনসিল ফোলা — পুঁজযুক্ত", category: "গলা", remedies: [{ name: "Hepar Sulph", grade: 3 }, { name: "Mercurius", grade: 3 }, { name: "Silicea", grade: 2 }] },
  { symptom: "গলা ভাঙ্গা (Hoarseness)", category: "গলা", remedies: [{ name: "Causticum", grade: 3 }, { name: "Phosphorus", grade: 3 }, { name: "Argentum Met", grade: 2 }, { name: "Carbo Veg", grade: 2 }] },
  { symptom: "ডিপথেরিয়া", category: "গলা", remedies: [{ name: "Diphtherinum", grade: 3 }, { name: "Lac Caninum", grade: 2 }, { name: "Apis Mel", grade: 2 }] },
  // শ্বাসতন্ত্র
  { symptom: "কাশি — রাতে শুতে বৃদ্ধি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Drosera", grade: 3 }, { name: "Hyoscyamus", grade: 3 }, { name: "Conium", grade: 2 }] },
  { symptom: "কাশি — কথা বললে বৃদ্ধি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Phosphorus", grade: 3 }, { name: "Stannum", grade: 2 }, { name: "Rumex Crispus", grade: 2 }] },
  { symptom: "কাশি — ঠান্ডা বাতাসে বৃদ্ধি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Rumex Crispus", grade: 3 }, { name: "Phosphorus", grade: 2 }, { name: "Hepar Sulph", grade: 2 }] },
  { symptom: "কাশি — উষ্ণ ঘরে বৃদ্ধি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Bryonia", grade: 2 }, { name: "Apis Mel", grade: 2 }] },
  { symptom: "হাঁপানি — ভোর ১-৩ টায় বৃদ্ধি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Kali Carb", grade: 3 }, { name: "Arsenicum Album", grade: 2 }] },
  { symptom: "হাঁপানি — মধ্যরাতের পর বৃদ্ধি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Arsenicum Album", grade: 3 }, { name: "Sambucus", grade: 2 }] },
  { symptom: "নিউমোনিয়া — ডান ফুসফুসে", category: "শ্বাসতন্ত্র", remedies: [{ name: "Bryonia", grade: 3 }, { name: "Chelidonium", grade: 3 }, { name: "Phosphorus", grade: 2 }] },
  { symptom: "নিউমোনিয়া — বাম ফুসফুসে", category: "শ্বাসতন্ত্র", remedies: [{ name: "Phosphorus", grade: 3 }, { name: "Sulphur", grade: 2 }, { name: "Lachesis", grade: 2 }] },
  { symptom: "ফুসফুসে রক্তস্রাব", category: "শ্বাসতন্ত্র", remedies: [{ name: "Phosphorus", grade: 3 }, { name: "Ipecac", grade: 3 }, { name: "Millefolium", grade: 2 }] },
  { symptom: "বুকে চাপ অনুভব", category: "শ্বাসতন্ত্র", remedies: [{ name: "Cactus", grade: 3 }, { name: "Spongia", grade: 2 }, { name: "Lachesis", grade: 2 }] },
  // হৃদযন্ত্র
  { symptom: "হৃদকম্পন — উত্তেজনায়", category: "হৃদযন্ত্র", remedies: [{ name: "Aconite", grade: 3 }, { name: "Argentum Nit", grade: 3 }, { name: "Gelsemium", grade: 2 }] },
  { symptom: "হৃদকম্পন — বাম পাশে শুতে বৃদ্ধি", category: "হৃদযন্ত্র", remedies: [{ name: "Phosphorus", grade: 3 }, { name: "Spigelia", grade: 2 }, { name: "Lachesis", grade: 2 }] },
  { symptom: "বুকে ব্যথা — বাম বাহুতে ছড়ায়", category: "হৃদযন্ত্র", remedies: [{ name: "Cactus", grade: 3 }, { name: "Latrodectus", grade: 3 }, { name: "Spigelia", grade: 2 }] },
  { symptom: "উচ্চ রক্তচাপ", category: "হৃদযন্ত্র", remedies: [{ name: "Aurum Met", grade: 3 }, { name: "Baryta Mur", grade: 2 }, { name: "Glonoine", grade: 2 }] },
  { symptom: "নিম্ন রক্তচাপ — দুর্বলতা", category: "হৃদযন্ত্র", remedies: [{ name: "China", grade: 3 }, { name: "Carbo Veg", grade: 2 }, { name: "Veratrum Album", grade: 2 }] },
  // পরিপাকতন্ত্র
  { symptom: "পেটে গ্যাস — উপরের পেট", category: "পরিপাকতন্ত্র", remedies: [{ name: "Carbo Veg", grade: 3 }, { name: "China", grade: 2 }, { name: "Asafoetida", grade: 2 }] },
  { symptom: "পেটে গ্যাস — নিচের পেট", category: "পরিপাকতন্ত্র", remedies: [{ name: "Lycopodium", grade: 3 }, { name: "China", grade: 2 }, { name: "Magnesia Phos", grade: 2 }] },
  { symptom: "পিপাসা — অল্প পরিমাণে বারবার", category: "পরিপাকতন্ত্র", remedies: [{ name: "Arsenicum Album", grade: 3 }, { name: "Chelidonium", grade: 2 }] },
  { symptom: "পিপাসা — প্রচুর ঠান্ডা পানি", category: "পরিপাকতন্ত্র", remedies: [{ name: "Phosphorus", grade: 3 }, { name: "Bryonia", grade: 3 }, { name: "Veratrum Album", grade: 2 }] },
  { symptom: "পিপাসাহীনতা — জ্বরেও", category: "পরিপাকতন্ত্র", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Apis Mel", grade: 2 }, { name: "Gelsemium", grade: 2 }] },
  { symptom: "খিদে নেই", category: "পরিপাকতন্ত্র", remedies: [{ name: "China", grade: 3 }, { name: "Natrum Mur", grade: 2 }, { name: "Antim Crud", grade: 2 }] },
  { symptom: "অত্যধিক ক্ষুধা — তবু ক্ষীণতা", category: "পরিপাকতন্ত্র", remedies: [{ name: "Iodum", grade: 3 }, { name: "Natrum Mur", grade: 3 }, { name: "Tuberculinum", grade: 2 }] },
  { symptom: "দুধে অসহিষ্ণুতা", category: "পরিপাকতন্ত্র", remedies: [{ name: "Lac Defloratum", grade: 3 }, { name: "Magnesia Mur", grade: 3 }, { name: "Natrum Carb", grade: 2 }] },
  { symptom: "চর্বি/ঘি অসহিষ্ণু", category: "পরিপাকতন্ত্র", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Carbo Veg", grade: 2 }, { name: "Thuja", grade: 2 }] },
  { symptom: "পেঁয়াজে অসহিষ্ণু", category: "পরিপাকতন্ত্র", remedies: [{ name: "Thuja", grade: 3 }, { name: "Lycopodium", grade: 2 }, { name: "Sulphur", grade: 2 }] },
  { symptom: "ডায়রিয়া — ভোরে বৃদ্ধি (৪-৫ টা)", category: "পরিপাকতন্ত্র", remedies: [{ name: "Sulphur", grade: 3 }, { name: "Podophyllum", grade: 3 }, { name: "Rumex Crispus", grade: 2 }] },
  { symptom: "ডায়রিয়া — দাঁত ওঠার সময়", category: "পরিপাকতন্ত্র", remedies: [{ name: "Chamomilla", grade: 3 }, { name: "Calcarea Phos", grade: 2 }, { name: "Podophyllum", grade: 2 }] },
  { symptom: "আমাশয় — রক্ত-শ্লেষ্মা", category: "পরিপাকতন্ত্র", remedies: [{ name: "Mercurius", grade: 3 }, { name: "Aloe", grade: 2 }, { name: "Cantharis", grade: 2 }] },
  { symptom: "কলেরা — পানির মত মল", category: "পরিপাকতন্ত্র", remedies: [{ name: "Veratrum Album", grade: 3 }, { name: "Camphora", grade: 3 }, { name: "Cuprum Met", grade: 2 }] },
  { symptom: "যকৃৎ রোগ — ডান কাঁধে ব্যথা", category: "পরিপাকতন্ত্র", remedies: [{ name: "Chelidonium", grade: 3 }, { name: "Lycopodium", grade: 2 }, { name: "Bryonia", grade: 2 }] },
  { symptom: "জন্ডিস", category: "পরিপাকতন্ত্র", remedies: [{ name: "Chelidonium", grade: 3 }, { name: "Chionanthus", grade: 3 }, { name: "Lycopodium", grade: 2 }] },
  { symptom: "পিত্তথলির পাথর", category: "পরিপাকতন্ত্র", remedies: [{ name: "Berberis Vulg", grade: 3 }, { name: "Chelidonium", grade: 2 }, { name: "Cholesterinum", grade: 2 }] },
  // মূত্রতন্ত্র
  { symptom: "মূত্রকৃচ্ছ্রতা — জ্বালাযুক্ত", category: "মূত্রতন্ত্র", remedies: [{ name: "Cantharis", grade: 3 }, { name: "Apis Mel", grade: 3 }, { name: "Mercurius Cor", grade: 2 }] },
  { symptom: "ঘন ঘন প্রস্রাব — রাতে", category: "মূত্রতন্ত্র", remedies: [{ name: "Causticum", grade: 3 }, { name: "Sepia", grade: 2 }, { name: "Rhus Aromatica", grade: 2 }] },
  { symptom: "শয্যামূত্র (Bed wetting)", category: "মূত্রতন্ত্র", remedies: [{ name: "Causticum", grade: 3 }, { name: "Equisetum", grade: 3 }, { name: "Kreosote", grade: 2 }] },
  { symptom: "কিডনি পাথর — ডান পাশে", category: "মূত্রতন্ত্র", remedies: [{ name: "Berberis Vulg", grade: 3 }, { name: "Lycopodium", grade: 3 }, { name: "Sarsaparilla", grade: 2 }] },
  { symptom: "কিডনি পাথর — বাম পাশে", category: "মূত্রতন্ত্র", remedies: [{ name: "Berberis Vulg", grade: 3 }, { name: "Tabacum", grade: 2 }, { name: "Pareira Brava", grade: 2 }] },
  { symptom: "প্রস্রাবে অ্যালবুমিন", category: "মূত্রতন্ত্র", remedies: [{ name: "Apis Mel", grade: 3 }, { name: "Apocynum", grade: 2 }, { name: "Mercurius Cor", grade: 2 }] },
  { symptom: "মূত্রনালীর সংক্রমণ", category: "মূত্রতন্ত্র", remedies: [{ name: "Cantharis", grade: 3 }, { name: "Sarsaparilla", grade: 2 }, { name: "Staphysagria", grade: 2 }] },
  // স্ত্রীরোগ
  { symptom: "মাসিক — অনিয়মিত, দেরিতে", category: "স্ত্রীরোগ", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Sepia", grade: 2 }, { name: "Graphites", grade: 2 }] },
  { symptom: "মাসিক — অল্প, কালচে", category: "স্ত্রীরোগ", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Cyclamen", grade: 2 }, { name: "Cocculus", grade: 2 }] },
  { symptom: "মাসিক — প্রচুর, উজ্জ্বল লাল", category: "স্ত্রীরোগ", remedies: [{ name: "Ipecac", grade: 3 }, { name: "Millefolium", grade: 3 }, { name: "Phosphorus", grade: 2 }] },
  { symptom: "মাসিকের আগে স্তন ব্যথা", category: "স্ত্রীরোগ", remedies: [{ name: "Conium", grade: 3 }, { name: "Lac Caninum", grade: 3 }, { name: "Calcarea Carb", grade: 2 }] },
  { symptom: "শ্বেতপ্রদর — হলুদ পুঁজযুক্ত", category: "স্ত্রীরোগ", remedies: [{ name: "Sepia", grade: 3 }, { name: "Hydrastis", grade: 3 }, { name: "Kreosote", grade: 2 }] },
  { symptom: "শ্বেতপ্রদর — দুধের মত", category: "স্ত্রীরোগ", remedies: [{ name: "Calcarea Carb", grade: 3 }, { name: "Pulsatilla", grade: 2 }, { name: "Borax", grade: 2 }] },
  { symptom: "মেনোপজ — গরম ভাব", category: "স্ত্রীরোগ", remedies: [{ name: "Lachesis", grade: 3 }, { name: "Sepia", grade: 3 }, { name: "Sulphur", grade: 2 }, { name: "Sanguinaria", grade: 2 }] },
  { symptom: "গর্ভপাত — অভ্যাসগত", category: "স্ত্রীরোগ", remedies: [{ name: "Sabina", grade: 3 }, { name: "Sepia", grade: 2 }, { name: "Caulophyllum", grade: 2 }] },
  { symptom: "বন্ধ্যাত্ব", category: "স্ত্রীরোগ", remedies: [{ name: "Sepia", grade: 3 }, { name: "Borax", grade: 2 }, { name: "Aletris Far", grade: 2 }] },
  { symptom: "জরায়ুর প্রদাহ", category: "স্ত্রীরোগ", remedies: [{ name: "Sepia", grade: 3 }, { name: "Aurum Mur", grade: 2 }, { name: "Helonias", grade: 2 }] },
  // পুরুষ
  { symptom: "যৌন দুর্বলতা", category: "পুরুষ", remedies: [{ name: "Lycopodium", grade: 3 }, { name: "Selenium", grade: 3 }, { name: "Agnus Castus", grade: 2 }, { name: "Caladium", grade: 2 }] },
  { symptom: "শুক্রতারল্য (Spermatorrhoea)", category: "পুরুষ", remedies: [{ name: "Phosphoric Acid", grade: 3 }, { name: "Staphysagria", grade: 2 }, { name: "Selenium", grade: 2 }] },
  { symptom: "প্রোস্টেট বৃদ্ধি", category: "পুরুষ", remedies: [{ name: "Sabal Serrulata", grade: 3 }, { name: "Conium", grade: 2 }, { name: "Thuja", grade: 2 }] },
  { symptom: "হাইড্রোসিল", category: "পুরুষ", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Rhododendron", grade: 2 }, { name: "Spongia", grade: 2 }] },
  // চর্ম
  { symptom: "চুলকানি — গরম পানিতে বৃদ্ধি", category: "চর্ম", remedies: [{ name: "Sulphur", grade: 3 }, { name: "Mercurius", grade: 2 }, { name: "Mezereum", grade: 2 }] },
  { symptom: "চুলকানি — রাতে বৃদ্ধি", category: "চর্ম", remedies: [{ name: "Mercurius", grade: 3 }, { name: "Psorinum", grade: 3 }, { name: "Sulphur", grade: 2 }] },
  { symptom: "একজিমা — শুষ্ক, রক্তস্রাবী", category: "চর্ম", remedies: [{ name: "Petroleum", grade: 3 }, { name: "Graphites", grade: 3 }, { name: "Sulphur", grade: 2 }] },
  { symptom: "একজিমা — পুঁজযুক্ত", category: "চর্ম", remedies: [{ name: "Graphites", grade: 3 }, { name: "Hepar Sulph", grade: 2 }, { name: "Mezereum", grade: 2 }] },
  { symptom: "সোরিয়াসিস", category: "চর্ম", remedies: [{ name: "Arsenicum Album", grade: 3 }, { name: "Sulphur", grade: 3 }, { name: "Petroleum", grade: 2 }] },
  { symptom: "আমবাত (Urticaria)", category: "চর্ম", remedies: [{ name: "Apis Mel", grade: 3 }, { name: "Urtica Urens", grade: 3 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "ব্রণ — মুখে", category: "চর্ম", remedies: [{ name: "Sulphur", grade: 3 }, { name: "Kali Brom", grade: 3 }, { name: "Berberis Aquif", grade: 2 }] },
  { symptom: "আঁচিল (Warts)", category: "চর্ম", remedies: [{ name: "Thuja", grade: 3 }, { name: "Causticum", grade: 3 }, { name: "Antim Crud", grade: 2 }, { name: "Nitric Acid", grade: 2 }] },
  { symptom: "দাদ (Ringworm)", category: "চর্ম", remedies: [{ name: "Sepia", grade: 3 }, { name: "Tellurium", grade: 3 }, { name: "Bacillinum", grade: 2 }] },
  { symptom: "ফোঁড়া — অতি স্পর্শকাতর", category: "চর্ম", remedies: [{ name: "Hepar Sulph", grade: 3 }, { name: "Belladonna", grade: 2 }, { name: "Silicea", grade: 2 }] },
  { symptom: "ফাটা চামড়া — শীতে", category: "চর্ম", remedies: [{ name: "Petroleum", grade: 3 }, { name: "Graphites", grade: 2 }, { name: "Sarsaparilla", grade: 2 }] },
  // অঙ্গপ্রত্যঙ্গ
  { symptom: "বাত — শীতে বৃদ্ধি", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Rhus Tox", grade: 3 }, { name: "Dulcamara", grade: 2 }, { name: "Calcarea Phos", grade: 2 }] },
  { symptom: "বাত — চলাফেরায় উপশম", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Rhus Tox", grade: 3 }, { name: "Pulsatilla", grade: 2 }, { name: "Kalmia", grade: 2 }] },
  { symptom: "বাত — বিশ্রামে বৃদ্ধি, চলাফেরায় উপশম", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Rhus Tox", grade: 3 }, { name: "Pulsatilla", grade: 2 }, { name: "Ferrum Met", grade: 2 }] },
  { symptom: "বাত — চলাফেরায় বৃদ্ধি", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Bryonia", grade: 3 }, { name: "Colchicum", grade: 2 }, { name: "Ledum", grade: 2 }] },
  { symptom: "গাউট — পায়ের বুড়ো আঙ্গুলে", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Ledum", grade: 3 }, { name: "Colchicum", grade: 3 }, { name: "Benzoic Acid", grade: 2 }] },
  { symptom: "কোমর ব্যথা — উঠতে কষ্ট", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Rhus Tox", grade: 3 }, { name: "Kali Carb", grade: 3 }, { name: "Calcarea Fluor", grade: 2 }] },
  { symptom: "ঘাড় ব্যথা ও শক্ততা", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Cimicifuga", grade: 3 }, { name: "Lachnanthes", grade: 2 }, { name: "Rhus Tox", grade: 2 }] },
  { symptom: "হাঁটু ব্যথা", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Rhus Tox", grade: 3 }, { name: "Calcarea Carb", grade: 2 }, { name: "Ledum", grade: 2 }] },
  { symptom: "পা ঘামা — দুর্গন্ধযুক্ত", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Silicea", grade: 3 }, { name: "Psorinum", grade: 3 }, { name: "Graphites", grade: 2 }] },
  { symptom: "পা ঘামা দমন — অসুস্থতা", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Silicea", grade: 3 }, { name: "Graphites", grade: 2 }, { name: "Sepia", grade: 2 }] },
  { symptom: "হাত-পা অসাড়", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Aconite", grade: 3 }, { name: "Kali Phos", grade: 2 }, { name: "Phosphorus", grade: 2 }] },
  { symptom: "পা টান ধরা (Cramps)", category: "অঙ্গপ্রত্যঙ্গ", remedies: [{ name: "Cuprum Met", grade: 3 }, { name: "Nux Vomica", grade: 2 }, { name: "Magnesia Phos", grade: 2 }] },
  // মন
  { symptom: "একাকীত্বে বৃদ্ধি", category: "মন", remedies: [{ name: "Arsenicum Album", grade: 3 }, { name: "Bismuth", grade: 2 }, { name: "Stramonium", grade: 2 }] },
  { symptom: "সঙ্গদেওয়ায় উপশম", category: "মন", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Phosphorus", grade: 3 }, { name: "Argentum Nit", grade: 2 }] },
  { symptom: "সঙ্গে বিরক্ত — একা থাকতে চায়", category: "মন", remedies: [{ name: "Natrum Mur", grade: 3 }, { name: "Sepia", grade: 3 }, { name: "Ignatia", grade: 2 }] },
  { symptom: "শোক ও দুঃখ — দীর্ঘস্থায়ী", category: "মন", remedies: [{ name: "Ignatia", grade: 3 }, { name: "Natrum Mur", grade: 3 }, { name: "Phosphoric Acid", grade: 2 }] },
  { symptom: "আঘাত পেয়ে অসুস্থ — অপমান", category: "মন", remedies: [{ name: "Staphysagria", grade: 3 }, { name: "Colocynthis", grade: 2 }, { name: "Ignatia", grade: 2 }] },
  { symptom: "ঈর্ষাকাতরতা ও সন্দেহ", category: "মন", remedies: [{ name: "Lachesis", grade: 3 }, { name: "Hyoscyamus", grade: 3 }, { name: "Apis Mel", grade: 2 }] },
  { symptom: "আত্মহত্যার প্রবণতা", category: "মন", remedies: [{ name: "Aurum Met", grade: 3 }, { name: "Natrum Sulph", grade: 3 }, { name: "Nux Vomica", grade: 2 }] },
  { symptom: "বিরক্তি — সকালে উঠে", category: "মন", remedies: [{ name: "Nux Vomica", grade: 3 }, { name: "Lycopodium", grade: 2 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "ভুলে যাওয়া — কথা বলতে শব্দ ভুল", category: "মন", remedies: [{ name: "Lycopodium", grade: 3 }, { name: "Lac Caninum", grade: 3 }, { name: "Anacardium", grade: 2 }] },
  { symptom: "চমকে ওঠে — অল্প শব্দে", category: "মন", remedies: [{ name: "Borax", grade: 3 }, { name: "Kali Carb", grade: 3 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "মৃত্যুভয়", category: "মন", remedies: [{ name: "Aconite", grade: 3 }, { name: "Arsenicum Album", grade: 3 }, { name: "Phosphorus", grade: 2 }] },
  { symptom: "ভিড়ের ভয় (Claustrophobia)", category: "মন", remedies: [{ name: "Argentum Nit", grade: 3 }, { name: "Stramonium", grade: 2 }, { name: "Aconite", grade: 2 }] },
  // ঘুম
  { symptom: "ঘুম — অস্থির, ৩টায় জেগে যায়", category: "ঘুম", remedies: [{ name: "Kali Carb", grade: 3 }, { name: "Nux Vomica", grade: 2 }] },
  { symptom: "ঘুমে চমকে ওঠা", category: "ঘুম", remedies: [{ name: "Belladonna", grade: 3 }, { name: "Hyoscyamus", grade: 2 }, { name: "Stramonium", grade: 2 }] },
  { symptom: "দুঃস্বপ্ন", category: "ঘুম", remedies: [{ name: "Aconite", grade: 3 }, { name: "Stramonium", grade: 3 }, { name: "Kali Brom", grade: 2 }] },
  { symptom: "নাক ডাকা", category: "ঘুম", remedies: [{ name: "Opium", grade: 3 }, { name: "China", grade: 2 }, { name: "Lac Caninum", grade: 2 }] },
  // সাধারণ
  { symptom: "ঠান্ডা প্রবণতা — শীতে অসহ্য", category: "সাধারণ", remedies: [{ name: "Silicea", grade: 3 }, { name: "Hepar Sulph", grade: 3 }, { name: "Psorinum", grade: 2 }, { name: "Calcarea Carb", grade: 2 }] },
  { symptom: "গরম প্রবণতা — গ্রীষ্মে অসহ্য", category: "সাধারণ", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Sulphur", grade: 3 }, { name: "Lachesis", grade: 2 }, { name: "Iodum", grade: 2 }] },
  { symptom: "ডান পাশের রোগ", category: "সাধারণ", remedies: [{ name: "Lycopodium", grade: 3 }, { name: "Chelidonium", grade: 2 }, { name: "Belladonna", grade: 2 }] },
  { symptom: "বাম পাশের রোগ", category: "সাধারণ", remedies: [{ name: "Lachesis", grade: 3 }, { name: "Sulphur", grade: 2 }, { name: "Argentum Nit", grade: 2 }] },
  { symptom: "উপরে নিচে ছড়ানো রোগ", category: "সাধারণ", remedies: [{ name: "Kalmia", grade: 3 }, { name: "Ledum", grade: 2 }] },
  { symptom: "নিচ থেকে উপরে ছড়ানো রোগ", category: "সাধারণ", remedies: [{ name: "Lachesis", grade: 3 }, { name: "Ledum", grade: 2 }] },
  { symptom: "শক্তিহীনতা — সামান্য পরিশ্রমে", category: "সাধারণ", remedies: [{ name: "Phosphoric Acid", grade: 3 }, { name: "China", grade: 2 }, { name: "Picric Acid", grade: 2 }] },
  { symptom: "ওজন কমে যাওয়া — খেলেও", category: "সাধারণ", remedies: [{ name: "Iodum", grade: 3 }, { name: "Natrum Mur", grade: 3 }, { name: "Tuberculinum", grade: 2 }] },
  { symptom: "স্থূলতা", category: "সাধারণ", remedies: [{ name: "Calcarea Carb", grade: 3 }, { name: "Antim Crud", grade: 2 }, { name: "Phytolacca", grade: 2 }] },
  { symptom: "ঘাম — মাথায় বেশি", category: "সাধারণ", remedies: [{ name: "Calcarea Carb", grade: 3 }, { name: "Silicea", grade: 2 }, { name: "Mercurius", grade: 2 }] },
  { symptom: "ঘাম — শরীরের একপাশে", category: "সাধারণ", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Nux Vomica", grade: 2 }] },
  { symptom: "ঘাম — দুর্গন্ধযুক্ত", category: "সাধারণ", remedies: [{ name: "Psorinum", grade: 3 }, { name: "Mercurius", grade: 3 }, { name: "Hepar Sulph", grade: 2 }] },
  { symptom: "রক্তস্রাব — ছোট কাটা থেকে অনবরত", category: "সাধারণ", remedies: [{ name: "Phosphorus", grade: 3 }, { name: "Lachesis", grade: 3 }, { name: "Crotalus", grade: 2 }] },
  // শিশু
  { symptom: "শিশুর কান্না — কোলে নিলে শান্ত", category: "শিশু", remedies: [{ name: "Chamomilla", grade: 3 }, { name: "Antim Tart", grade: 2 }] },
  { symptom: "শিশু রোগা ও দুর্বল — ঠান্ডা প্রবণ", category: "শিশু", remedies: [{ name: "Calcarea Phos", grade: 3 }, { name: "Silicea", grade: 3 }, { name: "Tuberculinum", grade: 2 }] },
  { symptom: "শিশু মোটা ও ঘামে — মাথা ঘামে", category: "শিশু", remedies: [{ name: "Calcarea Carb", grade: 3 }, { name: "Silicea", grade: 2 }] },
  { symptom: "শিশু পেট ফাঁপা ও কোষ্ঠকাঠিন্য", category: "শিশু", remedies: [{ name: "Lycopodium", grade: 3 }, { name: "Nux Vomica", grade: 2 }, { name: "Magnesia Mur", grade: 2 }] },
  { symptom: "শিশুর গ্রন্থি ফোলা", category: "শিশু", remedies: [{ name: "Calcarea Carb", grade: 3 }, { name: "Calcarea Iod", grade: 3 }, { name: "Baryta Carb", grade: 2 }] },
  { symptom: "কথা বলতে দেরি", category: "শিশু", remedies: [{ name: "Natrum Mur", grade: 3 }, { name: "Calcarea Carb", grade: 2 }, { name: "Baryta Carb", grade: 2 }] },
  { symptom: "দাঁত উঠতে দেরি", category: "শিশু", remedies: [{ name: "Calcarea Phos", grade: 3 }, { name: "Calcarea Carb", grade: 2 }, { name: "Silicea", grade: 2 }] },
  // আঘাত
  { symptom: "আঘাত — থেঁতলে যাওয়া", category: "আঘাত", remedies: [{ name: "Arnica", grade: 3 }, { name: "Bellis Per", grade: 2 }, { name: "Hamamelis", grade: 2 }] },
  { symptom: "আঘাত — হাড়ে", category: "আঘাত", remedies: [{ name: "Symphytum", grade: 3 }, { name: "Ruta", grade: 2 }, { name: "Calcarea Phos", grade: 2 }] },
  { symptom: "আঘাত — স্নায়ুতে (Nerve injury)", category: "আঘাত", remedies: [{ name: "Hypericum", grade: 3 }, { name: "Allium Cepa", grade: 2 }] },
  { symptom: "আঘাত — চোখে", category: "আঘাত", remedies: [{ name: "Symphytum", grade: 3 }, { name: "Arnica", grade: 2 }, { name: "Ledum", grade: 2 }] },
  { symptom: "পোড়া — প্রথম পর্যায়", category: "আঘাত", remedies: [{ name: "Cantharis", grade: 3 }, { name: "Urtica Urens", grade: 3 }, { name: "Causticum", grade: 2 }] },
  { symptom: "পোড়া — দীর্ঘস্থায়ী, পুঁজযুক্ত", category: "আঘাত", remedies: [{ name: "Causticum", grade: 3 }, { name: "Kali Bich", grade: 2 }, { name: "Calendula", grade: 2 }] },
  { symptom: "কাটা — পরিষ্কার অস্ত্রাঘাত", category: "আঘাত", remedies: [{ name: "Staphysagria", grade: 3 }, { name: "Calendula", grade: 3 }, { name: "Hypericum", grade: 2 }] },
  { symptom: "কামড় — কুকুর/সাপ", category: "আঘাত", remedies: [{ name: "Lachesis", grade: 3 }, { name: "Hypericum", grade: 2 }, { name: "Ledum", grade: 2 }] },
  { symptom: "ভয় থেকে রোগ", category: "আঘাত", remedies: [{ name: "Aconite", grade: 3 }, { name: "Opium", grade: 3 }, { name: "Gelsemium", grade: 2 }] },
  { symptom: "চমকে যাওয়া থেকে রোগ", category: "আঘাত", remedies: [{ name: "Opium", grade: 3 }, { name: "Gelsemium", grade: 3 }, { name: "Aconite", grade: 2 }] },
  // অতিরিক্ত (পূর্ববর্তী সেট)
  { symptom: "মাথাব্যথা — সকালে বৃদ্ধি", category: "মাথা", remedies: [{ name: "Bryonia", grade: 3 }, { name: "Nux Vomica", grade: 2 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "মাথাব্যথা — রোদে বৃদ্ধি", category: "মাথা", remedies: [{ name: "Natrum Mur", grade: 3 }, { name: "Glonoine", grade: 3 }, { name: "Belladonna", grade: 2 }] },
  { symptom: "মাথাব্যথা — কপালে চাপ", category: "মাথা", remedies: [{ name: "Belladonna", grade: 3 }, { name: "Gelsemium", grade: 2 }, { name: "Nux Vomica", grade: 1 }] },
  { symptom: "মাথাব্যথা — চোখের পেছনে", category: "মাথা", remedies: [{ name: "Gelsemium", grade: 3 }, { name: "Spigelia", grade: 3 }, { name: "Sanguinaria", grade: 2 }] },
  { symptom: "মাইগ্রেন — বমিসহ", category: "মাথা", remedies: [{ name: "Iris Versicolor", grade: 3 }, { name: "Sanguinaria", grade: 3 }, { name: "Nux Vomica", grade: 2 }] },
  { symptom: "মাথা ঘোরা — উঠলে বৃদ্ধি", category: "মাথা", remedies: [{ name: "Bryonia", grade: 3 }, { name: "Conium", grade: 3 }, { name: "Gelsemium", grade: 2 }] },
  { symptom: "জ্বর — কাঁপুনি সহ", category: "জ্বর", remedies: [{ name: "Aconite", grade: 3 }, { name: "Belladonna", grade: 2 }, { name: "Eupatorium Perf", grade: 2 }] },
  { symptom: "জ্বর — তৃষ্ণাহীন", category: "জ্বর", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Gelsemium", grade: 2 }, { name: "Apis Mel", grade: 2 }] },
  { symptom: "জ্বর — তৃষ্ণাযুক্ত প্রচুর", category: "জ্বর", remedies: [{ name: "Bryonia", grade: 3 }, { name: "Natrum Mur", grade: 2 }, { name: "Phosphorus", grade: 2 }] },
  { symptom: "জ্বর — হঠাৎ আক্রমণ", category: "জ্বর", remedies: [{ name: "Aconite", grade: 3 }, { name: "Belladonna", grade: 3 }, { name: "Ferrum Phos", grade: 2 }] },
  { symptom: "টাইফয়েড জ্বর", category: "জ্বর", remedies: [{ name: "Baptisia", grade: 3 }, { name: "Rhus Tox", grade: 2 }, { name: "Arsenicum Album", grade: 2 }] },
  { symptom: "কাশি — শুকনা, রাতে বৃদ্ধি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Drosera", grade: 3 }, { name: "Hyoscyamus", grade: 2 }, { name: "Rumex Crispus", grade: 2 }] },
  { symptom: "কাশি — শ্লেষ্মাযুক্ত", category: "শ্বাসতন্ত্র", remedies: [{ name: "Antim Tart", grade: 3 }, { name: "Ipecac", grade: 2 }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "হাঁপানি — রাতে বৃদ্ধি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Arsenicum Album", grade: 3 }, { name: "Antim Tart", grade: 3 }, { name: "Ipecac", grade: 2 }] },
  { symptom: "হুপিং কাশি", category: "শ্বাসতন্ত্র", remedies: [{ name: "Drosera", grade: 3 }, { name: "Cuprum Met", grade: 2 }, { name: "Coccus Cacti", grade: 2 }] },
  { symptom: "ব্রঙ্কাইটিস — বুকে শব্দ", category: "শ্বাসতন্ত্র", remedies: [{ name: "Antim Tart", grade: 3 }, { name: "Bryonia", grade: 2 }, { name: "Phosphorus", grade: 2 }] },
  { symptom: "সর্দি — পাতলা স্রাব, হাঁচি", category: "নাক", remedies: [{ name: "Allium Cepa", grade: 3 }, { name: "Arsenicum Album", grade: 3 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "নাক বন্ধ — শুকনো", category: "নাক", remedies: [{ name: "Sambucus", grade: 3 }, { name: "Nux Vomica", grade: 2 }, { name: "Sticta", grade: 2 }] },
  { symptom: "সাইনোসাইটিস", category: "নাক", remedies: [{ name: "Kali Bich", grade: 3 }, { name: "Pulsatilla", grade: 2 }, { name: "Hepar Sulph", grade: 2 }] },
  { symptom: "নাক দিয়ে রক্ত", category: "নাক", remedies: [{ name: "Phosphorus", grade: 3 }, { name: "Ferrum Phos", grade: 2 }, { name: "Hamamelis", grade: 2 }] },
  { symptom: "পেটব্যথা — খাবারের পর", category: "পরিপাকতন্ত্র", remedies: [{ name: "Nux Vomica", grade: 3 }, { name: "Pulsatilla", grade: 2 }, { name: "Carbo Veg", grade: 2 }] },
  { symptom: "পেটব্যথা — মোচড়ানো", category: "পরিপাকতন্ত্র", remedies: [{ name: "Colocynthis", grade: 3 }, { name: "Magnesia Phos", grade: 3 }, { name: "Dioscorea", grade: 2 }] },
  { symptom: "ডায়রিয়া — দুর্গন্ধযুক্ত", category: "পরিপাকতন্ত্র", remedies: [{ name: "Arsenicum Album", grade: 3 }, { name: "Podophyllum", grade: 2 }, { name: "Sulphur", grade: 2 }] },
  { symptom: "ডায়রিয়া — খাওয়ার পরপরই", category: "পরিপাকতন্ত্র", remedies: [{ name: "China", grade: 3 }, { name: "Podophyllum", grade: 3 }, { name: "Croton Tig", grade: 2 }] },
  { symptom: "কোষ্ঠকাঠিন্য — অকার্যকর তাড়না", category: "পরিপাকতন্ত্র", remedies: [{ name: "Nux Vomica", grade: 3 }, { name: "Bryonia", grade: 2 }, { name: "Lycopodium", grade: 2 }] },
  { symptom: "অম্বল ও বদহজম", category: "পরিপাকতন্ত্র", remedies: [{ name: "Nux Vomica", grade: 3 }, { name: "Carbo Veg", grade: 3 }, { name: "Lycopodium", grade: 2 }] },
  { symptom: "বমি — খাওয়ার পরপরই", category: "পরিপাকতন্ত্র", remedies: [{ name: "Ipecac", grade: 3 }, { name: "Phosphorus", grade: 2 }, { name: "Ferrum Met", grade: 2 }] },
  { symptom: "অর্শ — রক্তস্রাবী", category: "পরিপাকতন্ত্র", remedies: [{ name: "Hamamelis", grade: 3 }, { name: "Aesculus", grade: 3 }, { name: "Nux Vomica", grade: 2 }] },
  { symptom: "কৃমি", category: "পরিপাকতন্ত্র", remedies: [{ name: "Cina", grade: 3 }, { name: "Spigelia", grade: 2 }, { name: "Santoninum", grade: 2 }] },
  { symptom: "অনিদ্রা — দুশ্চিন্তাজনিত", category: "মন", remedies: [{ name: "Coffea Cruda", grade: 3 }, { name: "Nux Vomica", grade: 2 }, { name: "Ignatia", grade: 2 }] },
  { symptom: "দুঃখ ও কান্না — একাকীত্বে", category: "মন", remedies: [{ name: "Natrum Mur", grade: 3 }, { name: "Ignatia", grade: 3 }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "দুশ্চিন্তা ও ভয়", category: "মন", remedies: [{ name: "Aconite", grade: 3 }, { name: "Arsenicum Album", grade: 3 }, { name: "Gelsemium", grade: 2 }] },
  { symptom: "ক্রোধ — সহজে ক্ষুব্ধ", category: "মন", remedies: [{ name: "Nux Vomica", grade: 3 }, { name: "Chamomilla", grade: 3 }, { name: "Staphysagria", grade: 2 }] },
  { symptom: "পরীক্ষাভীতি", category: "মন", remedies: [{ name: "Gelsemium", grade: 3 }, { name: "Argentum Nit", grade: 3 }, { name: "Lycopodium", grade: 2 }] },
  { symptom: "শোক — প্রিয়জন হারানোর", category: "মন", remedies: [{ name: "Ignatia", grade: 3 }, { name: "Natrum Mur", grade: 3 }, { name: "Phosphoric Acid", grade: 2 }] },
  { symptom: "চামড়ায় চুলকানি — রাতে বৃদ্ধি", category: "ত্বক", remedies: [{ name: "Sulphur", grade: 3 }, { name: "Mezereum", grade: 2 }, { name: "Psorinum", grade: 2 }] },
  { symptom: "এক্সিমা — শুষ্ক", category: "ত্বক", remedies: [{ name: "Sulphur", grade: 3 }, { name: "Arsenicum Album", grade: 2 }, { name: "Petroleum", grade: 2 }] },
  { symptom: "ফোঁড়া ও পুঁজ", category: "ত্বক", remedies: [{ name: "Hepar Sulph", grade: 3 }, { name: "Silicea", grade: 3 }, { name: "Myristica", grade: 2 }] },
  { symptom: "আমবাত (Urticaria)", category: "ত্বক", remedies: [{ name: "Apis Mel", grade: 3 }, { name: "Urtica Urens", grade: 3 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "ব্রণ — মুখে", category: "ত্বক", remedies: [{ name: "Sulphur", grade: 3 }, { name: "Kali Brom", grade: 2 }, { name: "Hepar Sulph", grade: 2 }] },
  { symptom: "দাদ", category: "ত্বক", remedies: [{ name: "Sepia", grade: 3 }, { name: "Tellurium", grade: 2 }, { name: "Bacillinum", grade: 2 }] },
  { symptom: "গলা ব্যথা — গিলতে কষ্ট", category: "গলা", remedies: [{ name: "Belladonna", grade: 3 }, { name: "Hepar Sulph", grade: 2 }, { name: "Mercurius Sol", grade: 2 }] },
  { symptom: "টনসিলাইটিস", category: "গলা", remedies: [{ name: "Belladonna", grade: 3 }, { name: "Baryta Carb", grade: 3 }, { name: "Hepar Sulph", grade: 2 }] },
  { symptom: "দাঁতে ব্যথা — ঠান্ডা পানিতে বৃদ্ধি", category: "মুখ", remedies: [{ name: "Plantago", grade: 3 }, { name: "Mercurius Sol", grade: 2 }, { name: "Coffea Cruda", grade: 2 }] },
  { symptom: "মাড়ি থেকে রক্ত", category: "মুখ", remedies: [{ name: "Mercurius Sol", grade: 3 }, { name: "Phosphorus", grade: 2 }, { name: "Kreosotum", grade: 2 }] },
  { symptom: "মুখে আলসার", category: "মুখ", remedies: [{ name: "Borax", grade: 3 }, { name: "Mercurius Sol", grade: 2 }, { name: "Nitric Acid", grade: 2 }] },
  { symptom: "ঋতুস্রাবে ব্যথা — তীব্র, মোচড়ানো", category: "স্ত্রীরোগ", remedies: [{ name: "Magnesia Phos", grade: 3 }, { name: "Colocynthis", grade: 3 }, { name: "Belladonna", grade: 2 }] },
  { symptom: "অনিয়মিত ঋতুস্রাব", category: "স্ত্রীরোগ", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Sepia", grade: 2 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "শ্বেতপ্রদর (Leucorrhoea)", category: "স্ত্রীরোগ", remedies: [{ name: "Sepia", grade: 3 }, { name: "Pulsatilla", grade: 2 }, { name: "Kreosotum", grade: 2 }] },
  { symptom: "মেনোপজের সমস্যা", category: "স্ত্রীরোগ", remedies: [{ name: "Lachesis", grade: 3 }, { name: "Sepia", grade: 3 }, { name: "Sulphur", grade: 2 }] },
  { symptom: "বাত — চলাচলে বৃদ্ধি", category: "হাড় ও জয়েন্ট", remedies: [{ name: "Bryonia", grade: 3 }, { name: "Colchicum", grade: 2 }, { name: "Ledum", grade: 2 }] },
  { symptom: "বাত — চলাচলে কমে", category: "হাড় ও জয়েন্ট", remedies: [{ name: "Rhus Tox", grade: 3 }, { name: "Pulsatilla", grade: 2 }, { name: "Dulcamara", grade: 2 }] },
  { symptom: "কোমর ব্যথা — পরিশ্রমে বৃদ্ধি", category: "হাড় ও জয়েন্ট", remedies: [{ name: "Rhus Tox", grade: 3 }, { name: "Bryonia", grade: 2 }, { name: "Kali Carb", grade: 2 }] },
  { symptom: "গাঁটে ফোলা ও ব্যথা", category: "হাড় ও জয়েন্ট", remedies: [{ name: "Bryonia", grade: 3 }, { name: "Apis Mel", grade: 2 }, { name: "Ledum", grade: 2 }] },
  { symptom: "চোখ লাল ও জ্বালা", category: "চোখ", remedies: [{ name: "Euphrasia", grade: 3 }, { name: "Belladonna", grade: 2 }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "চোখ থেকে পানি পড়া", category: "চোখ", remedies: [{ name: "Euphrasia", grade: 3 }, { name: "Allium Cepa", grade: 2 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "কানে ব্যথা — শিশুদের", category: "কান", remedies: [{ name: "Pulsatilla", grade: 3 }, { name: "Chamomilla", grade: 3 }, { name: "Belladonna", grade: 2 }] },
  { symptom: "কানে পুঁজ", category: "কান", remedies: [{ name: "Mercurius Sol", grade: 3 }, { name: "Hepar Sulph", grade: 2 }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "প্রস্রাবে জ্বালা", category: "মূত্রতন্ত্র", remedies: [{ name: "Cantharis", grade: 3 }, { name: "Apis Mel", grade: 2 }, { name: "Sarsaparilla", grade: 2 }] },
  { symptom: "ঘন ঘন প্রস্রাব", category: "মূত্রতন্ত্র", remedies: [{ name: "Cantharis", grade: 3 }, { name: "Equisetum", grade: 2 }, { name: "Lycopodium", grade: 2 }] },
  { symptom: "বিছানায় প্রস্রাব — শিশু", category: "মূত্রতন্ত্র", remedies: [{ name: "Causticum", grade: 3 }, { name: "Equisetum", grade: 2 }, { name: "Kreosotum", grade: 2 }] },
  { symptom: "ক্লান্তি ও দুর্বলতা", category: "সাধারণ", remedies: [{ name: "China", grade: 3 }, { name: "Phosphoric Acid", grade: 3 }, { name: "Kali Phos", grade: 2 }] },
  { symptom: "রক্তস্বল্পতা", category: "সাধারণ", remedies: [{ name: "Ferrum Met", grade: 3 }, { name: "China", grade: 2 }, { name: "Natrum Mur", grade: 2 }] },
  { symptom: "ঘাম — অতিরিক্ত", category: "সাধারণ", remedies: [{ name: "Calcarea Carb", grade: 3 }, { name: "Silicea", grade: 2 }, { name: "Mercurius Sol", grade: 2 }] },
  { symptom: "শিশুর দাঁত ওঠার সমস্যা", category: "শিশু", remedies: [{ name: "Chamomilla", grade: 3 }, { name: "Calcarea Phos", grade: 2 }, { name: "Belladonna", grade: 2 }] },
  { symptom: "শিশুর কান্না — ঘুমে অস্থিরতা", category: "শিশু", remedies: [{ name: "Chamomilla", grade: 3 }, { name: "Cina", grade: 2 }, { name: "Jalapa", grade: 2 }] },

  // ============ ঔষধভিত্তিক কীনোট (Materia Medica Keynotes in Bengali) ============
  // Aconite
  { symptom: "Aconite — হঠাৎ শুকনো ঠান্ডা বাতাসে আক্রমণ", category: "কীনোট", remedies: [{ name: "Aconite", grade: 3 }] },
  { symptom: "Aconite — তীব্র ভয় ও মৃত্যুভীতি, অস্থিরতা", category: "কীনোট", remedies: [{ name: "Aconite", grade: 3 }] },
  { symptom: "Aconite — জ্বরের প্রথম পর্যায়, ত্বক শুষ্ক ও গরম", category: "কীনোট", remedies: [{ name: "Aconite", grade: 3 }] },
  { symptom: "Aconite — ভিড়ে যাওয়ার ভয়, রাত ১২টায় বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Aconite", grade: 3 }] },
  // Belladonna
  { symptom: "Belladonna — হঠাৎ জ্বর, মুখ লাল, চোখ চকচকে", category: "কীনোট", remedies: [{ name: "Belladonna", grade: 3 }] },
  { symptom: "Belladonna — দপদপ ব্যথা, স্পন্দনশীল প্রদাহ", category: "কীনোট", remedies: [{ name: "Belladonna", grade: 3 }] },
  { symptom: "Belladonna — আলো, শব্দ, ঝাঁকুনিতে বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Belladonna", grade: 3 }] },
  { symptom: "Belladonna — গরম মাথা, ঠান্ডা পা", category: "কীনোট", remedies: [{ name: "Belladonna", grade: 3 }] },
  // Arsenicum Album
  { symptom: "Arsenicum Album — তীব্র অস্থিরতা, মৃত্যুর ভয়", category: "কীনোট", remedies: [{ name: "Arsenicum Album", grade: 3 }] },
  { symptom: "Arsenicum Album — জ্বালাযুক্ত ব্যথা, গরমে উপশম", category: "কীনোট", remedies: [{ name: "Arsenicum Album", grade: 3 }] },
  { symptom: "Arsenicum Album — মধ্যরাত ১-৩টায় বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Arsenicum Album", grade: 3 }] },
  { symptom: "Arsenicum Album — অল্প অল্প ঘন ঘন পানি পিপাসা", category: "কীনোট", remedies: [{ name: "Arsenicum Album", grade: 3 }] },
  { symptom: "Arsenicum Album — পরিচ্ছন্নতার বাতিক, পরিপাটি", category: "কীনোট", remedies: [{ name: "Arsenicum Album", grade: 3 }] },
  // Pulsatilla
  { symptom: "Pulsatilla — পরিবর্তনশীল লক্ষণ, কাঁদুনে স্বভাব", category: "কীনোট", remedies: [{ name: "Pulsatilla", grade: 3 }] },
  { symptom: "Pulsatilla — খোলা ঠান্ডা বাতাসে উপশম", category: "কীনোট", remedies: [{ name: "Pulsatilla", grade: 3 }] },
  { symptom: "Pulsatilla — পিপাসাহীন, চর্বিযুক্ত খাবার অসহ্য", category: "কীনোট", remedies: [{ name: "Pulsatilla", grade: 3 }] },
  { symptom: "Pulsatilla — সান্ত্বনায় উপশম, একাকীত্বে বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Pulsatilla", grade: 3 }] },
  { symptom: "Pulsatilla — ঘন হলুদ-সবুজ স্রাব", category: "কীনোট", remedies: [{ name: "Pulsatilla", grade: 3 }] },
  // Nux Vomica
  { symptom: "Nux Vomica — খিটখিটে, রাগী, অসহিষ্ণু স্বভাব", category: "কীনোট", remedies: [{ name: "Nux Vomica", grade: 3 }] },
  { symptom: "Nux Vomica — অতিরিক্ত খাবার, মদ, কফির পর", category: "কীনোট", remedies: [{ name: "Nux Vomica", grade: 3 }] },
  { symptom: "Nux Vomica — কোষ্ঠকাঠিন্য — বারবার চেষ্টা, অসম্পূর্ণ", category: "কীনোট", remedies: [{ name: "Nux Vomica", grade: 3 }] },
  { symptom: "Nux Vomica — ভোর ৩-৪টায় ঘুম ভাঙে, চিন্তা", category: "কীনোট", remedies: [{ name: "Nux Vomica", grade: 3 }] },
  { symptom: "Nux Vomica — ঠান্ডায় বৃদ্ধি, ঢেকে রাখায় উপশম", category: "কীনোট", remedies: [{ name: "Nux Vomica", grade: 3 }] },
  // Sulphur
  { symptom: "Sulphur — দার্শনিক প্রকৃতি, অগোছালো", category: "কীনোট", remedies: [{ name: "Sulphur", grade: 3 }] },
  { symptom: "Sulphur — ত্বক শুষ্ক, রুক্ষ, চুলকানি — গরমে বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Sulphur", grade: 3 }] },
  { symptom: "Sulphur — সকাল ১১টায় তীব্র ক্ষুধা, দুর্বলতা", category: "কীনোট", remedies: [{ name: "Sulphur", grade: 3 }] },
  { symptom: "Sulphur — পায়ের তলা জ্বালা, রাতে চাদর সরায়", category: "কীনোট", remedies: [{ name: "Sulphur", grade: 3 }] },
  { symptom: "Sulphur — দাঁড়ানো কষ্টকর, গোসলে অনীহা", category: "কীনোট", remedies: [{ name: "Sulphur", grade: 3 }] },
  // Lycopodium
  { symptom: "Lycopodium — ডান দিকের লক্ষণ, বিকাল ৪-৮টায় বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Lycopodium", grade: 3 }] },
  { symptom: "Lycopodium — গ্যাস, পেট ফাঁপা, অল্প খেলেই ভরা ভরা", category: "কীনোট", remedies: [{ name: "Lycopodium", grade: 3 }] },
  { symptom: "Lycopodium — মিষ্টির প্রতি প্রবল ইচ্ছা", category: "কীনোট", remedies: [{ name: "Lycopodium", grade: 3 }] },
  { symptom: "Lycopodium — আত্মবিশ্বাসের অভাব, কিন্তু বাইরে দাম্ভিক", category: "কীনোট", remedies: [{ name: "Lycopodium", grade: 3 }] },
  { symptom: "Lycopodium — গরম খাবার ও পানীয়ে উপশম", category: "কীনোট", remedies: [{ name: "Lycopodium", grade: 3 }] },
  // Phosphorus
  { symptom: "Phosphorus — লম্বা, পাতলা, সংবেদনশীল, সহানুভূতিশীল", category: "কীনোট", remedies: [{ name: "Phosphorus", grade: 3 }] },
  { symptom: "Phosphorus — ঠান্ডা পানীয়ের প্রবল ইচ্ছা — পেটে গরম হলে বমি", category: "কীনোট", remedies: [{ name: "Phosphorus", grade: 3 }] },
  { symptom: "Phosphorus — সহজে রক্তক্ষরণ, উজ্জ্বল লাল রক্ত", category: "কীনোট", remedies: [{ name: "Phosphorus", grade: 3 }] },
  { symptom: "Phosphorus — অন্ধকার ও একাকীত্বের ভয়", category: "কীনোট", remedies: [{ name: "Phosphorus", grade: 3 }] },
  { symptom: "Phosphorus — বজ্রপাত, ঝড়ের ভয়", category: "কীনোট", remedies: [{ name: "Phosphorus", grade: 3 }] },
  // Sepia
  { symptom: "Sepia — উদাসীনতা — পরিবার ও প্রিয়জনের প্রতি", category: "কীনোট", remedies: [{ name: "Sepia", grade: 3 }] },
  { symptom: "Sepia — পেলভিক অঙ্গে নিচে পড়ার অনুভূতি", category: "কীনোট", remedies: [{ name: "Sepia", grade: 3 }] },
  { symptom: "Sepia — দ্রুত ব্যায়াম, নাচে উপশম", category: "কীনোট", remedies: [{ name: "Sepia", grade: 3 }] },
  { symptom: "Sepia — মুখে হলুদ দাগ (chloasma), যৌন অনীহা", category: "কীনোট", remedies: [{ name: "Sepia", grade: 3 }] },
  { symptom: "Sepia — সঙ্গমের সময় ব্যথা, মাসিকের আগে কান্না", category: "কীনোট", remedies: [{ name: "Sepia", grade: 3 }] },
  // Natrum Mur
  { symptom: "Natrum Mur — দীর্ঘস্থায়ী দুঃখ, সান্ত্বনায় বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Natrum Mur", grade: 3 }] },
  { symptom: "Natrum Mur — লবণের প্রতি প্রবল ইচ্ছা/অনীহা", category: "কীনোট", remedies: [{ name: "Natrum Mur", grade: 3 }] },
  { symptom: "Natrum Mur — একা কাঁদে, সমুদ্রতীরে বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Natrum Mur", grade: 3 }] },
  { symptom: "Natrum Mur — সকাল ১০-১১টায় মাথাব্যথা", category: "কীনোট", remedies: [{ name: "Natrum Mur", grade: 3 }] },
  { symptom: "Natrum Mur — ঠোঁটে মৌসুমী ফাটা, হারপিস", category: "কীনোট", remedies: [{ name: "Natrum Mur", grade: 3 }] },
  // Calcarea Carb
  { symptom: "Calcarea Carb — মোটা, ফর্সা, ঘামপ্রবণ শিশু", category: "কীনোট", remedies: [{ name: "Calcarea Carb", grade: 3 }] },
  { symptom: "Calcarea Carb — মাথায় বিশেষত পেছনে ঘাম, ঘুমে", category: "কীনোট", remedies: [{ name: "Calcarea Carb", grade: 3 }] },
  { symptom: "Calcarea Carb — ডিম, চক, কাঁচা মাটির প্রতি ইচ্ছা", category: "কীনোট", remedies: [{ name: "Calcarea Carb", grade: 3 }] },
  { symptom: "Calcarea Carb — দাঁত ওঠা ও হাঁটায় বিলম্ব", category: "কীনোট", remedies: [{ name: "Calcarea Carb", grade: 3 }] },
  { symptom: "Calcarea Carb — ঠান্ডা স্যাঁতস্যাঁতে আবহাওয়ায় বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Calcarea Carb", grade: 3 }] },
  // Rhus Tox
  { symptom: "Rhus Tox — অস্থিরতা, প্রথম নড়াচড়ায় বৃদ্ধি — চলাচলে উপশম", category: "কীনোট", remedies: [{ name: "Rhus Tox", grade: 3 }] },
  { symptom: "Rhus Tox — অতিরিক্ত পরিশ্রম, ভেজার পর", category: "কীনোট", remedies: [{ name: "Rhus Tox", grade: 3 }] },
  { symptom: "Rhus Tox — জিভের ডগা ত্রিকোণাকার লাল", category: "কীনোট", remedies: [{ name: "Rhus Tox", grade: 3 }] },
  { symptom: "Rhus Tox — ঠান্ডা ভেজা আবহাওয়ায় বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Rhus Tox", grade: 3 }] },
  // Bryonia
  { symptom: "Bryonia — সামান্য নড়াচড়ায় বৃদ্ধি, স্থিরতায় উপশম", category: "কীনোট", remedies: [{ name: "Bryonia", grade: 3 }] },
  { symptom: "Bryonia — শুষ্ক মিউকাস ঝিল্লি, প্রবল পিপাসা — অনেকটা পানি", category: "কীনোট", remedies: [{ name: "Bryonia", grade: 3 }] },
  { symptom: "Bryonia — খিটখিটে, ব্যবসার কথা বলে প্রলাপে", category: "কীনোট", remedies: [{ name: "Bryonia", grade: 3 }] },
  { symptom: "Bryonia — দৃঢ় চাপে উপশম", category: "কীনোট", remedies: [{ name: "Bryonia", grade: 3 }] },
  // Chamomilla
  { symptom: "Chamomilla — অসহ্য ব্যথা, খিটখিটে শিশু — কোলে নিলে শান্ত", category: "কীনোট", remedies: [{ name: "Chamomilla", grade: 3 }] },
  { symptom: "Chamomilla — এক গাল লাল, অন্য গাল ফ্যাকাশে", category: "কীনোট", remedies: [{ name: "Chamomilla", grade: 3 }] },
  { symptom: "Chamomilla — দাঁত ওঠার সমস্যা, সবুজ পাতলা পায়খানা", category: "কীনোট", remedies: [{ name: "Chamomilla", grade: 3 }] },
  // Mercurius
  { symptom: "Mercurius — লালা ঝরে, মুখে দুর্গন্ধ, ঘামে উপশম হয় না", category: "কীনোট", remedies: [{ name: "Mercurius", grade: 3 }] },
  { symptom: "Mercurius — রাতে বৃদ্ধি, বিছানার গরমে বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Mercurius", grade: 3 }] },
  { symptom: "Mercurius — মাড়ি স্পঞ্জের মত, দাঁতের ছাপ জিভে", category: "কীনোট", remedies: [{ name: "Mercurius", grade: 3 }] },
  // Silicea
  { symptom: "Silicea — পুঁজ গঠনের প্রবণতা, ফোঁড়া পাকতে দেরি", category: "কীনোট", remedies: [{ name: "Silicea", grade: 3 }] },
  { symptom: "Silicea — ভীরু, সাহসহীন, পরিশ্রমে ভয়", category: "কীনোট", remedies: [{ name: "Silicea", grade: 3 }] },
  { symptom: "Silicea — পায়ে দুর্গন্ধযুক্ত ঘাম", category: "কীনোট", remedies: [{ name: "Silicea", grade: 3 }] },
  { symptom: "Silicea — ঠান্ডা সহ্য হয় না, মাথা ঢেকে রাখে", category: "কীনোট", remedies: [{ name: "Silicea", grade: 3 }] },
  // Lachesis
  { symptom: "Lachesis — বাম পাশের লক্ষণ, ঘুমে বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Lachesis", grade: 3 }] },
  { symptom: "Lachesis — অতিরিক্ত কথা বলে, ঈর্ষাপরায়ণ, সন্দেহপ্রবণ", category: "কীনোট", remedies: [{ name: "Lachesis", grade: 3 }] },
  { symptom: "Lachesis — গলায় কিছু পরা সহ্য হয় না", category: "কীনোট", remedies: [{ name: "Lachesis", grade: 3 }] },
  { symptom: "Lachesis — মাসিক শুরু হলে উপশম", category: "কীনোট", remedies: [{ name: "Lachesis", grade: 3 }] },
  // Ignatia
  { symptom: "Ignatia — দুঃখ, শোক, প্রেমে ব্যর্থতার পর", category: "কীনোট", remedies: [{ name: "Ignatia", grade: 3 }] },
  { symptom: "Ignatia — গলায় দলা পাকানোর অনুভূতি", category: "কীনোট", remedies: [{ name: "Ignatia", grade: 3 }] },
  { symptom: "Ignatia — পরস্পরবিরোধী, দ্রুত পরিবর্তনশীল লক্ষণ", category: "কীনোট", remedies: [{ name: "Ignatia", grade: 3 }] },
  { symptom: "Ignatia — দীর্ঘশ্বাস, হাই তোলা ঘন ঘন", category: "কীনোট", remedies: [{ name: "Ignatia", grade: 3 }] },
  // Gelsemium
  { symptom: "Gelsemium — দুর্বলতা, কাঁপুনি, ভারীবোধ", category: "কীনোট", remedies: [{ name: "Gelsemium", grade: 3 }] },
  { symptom: "Gelsemium — পরীক্ষার ভয়, মঞ্চভীতি, প্রত্যাশায় ডায়রিয়া", category: "কীনোট", remedies: [{ name: "Gelsemium", grade: 3 }] },
  { symptom: "Gelsemium — চোখের পাতা ভারী, পিপাসাহীন জ্বর", category: "কীনোট", remedies: [{ name: "Gelsemium", grade: 3 }] },
  // China
  { symptom: "China — রক্ত/তরলক্ষয়ের পর দুর্বলতা", category: "কীনোট", remedies: [{ name: "China", grade: 3 }] },
  { symptom: "China — পেট ফাঁপা — ঢেকুর তুললেও উপশম নেই", category: "কীনোট", remedies: [{ name: "China", grade: 3 }] },
  { symptom: "China — পর্যায়ক্রমিক জ্বর, ম্যালেরিয়া ধরন", category: "কীনোট", remedies: [{ name: "China", grade: 3 }] },
  { symptom: "China — স্পর্শ ও খসড়ায় বৃদ্ধি, দৃঢ় চাপে উপশম", category: "কীনোট", remedies: [{ name: "China", grade: 3 }] },
  // Hepar Sulph
  { symptom: "Hepar Sulph — স্পর্শ, ঠান্ডা বাতাসে অসহ্য", category: "কীনোট", remedies: [{ name: "Hepar Sulph", grade: 3 }] },
  { symptom: "Hepar Sulph — পুঁজযুক্ত প্রদাহ, পনিরের মত গন্ধ", category: "কীনোট", remedies: [{ name: "Hepar Sulph", grade: 3 }] },
  { symptom: "Hepar Sulph — খিটখিটে, কাউকে আঘাত করার ইচ্ছা", category: "কীনোট", remedies: [{ name: "Hepar Sulph", grade: 3 }] },
  // Apis Mel
  { symptom: "Apis Mel — মৌমাছির হুলের মত জ্বালা, ফোলা — গোলাপি", category: "কীনোট", remedies: [{ name: "Apis Mel", grade: 3 }] },
  { symptom: "Apis Mel — ঠান্ডা প্রয়োগে উপশম, গরমে বৃদ্ধি", category: "কীনোট", remedies: [{ name: "Apis Mel", grade: 3 }] },
  { symptom: "Apis Mel — পিপাসাহীন, প্রস্রাব কমে যাওয়া", category: "কীনোট", remedies: [{ name: "Apis Mel", grade: 3 }] },
  // Cantharis
  { symptom: "Cantharis — প্রস্রাবে অসহ্য জ্বালা, ফোঁটা ফোঁটা", category: "কীনোট", remedies: [{ name: "Cantharis", grade: 3 }] },
  { symptom: "Cantharis — পোড়ার প্রতিকার — ফোস্কাযুক্ত", category: "কীনোট", remedies: [{ name: "Cantharis", grade: 3 }] },
  // Arnica
  { symptom: "Arnica — আঘাত, কালশিটে, ক্ষতের পর", category: "কীনোট", remedies: [{ name: "Arnica", grade: 3 }] },
  { symptom: "Arnica — শয্যা শক্ত মনে হয়, ছোঁয়ার ভয়", category: "কীনোট", remedies: [{ name: "Arnica", grade: 3 }] },
  { symptom: "Arnica — বলে \"আমি সুস্থ\" — চিকিৎসক প্রত্যাখ্যান", category: "কীনোট", remedies: [{ name: "Arnica", grade: 3 }] },
  // Hypericum
  { symptom: "Hypericum — স্নায়ুতে আঘাত, ছেঁড়া কাটা ব্যথা", category: "কীনোট", remedies: [{ name: "Hypericum", grade: 3 }] },
  // Ledum
  { symptom: "Ledum — ছিদ্র করা ক্ষত, প্রাণী/পোকার কামড়", category: "কীনোট", remedies: [{ name: "Ledum", grade: 3 }] },
  { symptom: "Ledum — ঠান্ডা প্রয়োগে উপশম, নিচ থেকে উপরে ব্যথা", category: "কীনোট", remedies: [{ name: "Ledum", grade: 3 }] },
  // Calendula
  { symptom: "Calendula — খোলা ক্ষত, কাটা — সংক্রমণ প্রতিরোধ", category: "কীনোট", remedies: [{ name: "Calendula", grade: 3 }] },
  // Causticum
  { symptom: "Causticum — পক্ষাঘাত, কণ্ঠরোধ, কর্কশ স্বর", category: "কীনোট", remedies: [{ name: "Causticum", grade: 3 }] },
  { symptom: "Causticum — অবিচারে গভীর সহানুভূতি, কাঁদে", category: "কীনোট", remedies: [{ name: "Causticum", grade: 3 }] },
  { symptom: "Causticum — শিশুর বিছানায় প্রস্রাব, হাঁসি/কাশিতে প্রস্রাব", category: "কীনোট", remedies: [{ name: "Causticum", grade: 3 }] },
  // Staphysagria
  { symptom: "Staphysagria — চাপা রাগ, অপমানের পর অসুস্থতা", category: "কীনোট", remedies: [{ name: "Staphysagria", grade: 3 }] },
  { symptom: "Staphysagria — অস্ত্রোপচারের পর কাটা ব্যথা", category: "কীনোট", remedies: [{ name: "Staphysagria", grade: 3 }] },
  // Thuja
  { symptom: "Thuja — আঁচিল, কনডাইলোমা, টিকার পরবর্তী সমস্যা", category: "কীনোট", remedies: [{ name: "Thuja", grade: 3 }] },
  { symptom: "Thuja — স্থির ধারণা — শরীর ভঙ্গুর কাচের মত", category: "কীনোট", remedies: [{ name: "Thuja", grade: 3 }] },
  // Carbo Veg
  { symptom: "Carbo Veg — পেটে গ্যাস ও পেট ফাঁপা, ঢেকুরে উপশম", category: "কীনোট", remedies: [{ name: "Carbo Veg", grade: 3 }] },
  { symptom: "Carbo Veg — পতন, শীতল শ্বাস, বাতাস করতে চায়", category: "কীনোট", remedies: [{ name: "Carbo Veg", grade: 3 }] },
  // Veratrum Album
  { symptom: "Veratrum Album — শীতল ঘাম — বিশেষত কপালে, পতন", category: "কীনোট", remedies: [{ name: "Veratrum Album", grade: 3 }] },
  { symptom: "Veratrum Album — তীব্র বমি ও পাতলা পায়খানা একসাথে", category: "কীনোট", remedies: [{ name: "Veratrum Album", grade: 3 }] },
  // Ipecac
  { symptom: "Ipecac — অবিরাম বমিভাব — বমির পরেও থাকে", category: "কীনোট", remedies: [{ name: "Ipecac", grade: 3 }] },
  { symptom: "Ipecac — পরিষ্কার জিভ সত্ত্বেও বমি", category: "কীনোট", remedies: [{ name: "Ipecac", grade: 3 }] },
  // Antim Crud
  { symptom: "Antim Crud — জিভে পুরু সাদা প্রলেপ", category: "কীনোট", remedies: [{ name: "Antim Crud", grade: 3 }] },
  { symptom: "Antim Crud — খাবারে অরুচি, খিটখিটে শিশু — তাকালেই কাঁদে", category: "কীনোট", remedies: [{ name: "Antim Crud", grade: 3 }] },
  // Antim Tart
  { symptom: "Antim Tart — বুকে কফ ভর্তি গর্জন — তুলতে পারে না", category: "কীনোট", remedies: [{ name: "Antim Tart", grade: 3 }] },
  // Kali Carb
  { symptom: "Kali Carb — ভোর ২-৩টায় বৃদ্ধি, পিঠে দুর্বলতা", category: "কীনোট", remedies: [{ name: "Kali Carb", grade: 3 }] },
  { symptom: "Kali Carb — চোখের উপরের পাতায় ব্যাগের মত ফোলা", category: "কীনোট", remedies: [{ name: "Kali Carb", grade: 3 }] },
  // Kali Bich
  { symptom: "Kali Bich — ঘন আঠালো হলুদ-সবুজ স্রাব, সুতার মত", category: "কীনোট", remedies: [{ name: "Kali Bich", grade: 3 }] },
  { symptom: "Kali Bich — ছোট গোলাকার ক্ষত, নির্দিষ্ট ছিদ্রযুক্ত ব্যথা", category: "কীনোট", remedies: [{ name: "Kali Bich", grade: 3 }] },
  // Kali Phos
  { symptom: "Kali Phos — মানসিক ক্লান্তি, স্নায়বিক দুর্বলতা", category: "কীনোট", remedies: [{ name: "Kali Phos", grade: 3 }] },
  // Magnesia Phos
  { symptom: "Magnesia Phos — খিঁচুনিযুক্ত ব্যথা — গরম ও চাপে উপশম", category: "কীনোট", remedies: [{ name: "Magnesia Phos", grade: 3 }] },
  // Colocynth
  { symptom: "Colocynth — পেটে খিঁচুনি — দ্বিভাঁজে ও চাপে উপশম", category: "কীনোট", remedies: [{ name: "Colocynth", grade: 3 }] },
  { symptom: "Colocynth — রাগ ও অপমানের পর পেট ব্যথা", category: "কীনোট", remedies: [{ name: "Colocynth", grade: 3 }] },
  // Dioscorea
  { symptom: "Dioscorea — পেটে ব্যথা — পেছনে বাঁকলে উপশম", category: "কীনোট", remedies: [{ name: "Dioscorea", grade: 3 }] },
  // Aurum Met
  { symptom: "Aurum Met — গভীর বিষণ্নতা, আত্মহত্যার চিন্তা", category: "কীনোট", remedies: [{ name: "Aurum Met", grade: 3 }] },
  // Platina
  { symptom: "Platina — অহংকার, অন্যদের ছোট মনে করে", category: "কীনোট", remedies: [{ name: "Platina", grade: 3 }] },
  // Cina
  { symptom: "Cina — কৃমির লক্ষণ — নাকে চুলকানি, দাঁত কিড়মিড়", category: "কীনোট", remedies: [{ name: "Cina", grade: 3 }] },
  { symptom: "Cina — খিটখিটে শিশু — কোলে নেওয়া সহ্য হয় না", category: "কীনোট", remedies: [{ name: "Cina", grade: 3 }] },
  // Borax
  { symptom: "Borax — নিচের দিকে গতিতে ভয় (লিফট, সিঁড়ি)", category: "কীনোট", remedies: [{ name: "Borax", grade: 3 }] },
  { symptom: "Borax — মুখে সাদা ঘা — শিশুদের", category: "কীনোট", remedies: [{ name: "Borax", grade: 3 }] },
  // Drosera
  { symptom: "Drosera — হুপিং কাশি — থামাতে পারে না, বমি পর্যন্ত", category: "কীনোট", remedies: [{ name: "Drosera", grade: 3 }] },
  // Spongia
  { symptom: "Spongia — শুকনো ঘেউঘেউ কাশি — করাতের শব্দের মত", category: "কীনোট", remedies: [{ name: "Spongia", grade: 3 }] },
  // Tuberculinum
  { symptom: "Tuberculinum — অস্থির, ভ্রমণপ্রিয়, পরিবর্তন চায়", category: "কীনোট", remedies: [{ name: "Tuberculinum", grade: 3 }] },
  // Psorinum
  { symptom: "Psorinum — শীতার্ত, দুর্গন্ধযুক্ত স্রাব, হতাশা", category: "কীনোট", remedies: [{ name: "Psorinum", grade: 3 }] },
  // Medorrhinum
  { symptom: "Medorrhinum — ভোরে বৃদ্ধি, সমুদ্রে উপশম, উগ্র স্বভাব", category: "কীনোট", remedies: [{ name: "Medorrhinum", grade: 3 }] },
  // Syphilinum
  { symptom: "Syphilinum — রাত্রে বৃদ্ধি, বারবার হাত ধোয়ার বাতিক", category: "কীনোট", remedies: [{ name: "Syphilinum", grade: 3 }] },
  // Allium Cepa
  { symptom: "Allium Cepa — পেঁয়াজ কাটার মত হাঁচি, পানি ঝরা সর্দি", category: "কীনোট", remedies: [{ name: "Allium Cepa", grade: 3 }] },
  // Euphrasia
  { symptom: "Euphrasia — চোখে জ্বালাযুক্ত পানি, নাকে নির্জ্বালা স্রাব", category: "কীনোট", remedies: [{ name: "Euphrasia", grade: 3 }] },
  // Sabadilla
  { symptom: "Sabadilla — অবিরাম হাঁচি, গন্ধে অতিসংবেদনশীল", category: "কীনোট", remedies: [{ name: "Sabadilla", grade: 3 }] },
  // Ferrum Phos
  { symptom: "Ferrum Phos — প্রদাহের প্রথম পর্যায় — মৃদু জ্বর", category: "কীনোট", remedies: [{ name: "Ferrum Phos", grade: 3 }] },
  // Calcarea Phos
  { symptom: "Calcarea Phos — হাড় গঠনে দেরি, লম্বা পাতলা শিশু", category: "কীনোট", remedies: [{ name: "Calcarea Phos", grade: 3 }] },
  // Natrum Sulph
  { symptom: "Natrum Sulph — মাথায় আঘাতের পর সমস্যা, স্যাঁতস্যাঁতে আবহাওয়ায় হাঁপানি", category: "কীনোট", remedies: [{ name: "Natrum Sulph", grade: 3 }] },
  // Natrum Phos
  { symptom: "Natrum Phos — অম্লতা — টক ঢেকুর, টক বমি", category: "কীনোট", remedies: [{ name: "Natrum Phos", grade: 3 }] },
  // Graphites
  { symptom: "Graphites — মধুর মত আঠালো স্রাবযুক্ত একজিমা", category: "কীনোট", remedies: [{ name: "Graphites", grade: 3 }] },
  { symptom: "Graphites — কোষ্ঠকাঠিন্য — বড় শক্ত মল, মিউকাসসহ", category: "কীনোট", remedies: [{ name: "Graphites", grade: 3 }] },
  // Petroleum
  { symptom: "Petroleum — শীতকালে ত্বক ফাটে, রক্তপাত — হাতে পায়ে", category: "কীনোট", remedies: [{ name: "Petroleum", grade: 3 }] },
  // Sarsaparilla
  { symptom: "Sarsaparilla — প্রস্রাব শেষে অসহ্য জ্বালা, দাঁড়িয়ে প্রস্রাব", category: "কীনোট", remedies: [{ name: "Sarsaparilla", grade: 3 }] },
  // Equisetum
  { symptom: "Equisetum — প্রস্রাবের পরে মূত্রথলিতে চাপ — ব্যথা", category: "কীনোট", remedies: [{ name: "Equisetum", grade: 3 }] },
  // Berberis
  { symptom: "Berberis — কিডনি অঞ্চলে ব্যথা — মূত্রনালীতে ছড়ায়", category: "কীনোট", remedies: [{ name: "Berberis", grade: 3 }] },
  // Conium
  { symptom: "Conium — মাথা ঘোরা — শোয়া অবস্থায় গড়ালে", category: "কীনোট", remedies: [{ name: "Conium", grade: 3 }] },
  { symptom: "Conium — বৃদ্ধদের দুর্বলতা, বিধবা/অবিবাহিতদের সমস্যা", category: "কীনোট", remedies: [{ name: "Conium", grade: 3 }] },
  // Baryta Carb
  { symptom: "Baryta Carb — শারীরিক ও মানসিক বিকাশে দেরি — শিশু", category: "কীনোট", remedies: [{ name: "Baryta Carb", grade: 3 }] },
  { symptom: "Baryta Carb — লজ্জাশীল, অপরিচিতদের ভয়", category: "কীনোট", remedies: [{ name: "Baryta Carb", grade: 3 }] },
  // Fluoric Acid
  { symptom: "Fluoric Acid — গরম সহ্য হয় না, ঠান্ডা প্রয়োগে উপশম", category: "কীনোট", remedies: [{ name: "Fluoric Acid", grade: 3 }] },
  // Phosphoric Acid
  { symptom: "Phosphoric Acid — দুঃখ ও তরলক্ষয়ের পর উদাসীনতা", category: "কীনোট", remedies: [{ name: "Phosphoric Acid", grade: 3 }] },
  // Nitric Acid
  { symptom: "Nitric Acid — কাঁটাফোটা ব্যথা, স্পর্শকাতর ক্ষত", category: "কীনোট", remedies: [{ name: "Nitric Acid", grade: 3 }] },
  { symptom: "Nitric Acid — কঠোর প্রকৃতি, ক্ষমা করে না", category: "কীনোট", remedies: [{ name: "Nitric Acid", grade: 3 }] },
  // Kreosote
  { symptom: "Kreosote — তীব্র দুর্গন্ধযুক্ত ক্ষয়কারী স্রাব", category: "কীনোট", remedies: [{ name: "Kreosote", grade: 3 }] },
  // Ruta
  { symptom: "Ruta — অস্থি-পেশীর আঘাত, চোখের পরিশ্রম", category: "কীনোট", remedies: [{ name: "Ruta", grade: 3 }] },
  // Symphytum
  { symptom: "Symphytum — হাড় ভাঙার পর — দ্রুত জোড়া লাগায়", category: "কীনোট", remedies: [{ name: "Symphytum", grade: 3 }] },
  // Argentum Nit
  { symptom: "Argentum Nit — পূর্বনির্ধারিত ঘটনায় উদ্বেগ, ডায়রিয়া", category: "কীনোট", remedies: [{ name: "Argentum Nit", grade: 3 }] },
  { symptom: "Argentum Nit — উচ্চতা ও বদ্ধস্থানের ভয়, মিষ্টির ইচ্ছা", category: "কীনোট", remedies: [{ name: "Argentum Nit", grade: 3 }] },
  // ============================================================
  // Kent-নির্ভর সম্প্রসারিত এন্ট্রি — সোর্স, কীনোট ও মডালিটি সহ
  // (Kent's Repertory; bracket numbers refer to Kent's chapter pages)
  // ============================================================

  // --- মাথা (Head — Kent pp. 107–217) ---
  { symptom: "মাথাব্যথা — সকালে ঘুম থেকে উঠেই", category: "মাথা", source: "Kent's Repertory — Head, p. 143", notes: "< সকাল, < নড়াচড়া; > বিশ্রাম, > চাপ।", remedies: [{ name: "Bryonia", grade: 3, note: "< সামান্য নড়াচড়াতেও বৃদ্ধি" }, { name: "Nux Vomica", grade: 3, note: "মদ্যপান/রাত্রি জাগরণের পর" }, { name: "Natrum Mur", grade: 2, note: "সূর্যোদয় থেকে অস্তাবধি" }, { name: "Lachesis", grade: 2 }] },
  { symptom: "মাথাব্যথা — সূর্যের সাথে বাড়ে কমে", category: "মাথা", source: "Kent's Repertory — Head, Sun headache", notes: "সূর্যোদয়ে শুরু, মধ্যাহ্নে চরম, অস্তে উপশম।", remedies: [{ name: "Natrum Mur", grade: 3, note: "Sun-headache কীনোট" }, { name: "Glonoine", grade: 3, note: "সূর্যতাপ-আঘাত" }, { name: "Belladonna", grade: 2 }, { name: "Sanguinaria", grade: 2, note: "ডান পাশে" }] },
  { symptom: "মাথাব্যথা — ডান পাশে", category: "মাথা", source: "Kent's Repertory — Head, Sides", notes: "একপাশীয় (hemicrania), ডান।", remedies: [{ name: "Sanguinaria", grade: 3 }, { name: "Belladonna", grade: 2 }, { name: "Chelidonium", grade: 2 }, { name: "Iris Versicolor", grade: 2, note: "বমি সহ মাইগ্রেন" }] },
  { symptom: "মাথাব্যথা — বাম পাশে", category: "মাথা", source: "Kent's Repertory — Head, Sides", notes: "একপাশীয়, বাম।", remedies: [{ name: "Spigelia", grade: 3, note: "বাম চোখের উপরে তীব্র" }, { name: "Lachesis", grade: 3 }, { name: "Thuja", grade: 2 }] },
  { symptom: "মাথাব্যথা — স্পন্দনশীল, কপালে", category: "মাথা", source: "Kent's Repertory — Head, Pulsating", notes: "প্রতিটি হৃৎস্পন্দনে অনুভূত; < আলো, < শব্দ।", remedies: [{ name: "Belladonna", grade: 3, note: "হঠাৎ, লাল মুখ, প্রসারিত চোখ" }, { name: "Glonoine", grade: 3 }, { name: "Melilotus", grade: 2 }, { name: "Ferrum Phos", grade: 1 }] },
  { symptom: "মাইগ্রেন — বমি ও দৃষ্টির ঝিকিমিকি সহ", category: "মাথা", source: "Kent's Repertory — Head, Migraine", notes: "Zigzag আলোর আভাস, পরে স্পন্দনশীল ব্যথা ও বমি।", remedies: [{ name: "Iris Versicolor", grade: 3 }, { name: "Natrum Mur", grade: 3 }, { name: "Kali Bich", grade: 2, note: "চাক্ষুষ অরা" }, { name: "Sanguinaria", grade: 2 }] },

  // --- চোখ (Eyes — Kent pp. 217–289) ---
  { symptom: "চোখ থেকে জ্বালাযুক্ত পানি ঝরা সর্দিতে", category: "চোখ", source: "Kent's Repertory — Eye, Lachrymation, acrid", notes: "চোখের পানি ক্ষতকারক; নাকের স্রাব নরম।", remedies: [{ name: "Euphrasia", grade: 3, note: "চোখের পানি ক্ষতকারক, নাকের স্রাব নরম" }, { name: "Allium Cepa", grade: 3, note: "নাকের স্রাব ক্ষতকারক, চোখের পানি নরম — বিপরীত" }, { name: "Arsenicum Album", grade: 2 }] },
  { symptom: "চোখে ব্যথা — পড়াশোনার পর", category: "চোখ", source: "Kent's Repertory — Eye, Asthenopia", notes: "সূক্ষ্ম কাজে চোখ ক্লান্ত; > বিশ্রাম।", remedies: [{ name: "Ruta", grade: 3, note: "সেলাই/পড়ার পর চোখ জ্বালা" }, { name: "Natrum Mur", grade: 2 }, { name: "Argentum Nit", grade: 2 }] },

  // --- নাক (Nose — Kent pp. 289–342) ---
  { symptom: "করিজা — প্রচুর পাতলা ক্ষতকারক স্রাব", category: "নাক", source: "Kent's Repertory — Nose, Coryza, fluent", notes: "নাক জ্বালা, ঠোঁট-ত্বক ক্ষত; হাঁচি বারবার।", remedies: [{ name: "Arsenicum Album", grade: 3, note: "ক্ষতকারক স্রাব, > গরমে" }, { name: "Allium Cepa", grade: 3 }, { name: "Mercurius", grade: 2 }] },
  { symptom: "নাক বন্ধ — শুকনো, রাতে", category: "নাক", source: "Kent's Repertory — Nose, Obstruction, night", notes: "শুয়ে পড়লে বন্ধ; মুখ দিয়ে শ্বাস।", remedies: [{ name: "Nux Vomica", grade: 3, note: "দিনে স্রাব, রাতে শুকনো বন্ধ" }, { name: "Ammonium Carb", grade: 3, note: "৩টায় বৃদ্ধি" }, { name: "Sambucus", grade: 2, note: "শিশুর নাক বন্ধে দুধ পান বাধাগ্রস্ত" }] },

  // --- গলা ও স্বর (Throat — Kent pp. 451–509) ---
  { symptom: "গলা ব্যথা — ডান থেকে বাম দিকে ছড়ায়", category: "গলা", source: "Kent's Repertory — Throat, Sides, right to left", notes: "ডান টনসিল থেকে শুরু হয়ে বাম পাশে যায়।", remedies: [{ name: "Lycopodium", grade: 3, note: "৪–৮টায় বৃদ্ধি; > গরম পানীয়" }, { name: "Sabadilla", grade: 2 }] },
  { symptom: "গলা ব্যথা — বাম থেকে ডান দিকে ছড়ায়", category: "গলা", source: "Kent's Repertory — Throat, Sides, left to right", notes: "Lachesis-এর প্যাথগ্নোমনিক দিক।", remedies: [{ name: "Lachesis", grade: 3, note: "ঘুম থেকে উঠে বৃদ্ধি; গলায় কিছু চেপে রাখা যায় না" }, { name: "Lac Caninum", grade: 3, note: "দিক বদলে যায়" }] },
  { symptom: "ল্যারিনজাইটিস — কণ্ঠস্বর বসে যাওয়া", category: "গলা", source: "Kent's Repertory — Larynx, Voice, lost", notes: "ঠান্ডা শুষ্ক বাতাসে; < সন্ধ্যা।", remedies: [{ name: "Causticum", grade: 3, note: "সকালে স্বর বসে" }, { name: "Phosphorus", grade: 3, note: "স্পর্শে স্বরযন্ত্র বেদনাময়" }, { name: "Carbo Veg", grade: 2, note: "সন্ধ্যায়, ভেজা ঠান্ডায়" }] },

  // --- পাকস্থলী (Stomach — Kent pp. 480–558) ---
  { symptom: "অম্লজ ঢেকুর ও বুকজ্বালা — খাওয়ার পর", category: "পাকস্থলী", source: "Kent's Repertory — Stomach, Eructations, sour", notes: "< চর্বিযুক্ত/মশলাদার খাবার।", remedies: [{ name: "Nux Vomica", grade: 3, note: "অলসকর্মী, মদ্য/কফি প্রিয়" }, { name: "Pulsatilla", grade: 3, note: "চর্বি অসহ্য, পিপাসাহীন" }, { name: "Lycopodium", grade: 3, note: "অল্প খেয়েই পেট ভরে, পেট ফাঁপে" }, { name: "Carbo Veg", grade: 2 }] },
  { symptom: "বমি — খাওয়ার সাথে সাথে", category: "পাকস্থলী", source: "Kent's Repertory — Stomach, Vomiting, after eating", notes: "পেটে কিছু পৌঁছানোর সাথে সাথে বমি।", remedies: [{ name: "Arsenicum Album", grade: 3, note: "অস্থিরতা, ক্ষতকারক বমি" }, { name: "Ferrum Met", grade: 2, note: "যা খায় তাই বমি" }, { name: "Ipecac", grade: 3, note: "অবিরাম বমিবমি, জিভ পরিষ্কার" }] },

  // --- পেট/উদর (Abdomen — Kent pp. 558–642) ---
  { symptom: "কোলিক — দ্বিভাঁজ হয়ে চাপ দিলে উপশম", category: "পেট", source: "Kent's Repertory — Abdomen, Pain, bending double", notes: "শিশু দ্বিভাঁজ হয়ে কাঁদে; > গরম, > চাপ।", remedies: [{ name: "Colocynthis", grade: 3, note: "ক্রোধের পর কোলিক" }, { name: "Magnesia Phos", grade: 3, note: "> গরম প্রয়োগে দ্রুত উপশম" }, { name: "Dioscorea", grade: 2, note: "বিপরীতে — পিছনে হেলালে উপশম" }] },
  { symptom: "ডায়রিয়া — ভোর ৫টায় শয্যা থেকে তাড়িয়ে দেয়", category: "পেট", source: "Kent's Repertory — Rectum, Diarrhoea, morning, driving out of bed", notes: "Sulphur-এর কীনোট ('lazy 5 a.m. diarrhoea')।", remedies: [{ name: "Sulphur", grade: 3, note: "ভোর ৫টায় তাড়িয়ে দেয়" }, { name: "Aloe", grade: 3, note: "স্ফিংক্টার দুর্বল, গ্যাস ছাড়লে মল বের হয়" }, { name: "Podophyllum", grade: 2, note: "প্রচুর, পিচকিরির মত" }] },
  { symptom: "ডায়রিয়া — পচা গন্ধযুক্ত, দুর্বলতা সহ", category: "পেট", source: "Kent's Repertory — Rectum, Diarrhoea, putrid", notes: "প্রচন্ড দুর্বলতা ও অস্থিরতা।", remedies: [{ name: "Arsenicum Album", grade: 3, note: "< রাত ১২–৩টা, পিপাসা অল্পবার" }, { name: "Carbo Veg", grade: 3, note: "শীতল ঘাম, বাতাস চায়" }, { name: "Veratrum Album", grade: 2, note: "ঠান্ডা ঘাম কপালে" }] },

  // --- মূত্র (Urinary — Kent pp. 642–702) ---
  { symptom: "মূত্রত্যাগে জ্বালা — শেষে কেটে যাওয়ার মত ব্যথা", category: "মূত্র", source: "Kent's Repertory — Urethra, Pain, burning, end of urination", notes: "Cystitis-এ classic।", remedies: [{ name: "Cantharis", grade: 3, note: "অবিরাম তাড়না, ফোঁটা ফোঁটা প্রস্রাব" }, { name: "Sarsaparilla", grade: 3, note: "শেষে কেটে যাওয়ার মত ব্যথা" }, { name: "Mercurius Corr", grade: 2 }] },

  // --- পুরুষ ও স্ত্রী (Generalia) ---
  { symptom: "মাসিক — কষ্টদায়ক, কালো জমাট রক্ত", category: "স্ত্রী রোগ", source: "Kent's Repertory — Genitalia female, Menses, clotted", notes: "তরুণীদের কষ্টদায়ক মাসিক।", remedies: [{ name: "Magnesia Phos", grade: 3, note: "> গরম, > চাপ" }, { name: "Pulsatilla", grade: 3, note: "অনিয়মিত, পরিবর্তনশীল" }, { name: "Sepia", grade: 3, note: "পেলভিক ভারবোধ" }, { name: "Lachesis", grade: 2, note: "প্রবাহ শুরু হলে উপশম" }] },

  // --- পিঠ ও কোমর (Back — Kent pp. 875–960) ---
  { symptom: "কোমরে ব্যথা — শুরুর নড়াচড়ায় বৃদ্ধি, চলাফেরায় উপশম", category: "পিঠ", source: "Kent's Repertory — Back, Lumbar, motion", notes: "Rhus tox-এর প্রাণসারক কীনোট।", remedies: [{ name: "Rhus Tox", grade: 3, note: "< বিশ্রাম, > অবিরত চলাফেরা" }, { name: "Calcarea Fluor", grade: 2, note: "দীর্ঘ বসে থাকার পর" }, { name: "Pulsatilla", grade: 1 }] },
  { symptom: "কোমরে ব্যথা — যে কোনো নড়াচড়ায় বৃদ্ধি", category: "পিঠ", source: "Kent's Repertory — Back, Lumbar, motion aggravates", notes: "Bryonia প্রকৃতি — চাপ ও স্থিরতায় উপশম।", remedies: [{ name: "Bryonia", grade: 3, note: "< সামান্যতম নড়াচড়া; > চাপ" }, { name: "Aesculus", grade: 3, note: "স্যাক্রাম-এ চাপ, ওঠা কষ্টকর" }, { name: "Kali Carb", grade: 2, note: "ভোর ৩টায় বৃদ্ধি" }] },
  { symptom: "কোমরে ব্যথা — মাসিকের সময় বৃদ্ধি", category: "পিঠ", source: "Kent's Repertory — Back, Lumbar, menses during", notes: "পেলভিক টান সহ।", remedies: [{ name: "Sepia", grade: 3, note: "পেলভিক ভারবোধ, যেন সব নিচে পড়ে যাবে" }, { name: "Cimicifuga", grade: 3, note: "পেশী টান, স্নায়বিক" }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "কোমরে ব্যথা — ভারী কিছু তোলার পর", category: "পিঠ", source: "Kent's Repertory — Back, Lumbar, lifting from", notes: "অতিরিক্ত পরিশ্রমজনিত strain।", remedies: [{ name: "Rhus Tox", grade: 3, note: "টান-জনিত strain" }, { name: "Arnica", grade: 3, note: "আঘাত/অতিরিক্ত পরিশ্রমের পর" }, { name: "Calcarea Carb", grade: 2 }, { name: "Ruta", grade: 2, note: "টেন্ডন ও পেরিওস্টিয়াম" }] },
  { symptom: "সায়াটিকা — ডান পাশে, পা পর্যন্ত", category: "পিঠ", source: "Kent's Repertory — Extremities, Sciatica, right", notes: "নিতম্ব থেকে পায়ের পেছন বরাবর ছড়ায়।", remedies: [{ name: "Colocynthis", grade: 3, note: "< ঠান্ডা; > চাপ ও গরম" }, { name: "Magnesia Phos", grade: 3, note: "> গরম প্রয়োগ" }, { name: "Rhus Tox", grade: 2 }] },
  { symptom: "সায়াটিকা — বাম পাশে", category: "পিঠ", source: "Kent's Repertory — Extremities, Sciatica, left", notes: "বাম পায়ে শুটিং পেইন।", remedies: [{ name: "Kali Iod", grade: 3, note: "রাতে বৃদ্ধি, > হাঁটাচলা" }, { name: "Lachesis", grade: 2 }, { name: "Bryonia", grade: 2 }] },

  // --- ঘুম (Sleep — Kent pp. 1216–1244) ---
  { symptom: "ঘুম আসে না — মনে নানা চিন্তা ভিড় করে", category: "ঘুম", source: "Kent's Repertory — Sleep, Sleeplessness, thoughts from", notes: "শয্যায় গেলেই বুদ্ধিবৃত্তি জাগ্রত।", remedies: [{ name: "Coffea Cruda", grade: 3, note: "অতি-উদ্দীপনা, আনন্দের ঘটনার পর" }, { name: "Nux Vomica", grade: 3, note: "৩–৪টায় জেগে চিন্তা" }, { name: "Sulphur", grade: 2 }, { name: "Ambra Grisea", grade: 2 }] },
  { symptom: "ঘুম থেকে রাত ৩টায় জেগে যাওয়া", category: "ঘুম", source: "Kent's Repertory — Sleep, Waking, 3 a.m.", notes: "নির্দিষ্ট সময়জাত (periodicity)।", remedies: [{ name: "Nux Vomica", grade: 3, note: "জেগে চিন্তা; ভোরে আবার ঘুম" }, { name: "Kali Carb", grade: 3, note: "২–৪টায় বৃদ্ধি" }, { name: "Sulphur", grade: 2 }] },

  // --- জ্বর (Fever — Kent pp. 1276–1310) ---
  { symptom: "জ্বর — হঠাৎ, শুকনো গরম ত্বক, পিপাসাহীন", category: "জ্বর", source: "Kent's Repertory — Fever, Dry heat, thirstless", notes: "Aconite-Belladonna-Gelsemium ত্রয়ী।", remedies: [{ name: "Belladonna", grade: 3, note: "লাল মুখ, প্রসারিত চোখ, স্পন্দনশীল" }, { name: "Gelsemium", grade: 3, note: "অলস, ভারী চোখ, পিপাসাহীন" }, { name: "Pulsatilla", grade: 2 }] },
  { symptom: "জ্বর — কাঁপুনি সহ, ঠান্ডা শুকনো বাতাসের পর", category: "জ্বর", source: "Kent's Repertory — Fever, Chill, cold dry wind", notes: "অকস্মাৎ আক্রমণ, অস্থিরতা ও মৃত্যুর ভয়।", remedies: [{ name: "Aconite", grade: 3, note: "ঠান্ডা শুকনো বাতাসের পরে; ভয় ও অস্থিরতা" }, { name: "Nux Vomica", grade: 2 }, { name: "Camphora", grade: 2 }] },

  // --- মন (Mind — Kent pp. 1–96) ---
  { symptom: "মানসিক অস্থিরতা — মৃত্যুর ভয় সহ", category: "মন", source: "Kent's Repertory — Mind, Fear of death", notes: "রোগে মৃত্যুর সময় বলে দেয়।", remedies: [{ name: "Aconite", grade: 3, note: "হঠাৎ আতঙ্ক, মৃত্যুর সময় ভবিষ্যদ্বাণী করে" }, { name: "Arsenicum Album", grade: 3, note: "রাত ১২–৩টা, একা থাকতে ভয়" }, { name: "Phosphorus", grade: 2 }] },
  { symptom: "শোক ও দুঃখ — কান্নাকাটি না করলে উপশম হয় না", category: "মন", source: "Kent's Repertory — Mind, Grief, ailments from", notes: "প্রিয়জন হারানো বা প্রেমে আঘাত।", remedies: [{ name: "Ignatia", grade: 3, note: "দীর্ঘশ্বাস, গলায় গোলক অনুভব" }, { name: "Natrum Mur", grade: 3, note: "সান্ত্বনায় বৃদ্ধি, একাকী কাঁদে" }, { name: "Pulsatilla", grade: 2, note: "সান্ত্বনায় উপশম" }] },
];

export function toCsv(entries: SampleEntry[]): string {
  const header = "symptom,category,remedy,grade,remedy_note,source,notes";
  const rows: string[] = [header];
  for (const e of entries) {
    for (const r of e.remedies) {
      const cells = [
        e.symptom,
        e.category,
        r.name,
        String(r.grade),
        r.note ?? "",
        e.source ?? "",
        e.notes ?? "",
      ].map(csvCell);
      rows.push(cells.join(","));
    }
  }
  return rows.join("\n");
}

function csvCell(s: string): string {
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

