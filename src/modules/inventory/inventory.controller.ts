import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { inventoryService } from "./inventory.service";
import { handleControllerError } from "@shared/utils";
import { WatchlistAddParams, WatchlistDeleteParams, WatchlistListParams } from "./inventory.types";

export class InventoryController {
  getAuctionVehicles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await inventoryService.getAuctionVehicles(req.body || {});
      res.status(httpStatus.OK).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  getInventoryDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await inventoryService.getInventoryDetails(req.query as any);
      res.status(httpStatus.OK).json({ status: true, data: result.data, message: result.message || "Inventory details retrieved successfully" });
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  watchlistAdd = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await inventoryService.watchlistAdd(req.userId as string, req.user?.userType as number, req.body as WatchlistAddParams);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  watchlistDelete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await inventoryService.watchlistDelete((req.body as WatchlistDeleteParams).watchlistId);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  watchlistList = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await inventoryService.watchlistList(req.userId as string, req.user?.userType as number, req.body as WatchlistListParams);
      res.status(httpStatus.OK).json(result);
    } catch (error) {
      handleControllerError(error, next);
    }
  }
}

export const inventoryController = new InventoryController();
