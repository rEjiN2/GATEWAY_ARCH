import morgan from "morgan";
import { Request, Response, RequestHandler } from "express";
import config from "./config";
import logger from "../core/logger";

morgan.token("message", (_req: Request, res: Response) => res.locals.errorMessage || "");

const getIpFormat = (): string =>
  config.ENV === "production" ? ":remote-addr - " : "";
const successResponseFormat = `${getIpFormat()}:method :url :status - :response-time ms`;
const errorResponseFormat = `${getIpFormat()}:method :url :status - :response-time ms - message: :message`;

const successHandler: RequestHandler = morgan(successResponseFormat, {
  skip: (_req: Request, res: Response) => res.statusCode >= 400,
  stream: {
    write: (message: string) => logger.info(`Success: ${message.trim()}`),
  },
});

const morganErrorHandler: RequestHandler = morgan(errorResponseFormat, {
  skip: (_req: Request, res: Response) => res.statusCode < 400,
  stream: {
    write: (message: string) => logger.error(`Exception: ${message.trim()}`),
  },
});

export { successHandler, morganErrorHandler };

