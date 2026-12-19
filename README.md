<table align="center" bgcolor="#171614">
  <tr>
    <td align="center">
      <img src="./frontend/public/codeink-navbar2.png" alt="CodeInk logo" width="420"/>
    </td>
  </tr>
</table>

<h1 align="center">CodeInk — AI-Powered Autonomous Coding Agent</h1>

<p align="center">
  <strong>Build. Code. Innovate.</strong><br/>
  An AI-powered cloud development environment with an interactive workspace,
  sandboxed projects, and an agent that can work with your code.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux Toolkit"/>
  <img src="https://img.shields.io/badge/React_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white" alt="TanStack Query"/>
  <img src="https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios"/>
  <img src="https://img.shields.io/badge/JavaScript-ES2024-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In_Development-orange?style=for-the-badge" alt="Project Status"/>
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License"/>
</p>

---

## 1. Overview & Problem Statement

**CodeInk IDE** is a full-stack, cloud-based development environment that combines:

- A modern React workspace (editor + file tree + terminal)
- An AI coding agent powered by LangGraph + Gemini
- Secure, isolated sandbox containers for running code
- User profile & avatar management via ImageKit
- Real-time streaming responses over Server-Sent Events (SSE)

Traditional cloud IDEs either lack a powerful AI agent or force you to manage infrastructure yourself. CodeInk gives you a ready-to-use AI pair-programmer that can read files, run commands inside a sandboxed pod, install packages, and stream results back to the browser — while keeping authentication, profile data, and rate limits rock-solid.

**Target users**: Developers who want a browser-based IDE with an agent that can actually execute code safely, plus teams that need multi-service architecture (auth, user, AI, sandbox) from day one.

---
## Features

- **Workspace:** Browse and edit project files, use an integrated terminal, and view project previews.
- **AI coding agent:** Ask for coding help and stream responses while the agent works with files and sandbox tools.
- **Sandboxed projects:** Create and manage isolated development environments with configurable lifecycle limits.
- **Authentication:** Email and password flows, OTP verification, password recovery, and Google sign-in.
- **Profiles:** Update account details and manage profile avatars.
- **Service-based backend:** Independently organized services for auth, user profiles, AI orchestration, notifications, and sandbox operations.
---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Browser (React + Vite)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │ Workspace    │  │ AI Chat      │  │ Terminal     │  │ Profile / Avatar │ │
│  │ (Monaco +    │  │ (SSE stream) │  │ (xterm.js)   │  │ (ImageKit)       │ │
│  │  File Tree)  │  │              │  │              │  │                  │ │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘ │
└─────────┼─────────────────┼─────────────────┼───────────────────┼───────────┘
          │                 │                 │                   │
          │                 │ SSE /invoke     │                   │
          ▼                 ▼                 ▼                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         Ingress (nginx + proxy-body-size)                   │
│  /api/auth  →  Auth Service                                                 │
│  /api/user  →  User Service                                                 │
│  /api/ai    →  AI Orchestration Service                                     │
│  /api/sandbox → Sandbox Agent (per-pod)                                     │
└─────────────────────────────────────────────────────────────────────────────┘
          │                 │                 │
          ▼                 ▼                 ▼
┌──────────────┐   ┌────────────────┐   ┌──────────────────────┐
│ Auth Service │   │ User Service   │   │ AI Orchestration     │
│ (JWT + Redis │   │ (Profile +     │   │ (LangGraph + Gemini) │
│  blacklist)  │   │  ImageKit)     │   │                      │
└──────┬───────┘   └───────┬────────┘   └──────────┬───────────┘
       │                   │                       │
       │                   │                       │ spawns
       ▼                   ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  MongoDB Atlas (users)  │  Redis (sessions, rate-limit, blacklist)          │
