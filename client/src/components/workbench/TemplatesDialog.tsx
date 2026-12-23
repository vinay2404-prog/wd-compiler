import { useDispatch } from "react-redux";
import { LayoutTemplate, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CODE_TEMPLATES, CodeTemplate } from "@/data/templates";
import { loadTemplate } from "@/redux/slices/compilerSlice";
import { toast } from "sonner";

interface TemplatesDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function TemplatesDialog({
  open,
  onClose,
}: TemplatesDialogProps) {
  const dispatch = useDispatch();

  const handleSelect = (tpl: CodeTemplate) => {
    dispatch(loadTemplate({ code: tpl.code, cdns: tpl.cdns }));
    toast.success(`Loaded "${tpl.name}" template`);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-2xl bg-[#252526] border-[#3c3c3c] text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <LayoutTemplate size={18} className="text-[#007acc]" />
            Starter Templates
          </DialogTitle>
        </DialogHeader>

        <div className="grid sm:grid-cols-2 gap-3 pt-1">
          {CODE_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-lg border border-[#3c3c3c] bg-[#1e1e1e] p-3.5 flex flex-col justify-between gap-3 hover:border-[#007acc] transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white">
                    {tpl.name}
                  </h3>
                  <Badge
                    variant="secondary"
                    className="bg-[#007acc]/20 text-sky-300 border-[#007acc]/40"
                  >
                    {tpl.category}
                  </Badge>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="w-full h-8 text-xs gap-1.5 bg-[#2d2d2d] hover:bg-[#007acc] hover:text-white"
                onClick={() => handleSelect(tpl)}
              >
                <Sparkles size={13} />
                Use Template
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
