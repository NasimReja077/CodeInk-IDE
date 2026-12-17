import { config } from "../config/config.js";
import ApiError from "../utils/ApiError.js";

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let error = err;

  if (err.name === "MulterError") {
    error =
      err.code === "LIMIT_FILE_SIZE"
        ? new ApiError(
            413,
            `Image is too large. Maximum size is ${Math.round(config.avatar.maxBytes / 1024 / 1024)} MB.`,
          )
        : new ApiError(400, 'Invalid upload. Send one image in the "avatar" field.');
  } else if (err.name === "CastError") {
    error = new ApiError(400, "Invalid identifier");
  } else if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "value";
    error = new ApiError(409, `${field} already exists`);
  } else if (err.name === "ValidationError" && err.errors) {
    error = new ApiError(
      400,
      Object.values(err.errors)
        .map((item) => item.message)
        .join(", "),
    );
  } else if (err.type === "entity.parse.failed") {
    error = new ApiError(400, "Malformed JSON body");
  } else if (err.type === "entity.too.large") {
    error = new ApiError(413, "Request body too large");
  }

  const statusCode = error.statusCode || 500;
  if (statusCode >= 500) console.error("Error:", err);

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && config.isProduction ? "Internal Server Error" : error.message,
    ...(config.env === "development" && { stack: err.stack }),
  });
};

export default errorHandler;
