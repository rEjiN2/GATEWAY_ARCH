import { Request, Response, NextFunction } from "express";
import logger from "../../core/logger";

const logRequest = (req: Request, _res: Response, next: NextFunction): void => {
  logger.info(`Request URL: ${req.url}`);
  logger.info(`Request Body: ${JSON.stringify(req.body)}`);
  next();
};

export default logRequest;
