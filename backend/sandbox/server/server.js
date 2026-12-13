import "dotenv/config";
import app from './src/app.js';
import connectDB from "./src/config/db.js";
import { env } from "./src/config/env.js";
import { startSandboxExpiryListener } from "./src/config/redis.js";
import { handleSandboxExpired } from "./src/services/sandbox.service.js";

await connectDB();
await startSandboxExpiryListener(handleSandboxExpired);

app.listen(env.port, () => {
    console.log(`Sandbox API server is running on port ${env.port}`);
});