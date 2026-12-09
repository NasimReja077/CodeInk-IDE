CodeInk-IDE is a browser-based cloud IDE that provisions isolated, per-user React + Vite sandbox environments on demand inside a Kubernetes cluster. Each sandbox runs as a dedicated pod pre-loaded with a starter template; users interact with a VS Code–style UI that includes a live preview pane, a file explorer, an integrated terminal, and an AI chat panel powered by Mistral Large via LangChain/LangGraph. The AI agent reads, creates, and updates files directly inside the running pod in real time, triggering Vite's HMR so changes appear instantly in the preview without a full reload.

Target users: Frontend developers, students, and educators who want a zero-setup coding environment with AI assistance — no local install required.

Core value proposition: Spin up a production-quality React sandbox in one click, describe what you want to build in plain English, and watch the AI write and hot-reload the code while you observe it live in the same browser tab.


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
        MQ[("RabbitMQ (CloudAMQP)\nemail_queue")]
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




    sequenceDiagram
    actor User
    participant FE as Frontend (SplashScreen)
    participant ING as Nginx Ingress
    participant SB as Sandbox Server
    participant K8S as Kubernetes API
    participant RD as Redis

    User->>FE: Click "Create Sandbox"
    FE->>ING: POST /api/sandbox/start
    ING->>SB: (routes via ClusterIP)
    SB->>SB: Generate UUID v7 → sandboxId
    par K8s + Redis
        SB->>K8S: createNamespacedPod(sandbox-pod-{id})
        SB->>K8S: createNamespacedService(sandbox-service-{id})
        SB->>RD: SET sandbox:{id} '{"status":"active"}' EX 120
    end
    K8S-->>SB: Pod & Service created
    RD-->>SB: OK
    SB-->>FE: 201 { sandboxId, previewUrl: "http://{id}.preview.localhost" }
    FE->>FE: setSandbox({ sandboxId, previewUrl, agentBase })
    FE->>FE: Render IDE layout

