import { AppError } from "../utils/AppError.js";

export function invalidJsonHandler(error, req, res, next) {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            error: {
                code: "invalid_json",
                message: "Invalid JSON request body",
            },
        });
    }
    next(error);
}

export function notFound(req, res) {
    res.status(404).json({
        error: {
            code: "not_found",
            message: "Route not found",
        },
    });
}

export function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);

    const status = error instanceof AppError ? error.status : 500;
    const code = error instanceof AppError ? error.code : "internal";
    const message =
        error instanceof AppError
            ? error.message
            : "Something went wrong.";

    if (status >= 500) console.error(error);
    res.status(status).json({ error: { code, message } });
}
