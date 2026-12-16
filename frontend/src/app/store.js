import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/store/auth.slice.js";
import uiReducer from "./ui.slice.js";
import sandboxReducer from "../features/sandbox/store/sandboxSlice.js";
import chatReducer from "../features/chat/store/chatSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    sandbox: sandboxReducer,
    chat: chatReducer,
  },
  middleware: (getDefault) => getDefault({ serializableCheck: false }),
});
