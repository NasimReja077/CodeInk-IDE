import crypto from "node:crypto";
import { v7 as uuid } from "uuid";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import Project from "../models/project.model.js";
import {
    saveSandbox,
    getSandbox,
    touchSandbox,
    deleteSandboxRecord,
    listUserSandboxes,
    acquireLock,
    releaseLock,
} from "../config/redis.js";
import { createPod, deletePod, getPodStatus } from "../kubernetes/pod.js";
import { createService, deleteService } from "../kubernetes/service.js";

const fill = (template, id) => template.replace("{id}", encodeURIComponent(id));

function view(sandboxId, record, reused) {
    return {
        sandboxId,
        previewUrl: fill(env.previewUrlTemplate, sandboxId),
        agentUrl: fill(env.agentUrlTemplate, sandboxId),
        agentToken: record.agentToken,
        reused,
    };
}

export async function startSandbox({ userId, project }) {
    const projectId = String(project._id);

    if (project.sandboxId) {
        const existing = await getSandbox(project.sandboxId);
        if (existing && existing.userId === userId) {
            await touchSandbox(project.sandboxId);
            return view(project.sandboxId, existing, true);
        }
    }

    if (!(await acquireLock(projectId))) {
        throw new AppError(409, "start_in_progress", "This project is already starting. Try again in a few seconds.");
    }

    try {
        const active = await listUserSandboxes(userId);
        if (active.length >= env.maxSandboxesPerUser) {
            throw new AppError(429, "sandbox_limit", `You can run at most ${env.maxSandboxesPerUser} sandboxes at the same time.`);
        }

        const sandboxId = uuid();
        const record = {
            status: "starting",
            userId,
            projectId,
            agentToken: crypto.randomBytes(32).toString("base64url"),
            createdAt: new Date().toISOString(),
        };

        await saveSandbox(sandboxId, record);
        try {
            await createPod({
                sandboxId,
                projectId,
                template: project.template,
                agentToken: record.agentToken,
            });
            await createService(sandboxId);
        } catch (err) {
            console.error(`Failed to create sandbox ${sandboxId}:`, err.message);
            await Promise.allSettled([
                deletePod(sandboxId),
                deleteService(sandboxId),
                deleteSandboxRecord(sandboxId, userId),
            ]);
            throw new AppError(502, "sandbox_create_failed", "Could not create the sandbox environment.");
        }

        project.sandboxId = sandboxId;
        project.lastOpenedAt = new Date();
        await project.save();
        return view(sandboxId, record, false);
    } finally {
        await releaseLock(projectId);
    }
}

export async function stopSandbox(sandboxId, userId) {
    await Promise.all([deletePod(sandboxId), deleteService(sandboxId)]);
    await deleteSandboxRecord(sandboxId, userId);
    await Project.updateOne({ sandboxId }, { $unset: { sandboxId: 1 } });
}

export async function handleSandboxExpired(sandboxId) {
    await Promise.all([deletePod(sandboxId), deleteService(sandboxId)]);
    await Project.updateOne({ sandboxId }, { $unset: { sandboxId: 1 } });
}

export async function sandboxStatus(project, userId) {
    if (!project.sandboxId) return { running: false };
    const record = await getSandbox(project.sandboxId);
    if (!record || record.userId !== userId) return { running: false };
    const pod = await getPodStatus(project.sandboxId);
    return { running: true, sandboxId: project.sandboxId, phase: pod.phase, ready: pod.ready };
}
