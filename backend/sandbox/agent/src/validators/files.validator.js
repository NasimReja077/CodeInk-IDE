import * as z from "zod";
import { LIMITS } from "../config/config.js";

const filePath = z.string().trim().min(1).max(500);
const fileEntry = z
    .object({
        file: filePath.optional(),
        files: filePath.optional(),
        content: z.string().max(LIMITS.writeBytes, "File is too large"),
    })
    .refine((value) => value.file ?? value.files, {
        message: "file is required",
    })
    .transform((value) => ({
        file: value.file ?? value.files,
        content: value.content,
    }));

export const listSchema = z.object({});
export const readSchema = z.object({
    files: z.string().trim().min(1, "No files specified"),
});
export const updateSchema = z.object({
    updates: z.array(fileEntry).min(1).max(50),
});
export const createSchema = z.object({
    files: z.array(fileEntry).min(1).max(50),
});
export const editSchema = z.object({
    file: filePath,
    old_string: z.string().min(1).max(100_000),
    new_string: z.string().max(100_000),
});
export const folderSchema = z.object({ path: filePath });
export const removeSchema = z.object({ file: filePath });
export const renameSchema = z.object({ from: filePath, to: filePath });
export const searchSchema = z.object({
    q: z.string().trim().min(2).max(200),
});
export const devLogsSchema = z.object({
    lines: z.coerce.number().int().min(1).max(500).default(80),
});
export const installSchema = z.object({
    packages: z.array(
        z.string().regex(
            /^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*(@[\w.^~<>=*-]+)?$/i,
            "Invalid package name"
        )
    ).min(1).max(8),
});
export const checkSchema = z.object({
    script: z.enum(["build", "lint"]).default("build"),
});
