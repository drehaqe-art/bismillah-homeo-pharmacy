import { createFileRoute, Outlet, redirect, Link, useRouter, useRouterState } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, Users, LogOut, BookOpen, FileText, Pill, Settings, Store, Wallet, PanelLeftClose, PanelLeftOpen, FileType2, Activity, UserCog, type LucideIcon } from "lucide-react";
import { useHasRole } from "@/hooks/use-user-role";
import { useAppLogo } from "@/hooks/use-app-logo";
import { useSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { logActivity } from "@/lib/activity-log";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: AuthedLayout,
});

type NavItem = {
  to: "/dashboard" | "/patients" | "/repertory" | "/remedies" | "/prescriptions" | "/settings/branding" | "/settings/finance" | "/settings/activity-log" | "/settings/users" | "/pharmacy" | "/pdf-viewer";
  label: string;
  desc: string;
  icon: LucideIcon;
  accent: string;
  adminOnly?: boolean;
};

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "ওভারভিউ",
    items: [
      { to: "/dashboard", label: "ড্যাশবোর্ড", desc: "সারসংক্ষেপ", icon: LayoutDashboard, accent: "from-primary to-chart-2" },
    ],
  },
  {
    label: "চিকিৎসা",
    items: [
      { to: "/patients", label: "রোগী", desc: "রোগীর তালিকা", icon: Users, accent: "from-chart-2 to-chart-3" },
      { to: "/repertory", label: "রিপার্টরি", desc: "লক্ষণ অনুসন্ধান", icon: BookOpen, accent: "from-chart-3 to-chart-4" },
      { to: "/remedies", label: "ঔষধ", desc: "মেটেরিয়া মেডিকা", icon: Pill, accent: "from-chart-4 to-chart-5" },
      { to: "/prescriptions", label: "প্রেসক্রিপশন", desc: "ব্যবস্থাপত্র", icon: FileText, accent: "from-chart-5 to-primary" },
    ],
  },
  {
    label: "ফার্মেসি",
    items: [
      { to: "/pharmacy", label: "ফার্মেসি", desc: "ইনভেন্টরি ও হিসাব", icon: Store, accent: "from-emerald-500 to-teal-600" },
    ],
  },
  {
    label: "সিস্টেম",
    items: [
      { to: "/pdf-viewer", label: "পিডিএফ ভিউয়ার", desc: "PDF ফাইল দেখুন", icon: FileType2, accent: "from-rose-500 to-orange-600" },
      { to: "/settings/finance", label: "আয়-ব্যয়", desc: "ব্যক্তিগত হিসাব", icon: Wallet, accent: "from-emerald-500 to-violet-600" },
      { to: "/settings/users", label: "ইউজার ব্যবস্থাপনা", desc: "ব্যবহারকারী অ্যাড/ইডিট/ডিলিট", icon: UserCog, accent: "from-indigo-500 to-blue-600", adminOnly: true },
      { to: "/settings/activity-log", label: "অ্যাক্টিভিটি লগ", desc: "ব্যবহারকারীর কার্যক্রম", icon: Activity, accent: "from-amber-500 to-rose-500", adminOnly: true },
      { to: "/settings/branding", label: "সেটিংস", desc: "অ্যাপ কনফিগ", icon: Settings, accent: "from-muted-foreground to-primary" },
    ],
  },
];

