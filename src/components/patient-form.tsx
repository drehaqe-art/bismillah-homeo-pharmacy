import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useState, type ReactNode } from "react";
import {
  IdCard, CalendarDays, User, Users, Cake, VenusAndMars,
  Phone, MapPin, FileHeart, Sparkles, RefreshCw,
} from "lucide-react";



export type PatientFormValues = {
  patient_code: string;
  registration_date: string;
  name: string;
  father_or_husband_name: string;
  age: string;
  gender: "male" | "female" | "other" | "";
  phone: string;
  address: string;
  medical_history: string;
};

export function formatPatientCode(seq: number): string {
  return String(Math.max(1, Math.floor(seq))).padStart(6, "0");
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}


function SectionHeader({
  icon: Icon, title, subtitle, tone = "primary",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  tone?: "primary" | "accent" | "chart2" | "chart3";
}) {
  const toneMap: Record<string, string> = {
    primary: "bg-primary/10 text-primary ring-primary/20",
    accent: "bg-accent/30 text-accent-foreground ring-accent/40",
    chart2: "bg-[color:var(--chart-2)]/15 text-[color:var(--chart-2)] ring-[color:var(--chart-2)]/25",
    chart3: "bg-[color:var(--chart-3)]/15 text-[color:var(--chart-3)] ring-[color:var(--chart-3)]/25",
  };
  return (
    <div className="flex items-center gap-2 mb-2">
      <span className={`grid place-items-center h-7 w-7 rounded-lg ring-1 ${toneMap[tone]}`}>
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div>
        <h3 className="text-sm font-semibold tracking-tight leading-tight">{title}</h3>
        {subtitle && <p className="text-[11px] text-muted-foreground leading-tight">{subtitle}</p>}
      </div>
    </div>
  );
}

function FieldLabel({
  htmlFor, icon: Icon, children, required,
}: {
  htmlFor: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <Label htmlFor={htmlFor} className="flex items-center gap-1.5 text-xs font-medium text-foreground/80">
      {Icon && <Icon className="h-3.5 w-3.5 text-primary/70" />}
      <span>{children}</span>
      {required && <span className="text-destructive">*</span>}
    </Label>
  );
}

