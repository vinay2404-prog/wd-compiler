import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type LanguageType = "html" | "css" | "javascript";
export type WorkbenchLayout =
  | "vscode-split"
  | "codepen-columns"
  | "vertical-split"
  | "preview-only";
export type ViewportPreset = "desktop" | "tablet" | "mobile";
export type SidebarTab = "explorer" | "cdn" | "settings";

export interface ConsoleLogItem {
  id: string;
  level: "log" | "warn" | "error" | "info";
  message: string;
  timestamp: string;
}

export interface CompilerSliceStateType {
  fullCode: {
    html: string;
    css: string;
    javascript: string;
  };
  currentLanguage: LanguageType;
  isOwner: boolean;
  layout: WorkbenchLayout;
  viewport: ViewportPreset;
  fontSize: number;
  autoRun: boolean;
  showSidebar: boolean;
  showConsole: boolean;
  activeSidebarTab: SidebarTab;
  externalCdns: string[];
  consoleLogs: ConsoleLogItem[];
  cursorPosition: { line: number; col: number };
  runNonce: number;
}

const DEFAULT_CODE = {
  html: `<div class="card">
  <span class="badge">VSCode + CodePen</span>
  <h1>Web Dev Compiler</h1>
  <p>Edit HTML, CSS, and JavaScript live with console output.</p>
  <div class="input-row">
    <input type="text" id="taskInput" placeholder="Add a quick task..." />
    <button onclick="addTask()">Add</button>
  </div>
  <ul id="taskList"></ul>
</div>`,
  css: `* {
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  margin: 0;
  background: linear-gradient(135deg, #0f172a, #1e293b);
  color: #f8fafc;
}

.card {
  width: min(420px, 92vw);
  padding: 24px;
  border-radius: 14px;
  background: rgba(30, 41, 59, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.2);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
}

.badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  background: #007acc33;
  color: #38bdf8;
}

h1 {
  margin: 10px 0 6px;
  font-size: 22px;
}

p {
  margin: 0 0 16px;
  color: #94a3b8;
  font-size: 13px;
}

.input-row {
  display: flex;
  gap: 8px;
}

input {
  flex: 1;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #0f172a;
  color: #f8fafc;
}

button {
  padding: 8px 14px;
  border: none;
  border-radius: 8px;
  background: #0284c7;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

ul {
  list-style: none;
  padding: 0;
  margin: 14px 0 0;
  display: grid;
  gap: 6px;
}

li {
  padding: 8px 10px;
  border-radius: 6px;
  background: #0f172a;
  font-size: 13px;
  cursor: pointer;
}`,
  javascript: `console.log("Workbench ready!");

function addTask() {
  const input = document.getElementById("taskInput");
  const list = document.getElementById("taskList");
  const value = input.value.trim();
  if (!value) return;

  const item = document.createElement("li");
  item.textContent = value;
  item.title = "Click to remove";
  item.addEventListener("click", () => {
    list.removeChild(item);
    console.log("Removed task:", value);
  });

  list.appendChild(item);
  input.value = "";
  console.log("Added task:", value);
}`,
};

const initialState: CompilerSliceStateType = {
  fullCode: DEFAULT_CODE,
  currentLanguage: "html",
  isOwner: false,
  layout: "vscode-split",
  viewport: "desktop",
  fontSize: 13,
  autoRun: true,
  showSidebar: true,
  showConsole: true,
  activeSidebarTab: "explorer",
  externalCdns: [],
  consoleLogs: [],
  cursorPosition: { line: 1, col: 1 },
  runNonce: 0,
};

const compilerSlice = createSlice({
  name: "compilerSlice",
  initialState,
  reducers: {
    updateCurrentLanguage: (state, action: PayloadAction<LanguageType>) => {
      state.currentLanguage = action.payload;
    },
    updateCodeValue: (
      state,
      action: PayloadAction<string | { language: LanguageType; value: string }>
    ) => {
      if (typeof action.payload === "string") {
        state.fullCode[state.currentLanguage] = action.payload;
      } else {
        state.fullCode[action.payload.language] = action.payload.value;
      }
    },
    updateIsOwner: (state, action: PayloadAction<boolean>) => {
      state.isOwner = action.payload;
    },
    updateFullCode: (
      state,
      action: PayloadAction<CompilerSliceStateType["fullCode"]>
    ) => {
      state.fullCode = action.payload;
    },
    resetDefaultCode: (state) => {
      state.fullCode = DEFAULT_CODE;
      state.externalCdns = [];
    },
    loadTemplate: (
      state,
      action: PayloadAction<{
        code: CompilerSliceStateType["fullCode"];
        cdns: string[];
      }>
    ) => {
      state.fullCode = action.payload.code;
      state.externalCdns = action.payload.cdns;
      state.consoleLogs = [];
    },
    setLayout: (state, action: PayloadAction<WorkbenchLayout>) => {
      state.layout = action.payload;
    },
    setViewport: (state, action: PayloadAction<ViewportPreset>) => {
      state.viewport = action.payload;
    },
    setFontSize: (state, action: PayloadAction<number>) => {
      state.fontSize = action.payload;
    },
    setAutoRun: (state, action: PayloadAction<boolean>) => {
      state.autoRun = action.payload;
    },
    toggleSidebar: (state, action: PayloadAction<boolean | undefined>) => {
      state.showSidebar =
        action.payload !== undefined ? action.payload : !state.showSidebar;
    },
    toggleConsole: (state, action: PayloadAction<boolean | undefined>) => {
      state.showConsole =
        action.payload !== undefined ? action.payload : !state.showConsole;
    },
    setActiveSidebarTab: (state, action: PayloadAction<SidebarTab>) => {
      if (state.activeSidebarTab === action.payload && state.showSidebar) {
        state.showSidebar = false;
      } else {
        state.activeSidebarTab = action.payload;
        state.showSidebar = true;
      }
    },
    toggleExternalCdn: (state, action: PayloadAction<string>) => {
      const url = action.payload.trim();
      if (!url) return;
      if (state.externalCdns.includes(url)) {
        state.externalCdns = state.externalCdns.filter((c) => c !== url);
      } else {
        state.externalCdns.push(url);
      }
    },
    addConsoleLog: (state, action: PayloadAction<ConsoleLogItem>) => {
      state.consoleLogs.push(action.payload);
      if (state.consoleLogs.length > 200) {
        state.consoleLogs.shift();
      }
    },
    clearConsoleLogs: (state) => {
      state.consoleLogs = [];
    },
    setCursorPosition: (
      state,
      action: PayloadAction<{ line: number; col: number }>
    ) => {
      state.cursorPosition = action.payload;
    },
    triggerRun: (state) => {
      state.runNonce += 1;
    },
  },
});

export default compilerSlice.reducer;
export const {
  updateCurrentLanguage,
  updateCodeValue,
  updateFullCode,
  updateIsOwner,
  resetDefaultCode,
  loadTemplate,
  setLayout,
  setViewport,
  setFontSize,
  setAutoRun,
  toggleSidebar,
  toggleConsole,
  setActiveSidebarTab,
  toggleExternalCdn,
  addConsoleLog,
  clearConsoleLogs,
  setCursorPosition,
  triggerRun,
} = compilerSlice.actions;
