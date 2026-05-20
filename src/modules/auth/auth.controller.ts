import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { authService } from "./auth.service";
import { handleControllerError } from "@shared/utils";
import {
  ActiveSessionsInput,
  ChangePasswordInput,
  LoginInput,
  LogoutAllSessionsInput,
  LogoutInput,
  RegisterInput,
  ResendOtpInput,
  ResetPasswordInput,
  UpdatePasswordInput,
  VerifyForgetPasswordOtpInput,
  VerifyOtpInput,
} from "./auth.types";

export class AuthController {
  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.register(req.body as RegisterInput);
      res.status(httpStatus.CREATED).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.login(req.body as LoginInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = (req.headers["x-access-token"] as string) || "";
      const result = await authService.logout(req.userId as string, token, req.body as LogoutInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getActiveSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.getActiveSessions(req.userId as string, req.body as ActiveSessionsInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  logoutAllSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.logoutAllSessions(req.userId as string, req.body as LogoutAllSessionsInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.resetPassword(req.body as ResetPasswordInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  verifyOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.verifyOtp(req.body as VerifyOtpInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  verifyForgetPasswordOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.verifyForgetPasswordOtp(req.body as VerifyForgetPasswordOtpInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  resendOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.resendOtp(req.body as ResendOtpInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.changePassword(req.userId as string, req.body as ChangePasswordInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  updatePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.updatePassword(req.body as UpdatePasswordInput);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  };
}

export const authController = new AuthController();
