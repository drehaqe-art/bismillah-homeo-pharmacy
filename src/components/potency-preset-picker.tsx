import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { Check, Pencil, Plus, Trash2, X, Zap } from "lucide-react";
import { usePotencyPresets } from "@/hooks/use-potency-presets";
import { toast } from "sonner";

interface Props {
  currentValue?: string;
  onPick: (text: string) => void;
}

export function PotencyPresetPicker({ currentValue, onPick }: Props) {
  const { presets, add, update, remove } = usePotencyPresets();
  const [open, setOpen] = useState(false);
  const [newText, setNewText] = useState("");
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const handlePick = (text: string) => {
    onPick(text);
    setOpen(false);
  };

  const handleAddNew = () => {
    const t = newText.trim();
    if (!t) return;
    if (presets.includes(t)) {
      toast.info("এটি ইতিমধ্যে সংরক্ষিত");
      return;
    }
    add(t);
    setNewText("");
    toast.success("যোগ হয়েছে");
  };

  const startEdit = (text: string) => {
    setEditingItem(text);
    setEditText(text);
  };

  const cancelEdit = () => {
    setEditingItem(null);
    setEditText("");
  };

  const saveEdit = (oldText: string) => {
    const t = editText.trim();
    if (!t) {
      toast.error("খালি রাখা যাবে না");
      return;
    }
    if (t !== oldText && presets.includes(t)) {
      toast.info("এটি ইতিমধ্যে সংরক্ষিত");
      return;
    }
    update(oldText, t);
    cancelEdit();
    toast.success("পরিবর্তন সংরক্ষিত");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="outline" className="gap-1.5">
          <Zap className="h-3.5 w-3.5" />
          শক্তি বাছাই
          {currentValue && (
            <span className="text-xs text-muted-foreground">({currentValue})</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-2" align="start">
        <div className="text-xs text-muted-foreground px-2 py-1.5 font-medium">
          শক্তি বাছাই করুন (X, C, 50 সহস্রতমিক)
        </div>
        <div className="max-h-64 overflow-y-auto space-y-1">
          {presets.length === 0 && (
            <div className="text-sm text-muted-foreground px-2 py-3 text-center">
              কোনো সংরক্ষিত শক্তি নেই
            </div>
          )}
          {presets.map((p) => (
            <div
              key={p}
              className="group flex items-center gap-1 rounded-md hover:bg-accent"
            >
              {editingItem === p ? (
                <>
                  <Input
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="h-8 text-sm flex-1"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        saveEdit(p);
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        cancelEdit();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-primary"
                    onClick={() => saveEdit(p)}
                    title="সংরক্ষণ"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={cancelEdit}
                    title="বাতিল"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="flex-1 text-left text-sm px-2 py-1.5 rounded-md font-mono"
                    onClick={() => handlePick(p)}
                  >
                    {p}
                  </button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100"
                    onClick={() => startEdit(p)}
                    title="এডিট"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive opacity-0 group-hover:opacity-100"
                    onClick={() => remove(p)}
                    title="মুছে ফেলুন"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="border-t mt-2 pt-2 px-1">
          <div className="text-xs text-muted-foreground mb-1.5">নতুন যোগ করুন</div>
          <div className="flex gap-1.5">
            <Input
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="যেমন: 0/4, 1M, 200"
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
  );
}
