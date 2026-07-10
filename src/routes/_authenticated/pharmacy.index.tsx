import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Package, ShoppingCart, Receipt, Wallet, AlertTriangle, Clock, TrendingUp, DollarSign } from "lucide-react";
import { bn, money, todayISO } from "@/lib/pharmacy-utils";

export const Route = createFileRoute("/_authenticated/pharmacy/")({
  head: () => ({ meta: [{ title: "ফার্মেসি ড্যাশবোর্ড" }] }),
  component: PharmacyHome,
});

type SaleRow = { total: number; paid: number; due: number };
type TxnRow = { txn_type: string; amount: number };
type BatchRow = {
  id: string; stock: number; purchase_price: number; selling_price: number;
  expiry_date: string | null; medicine_id: string;
  medicines: { name: string; low_stock_threshold: number } | null;
};

function PharmacyHome() {
  const { data: home } = useQuery({
    queryKey: ["pharmacy-home"],
    queryFn: async () => {
      const today = todayISO();
      const [salesToday, txnToday, batches, totalSales] = await Promise.all([
        data.list<SaleRow>("sales", { filter: { sale_date: today } }),
        data.list<TxnRow>("transactions", { filter: { txn_date: today } }),
        data.list<BatchRow>("medicine_batches", { select: { medicines: ["name", "low_stock_threshold"] } }),
        data.count("sales"),
      ]);
      const income = txnToday.filter((t) => t.txn_type === "income" || t.txn_type === "sale_receipt").reduce((s, t) => s + Number(t.amount), 0);
      const expense = txnToday.filter((t) => t.txn_type === "expense" || t.txn_type === "purchase_payment").reduce((s, t) => s + Number(t.amount), 0);
      const inv = batches.reduce((s, b) => s + Number(b.stock) * Number(b.purchase_price), 0);
      const now = Date.now();
      const expiring = batches.filter((b) => b.expiry_date && (new Date(b.expiry_date).getTime() - now) / 86400000 < 60 && Number(b.stock) > 0);
      const low = batches.filter((b) => b.medicines && Number(b.stock) <= Number(b.medicines.low_stock_threshold ?? 10));
      return {
        salesTodayTotal: salesToday.reduce((s, x) => s + Number(x.total), 0),
        salesTodayCount: salesToday.length,
        income, expense, profit: income - expense,
        inventoryValue: inv,
        lowStock: low,
        expiring,
        totalSales,
      };
    },
  });

  const cards = [
    { label: "আজকের বিক্রয়", value: money(home?.salesTodayTotal ?? 0), sub: `${bn(home?.salesTodayCount ?? 0)} টি ইনভয়েস`, icon: Receipt, c: "from-blue-100 to-sky-100 text-blue-900" },
    { label: "আজকের আয়", value: money(home?.income ?? 0), sub: "নগদ আদায়", icon: TrendingUp, c: "from-emerald-100 to-teal-100 text-emerald-900" },
    { label: "আজকের ব্যয়", value: money(home?.expense ?? 0), sub: "মোট খরচ", icon: Wallet, c: "from-rose-100 to-orange-100 text-rose-900" },
    { label: "নিট লাভ", value: money((home?.income ?? 0) - (home?.expense ?? 0)), sub: "আয় − ব্যয়", icon: DollarSign, c: "from-violet-100 to-fuchsia-100 text-violet-900" },
    { label: "ইনভেন্টরি মূল্য", value: money(home?.inventoryValue ?? 0), sub: "ক্রয়মূল্যে", icon: Package, c: "from-amber-100 to-yellow-100 text-amber-900" },
    { label: "কম স্টক", value: bn(home?.lowStock.length ?? 0), sub: "সতর্ক অবস্থা", icon: AlertTriangle, c: "from-orange-100 to-red-100 text-orange-900" },
    { label: "মেয়াদ শেষের পথে", value: bn(home?.expiring.length ?? 0), sub: "৬০ দিনের মধ্যে", icon: Clock, c: "from-red-100 to-pink-100 text-red-900" },
    { label: "মোট বিক্রয়", value: bn(home?.totalSales ?? 0), sub: "সর্বমোট ইনভয়েস", icon: ShoppingCart, c: "from-cyan-100 to-blue-100 text-cyan-900" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className={`overflow-hidden border bg-gradient-to-br ${c.c} shadow-sm`}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between mb-1">
                  <Icon className="h-4 w-4 opacity-70" />
                </div>
                <div className="text-xl font-bold leading-tight">{c.value}</div>
                <div className="text-[11px] font-medium">{c.label}</div>
                <div className="text-[10px] opacity-70">{c.sub}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {(home?.lowStock.length ?? 0) > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 font-semibold mb-2 text-orange-700"><AlertTriangle className="h-4 w-4" /> কম স্টকের ঔষধ</div>
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {home!.lowStock.slice(0, 12).map((b) => (
                <div key={b.id} className="text-sm border rounded-lg px-3 py-2 bg-orange-50/50">
                  <div className="font-medium">{b.medicines?.name}</div>
                  <div className="text-xs text-muted-foreground">স্টক: {bn(b.stock)} · সীমা: {bn(b.medicines?.low_stock_threshold ?? 0)}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {(home?.expiring.length ?? 0) > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 font-semibold mb-2 text-red-700"><Clock className="h-4 w-4" /> মেয়াদ শেষের পথে</div>
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {home!.expiring.slice(0, 12).map((b) => (
                <div key={b.id} className="text-sm border rounded-lg px-3 py-2 bg-red-50/50">
                  <div className="font-medium">{b.medicines?.name}</div>
                  <div className="text-xs text-muted-foreground">মেয়াদ: {b.expiry_date} · স্টক: {bn(b.stock)}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <Link to="/pharmacy/sales" className="rounded-xl border bg-gradient-to-br from-primary/10 to-chart-2/10 p-4 hover:shadow-md transition">
          <Receipt className="h-5 w-5 text-primary mb-2" />
          <div className="font-semibold">নতুন বিক্রয়</div>
          <div className="text-xs text-muted-foreground">POS ইনভয়েস তৈরি করুন</div>
        </Link>
        <Link to="/pharmacy/purchases" className="rounded-xl border bg-gradient-to-br from-emerald-100 to-teal-100 p-4 hover:shadow-md transition">
          <ShoppingCart className="h-5 w-5 text-emerald-700 mb-2" />
          <div className="font-semibold">নতুন ক্রয়</div>
          <div className="text-xs text-muted-foreground">সরবরাহকারীর ইনভয়েস</div>
        </Link>
        <Link to="/pharmacy/medicines" className="rounded-xl border bg-gradient-to-br from-amber-100 to-yellow-100 p-4 hover:shadow-md transition">
          <Package className="h-5 w-5 text-amber-700 mb-2" />
          <div className="font-semibold">ঔষধ পরিচালনা</div>
          <div className="text-xs text-muted-foreground">ব্যাচ ও স্টক</div>
        </Link>
        <Link to="/pharmacy/accounts" className="rounded-xl border bg-gradient-to-br from-violet-100 to-fuchsia-100 p-4 hover:shadow-md transition">
          <Wallet className="h-5 w-5 text-violet-700 mb-2" />
          <div className="font-semibold">আয় ও ব্যয়</div>
          <div className="text-xs text-muted-foreground">ক্যাশ বুক ও লেনদেন</div>
        </Link>
      </div>
    </div>
  );
}
