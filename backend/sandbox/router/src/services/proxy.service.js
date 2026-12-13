import { createProxyMiddleware } from "http-proxy-middleware";
import { createProxyServer } from "httpxy";

const previewProxies = new Map();
const agentProxies = new Map();
const websocketProxy = createProxyServer({ changeOrigin: true });

websocketProxy.on("error", (err, req, socket) => {
    console.error("WebSocket proxy error:", err.message);
    socket?.destroy();
});

export function getPreviewProxy(sandboxId) {
    if (!previewProxies.has(sandboxId)) {
        previewProxies.set(
            sandboxId,
            createProxyMiddleware({
                target: `http://sandbox-service-${sandboxId}`,
                changeOrigin: true,
            })
        );
    }
    return previewProxies.get(sandboxId);
}

export function getAgentProxy(sandboxId) {
    if (!agentProxies.has(sandboxId)) {
        agentProxies.set(
            sandboxId,
            createProxyMiddleware({
                target: `http://sandbox-service-${sandboxId}:3000`,
                changeOrigin: true,
            })
        );
    }
    return agentProxies.get(sandboxId);
}

export function proxyWebSocket(req, socket, head, target) {
    return websocketProxy.ws(req, socket, { target }, head);
}
