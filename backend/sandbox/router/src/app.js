import express from 'express';
import morgan from 'morgan';
import { createProxyMiddleware } from "http-proxy-middleware";
import http from 'http';

const app = express();
app.use(morgan('combined'));

app.get('/api/status/healthz', (req, res) => {
    res.status(200).json({ status: 'ok' });
})

app.get('/api/status/readyz', (req, res) => {
    res.status(200).json({ status: 'ready' });
})

const proxies = {} // Store proxies for each sandboxId

const agentProxies = {}

function getProxy(sandboxId) {

    const target = `http://sandbox-service-${sandboxId}`; // Construct target URL based on sandboxId

    if (!proxies[ sandboxId ]) {
        proxies[ sandboxId ] = createProxyMiddleware({
            target,
            changeOrigin: true,
            ws: true,
        });
    }
    return proxies[ sandboxId ];
}

function getAgentProxy(sandboxId) {
    const target = `http://sandbox-service-${sandboxId}:3000`;

    if (!agentProxies[ sandboxId ]) {
        agentProxies[ sandboxId ] = createProxyMiddleware({
            target,
            changeOrigin: true,
            ws: true,
        });
    }
    return agentProxies[ sandboxId ];
}

app.use((req, res, next) => {
    const host = req.headers.host;

    if (!host){
        return next();
    }

    const hostParts = host.split('.');
    
    if (hostParts.length < 2) {
        return next();
    }

    const sandboxId = hostParts[ 0 ]; // Extract sandboxId from subdomain

    if (hostParts[ 1 ] === 'agent') {
        return getAgentProxy(sandboxId)(req, res, next);
    }

    if (hostParts[ 1 ] === 'preview') {
        return getProxy(sandboxId)(req, res, next);
    }

    return next();
});

// Create the HTTP server explicitly to handle WebSocket upgrades
const server = http.createServer(app);

// Handle WebSocket upgrade requests
server.on('upgrade', (req, socket, head) => {
    const host = req.headers.host;
    if (!host) {
        socket.destroy();
        return;
    }

    const hostParts = host.split('.');
    const sandboxId = hostParts[ 0 ];
    const type = hostParts[ 1 ];

    console.log(`WebSocket upgrade request: ${host}, sandboxId: ${sandboxId}, type: ${type}`);

    // Handle WebSocket upgrade based on the type (agent or preview)
    if (hostParts.length < 2) {
        socket.destroy();
    } else if (type === 'agent') {
        getAgentProxy(sandboxId).upgrade(req, socket, head);
    } else if (type === 'preview') {
        getProxy(sandboxId).upgrade(req, socket, head);
    } else {
        socket.destroy();
    }
});

export default server;