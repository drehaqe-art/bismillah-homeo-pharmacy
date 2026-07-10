import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Trash2, BookOpen, Wallet } from "lucide-react";
import { PatientForm, todayISO, type PatientFormValues } from "@/components/patient-form";
import { PatientInfoButton } from "@/components/patient-info-button";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/patients/$id")({
  head: () => ({ meta: [{ title: "রোগী বিবরণ — বিসমিল্লাহ হোমিও ফার্মেসী" }] }),
  component: PatientDetail,
});

type PatientFull = {
  id: string;
  name: string;
  patient_code: string | null;
  registration_date: string | null;
  father_or_husband_name: string | null;
  age: number | null;
  gender: string | null;
  phone: string | null;
  address: string | null;
  medical_history: string | null;
};

function validate(v: PatientFormValues): string | null {
  if (!v.name.trim()) return "রোগীর নাম আবশ্যক";
  if (v.age && (isNaN(parseInt(v.age)) || parseInt(v.age) < 0 || parseInt(v.age) > 150)) return "বয়স ঠিক নয়";
  return null;
}

function PatientDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: patient, isLoading } = useQuery({
    queryKey: ["patient", id],
    queryFn: () => data.get<PatientFull>("patients", id),
  });

  const update = useMutation({
    mutationFn: async (v: PatientFormValues) => {
      const err = validate(v);
      if (err) throw new Error(err);
      return data.update<PatientFull>("patients", id, {
        patient_code: v.patient_code.trim() || null,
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
    onSuccess: () => {
      toast.success("আপডেট হয়েছে");
      qc.invalidateQueries({ queryKey: ["patient", id] });
      qc.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  const del = useMutation({
    mutationFn: () => data.remove("patients", id),
    onSuccess: () => {
      toast.success("মুছে ফেলা হয়েছে");
      qc.invalidateQueries({ queryKey: ["patients"] });
      qc.invalidateQueries({ queryKey: ["patients-count"] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
      navigate({ to: "/patients" });
    },
    onError: (e: Error) => toast.error("ব্যর্থ: " + e.message),
  });

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">লোড হচ্ছে...</div>;
  if (!patient) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground mb-4">রোগী পাওয়া যায়নি</p>
        <Button asChild><Link to="/patients">তালিকায় ফিরুন</Link></Button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
          <Link to="/patients"><ArrowLeft className="h-4 w-4 mr-1" /> তালিকায় ফিরুন</Link>
        </Button>
        <div className="flex items-center gap-2">
          <PatientInfoButton patientId={id} label="রোগীর তথ্য" />
          <Button asChild size="sm" className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md shadow-emerald-500/30 border-0">
            <Link to="/patients/$id/payments" params={{ id }}>
              <Wallet className="h-4 w-4 mr-1" /> পেমেন্ট / বকেয়া
            </Link>
          </Button>
          <Button asChild size="sm" className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md shadow-indigo-500/30 border-0">
            <Link to="/repertory/kent" search={{ patient: id }}>
              <BookOpen className="h-4 w-4 mr-1" /> কেন্ট রিপার্টরী
            </Link>
          </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" className="bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white shadow-md shadow-rose-500/30 border-0">
              <Trash2 className="h-4 w-4 mr-1" /> মুছুন
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>রোগী মুছবেন?</AlertDialogTitle>
              <AlertDialogDescription>
                "{patient.name}" এর সমস্ত তথ্য স্থায়ীভাবে মুছে যাবে।
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>বাতিল</AlertDialogCancel>
              <AlertDialogAction onClick={() => del.mutate()}>মুছে ফেলুন</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        </div>
      </div>
      <Card>
        <CardContent className="pt-6">
          <PatientForm
            initial={{
              patient_code: patient.patient_code ?? "",
              registration_date: patient.registration_date ?? todayISO(),
              name: patient.name,
              father_or_husband_name: patient.father_or_husband_name ?? "",
              age: patient.age?.toString() ?? "",
              gender: (patient.gender as PatientFormValues["gender"]) ?? "",
              phone: patient.phone ?? "",
              address: patient.address ?? "",
              medical_history: patient.medical_history ?? "",
            }}
            onSubmit={(v) => update.mutate(v)}
            submitting={update.isPending}
            submitLabel="পরিবর্তন সংরক্ষণ করুন"
            headerRight={patient.name}
          />
        </CardContent>
      </Card>
    </div>
  );
}
