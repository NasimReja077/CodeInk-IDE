const fs = require("node:fs");
const path = require("node:path");
const chokidar = require("chokidar");

function ignored(relativePath) {
    const parts = relativePath.split(/[\\/]+/);
    return parts.some((part) =>
        part === "node_modules" ||
        part === ".env" ||
        part.startsWith(".env.") ||
        part.startsWith(".")
    );
}

function relativeFile(localDirectory, filePath) {
    const root = path.resolve(localDirectory);
    const absolute = path.resolve(filePath);
    const relative = path.relative(root, absolute);
    if (
        !relative ||
        relative === ".." ||
        relative.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relative)
    ) {
        return null;
    }
    return relative.split(path.sep).join("/");
}

function toBuffer(content) {
    if (Buffer.isBuffer(content)) return content;
    if (content?.buffer) return Buffer.from(content.buffer);
    return Buffer.from(content);
}

function createFileSyncService({ projectId, localDirectory, model }) {
    async function downloadFiles() {
        const files = await model.findByProject(projectId);
        let restored = 0;
        for (const file of files) {
            if (
                typeof file.path !== "string" ||
                file.path.startsWith("/") ||
                file.path.includes("..") ||
                ignored(file.path)
            ) {
                continue;
            }

            const destination = path.resolve(localDirectory, file.path);
            const root = path.resolve(localDirectory);
            if (
                destination !== root &&
                !destination.startsWith(root + path.sep)
            ) {
                continue;
            }

            fs.mkdirSync(path.dirname(destination), { recursive: true });
            fs.writeFileSync(destination, toBuffer(file.content));
            restored += 1;
        }
        return restored;
    }

    async function uploadFile(filePath) {
        const relative = relativeFile(localDirectory, filePath);
        if (!relative || ignored(relative)) return;
        await model.upsert(projectId, relative, fs.readFileSync(filePath));
    }

    async function deleteFile(filePath) {
        const relative = relativeFile(localDirectory, filePath);
        if (!relative || ignored(relative)) return;
        await model.delete(projectId, relative);
    }

    function startWatcher(ignoreInitial) {
        return chokidar.watch(localDirectory, {
            ignored: [
                /(^|[\/\\])\../,
                /node_modules/,
                /\.env/,
            ],
            persistent: true,
            ignoreInitial,
        }).on("all", async (event, filePath) => {
            try {
                if (event === "add" || event === "change") {
                    await uploadFile(filePath);
                }
                if (event === "unlink") {
                    await deleteFile(filePath);
                }
            } catch (err) {
                console.error(`Failed to sync ${filePath}:`, err.message);
            }
        });
    }

    return {
        downloadFiles,
        uploadFile,
        deleteFile,
        startWatcher,
    };
}

module.exports = {
    ignored,
    relativeFile,
    toBuffer,
    createFileSyncService,
};
