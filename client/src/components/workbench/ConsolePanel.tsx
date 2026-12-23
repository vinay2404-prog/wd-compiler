import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, X, TerminalSquare } from "lucide-react";
import { RootState } from "@/redux/store";
import {
  clearConsoleLogs,
  toggleConsole,
} from "@/redux/slices/compilerSlice";

export default function ConsolePanel() {
  const dispatch = useDispatch();
  const { consoleLogs, showConsole } = useSelector(
    (state: RootState) => state.compilerSlice
  );
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [consoleLogs.length]);

  if (!showConsole) return null;

  const levelStyles = {
    log: "text-neutral-200 border-l-2 border-neutral-600",
    info: "text-sky-300 border-l-2 border-sky-500",
    warn: "text-amber-300 bg-amber-950/25 border-l-2 border-amber-500",
    error: "text-red-300 bg-red-950/30 border-l-2 border-red-500",
  };

  return (
    <div className="h-40 shrink-0 bg-[#1e1e1e] border-t border-[#333333] flex flex-col text-xs">
      <div className="h-8 px-3 bg-[#252526] border-b border-[#1e1e1e] flex items-center justify-between select-none">
        <div className="flex items-center gap-2 text-neutral-300 font-medium">
          <TerminalSquare size={13} className="text-[#007acc]" />
          <span className="uppercase tracking-wider text-[11px]">Console</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#333333] text-neutral-300">
            {consoleLogs.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Clear Console"
            onClick={() => dispatch(clearConsoleLogs())}
            className="p-1 rounded text-neutral-400 hover:text-white hover:bg-[#333333]"
          >
            <Trash2 size={13} />
          </button>
          <button
            type="button"
            title="Close Console"
            onClick={() => dispatch(toggleConsole(false))}
            className="p-1 rounded text-neutral-400 hover:text-white hover:bg-[#333333]"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto font-mono text-[12px] p-1.5 space-y-1">
        {consoleLogs.length === 0 ? (
          <div className="text-neutral-500 italic px-2 py-2">
            Console output from your preview (console.log, warn, error) appears
            here.
          </div>
        ) : (
          consoleLogs.map((entry) => (
            <div
              key={entry.id}
              className={`px-2 py-1 rounded-r flex items-start justify-between gap-3 ${levelStyles[entry.level]}`}
            >
              <pre className="whitespace-pre-wrap break-words flex-1 font-mono">
                {entry.message}
              </pre>
              <span className="text-[10px] text-neutral-500 shrink-0">
                {entry.timestamp}
              </span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
