import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { bidService } from "./bid.service";
import { handleControllerError } from "@shared/utils";

class BidController {
  getPreBids = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as any).user;
      const params = { ...req.body, ...(user && user.id ? { userId: user.id } : {}) };
      const result = await bidService.getPreBids(params);
      res.status(httpStatus.OK).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getBids = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId   = (req as any).userId as string;
      const userType = (req as any).user?.userType as number;
      const result   = await bidService.getBids(userId, userType, req.body);
      res.status(httpStatus.OK).json({
        status    : true,
        data      : result.data,
        hasMore   : result.hasMore,
        totalCount: result.totalCount,
        message   : result.message,
      });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getBidHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId   = (req as any).userId as string;
      const userType = (req as any).user?.userType as number;
      const result   = await bidService.getBidHistory(userId, userType, req.body);
      res.status(httpStatus.OK).json({
        status    : true,
        data      : result.data,
        hasMore   : result.hasMore,
        totalCount: result.totalCount,
        message   : result.message,
      });
    } catch (error) {
      handleControllerError(error, next);
    }
  };
}

export const bidController = new BidController();
