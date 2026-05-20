import httpStatus from "http-status";
import { NextFunction } from "express";
import { ApiError } from "./apiError";

export const handleControllerError = (
  error: unknown,
  next: NextFunction,
  fallbackMessage = "Internal server error",
): void => {
  if (error instanceof ApiError) {
    next(error);
    return;
  }

  const message =
    error instanceof Error && error.message ? error.message : fallbackMessage;

  next(new ApiError(httpStatus.INTERNAL_SERVER_ERROR, message));
}

