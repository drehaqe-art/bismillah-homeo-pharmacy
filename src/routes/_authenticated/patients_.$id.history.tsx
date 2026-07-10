import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data as adapter } from "@/lib/data-adapter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Printer, Pill, FileText, Phone, Mail, Trash2 } from "lucide-react";
import { useAppLogo } from "@/hooks/use-app-logo";
import { useSettings } from "@/hooks/use-settings";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/patients_/$id/history")({
  head: () => ({ meta: [{ title: "প্রেসক্রিপশন ইতিহাস — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-destructive">{error.message}</div>
  ),
  notFoundComponent: () => (
    <div className="p-8 text-center text-muted-foreground">রোগী পাওয়া যায়নি</div>
  ),
  component: PatientHistory,
});

type Remedy = { name?: string; potency?: string; dosage?: string; indication?: string };
type Rx = {
  id: string;
  created_at: string;
  potency: string | null;
  remedies: unknown;
  notes: string | null;
  patient_id: string | null;
};
type Pt = {
  id: string;
  name: string;
  age: number | null;
  gender: string | null;
  phone: string | null;
  address: string | null;
};

function PatientHistory() {
  const { id } = Route.useParams();
  const router = useRouter();
  const appLogo = useAppLogo();
  const { settings } = useSettings();
  const qc = useQueryClient();

  const del = useMutation({
    mutationFn: async (rxId: string) => { await adapter.remove("prescriptions", rxId); },
    onSuccess: () => {
      toast.success("প্রেসক্রিপশন মুছে ফেলা হয়েছে");
      qc.invalidateQueries({ queryKey: ["patient-history", id] });
      qc.invalidateQueries({ queryKey: ["prescriptions-list"] });
    },
    onError: (e: Error) => toast.error(e.message || "মুছতে ব্যর্থ"),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["patient-history", id],
    queryFn: async () => {
      const patient = await adapter.get<Pt>("patients", id);
      if (!patient) throw new Error("রোগী পাওয়া যায়নি");
      const rows = await adapter.list<Rx>("prescriptions", {
        filter: { patient_id: id },
        orderBy: { col: "created_at", dir: "asc" },
      });
      return { patient, rows };
    },
  });

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">লোড হচ্ছে...</div>;
  if (!data) return null;

  const { patient, rows } = data;
  const genderBn = (g: string | null) =>
    g === "male" ? "পুরুষ" : g === "female" ? "মহিলা" : g ? "অন্যান্য" : "—";

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      <style>{`@page { size: A4; margin: 10mm; } @media print { html, body { margin: 0 !important; } }`}</style>
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3 print:hidden">
        <Button variant="ghost" size="sm" onClick={() => router.history.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" /> ফিরে যান
        </Button>
        <Button onClick={() => window.print()} variant="outline">
          <Printer className="h-4 w-4 mr-2" /> প্রিন্ট / PDF
        </Button>
      </div>

      <Card className="print:shadow-none print:border-0 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b p-5 md:p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <img src={appLogo} alt="logo" width={44} height={44} className="h-11 w-11 object-contain" />
              <div>
                <div className="font-bold text-lg">বিসমিল্লাহ হোমিও ফার্মেসী</div>
                <div className="text-xs text-foreground/80">{settings.clinic.address || ""}</div>
              </div>
            </div>
            <div className="text-right text-xs leading-tight">
              <div className="font-bold text-sm text-primary">{settings.profile.name || "ডা. আপনার নাম"}</div>
              <div className="text-emerald-700 dark:text-emerald-400 font-semibold">{settings.profile.degree || ""}</div>
              {settings.profile.phone && (
                <div className="flex items-center justify-end gap-1 text-sky-700 dark:text-sky-400 mt-0.5">
                  <Phone className="h-3 w-3" /> {settings.profile.phone}
                </div>
              )}
              {settings.profile.email && (
                <div className="flex items-center justify-end gap-1 text-rose-700 dark:text-rose-400 mt-0.5">
                  <Mail className="h-3 w-3" /> {settings.profile.email}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-primary/20 bg-card/60 p-3">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="h-4 w-4 text-primary" />
              <span className="font-semibold text-sm">প্রেসক্রিপশন ইতিহাস</span>
              <Badge variant="outline" className="ml-auto">{rows.length} টি</Badge>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
              <div><span className="text-xs font-bold uppercase text-primary/80 mr-1">নাম:</span>{patient.name}</div>
              <div><span className="text-xs font-bold uppercase text-primary/80 mr-1">বয়স:</span>{patient.age ?? "—"} বছর</div>
              <div><span className="text-xs font-bold uppercase text-primary/80 mr-1">লিঙ্গ:</span>{genderBn(patient.gender)}</div>
              {patient.phone && (
                <div><span className="text-xs font-bold uppercase text-primary/80 mr-1">মোবাইল:</span>{patient.phone}</div>
              )}
              {patient.address && (
                <div className="w-full"><span className="text-xs font-bold uppercase text-primary/80 mr-1">ঠিকানা:</span>{patient.address}</div>
              )}
            </div>
          </div>
        </div>

        <CardContent className="p-4 md:p-6">
          {rows.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">এই রোগীর কোনো প্রেসক্রিপশন নেই</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-muted/60 text-left">
                    <th className="border px-2 py-1.5 w-10">#</th>
                    <th className="border px-2 py-1.5 w-32">তারিখ</th>
                    <th className="border px-2 py-1.5">ঔষধ</th>
                    <th className="border px-2 py-1.5">সেবন বিধি</th>
                    <th className="border px-2 py-1.5 w-12 print:hidden">কাজ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((rx, idx) => {
                    const remedies = (Array.isArray(rx.remedies) ? rx.remedies : []) as Remedy[];
                    const date = new Date(rx.created_at).toLocaleDateString("bn-BD", {
                      year: "numeric", month: "long", day: "numeric",
                    });
                    return (
                      <tr key={rx.id} className="align-top">
                        <td className="border px-2 py-1.5 text-center font-semibold">{idx + 1}</td>
                        <td className="border px-2 py-1.5 whitespace-nowrap">
                          <Link
                            to="/prescriptions/$id"
                            params={{ id: rx.id }}
                            className="text-primary hover:underline print:text-foreground print:no-underline"
                          >
                            {date}
                          </Link>
                        </td>
                        <td className="border px-2 py-1.5">
                          {remedies.length === 0 ? (
                            <span className="text-muted-foreground">—</span>
                          ) : (
                            <ul className="space-y-0.5">
                              {remedies.map((r, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <Pill className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                  <span>
                                    <span className="font-semibold">{r.name || "—"}</span>
                                    {r.potency && <span className="text-muted-foreground"> — {r.potency}</span>}
                                    {r.indication && <span className="text-xs text-muted-foreground"> ({r.indication})</span>}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {rx.notes && (
                            <div className="mt-1 text-xs text-foreground/70 border-l-2 border-primary/40 pl-2 whitespace-pre-wrap">
                              <span className="font-medium">পরামর্শ: </span>{rx.notes}
                            </div>
                          )}
                        </td>
                        <td className="border px-2 py-1.5">
                          {remedies.some((r) => r.dosage) ? (
                            <ul className="space-y-0.5">
                              {remedies.map((r, i) =>
                                r.dosage ? (
                                  <li key={i} className="text-xs">
                                    <span className="font-medium">{r.name}: </span>{r.dosage}
                                  </li>
                                ) : null
                              )}
                            </ul>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="border px-2 py-1.5 text-center print:hidden">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" title="মুছুন">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>প্রেসক্রিপশনটি মুছবেন?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {date} তারিখের প্রেসক্রিপশনটি স্থায়ীভাবে মুছে ফেলা হবে। এই কাজটি ফেরানো যাবে না।
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>বাতিল</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => del.mutate(rx.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  মুছুন
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
