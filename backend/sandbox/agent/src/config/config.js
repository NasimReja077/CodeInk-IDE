import path from "node:path";

// WORKSPACE_DIR only exists so the agent can be tested outside a pod.
export const ROOT = "/workspace";

export const CORS_ORIGINS = (process.env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

// Folders hidden from the file tree, search and downloads.
export const IGNORED_DIRS = new Set(["node_modules", ".git", "dist"]);
// Files hidden from the file tree (the template's dev server writes its output here).
export const HIDDEN_FILES = new Set([".vite.log"]);
export const LOG_FILE = path.join(ROOT, ".vite.log");

export const LIMITS = {
    maxFiles: 5000, // /list-files
    maxSearchResults: 50,
    maxTerminals: 3,
    readBytes: 1_000_000,
    writeBytes: 1_000_000,
};
