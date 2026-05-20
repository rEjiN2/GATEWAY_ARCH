import httpStatus from "http-status";
import { Request, Response, NextFunction } from "express";
import logger from "../logger";
import config from "../../config/config";
import { ApiError } from "../../shared/utils/apiError";
import {
  isDBError,
  getDBErrorMessage,
} from "../../shared/utils/dbErrorHandler";
import { environment } from "../../shared/constants";

const { PROD } = environment;

const errorConverter = (
  err: Error,
  _req: Request,
  _res: Response,
  next: NextFunction
): void => {
  let error = err;
  if (!(error instanceof ApiError)) {
    let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
    let message =
      error.message ||
      httpStatus[httpStatus.INTERNAL_SERVER_ERROR] ||
      "Internal Server Error";

    if (isDBError(error)) {
      statusCode = httpStatus.BAD_REQUEST;
      const dbMessage = getDBErrorMessage(error);
      message = dbMessage || message;
    }

    error = new ApiError(statusCode, message, false);
    if (err.stack) {
      (error as Error).stack = err.stack;
    }
  }
  next(error);
};

const errorHandler = (
  err: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let { statusCode, message } = err;
  if (config.ENV === PROD && !err.isOperational) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
    message =
      (httpStatus[httpStatus.INTERNAL_SERVER_ERROR] as string) ||
      "Internal Server Error";
  }

  res.locals.errorMessage = err.message;

	  const response: {
	    status: boolean;
	    code: number;
	    message: string;
	    errors?: unknown;
	    stack?: string;
	  } = {
	    status: false,
	    code: statusCode,
	    message,
	    ...(err.errors !== undefined && { errors: err.errors }),
	    ...(config.ENV === "development" && { stack: err.stack }),
	  };

  if (config.ENV === "development") {
    logger.error(err);
  }

  res.status(statusCode).send(response);
};

export { errorConverter, errorHandler };
