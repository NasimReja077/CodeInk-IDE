# CodeInk — AI-Powered Cloud Sandbox IDE

![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-1.28+-326CE5?logo=kubernetes&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-multi--stage-2496ED?logo=docker&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-cloud-DC382D?logo=redis&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-CloudAMQP-FF6600?logo=rabbitmq&logoColor=white)
![MistralAI](https://img.shields.io/badge/MistralAI-mistral--large--latest-FF7000)
![LangChain](https://img.shields.io/badge/LangChain-LangGraph-1C3C3C?logo=langchain)
![License](https://img.shields.io/badge/license-ISC-blue)
![Build](https://img.shields.io/badge/build-skaffold-00ADD8)

---

## Table of Contents

- [CodeInk — AI-Powered Cloud Sandbox IDE](#codeink--ai-powered-cloud-sandbox-ide)
  - [Table of Contents](#table-of-contents)
  - [1. Executive Summary](#1-executive-summary)
  - [2. High-Level Architecture Diagram](#2-high-level-architecture-diagram)
  - [3. Microservices Breakdown](#3-microservices-breakdown)
    - [3.1 Auth Service](#31-auth-service)

---

## 1. Executive Summary

**FrontendForge** is a browser-based cloud IDE that provisions isolated, per-user React + Vite sandbox environments on demand inside a Kubernetes cluster. Each sandbox runs as a dedicated pod pre-loaded with a starter template; users interact with a VS Code–style UI that includes a live preview pane, a file explorer, an integrated terminal, and an AI chat panel powered by **Mistral Large** via LangChain/LangGraph. The AI agent reads, creates, and updates files directly inside the running pod in real time, triggering Vite's HMR so changes appear instantly in the preview without a full reload.

**Target users:** Frontend developers, students, and educators who want a zero-setup coding environment with AI assistance — no local install required.

**Core value proposition:** Spin up a production-quality React sandbox in one click, describe what you want to build in plain English, and watch the AI write and hot-reload the code while you observe it live in the same browser tab.

---

## 2. High-Level Architecture Diagram

```mermaid
graph TB
    subgraph Browser["Browser (React + Vite frontend)"]
        UI["IDE UI\n(SplashScreen / FileExplorer /\nPreviewFrame / Terminal / AiChat)"]
    end

    subgraph Cluster["Kubernetes Cluster (default namespace)"]

        subgraph Ingress["nginx Ingress Controller"]
            ING["codespace-ingress\n/api/auth → auth-service\n/api/sandbox → sandbox-service\n/api/ai → ai-service\n*.preview.localhost → router-service\n*.agent.localhost → router-service"]
        end

        subgraph CoreServices["Core Services"]
            AUTH["auth-service\n(ClusterIP :80)\n──────────────\nauth-deployment\n1 replica\nnode:20-alpine"]
            SANDBOX["sandbox-service\n(ClusterIP :80)\n──────────────\nsandbox-deployment\n1 replica\nnode:20-alpine"]
            AI["ai-service\n(ClusterIP :80)\n──────────────\nai-deployment\n2 replicas\nnode:20-alpine"]
            ROUTER["router-service\n(ClusterIP :80)\n──────────────\nrouter-deployment\n1 replica\nnode:20-alpine"]
            NOTIFY["notification-service\n(ClusterIP :80)\n──────────────\nnotification-deployment\n1 replica\nnode:20-alpine"]
        end

        subgraph SandboxPods["Dynamic Sandbox Pods (one per active session)"]
            POD["sandbox-pod-{id}\n──────────────────────\ninitContainer: template\n  (seeds /seed → emptyDir)\n──────────────────────\ncontainer: template\n  Vite dev server :5173\n  /workspace (emptyDir)\ncontainer: agent\n  File API + PTY :3000\n  /workspace (emptyDir)"]
            SVC["sandbox-service-{id}\n(ClusterIP)\nport 80→5173 (preview)\nport 3000→3000 (agent)"]
        end

        SANDBOX -->|"k8s API: create pod + service"| SandboxPods
        AI -->|"HTTP sandbox-service-{id}:3000\nlist/read/update files"| SVC
        SVC --> POD
    end

    subgraph External["External Managed Services"]
        MONGO[("MongoDB Atlas\n3 databases:\nauth / sandbox / ai")]
        REDIS[("Redis (RedisLabs)\nSandbox TTL keys\n120s expiry")]
        MQ[("RabbitMQ (CloudAMQP)\nauth_notification_queue")]
        MISTRAL["MistralAI API\nmistral-large-latest"]
    end

    UI -- "/api/auth (OAuth)" --> ING
    UI -- "/api/sandbox/start (REST)" --> ING
    UI -- "/api/ai/invoke (SSE)" --> ING
    UI -- "{id}.preview.localhost (HTTP/WS)" --> ING
    UI -- "{id}.agent.localhost (HTTP/WS/Socket.IO)" --> ING

    ING --> AUTH
    ING --> SANDBOX
    ING --> AI
    ING --> ROUTER

    AUTH --> MONGO
    AUTH --> MQ
    NOTIFY --> MQ
    NOTIFY -->|"Gmail OAuth2 email"| SMTP["Gmail SMTP"]
    SANDBOX --> REDIS
    SANDBOX -->|"@kubernetes/client-node"| K8SAPI["K8s API Server"]
    ROUTER --> REDIS
    AI --> MISTRAL

    REDIS -->|"keyspace expiry event"| SANDBOX
```

---

## 3. Microservices Breakdown

### 3.1 Auth Service

| Field | Value |
|---|---|
| **Directory** | `auth/` |
| **Responsibility** | Google OAuth 2.0 login, JWT issuance, user record persistence, login-event notification dispatch |
| **Language / Runtime** | Node.js 20 / ES Modules |
| **Framework** | Express 5 |
| **Port** | 3000 |
| **Dockerfile** | `auth/dockerfile` — `node:20-alpine` |
| **K8s Deployment** | `k8s/auth-deployment.yml` (1 replica) |
| **K8s Service** | `k8s/auth-service.yml` (ClusterIP, port 80 → 3000) |

**Dependencies:**
- MongoDB Atlas (`AUTH_MONGO_URI`) — persists user documents
- RabbitMQ (`RABBITMQ_URL`) — publishes login events to `auth_notification_queue`
- Google OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) — via `passport-google-oauth20`
- JWT (`JWT_SECRET`) — signs 1-hour access tokens, delivered as `httpOnly` cookies

**API Surface:**

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/auth/google` | Initiates Google OAuth redirect |
| `GET` | `/api/auth/google/callback` | OAuth callback; upserts user, issues JWT cookie, redirects to `/` |
| `GET` | `/_status/healthz` | Liveness probe → `{ status: 'ok' }` |
| `GET` | `/_status/readyz` | Readiness probe → `{ status: 'ready' }` |

**Key packages:** `passport`, `passport-google-oauth20`, `jsonwebtoken`, `mongoose`, `amqplib`, `cookie-parser`, `morgan`

---