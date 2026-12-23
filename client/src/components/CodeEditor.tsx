import React from "react";
import CodeMirror from "@uiw/react-codemirror";
import { tags as t } from "@lezer/highlight";
import { draculaInit } from "@uiw/codemirror-theme-dracula";
import { loadLanguage } from "@uiw/codemirror-extensions-langs";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  LanguageType,
  setCursorPosition,
  updateCodeValue,
} from "@/redux/slices/compilerSlice";

interface CodeEditorProps {
  language?: LanguageType;
}

export default function CodeEditor({ language }: CodeEditorProps) {
  const dispatch = useDispatch();
  const currentLanguage = useSelector(
    (state: RootState) => state.compilerSlice.currentLanguage
  );
  const fullCode = useSelector(
    (state: RootState) => state.compilerSlice.fullCode
  );
  const fontSize = useSelector(
    (state: RootState) => state.compilerSlice.fontSize
  );

  const activeLanguage = language ?? currentLanguage;

  const onChange = React.useCallback(
    (value: string) => {
      dispatch(updateCodeValue({ language: activeLanguage, value }));
    },
    [dispatch, activeLanguage]
  );

  return (
    <div className="h-full w-full overflow-hidden bg-[#282a36]">
      <CodeMirror
        value={fullCode[activeLanguage]}
        height="100%"
        style={{ height: "100%", fontSize: `${fontSize}px` }}
        className="code-editor h-full [&>.cm-editor]:h-full"
        extensions={[loadLanguage(activeLanguage)!]}
        onChange={onChange}
        onUpdate={(viewUpdate) => {
          if (viewUpdate.selectionSet) {
            const pos = viewUpdate.state.selection.main.head;
            const line = viewUpdate.state.doc.lineAt(pos);
            dispatch(
              setCursorPosition({
                line: line.number,
                col: pos - line.from + 1,
              })
            );
          }
        }}
        theme={draculaInit({
          settings: {
            caret: "#c6c6c6",
            fontFamily:
              "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          },
          styles: [{ tag: t.comment, color: "#6272a4" }],
        })}
      />
    </div>
  );
}