│  RabbitMQ (optional events) │  ImageKit (avatars)                           │
│  Kubernetes + Skaffold  │  Sandbox Pods (agent container + code volume)     │
└─────────────────────────────────────────────────────────────────────────────┘
```

### High-level components

| Layer              | Technology                          | Responsibility                                      |
|--------------------|-------------------------------------|-----------------------------------------------------|
| Frontend           | React 18, Vite, TypeScript, shadcn/ui, Monaco, xterm.js | Workspace UI, AI chat, terminal, profile            |
| Auth Service       | Node.js / Express, JWT, bcrypt, Redis | Signup/login, token rotation, logout blacklist      |
| User Service       | Node.js / Express, ImageKit SDK     | Profile CRUD, avatar upload/delete, password change |
| AI Orchestration   | LangGraph, Gemini 2.5 Flash         | Agent graph, tool calling, SSE streaming            |
| Sandbox Agent      | Node.js inside K8s pod              | `npm install`, shell commands, file ops, heartbeats |
| Infrastructure     | Minikube / K8s, Skaffold, Docker    | Local multi-service development & deployment        |

---

## 3. Core Engineering Features

### Authentication
- JWT access tokens + refresh tokens
- `tokenVersion` on the user document → password change / logout-all invalidates every existing token
- Redis blacklist for revoked access tokens
- Google OAuth support (optional)
- Rate limiting on login & password change

### User / Profile Service (new)
- Separate microservice (`/api/user`) sharing the same `users` collection and JWT secret
- Avatar upload via **ImageKit** (memory → ImageKit, no disk writes on the pod)
- Automatic cleanup of old avatar `fileId` when a new one is uploaded
- Password change forces re-login on all devices
- Public profile endpoint (no email)

### AI Agent Flow
1. Frontend opens `POST /api/ai/invoke` (SSE)
2. AI Orchestration service starts a LangGraph run
3. Agent can call tools: `read_file`, `write_file`, `run_command`, `install_packages`, etc.
4. Tools are executed inside a dedicated **Sandbox Pod** via the agent container
5. Results stream back as SSE events (`token`, `status`, `tool_result`, `done`, `error`)
6. Heartbeat (`:ping`) keeps the connection alive during long tool runs
7. Idle watchdog aborts stalled runs after configurable timeout

### Performance & Reliability
- Redis rate limiting (avatar uploads, password attempts)
- SSE heartbeats + idle timeout
- Memory-only multer for avatars (no leftover files on pods)
- ImageKit unique filenames + folder isolation
- Kubernetes readiness/liveness probes
- Skaffold for fast local iteration

---

## 4. Database Schema & API Reference

### Key Collections (MongoDB)

**users**
```js
{
  _id: ObjectId,
  username: String,
  email: String,
  password: String (hashed) | null,   // null for Google-only
  avatarUrl: String,
  avatarFileId: String,               // ImageKit fileId
  tokenVersion: Number,               // increment on password change / logout-all
  provider: "local" | "google",
  createdAt, updatedAt
}
```

### Main API Endpoints

#### Auth Service (`/api/auth`)
| Method | Path                    | Description                  |
|--------|-------------------------|------------------------------|
| POST   | `/signup`               | Create account               |
| POST   | `/login`                | Login → tokens               |
| POST   | `/refresh`              | Refresh access token         |
| POST   | `/logout`               | Blacklist current token      |
| POST   | `/google`               | Google OAuth                 |

#### User Service (`/api/user`)
| Method | Path                    | Description                          |
|--------|-------------------------|--------------------------------------|
| GET    | `/profile`              | Current user profile                 |
| PUT    | `/profile`              | Update username etc.                 |
| POST   | `/avatar`               | Upload avatar (multipart)            |
| DELETE | `/avatar`               | Remove avatar                        |
| PUT    | `/password`             | Change password (forces re-login)    |
| GET    | `/profile/:userId`      | Public profile (no email)            |

#### AI Service (`/api/ai`)
| Method | Path                    | Description                          |
|--------|-------------------------|--------------------------------------|
| POST   | `/invoke`               | Start agent run (SSE stream)         |
| POST   | `/continue`             | Resume after stall                   |

#### Sandbox Agent (internal)
- `/install` – install npm packages
- `/exec` – run shell command
- `/files/*` – safe file operations

---

## 5. Getting Started (Local Setup)

### Prerequisites
- Node.js 20+
- Docker + Minikube (or any K8s cluster)
- Skaffold
- MongoDB Atlas (or local)
- Redis
- ImageKit account
- Google AI Studio API key (Gemini)

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd CodeInk-IDE
```

### 2. Environment
Copy the example files and fill in secrets:

```bash
cp backend/k8s/secrets.example.yml backend/k8s/secrets.yml
# Edit secrets.yml (DO NOT commit real keys)
```

Required keys:
- `JWT_SECRET`
- `MONGO_URI`
- `REDIS_URL`
- `IMAGEKIT_PRIVATE_KEY`
- `GOOGLE_AI_API_KEY` / Gemini key
- RabbitMQ credentials (optional)

### 3. Start with Skaffold
```bash
# Point Docker at Minikube
minikube docker-env | Invoke-Expression   # PowerShell
# or
eval $(minikube docker-env)               # bash

skaffold dev
```

Skaffold will:
- Build all service images
- Deploy to the cluster
- Port-forward the ingress
- Watch for file changes and rebuild

### 4. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` (or the port Vite prints).

### 5. Verify ImageKit & Avatar Upload
```bash
# After skaffold is up
curl -X POST http://localhost/api/user/avatar \
  -H "Authorization: Bearer <token>" \
  -F "avatar=@./my-avatar.png"
```

---

## 6. Key Workflows (Sequence Diagrams)

### AI Agent Invocation (SSE)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AI as AI Orchestration
    participant Graph as LangGraph
    participant SB as Sandbox Pod

    FE->>AI: POST /api/ai/invoke (SSE)
    AI->>Graph: start run
    Graph->>AI: tool_call (e.g. install_packages)
    AI->>SB: POST /install
    SB-->>AI: stream output + heartbeats (:ping)
    AI-->>FE: event: status / token / tool_result
    Graph->>AI: final answer
    AI-->>FE: event: done
```

### Avatar Upload

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant User as User Service
    participant IK as ImageKit
    participant DB as MongoDB

    FE->>User: POST /avatar (multipart)
    User->>User: validate image signature + size
    User->>IK: upload (toFile + files.upload)
    IK-->>User: { url, fileId }
    User->>DB: update avatarUrl + avatarFileId
    alt old avatar exists
        User->>IK: delete old fileId
    end
    User-->>FE: { avatarUrl }
```

---

## 7. Challenges & Learnings

| Challenge | Solution |
|-----------|----------|
| SSE connection dies during long `npm install` | Heartbeat `:ping` every 15 s + idle watchdog |
| Old code still running after rebuild | Always `docker build --no-cache` + delete the pod so K8s pulls the new image |
| 413 on avatar upload | Ingress annotation `proxy-body-size: 6m` |
| Disk pollution from multer | Switched to memory storage + ImageKit |
| Password change left old tokens valid | `tokenVersion` increment + Redis blacklist |
| Secrets in `secrets.yml` committed | Move to sealed-secrets / external secret operator; rotate keys |

---

## 8. Architectural Decision Records (ADRs)

**ADR-001 – Separate User Service**  
We extracted profile + avatar + password change into its own service so the Auth service stays focused on identity. Both share the same Mongo collection and JWT secret for a single login experience.

**ADR-002 – ImageKit instead of Cloudinary**  
Chosen for simpler Node SDK (`@imagekit/nodejs`), good free tier, and easy `fileId` based deletion.

**ADR-003 – Sandbox per session**  
Each AI run can target an isolated pod. This prevents one user’s `rm -rf` from affecting others and makes cleanup trivial (delete the pod).

**ADR-004 – SSE over WebSocket for AI**  
Simpler proxying through nginx, automatic reconnection logic on the client, and natural fit for one-way token streaming.

---

## 9. Future Roadmap

### Near-term
- [ ] Replace remaining hardcoded colors in AI Chat & Terminal with shadcn/ui components (`Message`, `MessageScroller`, `InputGroup`, `Tabs`, `Tooltip`, `ScrollArea`)
- [ ] Add real-time collaborative cursors (Yjs or Liveblocks)
- [ ] Persist workspace state (open files, terminal history) in Redis / Mongo
- [ ] Better error surface for Gemini rate-limit / quota errors in the chat UI

### Medium-term
- [ ] Multi-model support (Claude, GPT-4o, local Ollama)
- [ ] Project templates & one-click deploy to Vercel / Railway
- [ ] Team workspaces + role-based access
- [ ] Audit log of every tool call the agent made

### Longer-term
- [ ] Self-hosted model option
- [ ] Browser-based VS Code extension compatibility (OpenVSX)
- [ ] Usage-based billing + Stripe

---

## 10. Production Readiness Checklist

- [x] JWT + tokenVersion + Redis blacklist
- [x] Rate limiting on sensitive endpoints
- [x] Memory-only file uploads
- [x] ImageKit cleanup on replace / failure
- [x] Ingress body-size limit
- [x] Health probes on all services
- [ ] Horizontal Pod Autoscaler
- [ ] Centralized logging (Loki / ELK)
- [ ] Secret management (External Secrets Operator)
- [ ] CI pipeline (GitHub Actions + Skaffold)
- [ ] Load testing of the SSE path

---

## Project Structure (simplified)

```
CodeInk-IDE/
├── frontend/                 # React + Vite + shadcn
│   ├── src/
│   │   ├── components/ui/    # shadcn components
│   │   ├── features/ai/      # Chat + streaming
│   │   ├── features/workspace/
│   │   └── features/profile/
│   └── ...
├── backend/
│   ├── auth/                 # Auth microservice
│   ├── user/                 # User / Profile microservice (ImageKit)
│   ├── ai/                   # LangGraph orchestration
│   ├── sandbox/
│   │   └── agent/            # Pod agent (install, exec, files)
│   ├── k8s/                  # Deployments, services, ingress, secrets
│   └── skaffold.yaml
└── README.md
```

---

## License

MIT (or your preferred license)

---

Built with ❤️ for developers who want an AI that can actually *do* things inside a real environment.

---

### How to use this README

1. Paste it into the root of your repo as `README.md`.
2. Replace the placeholder links (`[Live Demo](#)` etc.) when you have them.
3. Add a real architecture diagram image later if you want (or keep the ASCII + Mermaid).
4. Update the “Future Roadmap” as you finish the shadcn AI chat / terminal work.

Would you like me to also generate:

- A shorter `USER_SERVICE_SETUP.md` style doc for the new user service only?
- Updated `skaffold.yaml` / ingress snippets?
- Or start converting the frontend AI chat + terminal to proper shadcn components next?

Just say the word.