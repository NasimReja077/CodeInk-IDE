import {
    getAgentRoute,
    getPreviewHmrRoute,
    getPreviewRoute,
} from "../utils/route-parser.js";
import {
    getAgentProxy,
    getPreviewProxy,
    proxyWebSocket,
} from "../services/proxy.service.js";
import { refreshTTL } from "../config/redis.js";

function parseHost(host) {
    if (!host) return null;
    const [sandboxId, type] = host.split(".");
    if (!sandboxId || !type) return null;
    return { sandboxId, type };
}

function previewTarget(sandboxId) {
    return `http://sandbox-service-${sandboxId}`;
}

function agentTarget(sandboxId) {
    return `http://sandbox-service-${sandboxId}:3000`;
}

export async function routeHttp(req, res, next) {
    const agentRoute = getAgentRoute(req.url);
    if (agentRoute) {
        req.url = agentRoute.path;
        return getAgentProxy(agentRoute.sandboxId)(req, res, next);
    }

    const previewRoute = getPreviewRoute(req.url);
    if (previewRoute) {
        req.url = previewRoute.path;
        return getPreviewProxy(previewRoute.sandboxId)(req, res, next);
    }

    const host = parseHost(req.headers.host);
    if (!host) return next();

    try {
        await refreshTTL(host.sandboxId);
        if (host.type === "agent") {
            return getAgentProxy(host.sandboxId)(req, res, next);
        }
        if (host.type === "preview") {
            return getPreviewProxy(host.sandboxId)(req, res, next);
        }
    } catch (err) {
        return next(err);
    }

    next();
}

export async function routeUpgrade(req, socket, head) {
    const agentRoute = getAgentRoute(req.url);
    if (agentRoute) {
        req.url = agentRoute.path;
        try {
            await proxyWebSocket(
                req,
                socket,
                head,
                agentTarget(agentRoute.sandboxId)
            );
        } catch {
            socket.destroy();
        }
        return;
    }

    const previewHmrRoute = getPreviewHmrRoute(req.url);
    if (previewHmrRoute) {
        try {
            await proxyWebSocket(
                req,
                socket,
                head,
                previewTarget(previewHmrRoute.sandboxId)
            );
        } catch {
            socket.destroy();
        }
        return;
    }

    const previewRoute = getPreviewRoute(req.url);
    if (previewRoute) {
        req.url = previewRoute.path;
        try {
            await proxyWebSocket(
                req,
                socket,
                head,
                previewTarget(previewRoute.sandboxId)
            );
        } catch {
            socket.destroy();
        }
        return;
    }

    const host = parseHost(req.headers.host);
    if (!host) {
        socket.destroy();
        return;
    }

    try {
        await refreshTTL(host.sandboxId);
        const target =
            host.type === "agent"
                ? agentTarget(host.sandboxId)
                : host.type === "preview"
                    ? previewTarget(host.sandboxId)
                    : null;
        if (!target) {
            socket.destroy();
            return;
        }
        await proxyWebSocket(req, socket, head, target);
    } catch {
        socket.destroy();
    }
}
