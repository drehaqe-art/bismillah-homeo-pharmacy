import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { data } from "@/lib/data-adapter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { Upload, RotateCcw, ImageIcon, Sparkles, User, Palette, Type, Building2, Sun, Moon, Monitor, Check, Mail, MessageCircle, Facebook, Globe, Phone } from "lucide-react";
import { useAppLogo, useLoginLogo, BRANDING_QUERY_KEY } from "@/hooks/use-app-logo";
import { useSettings, ACCENT_PRESETS, FONT_PRESETS, LANGUAGE_PRESETS, type AccentColor, type FontFamily, type Language, type Theme } from "@/hooks/use-settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/settings/branding")({
  head: () => ({ meta: [{ title: "সেটিংস — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  component: SettingsPage,
});

const MAX_DIM = 256;

async function fileToResizedDataUrl(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("ছবি লোড করা যায়নি"));
    im.src = dataUrl;
  });
  const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/png");
}

function SettingsPage() {
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-chart-2 text-primary-foreground shadow-md">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">সেটিংস</h1>
          <p className="text-sm text-muted-foreground">অ্যাপের চেহারা, প্রোফাইল ও ক্লিনিকের তথ্য পরিবর্তন করুন</p>
        </div>
      </div>

      <Tabs defaultValue="branding" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto justify-start gap-1">
          <TabsTrigger value="branding"><ImageIcon className="h-4 w-4 mr-1.5" /> লোগো</TabsTrigger>
          <TabsTrigger value="profile"><User className="h-4 w-4 mr-1.5" /> প্রোফাইল</TabsTrigger>
          <TabsTrigger value="theme"><Palette className="h-4 w-4 mr-1.5" /> থিম ও কালার</TabsTrigger>
          <TabsTrigger value="display"><Type className="h-4 w-4 mr-1.5" /> ফন্ট ও ভাষা</TabsTrigger>
          <TabsTrigger value="clinic"><Building2 className="h-4 w-4 mr-1.5" /> ক্লিনিক</TabsTrigger>
        </TabsList>

        <TabsContent value="branding"><BrandingTab /></TabsContent>
        <TabsContent value="profile"><ProfileTab /></TabsContent>
        <TabsContent value="theme"><ThemeTab /></TabsContent>
        <TabsContent value="display"><DisplayTab /></TabsContent>
        <TabsContent value="clinic"><ClinicTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function LogoUploader({
  title,
  description,
  field,
  currentLogo,
  emptyLabel,
}: {
  title: string;
  description: string;
  field: "logo_data_url" | "login_logo_data_url";
  currentLogo: string;
  emptyLabel: string;
}) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState<"upload" | "reset" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("শুধু ছবি ফাইল আপলোড করুন"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("ছবি ৫ MB এর কম হতে হবে"); return; }
    setBusy("upload");
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      const userId = await data.currentUserId();
      await data.upsertSingleton("app_branding", 1, {
        [field]: dataUrl,
        updated_by: userId,
        updated_at: new Date().toISOString(),
      });
      await qc.invalidateQueries({ queryKey: BRANDING_QUERY_KEY });
      toast.success(`${emptyLabel} আপডেট হয়েছে`);
    } catch (e) {
      toast.error("আপলোড ব্যর্থ: " + (e as Error).message);
    } finally {
      setBusy(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleReset = async () => {
    setBusy("reset");
    try {
      await data.upsertSingleton("app_branding", 1, { [field]: null, updated_at: new Date().toISOString() });
      await qc.invalidateQueries({ queryKey: BRANDING_QUERY_KEY });
      toast.success("ডিফল্ট লোগো ফিরিয়ে আনা হয়েছে");
    } catch (e) {
      toast.error("রিসেট ব্যর্থ: " + (e as Error).message);
    } finally { setBusy(null); }
  };

  return (
    <Card className="border-primary/15 bg-card/95 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><ImageIcon className="h-5 w-5 text-primary" /> {title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-xl bg-gradient-to-br from-primary/5 to-accent/20 border border-primary/15">
          <div className="flex h-32 w-32 items-center justify-center rounded-2xl bg-card border-2 border-dashed border-primary/30 shadow-sm">
            <img src={currentLogo} alt={emptyLabel} width={112} height={112} className="h-28 w-28 object-contain" />
          </div>
          <div className="flex-1 text-center sm:text-left space-y-1">
            <div className="text-sm font-semibold">বর্তমান {emptyLabel}</div>
            <p className="text-xs text-muted-foreground">নিচের বাটন থেকে নতুন ছবি আপলোড করে পরিবর্তন করুন বা ডিফল্ট ফিরিয়ে আনুন।</p>
          </div>
        </div>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => inputRef.current?.click()} disabled={busy !== null} className="bg-gradient-to-r from-primary to-chart-2 text-primary-foreground shadow-md">
            <Upload className="h-4 w-4 mr-2" /> {busy === "upload" ? "আপলোড হচ্ছে..." : "নতুন লোগো আপলোড"}
          </Button>
          <Button variant="outline" onClick={handleReset} disabled={busy !== null}>
            <RotateCcw className="h-4 w-4 mr-2" /> {busy === "reset" ? "রিসেট হচ্ছে..." : "ডিফল্ট ফিরিয়ে আনুন"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function BrandingTab() {
  const currentLogo = useAppLogo();
  const currentLoginLogo = useLoginLogo();
  return (
    <div className="space-y-6">
      <LogoUploader
        title="অ্যাপ লোগো"
        description={`সাইডবার ও হেডারে দেখানো হবে। PNG, JPG বা SVG — সর্বাধিক ৫ MB। স্বয়ংক্রিয়ভাবে ${MAX_DIM}×${MAX_DIM} পিক্সেলে রিসাইজ হবে।`}
        field="logo_data_url"
        currentLogo={currentLogo}
        emptyLabel="অ্যাপ লোগো"
      />
      <LogoUploader
        title="লগইন ফরমের লোগো"
        description={`লগইন/সাইনআপ পৃষ্ঠায় দেখানো হবে। আলাদা লোগো না দিলে অ্যাপ লোগো ব্যবহার হবে। সর্বাধিক ৫ MB, ${MAX_DIM}×${MAX_DIM} পিক্সেল।`}
        field="login_logo_data_url"
        currentLogo={currentLoginLogo}
        emptyLabel="লগইন লোগো"
      />
    </div>
  );
}

function ProfileTab() {
  const { settings, update } = useSettings();
  const [p, setP] = useState(settings.profile);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const fields: { key: keyof typeof p; label: string; placeholder: string; icon: typeof User; type?: string }[] = [
    { key: "name",     label: "নাম",          placeholder: "ডা. আপনার নাম",           icon: User },
    { key: "degree",   label: "ডিগ্রি",       placeholder: "DHMS, BHMS",                icon: User },
    { key: "regNo",    label: "রেজিষ্ট্রেশন নম্বর", placeholder: "Reg. No. xxxxx",       icon: User },
    { key: "phone",    label: "ফোন",          placeholder: "০১৭xxxxxxxx",              icon: Phone, type: "tel" },
    { key: "email",    label: "ইমেইল",        placeholder: "you@example.com",          icon: Mail, type: "email" },
    { key: "whatsapp", label: "হোয়াটসঅ্যাপ", placeholder: "৮৮০১৭xxxxxxxx",            icon: MessageCircle, type: "tel" },
    { key: "facebook", label: "ফেসবুক",       placeholder: "https://facebook.com/...",  icon: Facebook, type: "url" },
    { key: "website",  label: "ওয়েবসাইট",   placeholder: "https://yoursite.com",      icon: Globe, type: "url" },
  ];

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      setP((prev) => ({ ...prev, photoDataUrl: dataUrl }));
      toast.success("ছবি যুক্ত হয়েছে — সংরক্ষণ করুন");
    } catch {
      toast.error("ছবি লোড ব্যর্থ");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" /> প্রোফাইল তথ্য</CardTitle>
        <CardDescription>আপনার নাম ও যোগাযোগ — প্রেসক্রিপশন ও রিপোর্টে ব্যবহৃত হবে</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 p-3 rounded-xl border bg-gradient-to-br from-primary/5 to-accent/10">
          <div className="h-20 w-20 rounded-full overflow-hidden ring-2 ring-primary/30 bg-background flex items-center justify-center shrink-0">
            {p.photoDataUrl ? (
              <img src={p.photoDataUrl} alt="প্রোফাইল ছবি" className="h-full w-full object-cover" />
            ) : (
              <User className="h-8 w-8 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 space-y-2">
            <Label className="text-sm font-semibold">প্রোফাইল ছবি</Label>
            <p className="text-xs text-muted-foreground">সাইডবার ও প্রেসক্রিপশনে দেখানো হবে</p>
            <div className="flex gap-2">
              <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handlePhoto(e.target.files?.[0])} />
              <Button size="sm" variant="outline" onClick={() => photoInputRef.current?.click()}>
                <Upload className="h-3.5 w-3.5 mr-1.5" /> ছবি আপলোড
              </Button>
              {p.photoDataUrl && (
                <Button size="sm" variant="ghost" onClick={() => setP({ ...p, photoDataUrl: "" })}>
                  <RotateCcw className="h-3.5 w-3.5 mr-1.5" /> মুছুন
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map(({ key, label, placeholder, icon: Icon, type }) => (
            <div className="space-y-2" key={key}>
              <Label htmlFor={`p-${key}`} className="flex items-center gap-1.5"><Icon className="h-3.5 w-3.5 text-primary" /> {label}</Label>
              <Input
                id={`p-${key}`}
                type={type ?? "text"}
                value={p[key]}
                onChange={(e) => setP({ ...p, [key]: e.target.value })}
                placeholder={placeholder}
              />
            </div>
          ))}
        </div>
        <Button onClick={() => {
          const trimmed = { ...p, ...Object.fromEntries(Object.entries(p).filter(([k]) => k !== "photoDataUrl").map(([k, v]) => [k, String(v).trim()])) } as typeof p;
          update("profile", trimmed);
          setP(trimmed);
          toast.success("প্রোফাইল সংরক্ষিত হয়েছে");
        }}>
          <Check className="h-4 w-4 mr-2" /> সংরক্ষণ করুন
        </Button>
      </CardContent>
    </Card>
  );
}


function ThemeTab() {
  const { settings, update } = useSettings();
  const themes: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "লাইট", icon: Sun },
    { value: "dark", label: "ডার্ক", icon: Moon },
    { value: "system", label: "সিস্টেম", icon: Monitor },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Palette className="h-5 w-5 text-primary" /> থিম ও কালার</CardTitle>
        <CardDescription>আপনার পছন্দের রং ও আলো/অন্ধকার মোড নির্বাচন করুন</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>মোড</Label>
          <div className="grid grid-cols-3 gap-3">
            {themes.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => update("theme", value)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all hover:bg-accent/40",
                  settings.theme === value ? "border-primary bg-primary/5" : "border-border"
                )}
              >
                <Icon className="h-6 w-6 text-primary" />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>প্রাইমারি কালার</Label>
          <div className="grid grid-cols-5 gap-3">
            {(Object.keys(ACCENT_PRESETS) as AccentColor[]).map((color) => {
              const preset = ACCENT_PRESETS[color];
              const active = settings.accent === color;
              return (
                <button
                  key={color}
                  onClick={() => update("accent", color)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all hover:bg-accent/40",
                    active ? "border-primary bg-primary/5" : "border-border"
                  )}
                >
                  <span className="h-10 w-10 rounded-full shadow-inner flex items-center justify-center" style={{ background: preset.primary }}>
                    {active && <Check className="h-5 w-5 text-white" />}
                  </span>
                  <span className="text-xs font-medium">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DisplayTab() {
  const { settings, update } = useSettings();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Type className="h-5 w-5 text-primary" /> ফন্ট ও ভাষা</CardTitle>
        <CardDescription>ফন্টের ধরন, আকার ও ভাষা নিয়ন্ত্রণ করুন</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>বাংলা ফন্ট প্রিভিউ</Label>
          <p className="text-xs text-muted-foreground">যেকোনো কার্ডে ক্লিক করে অ্যাপজুড়ে ফন্ট প্রয়োগ করুন</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {(Object.keys(FONT_PRESETS) as FontFamily[]).map((key) => {
              const preset = FONT_PRESETS[key];
              const active = settings.fontFamily === key;
              return (
                <button
                  key={key}
                  onClick={() => update("fontFamily", key)}
                  className={cn(
                    "group relative flex flex-col gap-3 rounded-2xl border-2 p-5 text-left transition-all hover:border-primary/60 hover:shadow-md",
                    active
                      ? "border-primary bg-gradient-to-br from-primary/10 via-primary/5 to-transparent shadow-md"
                      : "border-border bg-card"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{preset.label}</span>
                    {active && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                        <Check className="h-3 w-3" /> সক্রিয়
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5" style={{ fontFamily: preset.stack }}>
                    <div className="text-3xl leading-tight text-foreground">বিসমিল্লাহ হোমিও ফার্মেসী</div>
                    <div className="text-base text-foreground/80">হোমিওপ্যাথিক চিকিৎসা ও রোগী ব্যবস্থাপনা</div>
                    <div className="text-sm text-muted-foreground">অআইঈউঊঋএঐওঔ — ক‌খগঘঙ চছজঝঞ — ০১২৩৪৫৬৭৮৯</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t">
          <div className="flex items-center justify-between">
            <Label>ফন্ট সাইজ</Label>
            <span className="text-sm font-semibold text-primary">{Math.round(settings.fontScale * 100)}%</span>
          </div>
          <Slider
            value={[settings.fontScale * 100]}
            min={85}
            max={125}
            step={5}
            onValueChange={(v) => update("fontScale", v[0] / 100)}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>ছোট</span><span>স্বাভাবিক</span><span>বড়</span>
          </div>
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="text-sm">নমুনা টেক্সট — হোমিওপ্যাথিক চিকিৎসায় ব্যক্তিগত লক্ষণ গুরুত্বপূর্ণ।</p>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t">
          <Label>ভাষা / Language</Label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(LANGUAGE_PRESETS) as Language[]).map((code) => {
              const preset = LANGUAGE_PRESETS[code];
              const active = settings.language === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => update("language", code)}
                  className={cn(
                    "flex items-center justify-between rounded-lg border p-3 text-sm transition-all hover:shadow-sm",
                    active ? "border-primary bg-primary/5 ring-2 ring-primary/30" : "border-border bg-card hover:border-primary/40"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-lg">{preset.flag}</span>
                    <span className="font-medium">{preset.label}</span>
                  </span>
                  {active && <Check className="h-4 w-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>

        <Button variant="outline" onClick={() => { update("fontScale", 1); update("fontFamily", "noto-sans"); }}>
          <RotateCcw className="h-4 w-4 mr-2" /> ডিফল্ট ফন্ট ও সাইজ
        </Button>
      </CardContent>
    </Card>
  );
}

function ClinicTab() {
  const { settings, update } = useSettings();
  const [c, setC] = useState(settings.clinic);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5 text-primary" /> ক্লিনিক / ফার্মেসি তথ্য</CardTitle>
        <CardDescription>প্রেসক্রিপশনের হেডারে দেখাবে</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="c-name">প্রতিষ্ঠানের নাম</Label>
            <Input id="c-name" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} placeholder="হোমিও হল" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-phone">ফোন</Label>
            <Input id="c-phone" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} placeholder="০১৭xxxxxxxx" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="c-addr">ঠিকানা</Label>
            <Textarea id="c-addr" value={c.address} onChange={(e) => setC({ ...c, address: e.target.value })} placeholder="গ্রাম, থানা, জেলা" rows={2} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="c-reg">রেজিস্ট্রেশন নং (ঐচ্ছিক)</Label>
            <Input id="c-reg" value={c.regNo} onChange={(e) => setC({ ...c, regNo: e.target.value })} placeholder="DHMS Reg. No." />
          </div>
        </div>
        <Button onClick={() => { update("clinic", { name: c.name.trim(), address: c.address.trim(), phone: c.phone.trim(), regNo: c.regNo.trim() }); toast.success("ক্লিনিকের তথ্য সংরক্ষিত হয়েছে"); }}>
          <Check className="h-4 w-4 mr-2" /> সংরক্ষণ করুন
        </Button>
      </CardContent>
    </Card>
  );
}
