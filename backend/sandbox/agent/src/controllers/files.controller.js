import * as files from "../services/files.service.js";

export async function listFiles(req, res) {
    const result = await files.listFiles();
    res.json({ message: "Files listed successfully", ...result });
}

export async function readFiles(req, res) {
    res.json({
        message: "File contents",
        files: await files.readFiles(req.query.files),
    });
}

export async function updateFiles(req, res) {
    res.json({
        message: "File update results",
        results: await files.writeMany(req.body.updates, { failIfExists: false }),
    });
}

export async function createFiles(req, res) {
    const results = await files.writeMany(req.body.files, { failIfExists: true });
    res.status(results.every((result) => !result.ok) ? 409 : 200).json({
        message: "File creation results",
        results,
    });
}

export async function editFile(req, res) {
    res.json({ message: await files.editFile(req.body) });
}

export async function createFolder(req, res) {
    res.status(201).json({ message: await files.createFolder(req.body.path) });
}

export async function deleteFile(req, res) {
    res.json({ message: await files.deleteFile(req.body.file) });
}

export async function renameFile(req, res) {
    res.json({ message: await files.renameFile(req.body.from, req.body.to) });
}

export async function searchFiles(req, res) {
    res.json({ matches: await files.searchFiles(req.query.q) });
}

export async function devLogs(req, res) {
    res.json(await files.readDevLogs(req.query.lines));
}

export async function installPackages(req, res) {
    res.json(await files.installPackages(req.body.packages));
}

export async function checkProject(req, res) {
    res.json(await files.checkProject(req.body.script));
}

export function downloadProject(req, res) {
    res.attachment("project.zip");
    const archive = files.createDownloadArchive();
    archive.on("error", (err) => res.destroy(err));
    archive.pipe(res);
    archive.finalize();
}
