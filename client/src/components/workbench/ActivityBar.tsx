import {
  Files,
  PackagePlus,
  Settings,
  TerminalSquare,
  Command,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  setActiveSidebarTab,
  SidebarTab,
  toggleConsole,
} from "@/redux/slices/compilerSlice";

interface ActivityBarProps {
  onOpenCommandPalette: () => void;
}

export default function ActivityBar({
  onOpenCommandPalette,
}: ActivityBarProps) {
  const dispatch = useDispatch();
  const { activeSidebarTab, showSidebar, showConsole, consoleLogs } =
    useSelector((state: RootState) => state.compilerSlice);

  const errorCount = consoleLogs.filter((l) => l.level === "error").length;

  const navItems: Array<{
    id: SidebarTab;
    label: string;
    icon: typeof Files;
  }> = [
    { id: "explorer", label: "Explorer (Files)", icon: Files },
    { id: "cdn", label: "External CDNs (CodePen)", icon: PackagePlus },
    { id: "settings", label: "Editor Settings", icon: Settings },
  ];

  return (
    <aside className="w-11 shrink-0 bg-[#333333] border-r border-[#252526] flex flex-col justify-between items-center py-2 select-none">
      <div className="flex flex-col items-center gap-1 w-full">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = showSidebar && activeSidebarTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              onClick={() => dispatch(setActiveSidebarTab(item.id))}
              className={`relative w-full h-11 flex items-center justify-center transition-colors ${
                isActive
                  ? "text-white before:content-[''] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[2px] before:bg-[#007acc]"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Icon size={20} strokeWidth={1.6} />
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-1 w-full">
        <button
          type="button"
          title="Toggle Console (Ctrl + `)"
          onClick={() => dispatch(toggleConsole())}
          className={`relative w-full h-10 flex items-center justify-center transition-colors ${
            showConsole
              ? "text-white"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          <TerminalSquare size={19} strokeWidth={1.6} />
          {errorCount > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-red-600 text-[9px] font-bold text-white flex items-center justify-center">
              {errorCount}
            </span>
          )}
        </button>

        <button
          type="button"
          title="Command Palette (Ctrl + K)"
          onClick={onOpenCommandPalette}
          className="w-full h-10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
        >
          <Command size={19} strokeWidth={1.6} />
        </button>
      </div>
    </aside>
  );
}
