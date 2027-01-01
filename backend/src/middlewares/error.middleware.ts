import type { ErrorRequestHandler } from "express";
import AppError from "../errors/AppError.js";
import type { ApiResponse } from "../types/api.types.js";
import logger from "../lib/logger.js";

const errorMiddleware: ErrorRequestHandler<unknown, ApiResponse> = (
  err: unknown,
  _req,
  res,
  _next,
) => {
  if (
    err &&
    typeof err === "object" &&
    "code" in err &&
    "keyValue" in err &&
    err.keyValue &&
    typeof err.keyValue === "object" &&
    err.code === 11000
  ) {
    const duplicateField = Object.keys(err.keyValue)[0];
    if (!duplicateField) {
      return res.status(409).json({
        success: false,
        error: `Duplicate value already exists.`,
        code: `DUPLICATE_KEY`,
      });
    }
    if (duplicateField === "username") {
      return res.status(400).json({
        success: false,
        error: "Username is already taken. Pick another username",
        code: "USERNAME_UNAVAILABLE",
      });
    }
    if (duplicateField === "email") {
      return res.status(409).json({
        success: false,
        error: "User is already registered",
        code: "USER_EXISTS",
      });
    }
    return res.status(409).json({
      success: false,
      error: `${duplicateField} already exists.`,
      code: `DUPLICATE_${duplicateField?.toUpperCase()}`,
    });
  }

  if (
    err &&
    typeof err === "object" &&
    "type" in err &&
    err.type === "entity.parse.failed"
  ) {
    err = new AppError("Invalid JSON payload", 400, "INVALID_JSON_PAYLOAD");
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.messageCode,
    });
  }

  logger.error({ err }, "Unhandled Error");
  return res.status(500).json({
    success: false,
    error: "Internal Server Error",
    code: "INTERNAL_SERVER_ERROR",
  });
};

export default errorMiddleware;
