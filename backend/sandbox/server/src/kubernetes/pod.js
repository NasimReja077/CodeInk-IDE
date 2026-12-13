import { k8sCoreV1Api } from "./config.js";

export async function createPod({ sandboxId, projectId, template = "template", agentToken }) {
    const podManifest = {
        apiVersion: "v1",
        kind: "Pod",
        metadata: {
            name: `sandbox-pod-${sandboxId}`,
            labels: { sandboxId },
        },
        spec: {
            volumes: [{ name: "workspace-volume", emptyDir: {} }],
            initContainers: [{
                name: "init-container",
                image: template,
                imagePullPolicy: "IfNotPresent",
                command: ["sh", "-c", "cp -r /workspace/. /seed/"],
                volumeMounts: [{ name: "workspace-volume", mountPath: "/seed" }],
            }],
            containers: [
                {
                    image: template,
                    imagePullPolicy: "IfNotPresent",
                    name: "sandbox-container",
                    ports: [{ containerPort: 5173, name: "http" }],
                    env: [
                        { name: "SANDBOX_ID", value: sandboxId },
                        { name: "AGENT_TOKEN", value: agentToken },
                    ],
                    resources: {
                        limits: { cpu: "500m", memory: "1Gi" },
                        requests: { cpu: "250m", memory: "500Mi" },
                    },
                    volumeMounts: [{ name: "workspace-volume", mountPath: "/workspace" }],
                },
                {
                    image: "agent",
                    imagePullPolicy: "IfNotPresent",
                    name: "agent-container",
                    ports: [{ containerPort: 3000, name: "http" }],
                    env: [{ name: "AGENT_TOKEN", value: agentToken }],
                    envFrom: [{
                        configMapRef: {
                            name: "codeink-config",
                        },
                    }],
                    resources: {
                        limits: { cpu: "500m", memory: "1Gi" },
                        requests: { cpu: "250m", memory: "500Mi" },
                    },
                    volumeMounts: [{ name: "workspace-volume", mountPath: "/workspace" }],
                },
                {
                    image: "sync-agent",
                    imagePullPolicy: "IfNotPresent",
                    name: "sync-agent-container",
                    resources: {
                        limits: { cpu: "500m", memory: "1Gi" },
                        requests: { cpu: "250m", memory: "500Mi" },
                    },
                    volumeMounts: [{ name: "workspace-volume", mountPath: "/workspace" }],
                    envFrom: [{
                        configMapRef: {
                            name: "codeink-config",
                        },
                    }],
                    env: [
                        { name: "PROJECT_ID", value: projectId },
                        {
                            name: "MONGO_URI",
                            valueFrom: {
                                secretKeyRef: {
                                    name: "database",
                                    key: "SANDBOX",
                                },
                            },
                        },
                    ],
                },
            ],
        },
    };

    return k8sCoreV1Api.createNamespacedPod({
        namespace: "default",
        body: podManifest,
    });
}

export async function deletePod(sandboxId) {
    try {
        return await k8sCoreV1Api.deleteNamespacedPod({
            namespace: "default",
            name: `sandbox-pod-${sandboxId}`,
        }, {
            gracePeriodSeconds: 0,
        });
    } catch (error) {
        if (error?.code === 404 || error?.body?.code === 404) return null;
        throw error;
    }
}

export async function getPodStatus(sandboxId) {
    try {
        const response = await k8sCoreV1Api.readNamespacedPod({
            namespace: "default",
            name: `sandbox-pod-${sandboxId}`,
        });
        const status = response?.body?.status ?? response?.status ?? {};
        return {
            phase: status.phase ?? "Unknown",
            ready: (status.containerStatuses ?? []).some((container) => container.ready),
        };
    } catch (error) {
        if (error?.code === 404 || error?.body?.code === 404) {
            return { phase: "NotFound", ready: false };
        }
        throw error;
    }
}
