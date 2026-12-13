import express from "express";
import morgan from "morgan";
import cors from "cors";
import http from "node:http";
import { Server } from "socket.io";
import { CORS_ORIGINS } from "./config/config.js";
import { requireAgentToken } from "./middlewares/auth.middleware.js";
import filesRouter from "./routes/files.routes.js";
import { attachTerminal } from "./services/terminal.service.js";
import { invalidJsonHandler, errorHandler } from "./utils/errors.js";

const app = express();
const httpServer = http.createServer(app);

app.disable("x-powered-by");
app.use(morgan("dev"));
app.use(cors({ methods: ["GET", "POST", "PATCH", "DELETE"], origin: CORS_ORIGINS }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.status(200).json({ message: "Hello from sandbox agent!", status: "success" });
});

app.get("/healthz", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use(requireAgentToken);
app.use(filesRouter);
app.use(invalidJsonHandler);
app.use((req, res) => res.status(404).json({ status: "error", message: "Route not found" }));
app.use(errorHandler);

const io = new Server(httpServer, {
    cors: { origin: CORS_ORIGINS, methods: ["GET", "POST", "PATCH"] },
});
attachTerminal(io);

export default httpServer;
