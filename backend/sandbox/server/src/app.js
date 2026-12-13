import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import sandboxRouter from "./routes/sandbox.routes.js";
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
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/sandbox/livez", (req, res) => res.status(200).json({ status: "ok" }));
app.get("/api/sandbox/health", (req, res) =>
    res.status(200).json({ message: "Sandbox API is healthy", status: "ok" }));
app.get("/api/sandbox/ready", (req, res) =>
    res.status(200).json({ message: "Sandbox API is ready to accept requests", status: "ok" }));

app.use("/api/sandbox", sandboxRouter);
app.use(invalidJsonHandler);
app.use(notFound);
app.use(errorHandler);

export default app;
