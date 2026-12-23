import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Search } from "lucide-react";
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
}

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  if (!open) return null;

  const commands = [
    {
      label: "File: Open index.html",
      action: () => dispatch(updateCurrentLanguage("html")),
    },
    {
      label: "File: Open style.css",
      action: () => dispatch(updateCurrentLanguage("css")),
    },
    {
      label: "File: Open script.js",
      action: () => dispatch(updateCurrentLanguage("javascript")),
    },
    {
      label: "Layout: VSCode Split (Left / Right)",
      action: () => dispatch(setLayout("vscode-split")),
    },
    {
      label: "Layout: CodePen 3-Pane + Preview",
      action: () => dispatch(setLayout("codepen-columns")),
    },
    {
      label: "Layout: Top / Bottom Split",
      action: () => dispatch(setLayout("vertical-split")),
    },
    {
      label: "Layout: Preview Only",
      action: () => dispatch(setLayout("preview-only")),
    },
    {
      label: "View: Toggle Sidebar (Ctrl+B)",
      action: () => dispatch(toggleSidebar()),
    },
    {
      label: "View: Toggle Console (Ctrl+`)",
      action: () => dispatch(toggleConsole()),
    },
    {
      label: "Console: Clear Output",
      action: () => dispatch(clearConsoleLogs()),
    },
    {
      label: "Preview: Desktop Viewport (100%)",
      action: () => dispatch(setViewport("desktop")),
    },
    {
      label: "Preview: Tablet Viewport (768px)",
      action: () => dispatch(setViewport("tablet")),
    },
    {
      label: "Preview: Mobile Viewport (375px)",
      action: () => dispatch(setViewport("mobile")),
    },
    {
      label: "Workspace: Reset Starter Template",
      action: () => {
        dispatch(resetDefaultCode());
        toast("Reset workspace to starter template");
      },
    },
  ];

  const filtered = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#252526] border border-[#3c3c3c] rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[#3c3c3c]">
          <Search size={15} className="text-neutral-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && filtered[0]) {
                filtered[0].action();
                onClose();
              }
            }}
            placeholder="Type a command or file name..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-neutral-500"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[#1e1e1e] text-neutral-400 border border-[#3c3c3c]">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto py-1">
          {filtered.length === 0 ? (
            <div className="px-3 py-4 text-xs text-neutral-500 text-center">
              No matching commands
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.label}
                type="button"
                onClick={() => {
                  cmd.action();
                  onClose();
                }}
                className="w-full px-3 py-2 text-left text-xs text-neutral-200 hover:bg-[#094771] hover:text-white transition-colors"
              >
                {cmd.label}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
