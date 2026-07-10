import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateText } from "ai";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const InputSchema = z.object({
  symptoms: z.array(z.string()).default([]),
  medicalHistory: z.string().optional().default(""),
  age: z.number().nullable().optional(),
  gender: z.string().nullable().optional(),
  notes: z.string().optional().default(""),
});

const RemedySchema = z.object({
  name: z.string(),
  potency: z.string(),
  dosage: z.string(),
  indication: z.string(),
  rationale: z.string(),
  confidence: z.number().min(0).max(100),
});

const OutputSchema = z.object({
  analysis: z.string(),
  remedies: z.array(RemedySchema),
  advice: z.string(),
});

export type AiSuggestion = z.infer<typeof OutputSchema>;

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("AI থেকে বৈধ JSON পাওয়া যায়নি");
  return JSON.parse(candidate.slice(start, end + 1));
}

export const suggestRemedies = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI সার্ভিস কনফিগার করা নেই");

    const gateway = createLovableAiGatewayProvider(key);

    const userInfo = [
      data.age != null ? `বয়স: ${data.age}` : null,
      data.gender ? `লিঙ্গ: ${data.gender}` : null,
      data.medicalHistory ? `চিকিৎসা ইতিহাস: ${data.medicalHistory}` : null,
      data.notes ? `অতিরিক্ত নোট: ${data.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const symptomsText = data.symptoms.length
      ? data.symptoms.map((s, i) => `${i + 1}. ${s}`).join("\n")
      : "(কোনো লক্ষণ দেওয়া হয়নি)";

    const prompt = `আপনি একজন অভিজ্ঞ হোমিওপ্যাথিক চিকিৎসক। নিচের রোগীর তথ্য বিশ্লেষণ করে শাস্ত্রীয় হোমিওপ্যাথিক ঔষধ সাজেশন দিন।

রোগীর তথ্য:
${userInfo || "(কোনো তথ্য নেই)"}

লক্ষণসমূহ:
${symptomsText}

নির্দেশনা:
- কেবলমাত্র প্রমাণিত হোমিওপ্যাথিক রেমেডি (Kent, Boericke, Allen, Clarke)।
- ১ থেকে ৫টি রেমেডি, মিল অনুসারে।
- পটেন্সি: 6C, 30C, 200C, 1M, 0/3 LM ইত্যাদি।
- সব ফিল্ড বাংলায় (ঔষধের নাম ইংরেজি)।

শুধুমাত্র নিচের JSON ফরম্যাটে উত্তর দিন, কোনো অতিরিক্ত টেক্সট বা মার্কডাউন কোড-ফেন্স ছাড়া:
{
  "analysis": "কেস বিশ্লেষণ বাংলায়",
  "remedies": [
    {
      "name": "Remedy Name",
      "potency": "30C",
      "dosage": "দিনে ৩ বার ৪ ফোঁটা",
      "indication": "প্রধান লক্ষণ",
      "rationale": "কেন এই রেমেডি (২-৩ বাক্য)",
      "confidence": 85
    }
  ],
  "advice": "সাধারণ পরামর্শ বাংলায়"
}`;

    try {
      const { text } = await generateText({
        model: gateway("google/gemini-2.5-flash"),
        prompt,
      });
      const json = extractJson(text);
      return OutputSchema.parse(json);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("429")) throw new Error("অনেক বেশি অনুরোধ — কিছুক্ষণ পরে চেষ্টা করুন");
      if (msg.includes("402")) throw new Error("AI ক্রেডিট শেষ — Settings থেকে আরও ক্রেডিট যোগ করুন");
      throw new Error("AI সাজেশন তৈরিতে ব্যর্থ: " + msg);
    }
  });
