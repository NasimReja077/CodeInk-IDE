import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { startSandboxLimiter } from "../middlewares/rateLimit.middleware.js";
import {
    createProject,
    listProjects,
    getProject,
    updateProject,
    deleteProject,
    getSandboxStatus,
    startProjectSandbox,
    stopProjectSandbox,
} from "../controllers/sandbox.controller.js";
import {
    createProjectSchema,
    updateProjectSchema,
    projectParamsSchema,
    projectRefSchema,
    projectListSchema,
} from "../validators/project.validator.js";

const router = Router();

router.use(authMiddleware);

router.post("/project", validate(createProjectSchema), createProject);
router.get("/project", validate(projectListSchema, "query"), listProjects);
router.get("/project/:id", validate(projectParamsSchema, "params"), getProject);
router.patch(
    "/project/:id",
    validate(projectParamsSchema, "params"),
    validate(updateProjectSchema),
    updateProject
);
router.delete(
    "/project/:id",
    validate(projectParamsSchema, "params"),
    deleteProject
);
router.get(
    "/project/:id/sandbox",
    validate(projectParamsSchema, "params"),
    getSandboxStatus
);
router.post(
    "/start",
    startSandboxLimiter,
    validate(projectRefSchema),
    startProjectSandbox
);
router.post("/stop", validate(projectRefSchema), stopProjectSandbox);

export default router;
