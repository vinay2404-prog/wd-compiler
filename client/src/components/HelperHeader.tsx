import {
  Code,
  Columns3,
  Copy,
  Download,
  Maximize2,
  PanelLeft,
  PanelTop,
  PencilLine,
  Play,
  Save,
  Share2,
  FileCode2,
  FileType2,
  Braces,
  LayoutTemplate,
} from "lucide-react";
import { Button } from "./ui/button";
import { useDispatch, useSelector } from "react-redux";
import {
  LanguageType,
  setLayout,
  triggerRun,
  updateCurrentLanguage,
  WorkbenchLayout,
} from "@/redux/slices/compilerSlice";
import { RootState } from "@/redux/store";
import { handleError } from "@/utils/handleError";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useEditCodeMutation, useSaveCodeMutation } from "@/redux/slices/api";
import { Input } from "./ui/input";

const TABS: Array<{
  lang: LanguageType;
  label: string;
  color: string;
  icon: typeof FileCode2;
}> = [
  { lang: "html", label: "index.html", color: "text-orange-400", icon: FileCode2 },
  { lang: "css", label: "style.css", color: "text-sky-400", icon: FileType2 },
  { lang: "javascript", label: "script.js", color: "text-yellow-400", icon: Braces },
];

const LAYOUT_BUTTONS: Array<{
  id: WorkbenchLayout;
  title: string;
  icon: typeof PanelLeft;
}> = [
  { id: "vscode-split", title: "VSCode Split (Left / Right)", icon: PanelLeft },
  { id: "codepen-columns", title: "CodePen 3-Pane + Preview", icon: Columns3 },
  { id: "vertical-split", title: "Top / Bottom Split", icon: PanelTop },
  { id: "preview-only", title: "Preview Only", icon: Maximize2 },
];

interface HelperHeaderProps {
  onOpenTemplates?: () => void;
}

