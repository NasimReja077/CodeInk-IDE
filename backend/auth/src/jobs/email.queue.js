import crypto from "node:crypto";
import ApiError from "../utils/ApiError.js";
import { publishEmailJob } from "../config/mq.js";

export const enqueueEmail = async (type, to, data = {}, { priority = 1 } = {}) => {
  const job = { id: crypto.randomUUID(), type, to, data, priority, attempts: 0, createdAt: Date.now() };
  try {
    await publishEmailJob(job);
    return { queued: true, id: job.id };
  } catch (queueError) {
    console.error(`Unable to queue ${type} email:`, queueError.message);
    throw new ApiError(503, "Email service is temporarily unavailable. Please try again shortly.");
  }
};