import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { config } from "./config/config.js";
import { connection as redis } from "./config/redis.config.js";
import { apiLimiter } from "./middlewares/rateLimit.middleware.js";
import errorHandler from "./middlewares/error.middleware.js";
import userRoutes from "./routes/user.routes.js";
import ApiError from "./utils/ApiError.js";

const app = express();

app.use(helmet());
app.set("trust proxy", 1); // behind the nginx ingress, so req.ip is the real client
app.use(morgan(config.isProduction ? "combined" : "dev"));
app.use(
  cors({
    origin: [config.frontendUrl, "http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);
// JSON bodies here are tiny; avatar files arrive as multipart and are handled by multer.
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(cookieParser());

// Kubernetes probes (not rate limited)
app.get("/_status/healthz", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/_status/readyz", (req, res) => {
  const ready = mongoose.connection.readyState === 1 && redis.status === "ready";
  res.status(ready ? 200 : 503).json({ status: ready ? "ready" : "not ready" });
});

app.use("/api", apiLimiter);
app.use("/api/user", userRoutes);

app.use((req, res, next) => next(new ApiError(404, "Route not found")));
app.use(errorHandler);

export default app;