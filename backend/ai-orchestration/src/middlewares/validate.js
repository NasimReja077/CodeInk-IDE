import { AppError } from "../utils/errors.js";

/** validate(schema, "body" | "query" | "params") — replaces the value with the parsed result. */
export const validate = (schema, source = "body") => (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
        const issue = result.error.issues[0];
        const where = issue.path.length ? `${issue.path.join(".")}: ` : "";
        throw new AppError(400, "validation", `${where}${issue.message}`);
    }
    if (source === "body") req.body = result.data;
    else Object.defineProperty(req, source, { value: result.data, writable: true, enumerable: true, configurable: true });
    next();
};
