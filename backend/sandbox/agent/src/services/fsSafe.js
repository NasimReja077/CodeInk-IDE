import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../config/config.js";
import { HttpError } from "../utils/errors.js";

let realRootPromise;
const realRoot = () => (realRootPromise ??= fs.promises.realpath(ROOT).catch(() => ROOT));

const inside = (base, target) => target === base || target.startsWith(base + path.sep);

/** Walks up to the closest ancestor that exists, so we can resolve symlinks for paths that do not exist yet. */
async function realpathOfNearestParent(abs) {
    let current = abs;
    for (;;) {
        try {
            const real = await fs.promises.realpath(current);
            return path.join(real, path.relative(current, abs));
        } catch (err) {
            if (err.code !== "ENOENT" && err.code !== "ENOTDIR") throw err;
            const parent = path.dirname(current);
            if (parent === current) return abs;
            current = parent;
        }
    }
}

/**
 * Turns a user supplied relative path into an absolute path inside the workspace.
 * Rejects "../" escapes, absolute tricks, null bytes and symlinks that point outside.
 */
export async function resolveSafe(rel, { write = false, allowRoot = false } = {}) {
    if (typeof rel !== "string" || !rel.trim() || rel.includes("\0")) throw new HttpError(400, "Invalid path");

    const cleaned = rel.replace(/\\/g, "/").replace(/^\/+/, "");
    const abs = path.resolve(ROOT, cleaned);

    if (!inside(ROOT, abs)) throw new HttpError(400, "Path is outside the project");
    if (abs === ROOT && !allowRoot) throw new HttpError(400, "Path must point to a file or folder inside the project");

    const segments = path.relative(ROOT, abs).split(path.sep);
    if (segments.includes(".git")) throw new HttpError(403, ".git is not accessible");
    if (write && segments.includes("node_modules")) throw new HttpError(403, "node_modules is managed by npm, use install_packages instead");

    if (!inside(await realRoot(), await realpathOfNearestParent(abs))) {
        throw new HttpError(400, "Path resolves outside the project");
    }
    return abs;
}

/** Display form used in API responses: "/src/App.jsx". */
export const toRel = (abs) => "/" + path.relative(ROOT, abs).split(path.sep).join("/");

export const stripAnsi = (s) => String(s ?? "").replace(/\u001b\[[0-9;?]*[ -/]*[@-~]/g, "");