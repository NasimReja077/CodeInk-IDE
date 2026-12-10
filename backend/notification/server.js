import "dotenv/config";
import app from "./src/app.js";
import { initializeEmailService } from "./src/services/email.service.js";
import { startEmailWorker } from "./src/workers/email.worker.js";

const port = Number(process.env.PORT) || 4000;

try {
  initializeEmailService();
  const worker = await startEmailWorker();
  const server = app.listen(port, () => {
    console.log(`CodeInk AI notification service is running on port ${port}`);
  });

  let shuttingDown = false;
  const shutdown = async () => {
    shuttingDown = true;
    server.close();
    await worker.close();
    process.exit(0);
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  worker.connection.once("close", () => {
    if (!shuttingDown) {
      console.error("Notification worker lost its RabbitMQ connection; exiting for restart");
      process.exit(1);
    }
  });
} catch (error) {
  console.error("Failed to start notification service:", error);
  process.exit(1);
}
