import express from "express";
import morgan from "morgan";
import healthRoutes from "./routes/health.routes.js";

const app = express();

app.use(morgan("dev"));
app.use("/_status", healthRoutes);

export default app;
