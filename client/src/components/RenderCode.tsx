import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Monitor,
  Tablet,
  Smartphone,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { RootState } from "@/redux/store";
import {
  addConsoleLog,
  clearConsoleLogs,
  setViewport,
  ViewportPreset,
} from "@/redux/slices/compilerSlice";

const CONSOLE_BRIDGE_SCRIPT = `
<script>
(function () {
  function formatArg(arg) {
    if (typeof arg === "string") return arg;
    try { return JSON.stringify(arg); } catch (e) { return String(arg); }
  }
  ["log", "warn", "error", "info"].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments).map(formatArg);
      window.parent.postMessage({ source: "wd-preview-console", level: level, message: args.join(" ") }, "*");
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener("error", function (e) {
    window.parent.postMessage({
      source: "wd-preview-console",
      level: "error",
      message: e.message + (e.lineno ? " (line " + e.lineno + ")" : "")
    }, "*");
  });
  window.addEventListener("unhandledrejection", function (e) {
    window.parent.postMessage({
      source: "wd-preview-console",
      level: "error",
      message: "Unhandled Promise Rejection: " + formatArg(e.reason)
    }, "*");
  });
})();
</script>
`;

export default function RenderCode() {
  const dispatch = useDispatch();
  const { fullCode, externalCdns, viewport, autoRun, runNonce } = useSelector(
    (state: RootState) => state.compilerSlice
  );

  const [manualRefresh, setManualRefresh] = useState(0);
  const [debouncedCode, setDebouncedCode] = useState(fullCode);

  // Debounce live updates when autoRun is ON
  useEffect(() => {
    if (!autoRun) return;
    const timer = setTimeout(() => {
      setDebouncedCode(fullCode);
    }, 250);
    return () => clearTimeout(timer);
  }, [fullCode, autoRun]);

  // Manual run trigger
  useEffect(() => {
    if (!autoRun) {
      setDebouncedCode(fullCode);
    }
  }, [runNonce]);

  // Listen to iframe console messages
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data?.source !== "wd-preview-console") return;
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      dispatch(
        addConsoleLog({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          level: event.data.level || "log",
          message: String(event.data.message ?? ""),
          timestamp,
        })
      );
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [dispatch]);

  const srcDoc = useMemo(() => {
    const cdnTags = externalCdns
      .map((url) => {
        if (url.endsWith(".css")) {
          return `<link rel="stylesheet" href="${url}" />`;
        }
        return `<script src="${url}"></script>`;
      })
      .join("\n");

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${cdnTags}
  <style>${debouncedCode.css}</style>
  ${CONSOLE_BRIDGE_SCRIPT}
</head>
<body>
  ${debouncedCode.html}
  <script>${debouncedCode.javascript}</script>
</body>
</html>`;
  }, [debouncedCode, externalCdns, manualRefresh]);

  const handleOpenNewTab = () => {
    const blob = new Blob([srcDoc], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const viewportWidthClass: Record<ViewportPreset, string> = {
    desktop: "w-full",
    tablet: "w-[768px] max-w-full border-x border-[#333333] shadow-2xl",
    mobile: "w-[375px] max-w-full border-x border-[#333333] shadow-2xl",
  };

  return (
    <div className="h-full w-full bg-[#1e1e1e] flex flex-col">
      {/* Preview Toolbar */}
      <div className="h-8 shrink-0 bg-[#252526] border-b border-[#1e1e1e] px-2.5 flex items-center justify-between text-xs text-neutral-300 select-none">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-[11px] font-medium text-neutral-300">
            Live Preview
          </span>
        </div>

        <div className="flex items-center gap-1">
          <div className="flex items-center bg-[#1e1e1e] rounded p-0.5 border border-[#333333]">
            {(
              [
                ["desktop", "Desktop (100%)", Monitor],
                ["tablet", "Tablet (768px)", Tablet],
                ["mobile", "Mobile (375px)", Smartphone],
              ] as Array<[ViewportPreset, string, typeof Monitor]>
            ).map(([preset, title, Icon]) => (
              <button
                key={preset}
                type="button"
                title={title}
                onClick={() => dispatch(setViewport(preset))}
                className={`p-1 rounded transition-colors ${
                  viewport === preset
                    ? "bg-[#007acc] text-white"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <Icon size={12} />
              </button>
            ))}
          </div>

          <button
            type="button"
            title="Refresh Preview"
            onClick={() => {
              dispatch(clearConsoleLogs());
              setManualRefresh((n) => n + 1);
            }}
            className="p-1.5 rounded text-neutral-400 hover:text-white hover:bg-[#333333]"
          >
            <RefreshCw size={12} />
          </button>

          <button
            type="button"
            title="Open Preview in New Tab"
            onClick={handleOpenNewTab}
            className="p-1.5 rounded text-neutral-400 hover:text-white hover:bg-[#333333]"
          >
            <ExternalLink size={12} />
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="flex-1 bg-[#141414] flex justify-center overflow-auto">
        <iframe
          key={manualRefresh}
          title="rendered-code"
          sandbox="allow-scripts allow-modals allow-forms"
          className={`h-full bg-white transition-all duration-200 ${viewportWidthClass[viewport]}`}
          srcDoc={srcDoc}
        />
      </div>
    </div>
  );
}
