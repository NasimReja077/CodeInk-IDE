import { AppError } from "../utils/AppError.js";

export const validate = (schema, source = "body") => (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
        const issue = result.error.issues[0];
        const where = issue.path.length ? `${issue.path.join(".")}: ` : "";
        return next(new AppError(400, "validation", `${where}${issue.message}`));
    }

    Object.defineProperty(req, source, {
        value: result.data,
        writable: true,
        enumerable: true,
        configurable: true,
    });
    next();
};
