const { startSync } = require("./src/controllers/sync.controller.js");

async function init() {
    const sync = await startSync();

    const shutdown = async () => {
        await sync.shutdown();
        process.exit(0);
    };
    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
}

if (require.main === module) {
    init().catch((err) => {
        console.error("Sync agent failed:", err);
        process.exit(1);
    });
}

module.exports = { init };
