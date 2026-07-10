import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, UserPlus } from "lucide-react";
import { PatientForm, type PatientFormValues } from "@/components/patient-form";
import { PatientInfoButton } from "@/components/patient-info-button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/patients/new")({
  head: () => ({ meta: [{ title: "নতুন রোগী — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  component: NewPatient,
});

function validate(v: PatientFormValues): string | null {
  if (!v.name.trim()) return "রোগীর নাম আবশ্যক";
  if (v.age && (isNaN(parseInt(v.age)) || parseInt(v.age) < 0 || parseInt(v.age) > 150)) return "বয়স ঠিক নয়";
  return null;
}

function NewPatient() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = Route.useRouteContext();

  const create = useMutation({
    mutationFn: async (v: PatientFormValues) => {
      const err = validate(v);
      if (err) throw new Error(err);
      // Registration number is assigned by the database (6-digit sequential).
      return data.insert<Record<string, unknown> & { id: string }>("patients", {
        user_id: user.id,
        registration_date: v.registration_date || null,
        name: v.name.trim(),
        father_or_husband_name: v.father_or_husband_name.trim() || null,
        age: v.age ? parseInt(v.age) : null,
        gender: v.gender || null,
        phone: v.phone.trim() || null,
        address: v.address.trim() || null,
        medical_history: v.medical_history.trim() || null,
      });
    },
    onSuccess: (d) => {
      toast.success("রোগী যোগ করা হয়েছে");
      qc.invalidateQueries({ queryKey: ["patients"] });
      qc.invalidateQueries({ queryKey: ["patients-count"] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
      navigate({ to: "/patients/$id", params: { id: d.id } });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });


  return (
    <div className="relative min-h-full">
      <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/15 via-[color:var(--chart-2)]/8 to-transparent pointer-events-none" />
      <div className="relative p-6 md:p-8 max-w-3xl mx-auto space-y-6">
        <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
          <Link to="/patients"><ArrowLeft className="h-4 w-4 mr-1" /> তালিকায় ফিরুন</Link>
        </Button>
        <Card className="border-primary/15 bg-card/95 backdrop-blur shadow-xl shadow-primary/5 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-primary via-[color:var(--chart-2)] to-[color:var(--chart-3)]" />
          <CardHeader className="bg-gradient-to-br from-primary/8 to-transparent">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="grid place-items-center h-11 w-11 rounded-2xl bg-gradient-to-br from-primary to-[color:var(--chart-2)] text-primary-foreground shadow-md shadow-primary/30">
                  <UserPlus className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle className="text-xl">নতুন রোগী যোগ করুন</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">রোগীর সম্পূর্ণ তথ্য পূরণ করে সংরক্ষণ করুন</p>
                </div>
              </div>
              <PatientInfoButton />
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <PatientForm
              onSubmit={(v) => create.mutate(v)}
              submitting={create.isPending}
              submitLabel="রোগী যোগ করুন"
              extraActions={
                <Button asChild variant="outline" size="sm" className="border-primary/30 text-primary hover:bg-primary/10 hover:text-primary">
                  <Link to="/repertory/kent"><BookOpen className="h-4 w-4 mr-1" /> কেন্ট রিপার্টরী</Link>
                </Button>
              }
            />

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
