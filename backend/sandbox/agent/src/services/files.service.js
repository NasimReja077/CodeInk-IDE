import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { ZipArchive } from "archiver";
import {
    ROOT,
    LIMITS,
    IGNORED_DIRS,
    HIDDEN_FILES,
    LOG_FILE,
} from "../config/config.js";
import { resolveSafe, toRel, stripAnsi } from "./fsSafe.js";
import { HttpError } from "../utils/errors.js";

const posix = (value) => value.split(path.sep).join("/");

async function exists(abs) {
    try {
        await fs.promises.lstat(abs);
        return true;
    } catch {
        return false;
    }
}

async function walk(dir, output = { files: [], folders: [] }) {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
        if (output.files.length >= LIMITS.maxFiles) break;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (IGNORED_DIRS.has(entry.name)) continue;
            output.folders.push(posix(path.relative(ROOT, full)));
            await walk(full, output);
        } else if (entry.isFile() && !HIDDEN_FILES.has(entry.name)) {
            output.files.push(posix(path.relative(ROOT, full)));
        }
    }
    return output;
}

export async function listFiles() {
    return walk(ROOT);
}

export async function readFiles(rawFiles) {
    const files = rawFiles.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 20);
    return Promise.all(files.map(async (file) => {
        try {
            const abs = await resolveSafe(file);
            const stat = await fs.promises.stat(abs);
            if (!stat.isFile()) return { [toRel(abs)]: "Error reading file: not a file" };
            if (stat.size > LIMITS.readBytes) {
                return { [toRel(abs)]: `Error reading file: larger than ${LIMITS.readBytes} bytes` };
            }
            return { [toRel(abs)]: await fs.promises.readFile(abs, "utf-8") };
        } catch (err) {
            return {
                ["/" + file.replace(/^\/+/, "")]:
                    `Error reading file: ${err.code === "ENOENT" ? "file not found" : err.message}`,
            };
        }
    }));
}

export async function writeMany(entries, { failIfExists }) {
    return Promise.all(entries.map(async ({ file, content }) => {
        try {
            const abs = await resolveSafe(file, { write: true });
            await fs.promises.mkdir(path.dirname(abs), { recursive: true });
            await fs.promises.writeFile(abs, content, {
                encoding: "utf-8",
                flag: failIfExists ? "wx" : "w",
            });
            return {
                file: toRel(abs),
                ok: true,
                message: failIfExists ? "File created successfully" : "File updated successfully",
            };
        } catch (err) {
            const message = err.code === "EEXIST" ? "File already exists" : err.message;
            return { file, ok: false, message: `Error writing file: ${message}` };
        }
    }));
}

export async function editFile({ file, old_string, new_string }) {
    const abs = await resolveSafe(file, { write: true });
    let current;
    try {
        current = await fs.promises.readFile(abs, "utf-8");
    } catch (err) {
        throw new HttpError(
            err.code === "ENOENT" ? 404 : 400,
            err.code === "ENOENT" ? "File not found" : err.message
        );
    }

    const count = current.split(old_string).length - 1;
    if (count === 0) throw new HttpError(422, "old_string was not found");
    if (count > 1) throw new HttpError(422, `old_string matches ${count} places`);

    await fs.promises.writeFile(abs, current.replace(old_string, () => new_string), "utf-8");
    return `Edited ${toRel(abs)}`;
}

export async function createFolder(folder) {
    const abs = await resolveSafe(folder, { write: true });
    if (await exists(abs)) throw new HttpError(409, "Already exists");
    await fs.promises.mkdir(abs, { recursive: true });
    return `Created folder ${toRel(abs)}`;
}

export async function deleteFile(file) {
    const abs = await resolveSafe(file, { write: true });
    if (!(await exists(abs))) throw new HttpError(404, "File not found");
    await fs.promises.rm(abs, { recursive: true });
    return `Deleted ${toRel(abs)}`;
}

