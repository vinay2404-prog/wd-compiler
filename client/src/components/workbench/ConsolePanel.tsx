import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, X, TerminalSquare } from "lucide-react";
import { RootState } from "@/redux/store";
import {
  clearConsoleLogs,
  toggleConsole,
} from "@/redux/slices/compilerSlice";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function ConsolePanel() {
  const dispatch = useDispatch();
  const { consoleLogs, showConsole } = useSelector(
    (state: RootState) => state.compilerSlice
  );
  const [filter, setFilter] = useState<"all" | "log" | "warn" | "error">("all");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [consoleLogs.length]);

  if (!showConsole) return null;

  const filteredLogs = consoleLogs.filter((entry) => {
    if (filter === "all") return true;
    if (filter === "log") return entry.level === "log" || entry.level === "info";
    return entry.level === filter;
  });

  const errorCount = consoleLogs.filter((l) => l.level === "error").length;

  const levelStyles = {
    log: "text-neutral-200 border-l-2 border-neutral-600",
    info: "text-sky-300 border-l-2 border-sky-500",
    warn: "text-amber-300 bg-amber-950/25 border-l-2 border-amber-500",
    error: "text-red-300 bg-red-950/30 border-l-2 border-red-500",
  };

  return (
    <div className="h-44 shrink-0 bg-[#1e1e1e] border-t border-[#333333] flex flex-col text-xs">
      <div className="h-9 px-3 bg-[#252526] border-b border-[#1e1e1e] flex items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-neutral-300 font-medium">
            <TerminalSquare size={13} className="text-[#007acc]" />
            <span className="uppercase tracking-wider text-[11px]">Console</span>
          </div>

          <Tabs
            value={filter}
            onValueChange={(v) =>
              setFilter(v as "all" | "log" | "warn" | "error")
            }
          >
            <TabsList className="h-6 bg-[#1e1e1e] p-0.5">
              <TabsTrigger value="all" className="h-5 px-2 text-[10px]">
                All ({consoleLogs.length})
              </TabsTrigger>
              <TabsTrigger value="log" className="h-5 px-2 text-[10px]">
                Logs
              </TabsTrigger>
              <TabsTrigger value="warn" className="h-5 px-2 text-[10px]">
                Warn
              </TabsTrigger>
              <TabsTrigger value="error" className="h-5 px-2 text-[10px] gap-1">
                Errors
                {errorCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="h-3.5 px-1 text-[9px] leading-none"
                  >
                    {errorCount}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Clear Console"
            onClick={() => dispatch(clearConsoleLogs())}
            className="h-6 w-6 text-neutral-400 hover:text-white"
          >
            <Trash2 size={13} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Close Console"
            onClick={() => dispatch(toggleConsole(false))}
            className="h-6 w-6 text-neutral-400 hover:text-white"
          >
            <X size={13} />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto font-mono text-[12px] p-1.5 space-y-1">
        {filteredLogs.length === 0 ? (
          <div className="text-neutral-500 italic px-2 py-2">
            No {filter === "all" ? "" : `${filter} `}console output yet.
          </div>
        ) : (
          filteredLogs.map((entry) => (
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
