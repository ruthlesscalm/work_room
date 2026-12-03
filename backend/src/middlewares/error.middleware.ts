import type { ErrorRequestHandler } from "express";
import AppError from "../errors/AppError.js";
import type { ApiResponse } from "../types/api.types.js";

const errorMiddleware: ErrorRequestHandler<unknown, ApiResponse> = (err, req, res, next) => {
  if(err && typeof err === "object" && "type" in err && err.type === "entity.parse.failed"){
    err = new AppError("Invalid JSON payload", 400, "INVALID_JSON_PAYLOAD");
  }
  if(err instanceof AppError){
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.messageCode
    })
  }

  console.error(err);
  return res.status(500).json({
    success: false,
    error: "Internal Server Error",
    code: "INTERNAL_SERVER_ERROR",
  })
}

export default errorMiddleware;
