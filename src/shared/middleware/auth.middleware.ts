import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import httpStatus from "http-status";
import { FindOne } from "@core/database";
import { User } from "models";
import config from "@config/config";
import { GLOBAL_ERROR_MESSAGES } from "@shared/constants";

const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const token = (req.headers["x-access-token"] as string) || "";

  if (!token) {
    res.status(httpStatus.UNAUTHORIZED).json({ status: false, message: GLOBAL_ERROR_MESSAGES.UNAUTHORIZED });
    return;
  }

  try {
    const user = await FindOne(User, { sessions: { $elemMatch: { token } } });

    if (!user) {
      res.status(httpStatus.UNAUTHORIZED).json({ status: false, message: GLOBAL_ERROR_MESSAGES.UNAUTHORIZED });
      return;
    }

    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      req.decoded = decoded as string | object;
      req.user = user;
      req.userId = String(user._id);
      next();
    } catch(error) {
      console.log(error)
      res.status(httpStatus.UNAUTHORIZED).json({ status: false, message: GLOBAL_ERROR_MESSAGES.UNAUTHORIZED });
    }
  } catch (error) {
    next(error);
  }
};

export default authenticate;
