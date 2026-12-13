import express from "express";
import morgan from "morgan";
import http from "node:http";
import router from "./routes/router.routes.js";
import { routeUpgrade } from "./controllers/router.controller.js";

const app = express();
app.use(morgan("combined"));

app.get("/api/status/healthz", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.get("/api/status/readyz", (req, res) => {
    res.status(200).json({ status: "ready" });
});

app.use(router);

const server = http.createServer(app);
server.on("upgrade", routeUpgrade);

export default server;
