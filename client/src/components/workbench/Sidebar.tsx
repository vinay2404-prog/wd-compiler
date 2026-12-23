import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileType2,
  Braces,
  RotateCcw,
  Plus,
  Trash2,
  Check,
} from "lucide-react";
import { RootState } from "@/redux/store";
import {
  LanguageType,
  resetDefaultCode,
  setAutoRun,
  setFontSize,
  setLayout,
  toggleExternalCdn,
  updateCurrentLanguage,
  WorkbenchLayout,
} from "@/redux/slices/compilerSlice";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const PRESET_CDNS = [
  {
    name: "Tailwind CSS (Play CDN)",
    url: "https://cdn.tailwindcss.com",
  },
  {
    name: "Bootstrap 5.3 CSS",
    url: "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css",
  },
  {
    name: "Animate.css",
    url: "https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css",
  },
  {
    name: "GSAP 3.12",
    url: "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
  },
  {
    name: "Lodash 4.17",
    url: "https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js",
  },
];

const FILE_ITEMS: Array<{
  lang: LanguageType;
  filename: string;
  badge: string;
  color: string;
  icon: typeof FileCode2;
}> = [
  {
    lang: "html",
    filename: "index.html",
    badge: "HTML",
    color: "text-orange-400",
    icon: FileCode2,
  },
  {
    lang: "css",
    filename: "style.css",
    badge: "CSS",
    color: "text-sky-400",
    icon: FileType2,
  },
  {
    lang: "javascript",
    filename: "script.js",
    badge: "JS",
    color: "text-yellow-400",
    icon: Braces,
  },
];