export default function HelperHeader({ onOpenTemplates }: HelperHeaderProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { urlId } = useParams();

  const { isOwner, fullCode, currentLanguage, layout, autoRun } = useSelector(
    (state: RootState) => state.compilerSlice
  );

  const [shareBtn, setShareBtn] = useState<boolean>(false);
  const [postTitle, setPostTitle] = useState<string>("My Code");

  const [saveCode, { isLoading }] = useSaveCodeMutation();
  const [editCode, { isLoading: codeEditLoading }] = useEditCodeMutation();

  useEffect(() => {
    setShareBtn(Boolean(urlId));
  }, [urlId]);

  const handleDownloadCode = () => {
    if (
      fullCode.html === "" &&
      fullCode.css === "" &&
      fullCode.javascript === ""
    ) {
      toast("Error: Code is Empty");
      return;
    }

    const downloads = [
      { content: fullCode.html, type: "text/html", name: "index.html" },
      { content: fullCode.css, type: "text/css", name: "style.css" },
      {
        content: fullCode.javascript,
        type: "text/javascript",
        name: "script.js",
      },
    ];

    downloads.forEach(({ content, type, name }) => {
      if (!content) return;
      const blob = new Blob([content], { type });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    });

    toast("Code Downloaded Successfully!");
  };

  const handleSaveCode = async () => {
    try {
      const response = await saveCode({ fullCode, title: postTitle }).unwrap();
      toast.success("Code saved!");
      navigate(`/compiler/${response.url}`, { replace: true });
    } catch (error) {
      handleError(error);
    }
  };

  const handleEditCode = async () => {
    try {
      if (urlId) {
        await editCode({ fullCode, id: urlId }).unwrap();
        toast.success("Code updated successfully!");
      }
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <div className="h-[38px] shrink-0 bg-[#252526] border-b border-[#1e1e1e] text-white px-2 flex justify-between items-center gap-2 select-none overflow-x-auto">
      {/* Left: VSCode file tabs */}
      <div className="flex items-center h-full">
        {layout !== "codepen-columns" &&
          layout !== "preview-only" &&
          TABS.map((tab) => {
            const Icon = tab.icon;
            const active = currentLanguage === tab.lang;
            return (
              <button
                key={tab.lang}
                type="button"
                onClick={() => dispatch(updateCurrentLanguage(tab.lang))}
                className={`h-full px-3 flex items-center gap-1.5 text-xs border-r border-[#1e1e1e] transition-colors ${
                  active
                    ? "bg-[#1e1e1e] text-white border-t-2 border-t-[#007acc]"
                    : "bg-[#2d2d2d] text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <Icon size={13} className={tab.color} />
                <span>{tab.label}</span>
              </button>
            );
          })}

        {layout === "codepen-columns" && (
          <span className="text-xs font-medium text-neutral-300 px-2">
            CodePen 3-Pane Mode
          </span>
        )}
        {layout === "preview-only" && (
          <span className="text-xs font-medium text-neutral-300 px-2">
            Preview Mode
          </span>
        )}
      </div>

      {/* Right: Layout Switcher + Run + Save/Edit/Download/Share */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="hidden sm:flex items-center bg-[#1e1e1e] rounded p-0.5 border border-[#333333]">
          {LAYOUT_BUTTONS.map((btn) => {
            const Icon = btn.icon;
            const active = layout === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                title={btn.title}
                onClick={() => dispatch(setLayout(btn.id))}
                className={`p-1 rounded transition-colors ${
                  active
                    ? "bg-[#007acc] text-white"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <Icon size={13} />
              </button>
            );
          })}
        </div>

        {!autoRun && (
          <Button
            size="sm"
            variant="success"
            className="h-7 px-2.5 text-xs gap-1"
            onClick={() => dispatch(triggerRun())}
            title="Run Preview"
          >
            <Play size={12} />
            Run
          </Button>
        )}

        {onOpenTemplates && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="h-7 px-2 text-xs gap-1 bg-[#1e1e1e] hover:bg-[#333333] text-neutral-200 border border-[#3c3c3c]"
            onClick={onOpenTemplates}
            title="Browse Starter Templates"
          >
            <LayoutTemplate size={13} />
            <span className="hidden lg:inline">Templates</span>
          </Button>
        )}

        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="success"
              size="sm"
              className="h-7 px-2 text-xs gap-1"
              loading={isLoading}
              title="Save Snippet"
            >
              <Save size={13} />
              <span className="hidden md:inline">Save</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex gap-1 justify-center items-center">
                <Code />
                Save your Code!
              </DialogTitle>
              <div className="__url flex justify-center items-center gap-1">
                <Input
                  className="bg-slate-700 focus-visible:ring-0"
                  placeholder="Type your Post title"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                />
                <Button
                  variant="success"
                  className="h-full"
                  onClick={handleSaveCode}
                >
                  Save
                </Button>
              </div>
            </DialogHeader>
          </DialogContent>
        </Dialog>

        <Button
          onClick={handleDownloadCode}
          size="icon"
          variant="blue"
          className="h-7 w-7"
          title="Download HTML/CSS/JS"
        >
          <Download size={13} />
        </Button>

        {shareBtn && (
          <>
            {isOwner && (
              <Button
                loading={codeEditLoading}
                onClick={handleEditCode}
                variant="blue"
                size="sm"
                className="h-7 px-2 text-xs gap-1"
              >
                <PencilLine size={13} />
                <span className="hidden md:inline">Update</span>
              </Button>
            )}
            {onOpenTemplates && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="h-7 px-2 text-xs gap-1 bg-[#1e1e1e] hover:bg-[#333333] text-neutral-200 border border-[#3c3c3c]"
            onClick={onOpenTemplates}
            title="Browse Starter Templates"
          >
            <LayoutTemplate size={13} />
            <span className="hidden lg:inline">Templates</span>
          </Button>
        )}

        <Dialog>
              <DialogTrigger asChild>
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-7 w-7"
                  title="Share URL"
                >
                  <Share2 size={13} />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex gap-1 justify-center items-center">
                    <Code />
                    Share your Code!
                  </DialogTitle>
                  <div className="__url flex justify-center items-center gap-1">
                    <input
                      type="text"
                      disabled
                      className="w-full p-2 rounded bg-slate-800 text-slate-400 select-none"
                      value={window.location.href}
                    />
                    <Button
                      variant="outline"
                      className="h-full"
                      onClick={() => {
                        window.navigator.clipboard.writeText(
                          window.location.href
                        );
                        toast("URL Copied to your clipboard!");
                      }}
                    >
                      <Copy size={14} />
                    </Button>
                  </div>
                  <p className="text-center text-slate-400 text-xs">
                    Share this URL with your friends to collaborate.
                  </p>
                </DialogHeader>
              </DialogContent>
            </Dialog>
          </>
        )}
      </div>
    </div>
  );
}
