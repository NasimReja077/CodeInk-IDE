import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import agentRouter from "./routes/agent.routes.js";
import { env } from "./config/env.js";
import {
    invalidJsonHandler,
    notFound,
    errorHandler,
} from "./middlewares/error.middleware.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.corsOrigins, credentials: true }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(cookieParser());
app.use(express.json());

app.get("/api/status/healthz", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use("/api/ai", agentRouter);

app.use(invalidJsonHandler);
app.use(notFound);
app.use(errorHandler);

export default app;
