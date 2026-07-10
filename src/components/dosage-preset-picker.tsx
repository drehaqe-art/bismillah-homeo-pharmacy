import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { BookmarkPlus, ListPlus, Plus, Trash2 } from "lucide-react";
import { useDosagePresets } from "@/hooks/use-dosage-presets";
import { toast } from "sonner";

interface Props {
  currentValue?: string;
  onPick: (text: string) => void;
}

export function DosagePresetPicker({ currentValue, onPick }: Props) {
  const { presets, add, remove } = useDosagePresets();
  const [open, setOpen] = useState(false);
  const [newText, setNewText] = useState("");

  const handlePick = (text: string) => {
    onPick(text);
    setOpen(false);
  };

  const handleSaveCurrent = () => {
    const t = (currentValue ?? "").trim();
    if (!t) {
      toast.error("সংরক্ষণের জন্য কোনো টেক্সট নেই");
      return;
    }
    if (presets.includes(t)) {
      toast.info("এটি ইতিমধ্যে সংরক্ষিত");
      return;
    }
    add(t);
    toast.success("সেবন বিধি সংরক্ষণ হয়েছে");
  };

  const handleAddNew = () => {
    const t = newText.trim();
    if (!t) return;
    add(t);
    setNewText("");
    toast.success("যোগ হয়েছে");
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" size="sm" variant="outline" className="gap-1.5">
            <ListPlus className="h-3.5 w-3.5" />
            সংরক্ষিত সেবন বিধি
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-96 p-2" align="start">
          <div className="flex items-center justify-between px-2 py-1.5">
            <div className="text-xs text-muted-foreground font-medium">
              ক্লিক করে যুক্ত করুন
            </div>
            <div className="text-[10px] text-muted-foreground">
              মোট {presets.length}টি
            </div>
          </div>
          <div className="max-h-[60vh] overflow-y-auto space-y-1 pr-1">
            {presets.length === 0 && (
              <div className="text-sm text-muted-foreground px-2 py-3 text-center">
                কোনো সংরক্ষিত নিয়ম নেই
              </div>
            )}
            {presets.map((p) => (
              <div
                key={p}
                className="group flex items-start gap-1 rounded-md hover:bg-accent"
              >
                <button
                  type="button"
                  className="flex-1 text-left text-sm px-2 py-1.5 rounded-md"
                  onClick={() => handlePick(p)}
                >
                  {p}
                </button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 shrink-0 text-destructive opacity-60 hover:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  onClick={() => remove(p)}
                  title="মুছে ফেলুন"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
          <div className="border-t mt-2 pt-2 px-1">
            <div className="text-xs text-muted-foreground mb-1.5">নতুন যোগ করুন</div>
            <div className="flex gap-1.5">
              <Input
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="যেমন: সকালে ১ ডোজ"
                className="h-8 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddNew();
                  }
                }}
              />
              <Button
                type="button"
                size="sm"
                onClick={handleAddNew}
                className="h-8 px-2"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="gap-1.5 text-muted-foreground"
        onClick={handleSaveCurrent}
        title="বর্তমান টেক্সট সংরক্ষণ করুন"
      >
        <BookmarkPlus className="h-3.5 w-3.5" />
        সংরক্ষণ
      </Button>
    </div>
  );
}
