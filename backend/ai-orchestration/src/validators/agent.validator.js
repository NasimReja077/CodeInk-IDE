import * as z from "zod";
import { env } from "../config/env.js";

const SANDBOX_ID = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

export const invokeSchema = z
    .object({
        message: z
            .string()
            .trim()
            .min(1, "message is required")
            .max(env.maxMessageChars),
        sandboxId: z
            .string()
            .max(48)
            .regex(SANDBOX_ID, "invalid sandboxId")
            .optional(),
        projectId: z
            .string()
            .max(48)
            .regex(SANDBOX_ID, "invalid projectId")
            .optional(),
    })
    .transform((value) => ({
        message: value.message,
        sandboxId: value.sandboxId ?? value.projectId,
    }))
    .refine((value) => Boolean(value.sandboxId), {
        message: "sandboxId is required",
        path: ["sandboxId"],
    });
