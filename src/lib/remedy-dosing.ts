// Materia Medica ভিত্তিক potency ও ডোজিং সাজেশন — নির্বাচিত ঔষধের জন্য
// প্রেসক্রিপশন তৈরির সময় স্বয়ংক্রিয় প্রস্তাব হিসেবে ব্যবহার হয়।
import { findRemedyMM } from "@/data/remedy-materia-medica";

export type DosingSuggestion = {
  potency: string;
  dosage: string;
  source: "mm" | "default";
};

// সাধারণ ক্লিনিক্যাল প্র্যাকটিস অনুযায়ী কিছু প্রচলিত ঔষধের ডোজিং প্রস্তাব
const OVERRIDES: Record<string, { potency: string; dosage: string }> = {
  "Aconitum napellus": { potency: "30", dosage: "প্রতি ১৫ মিনিটে ৪ ফোঁটা — উপশম না হওয়া পর্যন্ত" },
  Belladonna: { potency: "30", dosage: "প্রতি ২ ঘণ্টায় ৪ ফোঁটা" },
  "Arsenicum album": { potency: "200", dosage: "দিনে ২ বার, ৪ ফোঁটা করে" },
  "Nux vomica": { potency: "30", dosage: "সকাল-রাতে ৪ ফোঁটা করে (খাবারের ৩০ মিনিট আগে)" },
  Sulphur: { potency: "200", dosage: "সপ্তাহে ১ ডোজ" },
  "Rhus toxicodendron": { potency: "30", dosage: "দিনে ৩ বার, ৪ ফোঁটা করে" },
  "Bryonia alba": { potency: "30", dosage: "দিনে ৩ বার, ৪ ফোঁটা করে" },
  "Calcarea carbonica": { potency: "200", dosage: "সপ্তাহে ১ ডোজ" },
  Pulsatilla: { potency: "30", dosage: "দিনে ৩ বার, ৪ ফোঁটা করে" },
  Phosphorus: { potency: "200", dosage: "দিনে ১ বার, ৪ ফোঁটা" },
  Lycopodium: { potency: "200", dosage: "সপ্তাহে ২ বার, ৪ ফোঁটা" },
  "Natrum muriaticum": { potency: "200", dosage: "সপ্তাহে ১ ডোজ" },
  Sepia: { potency: "200", dosage: "সপ্তাহে ১ ডোজ" },
  "Gelsemium sempervirens": { potency: "30", dosage: "প্রতি ৩ ঘণ্টায় ৪ ফোঁটা" },
  "Apis mellifica": { potency: "30", dosage: "প্রতি ২ ঘণ্টায় ৪ ফোঁটা" },
  "Hepar sulphuris": { potency: "200", dosage: "দিনে ২ বার, ৪ ফোঁটা করে" },
  Chamomilla: { potency: "30", dosage: "প্রতি ২ ঘণ্টায় ৪ ফোঁটা (শিশুদের জন্য)" },
};

const DEFAULT: { potency: string; dosage: string } = {
  potency: "30",
  dosage: "দিনে ৩ বার, ৪ ফোঁটা করে",
};

export function suggestDosing(remedyName: string): DosingSuggestion {
  const direct = OVERRIDES[remedyName];
  if (direct) return { ...direct, source: "mm" };
  const mm = findRemedyMM(remedyName);
  if (mm) {
    const byCanonical = OVERRIDES[mm.name];
    if (byCanonical) return { ...byCanonical, source: "mm" };
  }
  return { ...DEFAULT, source: "default" };
}
