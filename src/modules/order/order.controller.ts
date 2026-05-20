import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { orderService } from "./order.service";
import { handleControllerError } from "@shared/utils";

class OrderController {
  createOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).userId as string;
      const result = await orderService.createOrder(userId, req.body);
      res.status(httpStatus.CREATED).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId   = (req as any).userId as string;
      const userType = (req as any).user?.userType as number;
      const result   = await orderService.getOrders(userId, userType, req.body);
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

  getBuyerAnalytics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId   = (req as any).userId as string;
      const userType = (req as any).user?.userType as number;
      const result   = await orderService.getBuyerAnalytics(userId, userType, req.body);
      res.status(httpStatus.OK).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getTransactionAnalytics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId   = (req as any).userId as string;
      const userType = (req as any).user?.userType as number;
      const result   = await orderService.getTransactionAnalytics(userId, userType, req.body);
      res.status(httpStatus.OK).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };
}

export const orderController = new OrderController();