export async function renameFile(from, to) {
    const absFrom = await resolveSafe(from, { write: true });
    const absTo = await resolveSafe(to, { write: true });
    if (!(await exists(absFrom))) throw new HttpError(404, "Source not found");
    if (await exists(absTo)) throw new HttpError(409, "Destination already exists");
    if (absTo.startsWith(absFrom + path.sep)) {
        throw new HttpError(400, "Cannot move a folder into itself");
    }
    await fs.promises.mkdir(path.dirname(absTo), { recursive: true });
    await fs.promises.rename(absFrom, absTo);
    return `Moved ${toRel(absFrom)} to ${toRel(absTo)}`;
}

export async function searchFiles(query) {
    const needle = query.toLowerCase();
    const { files } = await walk(ROOT);
    const matches = [];
    for (const relative of files) {
        if (matches.length >= LIMITS.maxSearchResults) break;
        const abs = path.join(ROOT, relative);
        try {
            const stat = await fs.promises.stat(abs);
            if (stat.size > LIMITS.readBytes) continue;
            const text = await fs.promises.readFile(abs, "utf-8");
            if (text.slice(0, 1000).includes("\0")) continue;
            const lines = text.split("\n");
            for (let index = 0; index < lines.length && matches.length < LIMITS.maxSearchResults; index++) {
                if (lines[index].toLowerCase().includes(needle)) {
                    matches.push({
                        file: "/" + relative,
                        line: index + 1,
                        text: lines[index].trim().slice(0, 200),
                    });
                }
            }
        } catch {
            // Skip unreadable files.
        }
    }
    return matches;
}

export async function readDevLogs(lines) {
    let handle;
    try {
        handle = await fs.promises.open(LOG_FILE, "r");
        const { size } = await handle.stat();
        const length = Math.min(size, 64 * 1024);
        const buffer = Buffer.alloc(length);
        await handle.read(buffer, 0, length, size - length);
        return {
            configured: true,
            logs: stripAnsi(buffer.toString("utf-8")).split("\n").slice(-lines).join("\n"),
        };
    } catch (err) {
        if (err.code === "ENOENT") return { configured: false, logs: "" };
        throw err;
    } finally {
        await handle?.close();
    }
}

let installing = false;

export async function installPackages(packages) {
    if (installing) throw new HttpError(409, "Another install is already running");
    installing = true;
    try {
        const output = await runCommand("npm", [
            "install",
            ...packages,
            "--no-audit",
            "--no-fund",
            "--ignore-scripts",
        ], 180_000);
        return {
            message: `Installed ${packages.join(", ")}`,
            output: stripAnsi(output.buffer).slice(-800),
        };
    } finally {
        installing = false;
    }
}

export async function checkProject(script) {
    const output = await runCommand("npm", ["run", script], 150_000);
    return { ok: output.code === 0, output: stripAnsi(output.buffer) };
}

function runCommand(command, args, timeoutMs) {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, {
            cwd: ROOT,
            env: { ...process.env, CI: "1", AGENT_TOKEN: undefined },
        });
        let buffer = "";
        const collect = (data) => {
            buffer = (buffer + data.toString()).slice(-12_000);
        };
        child.stdout.on("data", collect);
        child.stderr.on("data", collect);
        const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
        child.on("error", (err) => {
            clearTimeout(timer);
            reject(new HttpError(500, `Could not run ${command}: ${err.message}`));
        });
        child.on("close", (code) => {
            clearTimeout(timer);
            if (command === "npm" && args[0] === "install" && code !== 0) {
                reject(new HttpError(422, `npm install failed: ${stripAnsi(buffer).slice(-1200)}`));
            } else {
                resolve({ code, buffer });
            }
        });
    });
}

export function createDownloadArchive() {
    const archive = new ZipArchive({ zlib: { level: 6 } });
    archive.glob("**/*", {
        cwd: ROOT,
        dot: true,
        ignore: ["node_modules/**", ".git/**", "dist/**", ".vite.log"],
    });
    return archive;
}
