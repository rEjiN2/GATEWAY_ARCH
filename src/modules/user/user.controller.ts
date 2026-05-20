import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { userService } from "./user.service";
import { handleControllerError } from "@shared/utils";
import { SendOtpInput, UpdateUserInput } from "./user.types";

export class UserController {

  checkValid = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const isValid = await userService.checkValid(req.body);
      res.status(httpStatus.OK).json({ status: true, data: isValid.data, message: "Email validation result" });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  acceptTerms = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await userService.acceptTerms(req.userId as string);
      res.status(httpStatus.OK).json({ status: true, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await userService.getMe(req.userId as string);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  sendOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await userService.sendOtp(req.userId as string, req.body as SendOtpInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId   = req.userId as string;
      const userType = (req as any).user?.userType as number;
      const result   = await userService.updateUser(userId, userType, req.body as UpdateUserInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

}

export const userController = new UserController();
