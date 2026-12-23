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
  LayoutTemplate,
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  color: string;
  icon: typeof FileCode2;
}> = [
  { lang: "html", filename: "index.html", color: "text-orange-400", icon: FileCode2 },
  { lang: "css", filename: "style.css", color: "text-sky-400", icon: FileType2 },
  { lang: "javascript", filename: "script.js", color: "text-yellow-400", icon: Braces },
];

interface SidebarProps {
  onOpenTemplates: () => void;
}

export default function Sidebar({ onOpenTemplates }: SidebarProps) {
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
        {activeSidebarTab === "cdn" && externalCdns.length > 0 && (
          <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
            {externalCdns.length}
          </Badge>
        )}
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

          <div className="p-2 space-y-1.5 border-t border-[#1e1e1e]">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onOpenTemplates}
              className="w-full h-7 justify-start text-xs gap-1.5"
            >
              <LayoutTemplate size={13} />
              <span>Starter Templates</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                dispatch(resetDefaultCode());
                toast("Reset workspace to starter template");
              }}
              className="w-full h-7 justify-start text-xs gap-1.5 text-neutral-400 hover:text-white"
            >
              <RotateCcw size={13} />
              <span>Reset Workspace</span>
            </Button>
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
            <>
              <Separator className="bg-[#1e1e1e]" />
              <div className="space-y-1">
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
            </>
          )}
        </div>
      )}

      {activeSidebarTab === "settings" && (
        <div className="p-3 space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-[11px] text-neutral-400 block">
              Layout Mode
            </label>
            <Select
              value={layout}
              onValueChange={(v) => dispatch(setLayout(v as WorkbenchLayout))}
            >
              <SelectTrigger className="h-8 text-xs bg-[#1e1e1e] border-[#3c3c3c]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vscode-split">VSCode Split</SelectItem>
                <SelectItem value="codepen-columns">
                  CodePen 3-Pane + Preview
                </SelectItem>
                <SelectItem value="vertical-split">Top / Bottom Split</SelectItem>
                <SelectItem value="preview-only">Preview Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-neutral-400 block">
              Editor Font Size
            </label>
            <Select
              value={String(fontSize)}
              onValueChange={(v) => dispatch(setFontSize(Number(v)))}
            >
              <SelectTrigger className="h-8 text-xs bg-[#1e1e1e] border-[#3c3c3c]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[12, 13, 14, 16, 18].map((sz) => (
                  <SelectItem key={sz} value={String(sz)}>
                    {sz}px
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator className="bg-[#1e1e1e]" />

          <div className="flex items-center justify-between">
            <div>
              <div className="text-neutral-200 font-medium">Auto-Run Preview</div>
              <div className="text-[10px] text-neutral-400">
                Update live as you type
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant={autoRun ? "success" : "secondary"}
              className="h-7 px-2.5 text-[11px]"
              onClick={() => dispatch(setAutoRun(!autoRun))}
            >
              {autoRun ? "ON" : "OFF"}
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}
