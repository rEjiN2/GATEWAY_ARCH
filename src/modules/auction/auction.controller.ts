import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { auctionService } from "./auction.service";
import { handleControllerError } from "@shared/utils";

export class AuctionController {
  getActiveAuctions = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await auctionService.getActiveAuctions(req.body);
      res.status(httpStatus.OK).json({status: true, data: result.data, message: result.message});
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  getAuctionDetails = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await auctionService.getAuctionDetails(req.query.auctionId as string);
      res.status(httpStatus.OK).json({status: true,data: result.data,message: result.message});
    } catch (error) {
      handleControllerError(error, next);
    }
  }

  getAuctionCalendar = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await auctionService.getAuctionCalendar(req.query as any);
      res.status(httpStatus.OK).json({status: true,data: result.data,message: result.message});
    } catch (error) {
      handleControllerError(error, next);
    }
  }
}

export const auctionController = new AuctionController();
