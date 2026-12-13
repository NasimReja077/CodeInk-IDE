import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { aiRateLimit } from "../middlewares/rateLimit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { invokeAgent } from "../controllers/agent.controller.js";
import { invokeSchema } from "../validators/agent.validator.js";

const agentRouter = Router();

agentRouter.post(
    "/invoke",
    authenticate,
    aiRateLimit,
    validate(invokeSchema),
    invokeAgent
);

export default agentRouter;
