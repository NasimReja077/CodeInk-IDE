import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  messages: [],
  todos: [],
  status: null,
  running: false,
  contextFiles: [],
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    runStarted: {
      reducer: (state, { payload }) => {
        state.messages.push(
          {
            id: payload.userId,
            role: "user",
            text: payload.displayText,
            contextFiles: payload.contextFiles,
            steps: [],
            createdAt: Date.now(),
          },
          {
            id: payload.replyId,
            role: "assistant",
            text: "",
            steps: [],
            createdAt: Date.now(),
          }
        );
        state.todos = [];
        state.status = "Working...";
        state.running = true;
      },
      prepare: ({ displayText, contextFiles = [] }) => ({
        payload: {
          displayText,
          contextFiles,
          userId: nanoid(),
          replyId: nanoid(),
        },
      }),
    },
    eventReceived: (state, { payload: { type, data } }) => {
      const reply = state.messages.at(-1);
      if (!reply) return;
      if (type === "status") state.status = data?.message ?? "Working...";
      if (type === "token" && data?.text) reply.text += data.text;
      if (type === "todos" && Array.isArray(data?.todos)) state.todos = data.todos;
      if (type === "tool_start") {
        reply.steps.push({
          id: data.id,
          name: data.name,
          input: data.input ?? {},
          state: "running",
          startedAt: Date.now(),
        });
      }
      if (type === "tool_end") {
        const step = reply.steps.find((s) => s.id === data.id);
        if (step) {
          step.state = data.ok ? "ok" : "failed";
          step.summary = data.summary ?? "";
          step.durationMs = Date.now() - (step.startedAt || Date.now());
        }
      }
      if (type === "error") {
        reply.error = data?.message || "Agent execution error";
        reply.errorCode = data?.code || "internal";
        reply.canContinue = Boolean(data?.canContinue);
      }
    },
    runFinished: (state) => {
      state.running = false;
      state.status = null;
    },
    clearChat: (state) => {
      state.messages = [];
      state.todos = [];
      state.status = null;
      state.running = false;
    },
    addContextFile: (state, { payload }) => {
      if (payload && !state.contextFiles.includes(payload)) {
        state.contextFiles.push(payload);
      }
    },
    removeContextFile: (state, { payload }) => {
      state.contextFiles = state.contextFiles.filter((f) => f !== payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase("sandbox/sandboxClosed", () => initialState);
  },
});

export const {
  runStarted,
  eventReceived,
  runFinished,
  clearChat,
  addContextFile,
  removeContextFile,
} = chatSlice.actions;

export default chatSlice.reducer;
