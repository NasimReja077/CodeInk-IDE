import * as projectService from "../services/project.service.js";
import {
    startSandbox,
    stopSandbox,
    sandboxStatus,
} from "../services/sandbox.service.js";

export async function createProject(req, res) {
    const project = await projectService.createProject(req.user.id, req.body);
    res.status(201).json({
        message: "Project created successfully",
        project,
    });
}

export async function listProjects(req, res) {
    const result = await projectService.listProjects(req.user.id, req.query);
    res.status(200).json({
        message: "Projects retrieved successfully",
        ...result,
    });
}

export async function getProject(req, res) {
    const project = await projectService.ownedProject(req.params.id, req.user.id);
    res.status(200).json({ project });
}

export async function updateProject(req, res) {
    const project = await projectService.updateProject(
        req.params.id,
        req.user.id,
        req.body.title
    );
    res.status(200).json({ message: "Project updated", project });
}

export async function deleteProject(req, res) {
    const project = await projectService.ownedProject(req.params.id, req.user.id);
    if (project.sandboxId) {
        await stopSandbox(project.sandboxId, req.user.id);
    }
    await projectService.deleteProject(project);
    res.status(200).json({ message: "Project deleted" });
}

export async function getSandboxStatus(req, res) {
    const project = await projectService.ownedProject(req.params.id, req.user.id);
    res.status(200).json(await sandboxStatus(project, req.user.id));
}

export async function startProjectSandbox(req, res) {
    const project = await projectService.ownedProject(
        req.body.projectId,
        req.user.id
    );
    const sandbox = await startSandbox({ userId: req.user.id, project });
    res.status(sandbox.reused ? 200 : 201).json({
        message: sandbox.reused
            ? "Sandbox already running"
            : "Sandbox environment created successfully",
        ...sandbox,
    });
}

export async function stopProjectSandbox(req, res) {
    const project = await projectService.ownedProject(
        req.body.projectId,
        req.user.id
    );
    if (project.sandboxId) {
        await stopSandbox(project.sandboxId, req.user.id);
    }
    res.status(200).json({ message: "Sandbox stopped" });
}
