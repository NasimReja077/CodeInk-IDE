import mongoose from "mongoose";
import { env } from "../config/env.js";
import Project from "../models/project.model.js";
import { AppError } from "../utils/errors.js";

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function ownedProject(id, userId) {
    const project = await Project.findOne({ _id: id, user: userId });
    if (!project) {
        throw new AppError(
            404,
            "project_not_found",
            "Project not found or access denied"
        );
    }
    return project;
}

export async function createProject(userId, input) {
    const count = await Project.countDocuments({ user: userId });
    if (count >= env.maxProjectsPerUser) {
        throw new AppError(
            403,
            "project_limit",
            `You can have at most ${env.maxProjectsPerUser} projects.`
        );
    }
    return Project.create({ user: userId, ...input });
}

export async function listProjects(userId, { page, limit, q }) {
    const filter = { user: new mongoose.Types.ObjectId(userId) };
    if (q) filter.title = { $regex: escapeRegex(q), $options: "i" };

    const [projects, total] = await Promise.all([
        Project.find(filter)
            .sort({ updatedAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        Project.countDocuments(filter),
    ]);

    return {
        projects,
        page,
        limit,
        total,
        hasMore: page * limit < total,
    };
}

export async function updateProject(id, userId, title) {
    const project = await ownedProject(id, userId);
    project.title = title;
    await project.save();
    return project;
}

export async function deleteProject(project) {
    await project.deleteOne();
}
