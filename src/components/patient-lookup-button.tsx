import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { data } from "@/lib/data-adapter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Search, UserSearch, Phone, IdCard } from "lucide-react";

type PatientRow = {
  id: string;
  name: string;
  patient_code: string | null;
  phone: string | null;
  age: number | null;
  gender: string | null;
};

export function PatientLookupButton() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const term = q.trim();
  const { data: results = [], isFetching } = useQuery({
    queryKey: ["patient-lookup", term],
    queryFn: () =>
      data.list<PatientRow>("patients", {
        search: term ? { columns: ["name", "phone", "patient_code"], value: term } : undefined,
        orderBy: { col: "created_at", dir: "desc" },
        limit: 30,
      }),
    enabled: open,
    staleTime: 15_000,
  });

  const pick = (id: string) => {
    setOpen(false);
    setQ("");
    navigate({ to: "/patients/$id", params: { id } });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
        >
          <UserSearch className="h-4 w-4 mr-1.5" />
          রোগীর তথ্য খুঁজুন
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>রোগীর তথ্য খুঁজুন</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="নাম, ফোন বা রেজিস্ট্রেশন নম্বর..."
            className="pl-9"
          />
        </div>
        <div className="max-h-80 overflow-y-auto rounded-md border divide-y">
          {isFetching ? (
            <div className="p-4 text-center text-sm text-muted-foreground">লোড হচ্ছে...</div>
          ) : results.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              {term ? "কোনো রোগী পাওয়া যায়নি" : "খোঁজার জন্য টাইপ করুন"}
            </div>
          ) : (
            results.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => pick(p.id)}
                className="w-full text-left px-3 py-2 hover:bg-muted/60 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm truncate">{p.name}</span>
                  {p.patient_code && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono tracking-wider text-primary">
                      <IdCard className="h-3 w-3" /> {p.patient_code}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                  {p.age ? <span>{p.age} বছর</span> : null}
                  {p.phone ? (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {p.phone}
                    </span>
                  ) : null}
                </div>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
