import axios from "axios";
import { tool } from "langchain";
import * as z from "zod";
import { env } from "../config/env.js";

const MAX_FILE_CHARS = 12_000;
const PACKAGE_NAME = /^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*(@[\w.^~<>=*-]+)?$/i;

export function getSandboxAgentUrl(sandboxId) {
    const configuredUrl = process.env.SANDBOX_AGENT_URL?.trim();
    if (configuredUrl) {
        let url;
        try {
            url = new URL(configuredUrl);
        } catch {
            throw new Error("SANDBOX_AGENT_URL must be a valid HTTP or HTTPS URL.");
        }
        if (url.protocol !== "http:" && url.protocol !== "https:") {
            throw new Error("SANDBOX_AGENT_URL must be a valid HTTP or HTTPS URL.");
        }
        return configuredUrl.replace(/\/+$/, "");
    }

    const id =
        typeof sandboxId === "string"
            ? sandboxId.trim()
            : process.env.SANDBOX_ID?.trim();
    if (!id) {
        throw new Error("Set SANDBOX_AGENT_URL or provide a projectId/SANDBOX_ID before using sandbox tools.");
    }
    if (id.length > 48 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(id)) {
        throw new Error("projectId must be a valid Kubernetes service identifier.");
    }
    return env.sandboxAgentUrlTemplate.replace("{id}", id).replace(/\/+$/, "");
}

function sandboxClient(config) {
    const context = config?.context ?? {};
    const sandboxId = context.sandboxId ?? context.projectId ?? process.env.SANDBOX_ID;
    return axios.create({
        baseURL: getSandboxAgentUrl(sandboxId),
        timeout: 30_000,
        headers: context.agentToken ? { Authorization: `Bearer ${context.agentToken}` } : {},
    });
}

function guarded(fn) {
    return async (input, config) => {
        try {
            const output = await fn(input, sandboxClient(config));
            return typeof output === "string" ? output : JSON.stringify(output);
        } catch (err) {
            const detail =
                err?.response?.data?.error?.message ??
                err?.response?.data?.message ??
                err?.message ??
                "unknown error";
            return `ERROR: ${detail}`;
        }
    };
}

export const listFiles = tool(
    guarded(async (_input, http) => {
        const { data } = await http.get("/list-files");
        return data.files;
    }),
    {
        name: "list_files",
        description: "List every file in the project.",
        schema: z.object({}),
    }
);

export const readFiles = tool(
    guarded(async ({ files }, http) => {
        const { data } = await http.get("/read-files", {
            params: { files: files.join(",") },
        });
        return { files: data.files };
    }),
    {
        name: "read_files",
        description: "Read up to 5 files.",
        schema: z.object({
            files: z.array(z.string()).min(1).max(5),
        }),
    }
);

export const updateFiles = tool(
    guarded(async ({ files }, http) => {
        const { data } = await http.patch("/update-files", { updates: files });
        return data.results;
    }),
    {
        name: "update_files",
        description: "Create or overwrite multiple project files.",
        schema: z.object({
            files: z.array(z.object({
                file: z.string(),
                content: z.string(),
            })).min(1),
        }),
    }
);

export const writeFile = tool(
    guarded(async ({ file, content }, http) => {
        if (content.length > MAX_FILE_CHARS) {
            return `ERROR: ${file} is ${content.length} characters, the limit is ${MAX_FILE_CHARS}.`;
        }
        const { data } = await http.patch("/update-files", {
            updates: [{ file, content }],
        });
        return data.results;
    }),
    {
        name: "write_file",
        description: "Create a new file or overwrite one existing file.",
        schema: z.object({ file: z.string(), content: z.string() }),
    }
);

export const editFile = tool(
    guarded(async ({ file, old_string, new_string }, http) => {
        const { data } = await http.post("/edit-file", { file, old_string, new_string });
        return data.message;
    }),
    {
        name: "edit_file",
        description: "Replace one exact, unique snippet.",
        schema: z.object({
            file: z.string(),
            old_string: z.string().min(1),
            new_string: z.string(),
        }),
    }
);

export const deleteFile = tool(
    guarded(async ({ file }, http) => {
        const { data } = await http.delete("/files", { data: { file } });
        return data.message;
    }),
    {
        name: "delete_file",
        description: "Delete a file or folder.",
        schema: z.object({ file: z.string() }),
    }
);

export const moveFile = tool(
    guarded(async ({ from, to }, http) => {
        const { data } = await http.post("/rename", { from, to });
        return data.message;
    }),
    {
        name: "move_file",
        description: "Rename or move a file or folder.",
        schema: z.object({ from: z.string(), to: z.string() }),
    }
);

export const searchInFiles = tool(
    guarded(async ({ query }, http) => {
        const { data } = await http.get("/search", { params: { q: query } });
        return data.matches.length
            ? data.matches.map((item) => `${item.file}:${item.line}: ${item.text}`).join("\n")
            : "No matches.";
    }),
    {
        name: "search_in_files",
        description: "Search for text in project files.",
        schema: z.object({ query: z.string().min(2).max(200) }),
    }
);

export const installPackages = tool(
    guarded(async ({ packages }, http) => {
        const bad = packages.filter((item) => !PACKAGE_NAME.test(item));
        if (bad.length) return `ERROR: invalid package name(s): ${bad.join(", ")}`;
        const { data } = await http.post("/install", { packages }, { timeout: 200_000 });
        return data.message;
    }),
    {
        name: "install_packages",
        description: "Install npm packages in the project.",
        schema: z.object({ packages: z.array(z.string()).min(1).max(8) }),
    }
);

export const getDevServerLogs = tool(
    guarded(async (_input, http) => {
        const { data } = await http.get("/dev-logs", { params: { lines: 80 } });
        if (!data.configured) return "Dev server logs are not available in this sandbox.";
        return data.logs.trim() || "No output yet.";
    }),
    {
        name: "get_dev_server_logs",
        description: "Read the latest Vite dev server output.",
        schema: z.object({}),
    }
);

export const checkProject = tool(
    guarded(async ({ script }, http) => {
        const { data } = await http.post("/check", { script }, { timeout: 150_000 });
        return `${data.ok ? "PASSED" : "FAILED"}${data.skipped ? " (skipped)" : ""}\n${data.output}`;
    }),
    {
        name: "check_project",
        description: "Run the project build or lint script.",
        schema: z.object({ script: z.enum(["build", "lint"]).default("build") }),
    }
);

export const sandboxTools = [
    listFiles,
    readFiles,
    writeFile,
    editFile,
    deleteFile,
    moveFile,
    searchInFiles,
    installPackages,
    getDevServerLogs,
    checkProject,
];
