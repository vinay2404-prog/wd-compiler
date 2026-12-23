import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import CodeEditor from "@/components/CodeEditor";
import HelperHeader from "@/components/HelperHeader";
import Loader from "@/components/Loader/Loader";
import RenderCode from "@/components/RenderCode";
import ActivityBar from "@/components/workbench/ActivityBar";
import CommandPalette from "@/components/workbench/CommandPalette";
import ConsolePanel from "@/components/workbench/ConsolePanel";
import Sidebar from "@/components/workbench/Sidebar";
import StatusBar from "@/components/workbench/StatusBar";
import TemplatesDialog from "@/components/workbench/TemplatesDialog";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useLoadCodeMutation } from "@/redux/slices/api";
import {
  toggleConsole,
  toggleSidebar,
  updateFullCode,
  updateIsOwner,
} from "@/redux/slices/compilerSlice";
import { RootState } from "@/redux/store";
import { handleError } from "@/utils/handleError";

const DRAFT_STORAGE_KEY = "wd-compiler-draft-v1";

export default function Compiler() {
  const { urlId } = useParams();
  const dispatch = useDispatch();

  const windowWidth = useSelector(
    (state: RootState) => state.appSlice.windowWidth
  );
  const { layout, fullCode } = useSelector(
    (state: RootState) => state.compilerSlice
  );

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [loadExistingCode, { isLoading }] = useLoadCodeMutation();

  // Load saved code from DB or restore local draft
  useEffect(() => {
    const load = async () => {
      if (urlId) {
        try {
          const response = await loadExistingCode({ urlId }).unwrap();
          dispatch(updateFullCode(response.fullCode));
          dispatch(updateIsOwner(response.isOwner));
        } catch (error) {
          handleError(error);
        }
      } else {
        const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (savedDraft) {
          try {
            const parsed = JSON.parse(savedDraft);
            if (parsed?.html !== undefined && parsed?.css !== undefined) {
              dispatch(updateFullCode(parsed));
            }
          } catch {
            // ignore malformed draft
          }
        }
      }
    };
    load();
  }, [urlId]);

  // Persist unsaved draft to localStorage
  useEffect(() => {
    if (urlId) return;
    const timer = setTimeout(() => {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(fullCode));
    }, 400);
    return () => clearTimeout(timer);
  }, [fullCode, urlId]);

  // Global VSCode keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((v) => !v);
      } else if (e.key === "`") {
        e.preventDefault();
        dispatch(toggleConsole());
      } else if (e.key.toLowerCase() === "b") {
        e.preventDefault();
        dispatch(toggleSidebar());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dispatch]);

  if (isLoading) {
    return (
      <div className="w-full h-[calc(100dvh-60px)] flex justify-center items-center bg-[#1e1e1e]">
        <Loader />
      </div>
    );
  }

  const isMobile = windowWidth <= 640;

  return (
    <div className="w-full h-[calc(100dvh-60px)] flex flex-col bg-[#1e1e1e] overflow-hidden">
      <div className="flex-1 flex min-h-0">
        {!isMobile && (
          <ActivityBar
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          />
        )}
        {!isMobile && <Sidebar onOpenTemplates={() => setTemplatesOpen(true)} />}

        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <HelperHeader onOpenTemplates={() => setTemplatesOpen(true)} />

          <div className="flex-1 min-h-0">
            {layout === "preview-only" && <RenderCode />}

            {layout === "codepen-columns" && (
              <ResizablePanelGroup direction="vertical" className="h-full">
                <ResizablePanel defaultSize={50} minSize={20}>
                  <ResizablePanelGroup
                    direction={isMobile ? "vertical" : "horizontal"}
                    className="h-full"
                  >
                    <ResizablePanel defaultSize={33} minSize={15}>
                      <div className="h-full flex flex-col border-r border-[#1e1e1e]">
                        <div className="h-6 px-2.5 bg-[#252526] border-b border-[#1e1e1e] text-[11px] font-semibold text-orange-400 flex items-center">
                          HTML
                        </div>
                        <div className="flex-1 min-h-0">
                          <CodeEditor language="html" />
                        </div>
                      </div>
                    </ResizablePanel>
                    <ResizableHandle />
                    <ResizablePanel defaultSize={33} minSize={15}>
                      <div className="h-full flex flex-col border-r border-[#1e1e1e]">
                        <div className="h-6 px-2.5 bg-[#252526] border-b border-[#1e1e1e] text-[11px] font-semibold text-sky-400 flex items-center">
                          CSS
                        </div>
                        <div className="flex-1 min-h-0">
                          <CodeEditor language="css" />
                        </div>
                      </div>
                    </ResizablePanel>
                    <ResizableHandle />
                    <ResizablePanel defaultSize={34} minSize={15}>
                      <div className="h-full flex flex-col">
                        <div className="h-6 px-2.5 bg-[#252526] border-b border-[#1e1e1e] text-[11px] font-semibold text-yellow-400 flex items-center">
                          JS
                        </div>
                        <div className="flex-1 min-h-0">
                          <CodeEditor language="javascript" />
                        </div>
                      </div>
                    </ResizablePanel>
                  </ResizablePanelGroup>
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel defaultSize={50} minSize={20}>
                  <RenderCode />
                </ResizablePanel>
              </ResizablePanelGroup>
            )}

            {(layout === "vscode-split" || layout === "vertical-split") && (
              <ResizablePanelGroup
                direction={
                  isMobile || layout === "vertical-split"
                    ? "vertical"
                    : "horizontal"
                }
                className="h-full"
              >
                <ResizablePanel defaultSize={50} minSize={20}>
                  <CodeEditor />
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel defaultSize={50} minSize={20}>
                  <RenderCode />
                </ResizablePanel>
              </ResizablePanelGroup>
            )}
          </div>

          <ConsolePanel />
        </div>
      </div>

      <StatusBar onOpenCommandPalette={() => setCommandPaletteOpen(true)} />
      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenTemplates={() => setTemplatesOpen(true)}
      />
      <TemplatesDialog
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
      />
    </div>
  );
}
