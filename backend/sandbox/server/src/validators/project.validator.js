import * as z from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "invalid project id");

export const createProjectSchema = z.object({
    title: z.string().trim().min(1).max(100).default("Untitled Project"),
});

export const updateProjectSchema = z.object({
    title: z.string().trim().min(1).max(100),
});

export const projectParamsSchema = z.object({ id: objectId });
export const projectRefSchema = z.object({ projectId: objectId });
export const projectListSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    q: z.string().trim().max(100).optional(),
});
