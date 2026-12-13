require("dotenv").config();

module.exports = {
    projectId: process.env.PROJECT_ID,
    mongoUri: process.env.MONGO_URI,
    localDirectory: process.env.WORKSPACE_DIR || "/workspace",
    dbName: process.env.MONGO_DB_NAME,
    collectionName: process.env.MONGO_COLLECTION || "sync_files",
};
