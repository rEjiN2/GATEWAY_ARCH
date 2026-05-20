import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { masterService } from "./master.service";
import { handleControllerError } from "@shared/utils";

export class MasterController {
  getMakeList = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await masterService.getMakeList(req.body || {});
      res.status(httpStatus.OK).json({ status: true,data: result.data, message: result.message || "Makes retrieved successfully" });
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  getBodyList = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await masterService.getBodyList(req.body || {});
      res.status(httpStatus.OK).json({status: true,data: result.data,message: result.message || "Bodies retrieved successfully"});
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  getModelList = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await masterService.getModelList(req.body || {});
      res.status(httpStatus.OK).json({ status: true,data: result.data,message: result.message || "Models retrieved successfully",});
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  getBranchList = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await masterService.getBranchList(req.body || {});
      res.status(httpStatus.OK).json({status: true, data: result.data, message: result.message || "Branches retrieved successfully"});
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  getBuyerLimitList = async(_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await masterService.getBuyerLimitList();
      res.status(httpStatus.OK).json({status: true, data: result.data, message: result.message || "Buyer limit list retrieved successfully"});
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  async getSellerPlanList(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await masterService.getSellerPlanList(req.body as any);
      res.status(httpStatus.OK).json({status: true, data: result.data, message: result.message || "Seller plan list retrieved successfully"});
    } catch (error) {
      handleControllerError(error, next);
    }
}
}

export const masterController = new MasterController();

