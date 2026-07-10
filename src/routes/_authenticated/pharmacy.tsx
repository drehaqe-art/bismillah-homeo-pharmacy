import { createFileRoute, Outlet, Link, useRouterState } from "@tanstack/react-router";
import { Home, Package, Truck, ShoppingCart, Receipt, Wallet, BarChart3, Database, Users as UsersIcon, UserSquare2, FileSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export const Route = createFileRoute("/_authenticated/pharmacy")({
  component: PharmacyLayout,
});

type Tab = { to: string; label: string; icon: typeof Home; exact?: boolean; color: string; activeColor: string; iconTint: string; tip: string };
const tabs: Tab[] = [
  { to: "/pharmacy", label: "হোম", icon: Home, exact: true, tip: "ফার্মেসি ওভারভিউ ও সারসংক্ষেপ",
    color: "text-emerald-700 bg-gradient-to-br from-emerald-50 to-teal-100 hover:from-emerald-100 hover:to-teal-200 dark:from-emerald-950/40 dark:to-teal-900/40 dark:text-emerald-200",
    activeColor: "bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-emerald-400/40",
    iconTint: "text-emerald-600 dark:text-emerald-300" },
  { to: "/pharmacy/medicines", label: "ঔষধ", icon: Package, tip: "ঔষধ ও স্টক ব্যবস্থাপনা",
    color: "text-sky-700 bg-gradient-to-br from-sky-50 to-blue-100 hover:from-sky-100 hover:to-blue-200 dark:from-sky-950/40 dark:to-blue-900/40 dark:text-sky-200",
    activeColor: "bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-sky-400/40",
    iconTint: "text-sky-600 dark:text-sky-300" },
  { to: "/pharmacy/suppliers", label: "সরবরাহকারী", icon: Truck, tip: "সরবরাহকারী তালিকা ও বকেয়া",
    color: "text-amber-700 bg-gradient-to-br from-amber-50 to-orange-100 hover:from-amber-100 hover:to-orange-200 dark:from-amber-950/40 dark:to-orange-900/40 dark:text-amber-200",
    activeColor: "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-400/40",
    iconTint: "text-amber-600 dark:text-amber-300" },
  { to: "/pharmacy/customers", label: "ক্রেতা", icon: UserSquare2, tip: "ক্রেতার তালিকা ও লেনদেন",
    color: "text-pink-700 bg-gradient-to-br from-pink-50 to-rose-100 hover:from-pink-100 hover:to-rose-200 dark:from-pink-950/40 dark:to-rose-900/40 dark:text-pink-200",
    activeColor: "bg-gradient-to-br from-pink-400 to-rose-500 text-white shadow-pink-400/40",
    iconTint: "text-pink-600 dark:text-pink-300" },
  { to: "/pharmacy/purchases", label: "ক্রয়", icon: ShoppingCart, tip: "নতুন ক্রয় ইনভয়েস তৈরি ও তালিকা",
    color: "text-violet-700 bg-gradient-to-br from-violet-50 to-purple-100 hover:from-violet-100 hover:to-purple-200 dark:from-violet-950/40 dark:to-purple-900/40 dark:text-violet-200",
    activeColor: "bg-gradient-to-br from-violet-400 to-purple-500 text-white shadow-violet-400/40",
    iconTint: "text-violet-600 dark:text-violet-300" },
  { to: "/pharmacy/sales", label: "বিক্রয়", icon: Receipt, tip: "বিক্রয় ইনভয়েস ও রশিদ",
    color: "text-teal-700 bg-gradient-to-br from-teal-50 to-cyan-100 hover:from-teal-100 hover:to-cyan-200 dark:from-teal-950/40 dark:to-cyan-900/40 dark:text-teal-200",
    activeColor: "bg-gradient-to-br from-teal-400 to-cyan-500 text-white shadow-teal-400/40",
    iconTint: "text-teal-600 dark:text-teal-300" },
  { to: "/pharmacy/accounts", label: "আয়-ব্যয়", icon: Wallet, tip: "আয়, ব্যয় ও নিট লাভ",
    color: "text-fuchsia-700 bg-gradient-to-br from-fuchsia-50 to-pink-100 hover:from-fuchsia-100 hover:to-pink-200 dark:from-fuchsia-950/40 dark:to-pink-900/40 dark:text-fuchsia-200",
    activeColor: "bg-gradient-to-br from-fuchsia-400 to-pink-500 text-white shadow-fuchsia-400/40",
    iconTint: "text-fuchsia-600 dark:text-fuchsia-300" },
  { to: "/pharmacy/reports", label: "রিপোর্ট", icon: BarChart3, tip: "বিক্রয়, স্টক ও আর্থিক রিপোর্ট",
    color: "text-indigo-700 bg-gradient-to-br from-indigo-50 to-blue-100 hover:from-indigo-100 hover:to-blue-200 dark:from-indigo-950/40 dark:to-blue-900/40 dark:text-indigo-200",
    activeColor: "bg-gradient-to-br from-indigo-400 to-blue-500 text-white shadow-indigo-400/40",
    iconTint: "text-indigo-600 dark:text-indigo-300" },
  { to: "/pharmacy/backup", label: "ব্যাকআপ", icon: Database, tip: "ডেটা ব্যাকআপ ও ইউজার ভূমিকা",
    color: "text-slate-700 bg-gradient-to-br from-slate-100 to-zinc-200 hover:from-slate-200 hover:to-zinc-300 dark:from-slate-800/60 dark:to-zinc-800/60 dark:text-slate-200",
    activeColor: "bg-gradient-to-br from-slate-500 to-zinc-600 text-white shadow-slate-400/40",
    iconTint: "text-slate-600 dark:text-slate-300" },
  { to: "/pharmacy/migration", label: "ইমপোর্ট", icon: FileSearch, tip: "পুরানো MS Access ডেটা ইমপোর্ট",
    color: "text-lime-700 bg-gradient-to-br from-lime-50 to-green-100 hover:from-lime-100 hover:to-green-200 dark:from-lime-950/40 dark:to-green-900/40 dark:text-lime-200",
    activeColor: "bg-gradient-to-br from-lime-400 to-green-500 text-white shadow-lime-400/40",
    iconTint: "text-lime-600 dark:text-lime-300" },
];

function PharmacyLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="min-h-full">
      <div className="border-b bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/30 dark:to-cyan-950/30 print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white grid place-items-center shadow"><UsersIcon className="h-4 w-4" /></div>
            <div>
              <div className="font-bold text-lg leading-tight">ফার্মেসি ব্যবস্থাপনা</div>
              <div className="text-xs text-muted-foreground">ইনভেন্টরি · ক্রয়-বিক্রয় · হিসাব · রিপোর্ট</div>
            </div>
          </div>
          <TooltipProvider delayDuration={150}>
            <div className="flex flex-wrap gap-1.5 pb-2">
              {tabs.map((t) => {
                const active = t.exact ? pathname === t.to : pathname === t.to || pathname.startsWith(t.to + "/");
                const Icon = t.icon;
                return (
                  <Tooltip key={t.to}>
                    <TooltipTrigger asChild>
                      <Link to={t.to as never} className={cn(
                        "group shrink-0 inline-flex items-center justify-start gap-1.5 rounded-full pl-1 pr-3 py-1 text-[11px] font-semibold border border-border/50 backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md w-[112px]",
                        active ? cn(t.activeColor, "shadow-md scale-[1.03] border-transparent") : t.color
                      )}>
                        <span className={cn(
                          "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6",
                          active ? "bg-white/25 text-white shadow-inner" : cn("bg-white dark:bg-white/10 shadow-sm ring-1 ring-black/5 dark:ring-white/10", t.iconTint)
                        )}>
                          <Icon className="h-3.5 w-3.5" strokeWidth={2.6} />
                        </span>
                        <span className="truncate">{t.label}</span>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-xs">
                      <div className="font-semibold">{t.label}</div>
                      <div className="text-[10px] opacity-80">{t.tip}</div>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </TooltipProvider>
        </div>
      </div>
      <div className="p-3 sm:p-6 max-w-7xl mx-auto">
        <Outlet />
      </div>
    </div>
  );
}
