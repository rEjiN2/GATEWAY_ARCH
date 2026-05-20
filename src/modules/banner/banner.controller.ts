import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { bannerService } from "./banner.service";
import { handleControllerError } from "@shared/utils";
import { BANNER_MESSAGES } from "@shared/constants";

export class BannerController {

  getAllBanners = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await bannerService.getAllBanners(req.query.status as string, req.query.langspec as string);
      res.status(httpStatus.OK).json({status: true, data: result.data, message: BANNER_MESSAGES.BANNERS_RETRIEVED_SUCCESSFULLY});
    } catch (error) {
      handleControllerError(error, next);
    }
  }
}

export const bannerController = new BannerController();
