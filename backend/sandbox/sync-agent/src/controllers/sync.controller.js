const { MongoClient } = require("mongodb");
const SyncFileModel = require("../models/sync-file.model.js");
const {
    createFileSyncService,
} = require("../services/file-sync.service.js");
const env = require("../config/env.js");

function validateConfig() {
    if (!env.projectId) throw new Error("PROJECT_ID is not set");
    if (!env.mongoUri) throw new Error("MONGO_URI is not set");
}

async function startSync() {
    validateConfig();

    const client = new MongoClient(env.mongoUri);
    await client.connect();
    const collection = client.db(env.dbName).collection(env.collectionName);
    const model = new SyncFileModel(collection);
    const sync = createFileSyncService({
        projectId: env.projectId,
        localDirectory: env.localDirectory,
        model,
    });

    const restored = await sync.downloadFiles();
    const watcher = sync.startWatcher(restored > 0);
    console.log(
        `MongoDB sync ready for project ${env.projectId}; ${restored} files restored.`
    );

    return {
        watcher,
        async shutdown() {
            await watcher.close();
            await client.close();
        },
    };
}

module.exports = { startSync };
