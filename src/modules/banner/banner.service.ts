import { Find } from "@core/database";
import { ApiError } from "@utils/apiError";
import httpStatus from "http-status";
import { Banner, IBanner } from "../../models/Banner";
import { BannerServiceResponse, mapBannerToResponse } from "./banner.types";
import { COMMON_MESSAGES } from "@shared/constants";

export class BannerService {
  async getAllBanners(_status?: string, _langspec?: string): Promise<BannerServiceResponse> {
    try {
      const query: any = {};
      if (_status) query.status = _status;
      if (_langspec) query.isLang = _langspec;

      const banners = await Find<IBanner>(Banner, query, { image: 1 });
      return { status: true, data: banners.map(mapBannerToResponse) };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, COMMON_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }
}

export const bannerService = new BannerService();
