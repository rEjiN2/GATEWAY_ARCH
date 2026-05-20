import { Response } from "express";

/**
 * Return error response
 * @param res - Express response object
 * @param message - Error message
 * @param statusCode - HTTP status code (default: 400)
 */
export const returnError = (
  res: Response,
  message: string,
  statusCode: number = 400
): void => {
  res.status(statusCode).json({
    status: false,
    message,
    code: statusCode,
  });
};

/**
 * Return server error response
 * @param res - Express response object
 * @param message - Error message
 * @param errorMessage - Additional error details
 */
export const returnServerError = (
  res: Response,
  message: string,
  errorMessage?: string
): void => {
  res.status(500).json({
    status: false,
    message,
    code: 500,
    ...(errorMessage && { error: errorMessage }),
  });
};

