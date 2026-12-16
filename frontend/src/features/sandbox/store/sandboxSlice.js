import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  id: null,
  projectId: null,
  projectTitle: "",
  previewUrl: "",
  agentUrl: "",
  agentToken: "",
  running: false,
  phase: null,
  ready: false,
};

const sandboxSlice = createSlice({
  name: "sandbox",
  initialState,
  reducers: {
    sandboxOpened: (state, { payload }) => ({
      ...state,
      id: payload.sandboxId ?? null,
      projectId: payload.projectId ?? state.projectId,
      projectTitle: payload.projectTitle ?? state.projectTitle,
      previewUrl:
        payload.previewUrl ??
        (payload.sandboxId
          ? `/api/sandbox/preview/${encodeURIComponent(payload.sandboxId)}/`
          : ""),
      agentUrl: payload.agentUrl ?? "",
      agentToken: payload.agentToken ?? state.agentToken,
      running: Boolean(payload.sandboxId),
      phase: payload.phase ?? (payload.sandboxId ? "Running" : null),
      ready: payload.ready ?? Boolean(payload.sandboxId),
    }),
    sandboxStatusUpdated: (state, { payload }) => {
      state.running = Boolean(payload.running);
      if (payload.sandboxId) {
        state.id = payload.sandboxId;
        if (!state.previewUrl) {
          state.previewUrl = `/api/sandbox/preview/${encodeURIComponent(payload.sandboxId)}/`;
        }
      }
      if ("phase" in payload) state.phase = payload.phase;
      if ("ready" in payload) state.ready = Boolean(payload.ready);
      if (payload.running === false) {
        state.id = null;
        state.ready = false;
        state.phase = "Stopped";
      }
    },
    sandboxClosed: () => initialState,
  },
});

export const { sandboxOpened, sandboxStatusUpdated, sandboxClosed } =
  sandboxSlice.actions;

export default sandboxSlice.reducer;
