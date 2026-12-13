export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.name = "HttpError";
        this.status = status;
    }
}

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

export function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);
    const status = error instanceof HttpError ? error.status : 500;
    const message = error instanceof HttpError ? error.message : "Internal server error";
    if (status >= 500) console.error(error);
    res.status(status).json({ error: { code: status >= 500 ? "internal" : "request_error", message } });
}
