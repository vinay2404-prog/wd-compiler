import { useDispatch, useSelector } from "react-redux";
import { GitBranch, TerminalSquare, AlertCircle } from "lucide-react";
import { RootState } from "@/redux/store";
import { toggleConsole } from "@/redux/slices/compilerSlice";

interface StatusBarProps {
  onOpenCommandPalette: () => void;
}

export default function StatusBar({ onOpenCommandPalette }: StatusBarProps) {
  const dispatch = useDispatch();
  const {
    currentLanguage,
    cursorPosition,
    consoleLogs,
    externalCdns,
    layout,
  } = useSelector((state: RootState) => state.compilerSlice);

  const errorCount = consoleLogs.filter((l) => l.level === "error").length;

  const langLabels = {
    html: "HTML",
    css: "CSS",
    javascript: "JavaScript",
  };

  return (
    <footer className="h-[22px] shrink-0 bg-[#007acc] text-white text-[11px] px-2.5 flex items-center justify-between select-none">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1 font-medium">
          <GitBranch size={12} />
          main
        </span>
        <button
          type="button"
          onClick={() => dispatch(toggleConsole())}
          className="flex items-center gap-1 hover:bg-white/15 px-1.5 rounded"
          title="Toggle Console"
        >
          <AlertCircle size={12} />
          <span>{errorCount}</span>
        </button>
        {externalCdns.length > 0 && (
          <span className="hidden sm:inline text-white/90">
            CDNs: {externalCdns.length}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="hidden sm:inline hover:bg-white/15 px-1.5 rounded"
          title="Open Command Palette"
        >
          Ctrl+K Palette
        </button>
        <span>
          Ln {cursorPosition.line}, Col {cursorPosition.col}
        </span>
        <span className="hidden sm:inline">UTF-8</span>
        <span className="font-medium">
          {layout === "codepen-columns"
            ? "HTML / CSS / JS"
            : langLabels[currentLanguage]}
        </span>
        <button
          type="button"
          onClick={() => dispatch(toggleConsole())}
          className="hover:bg-white/15 px-1 rounded flex items-center gap-1"
          title="Toggle Console"
        >
          <TerminalSquare size={12} />
        </button>
      </div>
    </footer>
  );
}
