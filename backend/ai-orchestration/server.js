import "dotenv/config";
import app from './src/app.js';
import { assertEnv, env } from "./src/config/env.js";

assertEnv();

app.listen(env.port, () => {
    console.log(`AI Orchestration server is running on port ${env.port}`);
});