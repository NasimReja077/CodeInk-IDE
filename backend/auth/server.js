import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { closeAuthQueue } from "./src/config/mq.js";
import { connection as redis } from "./src/config/redis.config.js";
import { validateTokenSecrets } from "./src/services/token.service.js";

const port = Number(process.env.PORT) || 3000;
try {
    validateTokenSecrets();
    if (process.env.NODE_ENV === "production") {
        const required = ["REDIS_URL", "RABBITMQ_URL", "FRONTEND_URL", "GOOGLE_CALLBACK_URL"];
        const missing = required.filter((name) => !process.env[name]);
        if (missing.length) {
            throw new Error(`Missing production environment variables: ${missing.join(", ")}`);
        }
    }
    await connectDB();
    const server = app.listen(port, () => {
        console.log(`CodeInk AI auth service is running on port ${port}`);
    });
    const shutdown = async () => {
        await new Promise((resolve) => server.close(resolve));
        await closeAuthQueue();
        redis.disconnect();
        process.exit(0);
    };
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
} catch (err) {
    console.error('Failed to start auth server:', err);
    process.exit(1);
}
