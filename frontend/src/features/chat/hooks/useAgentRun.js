import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import { streamAgent } from "../api/ai.api";
import { eventReceived, runFinished, runStarted } from "../store/chatSlice";

const WRITE_TOOLS = new Set([
  "write_file",
  "create_files",
  "createFiles",
  "edit_file",
  "editFile",
  "update_files",
  "updateFiles",
  "delete_file",
  "deleteFile",
  "move_file",
  "rename_file",
  "renameFile",
  "create_folder",
  "createFolder",
  "install_packages",
  "installPackages",
]);

export function useAgentRun() {
  const dispatch = useDispatch();
  const client = useQueryClient();
  const sandboxId = useSelector((s) => s.sandbox.id);
  const running = useSelector((s) => s.chat.running);
  const contextFiles = useSelector((s) => s.chat.contextFiles);
  const controller = useRef(null);

  useEffect(() => () => controller.current?.abort(), []);

  const refreshFiles = () => {
    if (!sandboxId) return;
    client.invalidateQueries({ queryKey: ["files", sandboxId] });
  };

  const send = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || running || !sandboxId) return;

    const contextPrefix =
      contextFiles.length > 0
        ? `Context files: ${contextFiles.map((f) => `@${f}`).join(", ")}\n\n`
        : "";

    dispatch(runStarted({ displayText: trimmed, contextFiles }));
    controller.current = new AbortController();
    const writes = new Set();

    try {
      await streamAgent({
        message: `${contextPrefix}${trimmed}`,
        sandboxId,
        signal: controller.current.signal,
        onEvent: (type, data) => {
          dispatch(eventReceived({ type, data }));
          if (type === "tool_start" && WRITE_TOOLS.has(data.name)) {
            writes.add(data.id);
          }
          if (type === "tool_end" && writes.has(data.id)) {
            refreshFiles();
          }
        },
      });
    } catch (err) {
      if (err.name !== "AbortError") {
        dispatch(
          eventReceived({
            type: "error",
            data: {
              code: err.code || "internal",
              message: err.message || "AI stream interrupted",
              canContinue: err.code === "rate_limited" || err.code === "model_unavailable",
            },
          })
        );
      }
    } finally {
      dispatch(runFinished());
      refreshFiles();
    }
  };

  const stop = () => controller.current?.abort();

  return { send, stop, running };
}
