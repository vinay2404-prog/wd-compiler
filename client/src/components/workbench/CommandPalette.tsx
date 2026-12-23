import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  clearConsoleLogs,
  resetDefaultCode,
  setLayout,
  setViewport,
  toggleConsole,
  toggleSidebar,
  updateCurrentLanguage,
} from "@/redux/slices/compilerSlice";
import { toast } from "sonner";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenTemplates: () => void;
}

export default function CommandPalette({
  open,
  onClose,
  onOpenTemplates,
}: CommandPaletteProps) {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const commands = [
    {
      group: "File",
      label: "Open index.html",
      action: () => dispatch(updateCurrentLanguage("html")),
    },
    {
      group: "File",
      label: "Open style.css",
      action: () => dispatch(updateCurrentLanguage("css")),
    },
    {
      group: "File",
      label: "Open script.js",
      action: () => dispatch(updateCurrentLanguage("javascript")),
    },
    {
      group: "Templates",
      label: "Browse Starter Templates...",
      action: () => onOpenTemplates(),
    },
    {
      group: "Layout",
      label: "VSCode Split (Left / Right)",
      action: () => dispatch(setLayout("vscode-split")),
    },
    {
      group: "Layout",
      label: "CodePen 3-Pane + Preview",
      action: () => dispatch(setLayout("codepen-columns")),
    },
    {
      group: "Layout",
      label: "Top / Bottom Split",
      action: () => dispatch(setLayout("vertical-split")),
    },
    {
      group: "Layout",
      label: "Preview Only",
      action: () => dispatch(setLayout("preview-only")),
    },
    {
      group: "View",
      label: "Toggle Sidebar (Ctrl+B)",
      action: () => dispatch(toggleSidebar()),
    },
    {
      group: "View",
      label: "Toggle Console (Ctrl+`)",
      action: () => dispatch(toggleConsole()),
    },
    {
      group: "Console",
      label: "Clear Console Output",
      action: () => dispatch(clearConsoleLogs()),
    },
    {
      group: "Preview",
      label: "Desktop Viewport (100%)",
      action: () => dispatch(setViewport("desktop")),
    },
    {
      group: "Preview",
      label: "Tablet Viewport (768px)",
      action: () => dispatch(setViewport("tablet")),
    },
    {
      group: "Preview",
      label: "Mobile Viewport (375px)",
      action: () => dispatch(setViewport("mobile")),
    },
    {
      group: "Workspace",
      label: "Reset Starter Template",
      action: () => {
        dispatch(resetDefaultCode());
        toast("Reset workspace to starter template");
      },
    },
  ];

  const filtered = commands.filter((cmd) =>
    `${cmd.group} ${cmd.label}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="p-0 gap-0 max-w-lg bg-[#252526] border-[#3c3c3c] text-white overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Command Palette</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[#3c3c3c]">
          <Search size={15} className="text-neutral-400 shrink-0" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) {
                filtered[0].action();
                onClose();
              }
            }}
            placeholder="Type a command, layout, or file..."
            className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-7 px-0 text-sm text-white placeholder:text-neutral-500"
          />
        </div>

        <div className="max-h-72 overflow-y-auto py-1">
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-xs text-neutral-500 text-center">
              No matching commands
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={`${cmd.group}-${cmd.label}`}
                type="button"
                onClick={() => {
                  cmd.action();
                  onClose();
                }}
                className="w-full px-3 py-2 text-left text-xs text-neutral-200 hover:bg-[#094771] hover:text-white flex items-center justify-between gap-2 transition-colors"
              >
                <span>{cmd.label}</span>
                <Badge
                  variant="secondary"
                  className="bg-[#1e1e1e] text-neutral-400 border-[#3c3c3c] text-[10px]"
                >
                  {cmd.group}
                </Badge>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
