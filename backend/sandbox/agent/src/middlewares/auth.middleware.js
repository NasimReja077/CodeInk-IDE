import { HttpError } from "../utils/errors.js";

function tokenFromRequest(req) {
    const header = req?.headers?.authorization;
    return header?.match(/^Bearer (.+)$/)?.[1] ?? req?.cookies?.agentToken;
}

export function requireAgentToken(req, res, next) {
    const expected = process.env.AGENT_TOKEN;
    if (!expected) return next();

    if (tokenFromRequest(req) !== expected) {
        return next(new HttpError(401, "Invalid sandbox agent token"));
    }
    next();
}

export function socketAuth(socket, next) {
    const expected = process.env.AGENT_TOKEN;
    if (!expected || socket.handshake.auth?.token === expected) return next();
    next(new Error("Invalid sandbox agent token"));
}
