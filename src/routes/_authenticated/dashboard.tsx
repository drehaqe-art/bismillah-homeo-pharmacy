import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { data } from "@/lib/data-adapter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserPlus, Activity, BookOpen, Upload, Sparkles, TrendingUp, ArrowUpRight, Stethoscope, Zap, Store, User, Search, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RepertoryTuningCard } from "@/components/repertory-tuning-card";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "ড্যাশবোর্ড — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  component: Dashboard,
});

interface RecentPatient { id: string; name: string; age: number | null; gender: string | null; created_at: string; patient_code: string | null; phone: string | null }

function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const [total, week, recent, repertory, prescriptions] = await Promise.all([
        data.count("patients"),
        data.count("patients", { gte: { created_at: since } }),
        data.list<RecentPatient>("patients", {
          orderBy: { col: "created_at", dir: "desc" },
          limit: 5,
        }),
        data.count("repertory_entries"),
        data.count("prescriptions"),
      ]);
      return { total, week, recent, repertory, prescriptions };
    },
    staleTime: 2 * 60_000,
    gcTime: 10 * 60_000,
    refetchOnWindowFocus: false,
  });

  const [search, setSearch] = useState("");
  const q = search.trim();
  const { data: searchResults, isFetching: searching } = useQuery({
    queryKey: ["dashboard-patient-search", q],
    queryFn: () =>
      data.list<RecentPatient>("patients", {
        search: { columns: ["name", "patient_code", "phone"], value: q },
        orderBy: { col: "created_at", dir: "desc" },
        limit: 20,
      }),
    enabled: q.length > 0,
    staleTime: 30_000,
  });

  const displayList = q ? (searchResults ?? []) : (stats?.recent ?? []);

  const cards = [
    {
      label: "মোট রোগী",
      value: stats?.total ?? "—",
      icon: Users,
      gradient: "from-sky-100 via-blue-100 to-indigo-100",
      iconBg: "bg-blue-500/15 text-blue-700 ring-blue-300/50",
      accent: "text-blue-900",
      hint: "সর্বমোট নিবন্ধিত",
    },
    {
      label: "এই সপ্তাহে নতুন",
      value: stats?.week ?? "—",
      icon: UserPlus,
      gradient: "from-emerald-100 via-teal-100 to-cyan-100",
      iconBg: "bg-emerald-500/15 text-emerald-700 ring-emerald-300/50",
      accent: "text-emerald-900",
      hint: "গত ৭ দিনে",
    },
    {
      label: "প্রেসক্রিপশন",
      value: stats?.prescriptions ?? "—",
      icon: Activity,
      gradient: "from-amber-100 via-orange-100 to-rose-100",
      iconBg: "bg-orange-500/15 text-orange-700 ring-orange-300/50",
      accent: "text-orange-900",
      hint: "মোট তৈরি",
    },
  ];

  const today = new Date().toLocaleDateString("bn-BD", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-full bg-gradient-to-b from-muted/30 via-background to-background">
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* Hero header */}
        <div className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/15 via-accent/20 to-background p-6 md:p-8 shadow-sm">
          <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-chart-3/20 blur-3xl" />
          <div className="relative flex items-start justify-between flex-wrap gap-4">
            <div className="space-y-2">
              <div className="group relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-base font-bold border border-primary/40 bg-gradient-to-r from-primary/15 via-chart-3/15 to-chart-2/15 backdrop-blur shadow-sm hover:shadow-md transition-all">
                <span className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/25 via-chart-3/25 to-chart-2/25 opacity-0 group-hover:opacity-100 blur-md transition-opacity" />
                <Stethoscope className="relative h-5 w-5 text-primary drop-shadow-[0_0_6px_oklch(0.7_0.18_185/0.8)]" />
                <span
                  className="relative text-lg md:text-xl font-extrabold bg-gradient-to-r from-[oklch(0.55_0.18_185)] via-[oklch(0.55_0.22_320)] to-[oklch(0.6_0.22_30)] bg-clip-text text-transparent"
                  style={{ WebkitTextStroke: "0.3px oklch(0.55 0.15 200 / 0.25)" }}
                >
                  বিসমিল্লাহ হোমিও ফার্মেসী
                </span>
                <span className="relative inline-block h-2 w-2 rounded-full bg-gradient-to-br from-chart-4 to-chart-5 shadow-[0_0_8px_oklch(0.75_0.15_95)]" />
              </div>

              <h1 className="text-xl md:text-2xl font-bold tracking-tight">আসসালামু আলাইকুম 👋</h1>

              <p className="text-muted-foreground text-sm md:text-base">
                {today} — আপনার ক্লিনিকের আজকের সারসংক্ষেপ
              </p>
            </div>
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto">
              <Button asChild size="sm" className="group relative overflow-hidden shrink-0 border-0 text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] bg-gradient-to-br from-indigo-500 via-blue-500 to-sky-500 hover:from-indigo-400 hover:via-blue-400 hover:to-sky-400">
                <Link to="/repertory/kent">
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                  <Zap className="h-3.5 w-3.5 mr-1 relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6" />
                  <span className="relative z-10 font-semibold">Kent</span>
                </Link>
              </Button>
              <Button asChild size="sm" className="group relative overflow-hidden shrink-0 border-0 text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:via-teal-400 hover:to-cyan-400">
                <Link to="/repertory/boericke">
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                  <BookOpen className="h-3.5 w-3.5 mr-1 relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" />
                  <span className="relative z-10 font-semibold">বোরিক</span>
                </Link>
              </Button>
              <Button asChild size="sm" className="group relative overflow-hidden shrink-0 border-0 text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] bg-gradient-to-br from-rose-500 via-pink-500 to-fuchsia-500 hover:from-rose-400 hover:via-pink-400 hover:to-fuchsia-400">
                <Link to="/repertory/bangla">
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                  <BookOpen className="h-3.5 w-3.5 mr-1 relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6" />
                  <span className="relative z-10 font-semibold">বাংলা</span>
                </Link>
              </Button>
              <Button asChild size="sm" className="group relative overflow-hidden shrink-0 border-0 text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] bg-gradient-to-br from-teal-500 via-emerald-500 to-lime-500 hover:from-teal-400 hover:via-emerald-400 hover:to-lime-400">
                <Link to="/pharmacy">
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                  <Store className="h-3.5 w-3.5 mr-1 relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" />
                  <span className="relative z-10 font-semibold">ফার্মেসি</span>
                </Link>
              </Button>
              <Button asChild size="sm" className="group relative overflow-hidden shrink-0 border-0 text-white shadow-lg hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 hover:from-amber-400 hover:via-orange-400 hover:to-red-400">
                <Link to="/patients/new">
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                  <UserPlus className="h-3.5 w-3.5 mr-1 relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12" />
                  <span className="relative z-10 font-semibold">নতুন রোগী</span>
                </Link>
              </Button>
            </div>



          </div>
        </div>

        {/* Stat cards */}
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 max-w-5xl">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <Card
                key={c.label}
                className={`group relative overflow-hidden border border-white/60 bg-gradient-to-br ${c.gradient} shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-500`}
              >
                {/* decorative orbs */}
                <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-white/50 blur-2xl group-hover:scale-125 transition-transform duration-700" />
                <div className="absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-white/30 blur-2xl" />
                {/* subtle grid overlay */}
                <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_1px_1px,currentColor_1px,transparent_0)] [background-size:16px_16px]" />
                <CardContent className="relative p-2">
                  <div className="flex items-center justify-between">
                    <div className={`inline-flex h-5 w-5 items-center justify-center rounded-md ${c.iconBg} backdrop-blur-md ring-1 shadow-sm`}>
                      <Icon className="h-3 w-3" />
                    </div>
                    <span className={`inline-flex items-center gap-0.5 rounded-full bg-white/60 backdrop-blur px-1 py-0 text-[8px] font-medium ${c.accent} ring-1 ring-white/70`}>
                      <TrendingUp className="h-2 w-2" /> Live
                    </span>
                  </div>
                  <div className={`text-base font-extrabold mt-1 tracking-tight leading-none ${c.accent}`}>{c.value}</div>
                  <div className={`text-[10px] font-medium leading-tight mt-0.5 ${c.accent}`}>{c.label}</div>
                  <div className="text-[8px] text-foreground/60 leading-tight">{c.hint}</div>
                </CardContent>

              </Card>
            );
          })}
        </div>




        {/* Repertory matching tuning */}
        <RepertoryTuningCard />

        {/* Recent patients */}
        <Card className="border shadow-sm">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Users className="h-4 w-4" />
              </span>
              {q ? "রোগী খোঁজার ফলাফল" : "সাম্প্রতিক রোগী"}
            </CardTitle>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="h-4 w-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="নাম, কোড বা ফোন দিয়ে খুঁজুন…"
                  className="pl-8 pr-8 h-9"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="clear"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {stats?.recent.length ? (
                <Button asChild variant="ghost" size="sm">
                  <Link to="/patients">
                    সব দেখুন <ArrowUpRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardContent>
            {displayList.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-muted mb-3">
                  {q ? <Search className="h-7 w-7 opacity-50" /> : <Users className="h-7 w-7 opacity-50" />}
                </div>
                {q ? (
                  <p>{searching ? "খোঁজা হচ্ছে…" : "কোনো রোগী পাওয়া যায়নি"}</p>
                ) : (
                  <>
                    <p>এখনো কোনো রোগী যোগ করা হয়নি</p>
                    <Button asChild variant="link" className="mt-2">
                      <Link to="/patients/new">প্রথম রোগী যোগ করুন</Link>
                    </Button>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-1">
                {displayList.map((p, idx) => {
                  const palettes = [
                    { bar: "bg-sky-500", grad: "from-sky-50 via-white to-blue-50/40", ring: "ring-sky-200/60", chip: "bg-sky-100 text-sky-800", avatar: "from-sky-400 to-blue-500" },
                    { bar: "bg-emerald-500", grad: "from-emerald-50 via-white to-teal-50/40", ring: "ring-emerald-200/60", chip: "bg-emerald-100 text-emerald-800", avatar: "from-emerald-400 to-teal-500" },
                    { bar: "bg-violet-500", grad: "from-violet-50 via-white to-fuchsia-50/40", ring: "ring-violet-200/60", chip: "bg-violet-100 text-violet-800", avatar: "from-violet-400 to-fuchsia-500" },
                    { bar: "bg-amber-500", grad: "from-amber-50 via-white to-orange-50/40", ring: "ring-amber-200/60", chip: "bg-amber-100 text-amber-800", avatar: "from-amber-400 to-orange-500" },
                    { bar: "bg-rose-500", grad: "from-rose-50 via-white to-pink-50/40", ring: "ring-rose-200/60", chip: "bg-rose-100 text-rose-800", avatar: "from-rose-400 to-pink-500" },
                  ];
                  const c = palettes[idx % palettes.length];
                  return (
                    <Link
                      key={p.id}
                      to="/patients/$id"
                      params={{ id: p.id }}
                      className={`group relative overflow-hidden rounded-lg border bg-gradient-to-r ${c.grad} ring-1 ${c.ring} pl-3 pr-2 py-1.5 hover:shadow-sm transition-all flex items-center gap-2.5`}
                    >
                      <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${c.bar}`} />
                      <div className={`h-7 w-7 shrink-0 rounded-md bg-gradient-to-br ${c.avatar} text-white flex items-center justify-center shadow-sm ring-1 ring-white/70`}>
                        <User className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1.3fr)_auto]">
                        <div className="min-w-0 flex items-baseline gap-2">
                          <span className="text-sm font-medium truncate group-hover:text-primary transition-colors">{p.name}</span>
                          {p.patient_code && (
                            <span className="font-mono text-[9px] tracking-wider text-foreground/50 truncate hidden xs:inline">{p.patient_code}</span>
                          )}
                        </div>
                        <div className="hidden sm:flex items-center gap-1 min-w-0">
                          {p.age != null && (
                            <span className={`inline-flex rounded ${c.chip} px-1.5 py-0 text-[9px] font-medium leading-4`}>{p.age}বছর</span>
                          )}
                          {p.gender && (
                            <span className={`inline-flex rounded ${c.chip} px-1.5 py-0 text-[9px] font-medium leading-4`}>{genderBn(p.gender)}</span>
                          )}
                        </div>
                        <div className="hidden sm:block text-[11px] text-foreground/70 truncate">
                          {p.phone ? <>📞 {p.phone}</> : <span className="text-foreground/30">—</span>}
                        </div>
                        <div className="text-[10px] text-foreground/60 whitespace-nowrap flex items-center gap-1 justify-end">
                          {new Date(p.created_at).toLocaleDateString("bn-BD", { day: "numeric", month: "short" })}
                          <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-all shrink-0" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function genderBn(g: string) {
  return g === "male" ? "পুরুষ" : g === "female" ? "মহিলা" : "অন্যান্য";
}
