import Editor, { OnMount } from "@monaco-editor/react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  LanguageType,
  setCursorPosition,
  updateCodeValue,
} from "@/redux/slices/compilerSlice";
import Loader from "./Loader/Loader";

interface CodeEditorProps {
  language?: LanguageType;
}

const FILE_PATHS: Record<LanguageType, string> = {
  html: "index.html",
  css: "style.css",
  javascript: "script.js",
};

export default function CodeEditor({ language }: CodeEditorProps) {
  const dispatch = useDispatch();
  const { currentLanguage, fullCode, fontSize, layout } = useSelector(
    (state: RootState) => state.compilerSlice
  );

  const activeLanguage = language ?? currentLanguage;

  const handleMount: OnMount = (editor) => {
    editor.onDidChangeCursorPosition((e) => {
      dispatch(
        setCursorPosition({
          line: e.position.lineNumber,
          col: e.position.column,
        })
      );
    });
  };

  return (
    <div className="h-full w-full overflow-hidden bg-[#1e1e1e]">
      <Editor
        height="100%"
        width="100%"
        theme="vs-dark"
        path={FILE_PATHS[activeLanguage]}
        language={activeLanguage}
        value={fullCode[activeLanguage]}
        onChange={(value) =>
          dispatch(
            updateCodeValue({
              language: activeLanguage,
              value: value ?? "",
            })
          )
        }
        onMount={handleMount}
        loading={
          <div className="h-full w-full flex items-center justify-center bg-[#1e1e1e]">
            <Loader />
          </div>
        }
        options={{
          fontSize,
          fontFamily:
            "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          automaticLayout: true,
          minimap: { enabled: layout !== "codepen-columns" },
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 2,
          smoothScrolling: true,
          cursorBlinking: "smooth",
          bracketPairColorization: { enabled: true },
          padding: { top: 10 },
        }}
      />
    </div>
  );
}