export default function Sidebar() {
  const dispatch = useDispatch();
  const {
    activeSidebarTab,
    showSidebar,
    currentLanguage,
    externalCdns,
    fontSize,
    autoRun,
    layout,
  } = useSelector((state: RootState) => state.compilerSlice);

  const [folderOpen, setFolderOpen] = useState(true);
  const [customCdn, setCustomCdn] = useState("");

  if (!showSidebar) return null;

  const handleAddCustomCdn = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customCdn.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      toast.error("Please enter a valid http(s):// CDN URL");
      return;
    }
    if (!externalCdns.includes(trimmed)) {
      dispatch(toggleExternalCdn(trimmed));
      toast.success("CDN added to preview");
    }
    setCustomCdn("");
  };

  return (
    <aside className="w-56 shrink-0 bg-[#252526] border-r border-[#1e1e1e] text-[#cccccc] flex flex-col select-none overflow-y-auto">
      <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 border-b border-[#1e1e1e] flex items-center justify-between">
        <span>
          {activeSidebarTab === "explorer" && "Explorer"}
          {activeSidebarTab === "cdn" && "External CDNs"}
          {activeSidebarTab === "settings" && "Workbench Settings"}
        </span>
      </div>

      {activeSidebarTab === "explorer" && (
        <div className="py-1 flex-1 flex flex-col justify-between">
          <div>
            <button
              type="button"
              onClick={() => setFolderOpen((v) => !v)}
              className="w-full px-2 py-1 flex items-center gap-1 text-xs font-semibold text-neutral-300 hover:bg-[#2a2d2e]"
            >
              {folderOpen ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              )}
              <span>WD-WORKSPACE</span>
            </button>

            {folderOpen && (
              <div className="mt-0.5">
                {FILE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = currentLanguage === item.lang;
                  return (
                    <button
                      key={item.lang}
                      type="button"
                      onClick={() => dispatch(updateCurrentLanguage(item.lang))}
                      className={`w-full pl-6 pr-3 py-1.5 flex items-center gap-2 text-xs transition-colors ${
                        active
                          ? "bg-[#37373d] text-white"
                          : "hover:bg-[#2a2d2e] text-neutral-300"
                      }`}
                    >
                      <Icon size={14} className={item.color} />
                      <span className="truncate">{item.filename}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-2 border-t border-[#1e1e1e]">
            <button
              type="button"
              onClick={() => {
                dispatch(resetDefaultCode());
                toast("Reset workspace to starter template");
              }}
              className="w-full px-2 py-1.5 rounded text-xs flex items-center gap-1.5 text-neutral-400 hover:text-white hover:bg-[#2a2d2e] transition-colors"
            >
              <RotateCcw size={13} />
              <span>Reset Starter Template</span>
            </button>
          </div>
        </div>
      )}

      {activeSidebarTab === "cdn" && (
        <div className="p-2.5 space-y-3 text-xs">
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            Inject CSS or JS libraries directly into the live preview (CodePen
            style).
          </p>

          <form onSubmit={handleAddCustomCdn} className="flex gap-1">
            <Input
              value={customCdn}
              onChange={(e) => setCustomCdn(e.target.value)}
              placeholder="https://cdn..."
              className="h-7 text-xs bg-[#1e1e1e] border-[#3c3c3c] text-white px-2"
            />
            <Button
              type="submit"
              size="icon"
              variant="secondary"
              className="h-7 w-7 shrink-0"
              title="Add CDN"
            >
              <Plus size={13} />
            </Button>
          </form>

          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
              Quick Presets
            </div>
            {PRESET_CDNS.map((preset) => {
              const enabled = externalCdns.includes(preset.url);
              return (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => dispatch(toggleExternalCdn(preset.url))}
                  className={`w-full px-2 py-1.5 rounded text-left flex items-center justify-between gap-2 transition-colors ${
                    enabled
                      ? "bg-[#007acc]/25 text-sky-300 border border-[#007acc]/50"
                      : "bg-[#1e1e1e] hover:bg-[#2a2d2e] text-neutral-300 border border-transparent"
                  }`}
                >
                  <span className="truncate">{preset.name}</span>
                  {enabled && <Check size={12} className="shrink-0" />}
                </button>
              );
            })}
          </div>

          {externalCdns.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-[#1e1e1e]">
              <div className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                Active ({externalCdns.length})
              </div>
              {externalCdns.map((url) => (
                <div
                  key={url}
                  className="flex items-center justify-between gap-1 bg-[#1e1e1e] px-2 py-1 rounded text-[11px]"
                >
                  <span className="truncate text-neutral-300" title={url}>
                    {url.replace(/^https?:\/\//, "")}
                  </span>
                  <button
                    type="button"
                    onClick={() => dispatch(toggleExternalCdn(url))}
                    className="text-neutral-400 hover:text-red-400 shrink-0"
                    title="Remove CDN"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSidebarTab === "settings" && (
        <div className="p-3 space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-[11px] text-neutral-400 block">
              Layout Mode
            </label>
            <div className="grid grid-cols-1 gap-1">
              {(
                [
                  ["vscode-split", "VSCode Split (Left / Right)"],
                  ["codepen-columns", "CodePen 3-Pane + Preview"],
                  ["vertical-split", "Top / Bottom Split"],
                  ["preview-only", "Preview Only"],
                ] as Array<[WorkbenchLayout, string]>
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => dispatch(setLayout(value))}
                  className={`px-2 py-1.5 rounded text-left transition-colors ${
                    layout === value
                      ? "bg-[#007acc] text-white"
                      : "bg-[#1e1e1e] hover:bg-[#2a2d2e] text-neutral-300"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-neutral-400 flex justify-between">
              <span>Editor Font Size</span>
              <span className="text-white">{fontSize}px</span>
            </label>
            <div className="flex gap-1">
              {[12, 13, 14, 16, 18].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => dispatch(setFontSize(sz))}
                  className={`flex-1 py-1 rounded text-[11px] ${
                    fontSize === sz
                      ? "bg-[#007acc] text-white"
                      : "bg-[#1e1e1e] hover:bg-[#2a2d2e] text-neutral-300"
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#1e1e1e]">
            <div>
              <div className="text-neutral-200 font-medium">Auto-Run Preview</div>
              <div className="text-[10px] text-neutral-400">
                Update live as you type
              </div>
            </div>
            <button
              type="button"
              onClick={() => dispatch(setAutoRun(!autoRun))}
              className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                autoRun
                  ? "bg-emerald-600 text-white"
                  : "bg-[#1e1e1e] text-neutral-400"
              }`}
            >
              {autoRun ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
