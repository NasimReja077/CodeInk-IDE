import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  leftSidebarOpen: true,
  rightChatOpen: true,
  terminalOpen: true,
  workspaceView: "split", // "code" | "preview" | "split"
  wordWrap: false,
  openFiles: [],
  activeFile: null,
  dirtyFiles: {}, // { [path]: unsavedContent }
  cursorPos: { line: 1, col: 1 },
  bottomTab: "terminal", // "terminal" | "logs" | "checks" | "packages"
  logsSplit: true,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleLeftSidebar: (state) => {
      state.leftSidebarOpen = !state.leftSidebarOpen;
    },
    setLeftSidebarOpen: (state, { payload }) => {
      state.leftSidebarOpen = Boolean(payload);
    },
    toggleRightChat: (state) => {
      state.rightChatOpen = !state.rightChatOpen;
    },
    setRightChatOpen: (state, { payload }) => {
      state.rightChatOpen = Boolean(payload);
    },
    toggleTerminal: (state) => {
      state.terminalOpen = !state.terminalOpen;
    },
    setTerminalOpen: (state, { payload }) => {
      state.terminalOpen = Boolean(payload);
    },
    setWorkspaceView: (state, { payload }) => {
      state.workspaceView = payload;
    },
    toggleWordWrap: (state) => {
      state.wordWrap = !state.wordWrap;
    },
    openFileTab: (state, { payload }) => {
      if (!payload) return;
      if (!state.openFiles.includes(payload)) {
        state.openFiles.push(payload);
      }
      state.activeFile = payload;
      if (state.workspaceView === "preview") {
        state.workspaceView = "split";
      }
    },
    closeFileTab: (state, { payload }) => {
      const idx = state.openFiles.indexOf(payload);
      if (idx === -1) return;
      state.openFiles.splice(idx, 1);
      delete state.dirtyFiles[payload];
      if (state.activeFile === payload) {
        state.activeFile =
          state.openFiles[idx] ?? state.openFiles[idx - 1] ?? null;
      }
    },
    setActiveFile: (state, { payload }) => {
      state.activeFile = payload;
    },
    renameOpenFileTab: (state, { payload: { from, to } }) => {
      state.openFiles = state.openFiles.map((f) => (f === from ? to : f));
      if (state.activeFile === from) state.activeFile = to;
      if (from in state.dirtyFiles) {
        state.dirtyFiles[to] = state.dirtyFiles[from];
        delete state.dirtyFiles[from];
      }
    },
    removeDeletedPathTabs: (state, { payload: targetPath }) => {
      state.openFiles = state.openFiles.filter(
        (f) => f !== targetPath && !f.startsWith(`${targetPath}/`)
      );
      Object.keys(state.dirtyFiles).forEach((key) => {
        if (key === targetPath || key.startsWith(`${targetPath}/`)) {
          delete state.dirtyFiles[key];
        }
      });
      if (
        state.activeFile &&
        (state.activeFile === targetPath ||
          state.activeFile.startsWith(`${targetPath}/`))
      ) {
        state.activeFile = state.openFiles[0] ?? null;
      }
    },
    setFileDirty: (state, { payload: { path, content } }) => {
      state.dirtyFiles[path] = content;
    },
    clearFileDirty: (state, { payload: path }) => {
      delete state.dirtyFiles[path];
    },
    setCursorPos: (state, { payload }) => {
      state.cursorPos = payload;
    },
    setBottomTab: (state, { payload }) => {
      state.bottomTab = payload;
      if (!state.terminalOpen) state.terminalOpen = true;
    },
    toggleLogsSplit: (state) => {
      state.logsSplit = !state.logsSplit;
    },
    resetWorkspaceUi: () => initialState,
  },
  extraReducers: (builder) => {
    builder.addCase("sandbox/sandboxClosed", () => initialState);
  },
});

export const {
  toggleLeftSidebar,
  setLeftSidebarOpen,
  toggleRightChat,
  setRightChatOpen,
  toggleTerminal,
  setTerminalOpen,
  setWorkspaceView,
  toggleWordWrap,
  openFileTab,
  closeFileTab,
  setActiveFile,
  renameOpenFileTab,
  removeDeletedPathTabs,
  setFileDirty,
  clearFileDirty,
  setCursorPos,
  setBottomTab,
  toggleLogsSplit,
  resetWorkspaceUi,
} = uiSlice.actions;

export default uiSlice.reducer;