function AuthedLayout() {
  const { user } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  const appLogo = useAppLogo();
  const { settings } = useSettings();
  const profilePhoto = settings.profile.photoDataUrl || appLogo;
  const isAdmin = useHasRole("admin");
  const visibleGroups = navGroups
    .map((g) => ({ ...g, items: g.items.filter((it) => !it.adminOnly || isAdmin) }))
    .filter((g) => g.items.length > 0);
  const nav: NavItem[] = visibleGroups.flatMap((g) => g.items);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    try { setCompact(localStorage.getItem("sidebar-compact") === "1"); } catch { /* noop */ }
  }, []);
  const toggleCompact = () => {
    setCompact((v) => {
      const next = !v;
      try { localStorage.setItem("sidebar-compact", next ? "1" : "0"); } catch { /* noop */ }
      return next;
    });
  };

  async function signOut() {
    logActivity({ action: "logout" });
    await supabase.auth.signOut();
    toast.success("লগআউট হয়েছে");
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen flex w-full bg-background">
      <aside className={cn(
        "hidden md:flex flex-col border-r bg-gradient-to-b from-sidebar via-sidebar to-sidebar-accent/30 text-sidebar-foreground print:hidden relative overflow-hidden transition-[width] duration-300 ease-in-out",
        compact ? "w-14" : "w-56"
      )}>
        {/* Decorative glows */}
        <div className="pointer-events-none absolute -top-20 -left-10 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-32 -right-16 h-56 w-56 rounded-full bg-chart-3/15 blur-3xl" />

        <div className={cn(
          "relative flex items-center border-b border-sidebar-border/60 backdrop-blur-sm transition-[padding] duration-300 ease-in-out",
          compact ? "px-2 py-3 gap-1" : "gap-3 px-5 py-5"
        )}>
          <div className={cn(
            "flex items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-chart-2/20 ring-1 ring-primary/20 shadow-sm shrink-0 transition-all duration-300 ease-in-out",
            compact ? "hidden" : "h-11 w-11"
          )}>
            <img src={appLogo} alt="বিসমিল্লাহ হোমিও ফার্মেসী" className="object-contain h-9 w-9" />
          </div>
          <div className={cn(
            "min-w-0 flex-1 overflow-hidden transition-[opacity,transform,max-width] duration-300 ease-in-out",
            compact ? "opacity-0 -translate-x-2 max-w-0 pointer-events-none" : "opacity-100 translate-x-0 max-w-[10rem]"
          )}>
            <div className="font-bold leading-tight truncate bg-gradient-to-r from-primary to-chart-3 bg-clip-text text-transparent">
              বিসমিল্লাহ হোমিও
            </div>
            <div className="text-[11px] text-muted-foreground tracking-wide uppercase truncate">ফার্মেসী প্যানেল</div>
          </div>


          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleCompact}
            className="h-7 w-7 shrink-0 transition-transform duration-300 hover:bg-sidebar-accent"
            aria-label={compact ? "সাইডবার বড় করুন" : "কমপ্যাক্ট মোড"}
            title={compact ? "সাইডবার বড় করুন" : "কমপ্যাক্ট মোড"}
          >
            <span className={cn("inline-flex transition-transform duration-300", compact && "rotate-180")}>
              {compact ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </span>
          </Button>
        </div>

        <TooltipProvider delayDuration={150}>
          <nav className={cn(
            "relative flex-1 overflow-y-auto transition-[padding] duration-300 ease-in-out",
            compact ? "px-1 py-2 space-y-1" : "px-2 py-2 space-y-2"
          )}>
            {visibleGroups.map((group) => (
              <div key={group.label} className="space-y-0.5">
                <div className="relative h-4 flex items-center px-2 pb-0.5">
                  <div className={cn(
                    "absolute inset-0 flex items-center gap-2 px-2 transition-opacity duration-200",
                    compact ? "opacity-0 pointer-events-none" : "opacity-100"
                  )}>
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-sidebar-border to-transparent" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-sidebar-foreground whitespace-nowrap">
                      {group.label}
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-sidebar-border to-transparent" />
                  </div>
                  <div className={cn(
                    "absolute inset-x-2 top-1/2 -translate-y-1/2 h-px bg-sidebar-border/60 transition-opacity duration-200",
                    compact ? "opacity-100" : "opacity-0"
                  )} />
                </div>
                {group.items.map((item) => {
                  const active = pathname === item.to || pathname.startsWith(item.to + "/");
                  const Icon = item.icon;
                  const link = (
                    <Link
                      to={item.to}
                      className={cn(
                        "group relative flex items-center rounded-xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
                        compact ? "justify-center p-1 gap-0" : "gap-2 px-2 py-1.5 text-sm",
                        active
                          ? `bg-gradient-to-r ${item.accent} text-white font-semibold shadow-lg shadow-primary/20 ring-1 ring-white/20 scale-[1.02]`
                          : "text-sidebar-foreground hover:text-foreground hover:shadow-md hover:-translate-y-0.5 hover:ring-1 hover:ring-primary/15"
                      )}
                    >
                      {/* colorful hover wash for inactive */}
                      {!active && (
                        <span
                          className={cn(
                            "absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-20 transition-opacity duration-500",
                            item.accent
                          )}
                        />
                      )}
                      {/* shimmer sweep on hover */}
                      <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                      <span className={cn(
                        "absolute left-0 top-1/2 -translate-y-1/2 h-7 w-1 rounded-r-full bg-white/80 shadow-[0_0_10px] shadow-white/60 transition-opacity duration-500",
                        active && !compact ? "opacity-100" : "opacity-0"
                      )} />
                      <span
                        className={cn(
                          "relative inline-flex items-center justify-center rounded-lg shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          compact ? "h-8 w-8" : "h-7 w-7",
                          active
                            ? "bg-white/25 text-white shadow-inner backdrop-blur-sm ring-1 ring-white/30"
                            : `bg-gradient-to-br ${item.accent} text-white shadow-sm opacity-80 group-hover:opacity-100 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-md`
                        )}
                      >
                        <Icon className="h-4 w-4 transition-transform duration-500" />
                      </span>
                      <span className={cn(
                        "relative min-w-0 flex flex-col leading-tight overflow-hidden transition-[opacity,max-width,margin,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        compact ? "opacity-0 max-w-0 -translate-x-2 ml-0" : "opacity-100 max-w-[12rem] translate-x-0 flex-1"
                      )}>
                        <span className="truncate whitespace-nowrap font-medium">{item.label}</span>
                        <span className={cn(
                          "text-[10px] truncate whitespace-nowrap transition-colors duration-500",
                          active ? "text-white/85" : "text-sidebar-foreground/70 group-hover:text-foreground/80"
                        )}>
                          {item.desc}
                        </span>
                      </span>
                      <span className={cn(
                        "relative h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px] shadow-white/70 animate-pulse transition-opacity duration-500 shrink-0",
                        active && !compact ? "opacity-100" : "opacity-0 w-0"
                      )} />
                    </Link>
                  );

                  return compact ? (
                    <Tooltip key={item.to}>
                      <TooltipTrigger asChild>{link}</TooltipTrigger>
                      <TooltipContent side="right" className="text-xs">
                        <div className="font-semibold">{item.label}</div>
                        <div className="text-[10px] opacity-80">{item.desc}</div>
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <div key={item.to}>{link}</div>
                  );
                })}
              </div>
            ))}
          </nav>
        </TooltipProvider>


        <div className={cn(
          "relative border-t border-sidebar-border/60 backdrop-blur-sm bg-sidebar/40 transition-[padding] duration-300 ease-in-out",
          compact ? "p-2 space-y-2" : "p-4 space-y-3"
        )}>
          <div className={cn(
            "grid transition-all duration-300 ease-in-out",
            compact ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
          )}>
            <div className="overflow-hidden">
              <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/20 p-2.5 border border-sidebar-border/40">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/20 to-chart-3/20 ring-1 ring-primary/20 flex items-center justify-center overflow-hidden shadow-sm shrink-0">
                  <img src={profilePhoto} alt="প্রোফাইল ছবি" className="h-9 w-9 object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium truncate" title={user.email ?? ""}>
                    {user.email}
                  </div>
                  <div className="text-[10px] text-muted-foreground">অনলাইন</div>
                </div>
              </div>
            </div>
          </div>
          <Button
            onClick={signOut}
            variant="outline"
            size="sm"
            className={cn(
              "hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 w-full transition-all duration-300",
              compact && "h-8 px-0"
            )}
            title="লগআউট"
          >
            <LogOut className={cn("h-4 w-4 transition-[margin] duration-300", !compact && "mr-2")} />
            <span className={cn(
              "overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-300 ease-in-out",
              compact ? "max-w-0 opacity-0" : "max-w-[6rem] opacity-100"
            )}>লগআউট</span>
          </Button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden border-b bg-card px-4 py-3 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center">
              <img src={appLogo} alt="হোমিও রিপার্টরি" width={32} height={32} className="h-8 w-8 object-contain" />
            </div>
            <span className="font-semibold">হোমিও রিপার্টরি</span>
          </div>
          <Button onClick={signOut} variant="ghost" size="sm">
            <LogOut className="h-4 w-4" />
          </Button>
        </header>
        <nav className="md:hidden flex border-b bg-card print:hidden">
          {nav.map((item) => {
            const active = pathname === item.to || pathname.startsWith(item.to + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex-1 flex flex-col items-center gap-1 py-2 text-xs",
                  active ? "text-primary font-medium" : "text-muted-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