export function PatientForm({
  initial,
  onSubmit,
  submitting,
  submitLabel,
  extraActions,
  headerRight,
}: {
  initial?: Partial<PatientFormValues>;
  onSubmit: (values: PatientFormValues) => void;
  submitting?: boolean;
  submitLabel: string;
  extraActions?: ReactNode;
  headerRight?: ReactNode;
}) {
  const [v, setV] = useState<PatientFormValues>({
    patient_code: initial?.patient_code ?? "",
    registration_date: initial?.registration_date ?? todayISO(),
    name: initial?.name ?? "",
    father_or_husband_name: initial?.father_or_husband_name ?? "",
    age: initial?.age ?? "",
    gender: initial?.gender ?? "",
    phone: initial?.phone ?? "",
    address: initial?.address ?? "",
    medical_history: initial?.medical_history ?? "",
  });
  const isNew = !initial?.patient_code;


  const inputCls =
    "bg-card/80 border-border/70 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/60 transition-colors";

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="space-y-3">
      {/* Identity panel */}
      <div className="relative rounded-xl border border-primary/15 bg-gradient-to-br from-primary/10 via-card to-[color:var(--chart-2)]/10 p-3 shadow-sm">
        <div className="absolute -top-2 -right-2 h-12 w-12 rounded-full bg-primary/15 blur-2xl pointer-events-none" />
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <SectionHeader
            icon={IdCard}
            title="রোগীর রেজিস্ট্রেশন নম্বর ও তারিখ"
            subtitle="৬-অঙ্কের রেজিস্ট্রেশন নম্বর স্বয়ংক্রিয়ভাবে তৈরি হয়"
          />
          {headerRight ? (
            <div className="text-right max-w-[60%] truncate text-sm font-semibold tracking-tight text-primary leading-tight">
              {headerRight}
            </div>
          ) : null}
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex gap-2 flex-1">
            <Input
              id="patient_code"
              value={v.patient_code || (isNew ? "স্বয়ংক্রিয় (000001…)" : "")}
              readOnly
              disabled
              placeholder="000001"
              className={`h-9 font-mono tracking-[0.25em] text-primary ${inputCls}`}
            />
          </div>

          <div className="flex gap-2 sm:w-[240px]">
            <div className="relative flex-1">
              <CalendarDays className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[color:var(--chart-2)] pointer-events-none" />
              <Input
                id="registration_date" type="date"
                value={v.registration_date}
                onChange={(e) => setV({ ...v, registration_date: e.target.value })}
                className={`pl-8 h-9 ${inputCls}`}
              />
            </div>
            <Button
              type="button" variant="outline" size="icon"
              className="h-9 w-9 border-[color:var(--chart-2)]/30 text-[color:var(--chart-2)] hover:bg-[color:var(--chart-2)]/10"
              onClick={() => setV({ ...v, registration_date: todayISO() })}
              title="আজকের তারিখ সেট করুন"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Personal info */}
      <div className="rounded-xl border border-border/60 bg-card p-3 shadow-sm">
        <SectionHeader icon={User} title="ব্যক্তিগত তথ্য" subtitle="রোগীর নাম ও পরিচয়" tone="primary" />
        <div className="grid gap-2 md:grid-cols-2">
          <div className="space-y-1 md:col-span-2">
            <FieldLabel htmlFor="name" icon={User} required>নাম</FieldLabel>
            <Input id="name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} className={`h-9 ${inputCls}`} />
          </div>
          <div className="space-y-1 md:col-span-2">
            <FieldLabel htmlFor="father_or_husband_name" icon={Users}>পিতা / স্বামীর নাম</FieldLabel>
            <Input id="father_or_husband_name" value={v.father_or_husband_name} onChange={(e) => setV({ ...v, father_or_husband_name: e.target.value })} className={`h-9 ${inputCls}`} />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="age" icon={Cake}>বয়স</FieldLabel>
            <Input id="age" type="number" min={0} max={150} value={v.age} onChange={(e) => setV({ ...v, age: e.target.value })} className={`h-9 ${inputCls}`} />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="gender" icon={VenusAndMars}>লিঙ্গ</FieldLabel>
            <Select value={v.gender} onValueChange={(g) => setV({ ...v, gender: g as PatientFormValues["gender"] })}>
              <SelectTrigger id="gender" className={`h-9 ${inputCls}`}><SelectValue placeholder="নির্বাচন করুন" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">পুরুষ</SelectItem>
                <SelectItem value="female">মহিলা</SelectItem>
                <SelectItem value="other">অন্যান্য</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="rounded-xl border border-border/60 bg-card p-3 shadow-sm">
        <SectionHeader icon={Phone} title="যোগাযোগ" subtitle="ফোন ও ঠিকানা" tone="chart2" />
        <div className="grid gap-2 md:grid-cols-2">
          <div className="space-y-1">
            <FieldLabel htmlFor="phone" icon={Phone}>ফোন নম্বর</FieldLabel>
            <Input id="phone" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} placeholder="০১৭xxxxxxxx" className={`h-9 ${inputCls}`} />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="address" icon={MapPin}>ঠিকানা</FieldLabel>
            <Input id="address" value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} className={`h-9 ${inputCls}`} />
          </div>
        </div>
      </div>

      {/* History */}
      <div className="rounded-xl border border-border/60 bg-card p-3 shadow-sm">
        <SectionHeader icon={FileHeart} title="মেডিক্যাল ইতিহাস" subtitle="পূর্ববর্তী অসুস্থতা, পারিবারিক ইতিহাস, এলার্জি" tone="chart3" />
        <Textarea
          id="history" rows={4}
          value={v.medical_history}
          onChange={(e) => setV({ ...v, medical_history: e.target.value })}
          placeholder="পূর্ববর্তী অসুস্থতা, পারিবারিক ইতিহাস, এলার্জি ইত্যাদি..."
          className={inputCls}
        />
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
        <div>{extraActions}</div>
        <Button
          type="submit" disabled={submitting}
          className="bg-gradient-to-r from-primary to-[color:var(--chart-2)] text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:opacity-95 transition-all"
        >
          <Sparkles className="h-4 w-4 mr-1.5" />
          {submitting ? "সংরক্ষণ হচ্ছে..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
