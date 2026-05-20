import { ApiError } from "@utils/apiError";
import httpStatus from "http-status";
import {
  GetActiveAuctionsParams,
  GetAuctionCalendarParams,
  AuctionServiceResponse,
} from "./auction.types";
import mongoose from "mongoose";
import { AddFields, Aggregate, ExactMatch, IDMatch, Lookup, LookupWithExtraPipeline, makeObjectId, Match, Project, ReplaceRoot } from "@core/database";
import { Auction } from "../../models/Auction";
import { AUCTION_MESSAGES, AUCTION_VEHICLE_STATUS, COMMON_MESSAGES, defaultImages } from "@shared/constants";

export class AuctionService {

  async getActiveAuctions(_data: GetActiveAuctionsParams): Promise<AuctionServiceResponse> {
    try {
      const { fromDate, toDate } = _data;

      const end = new Date(toDate);
      end.setDate(end.getDate() + 1);

      const pipeline: mongoose.PipelineStage[] = [];
      const auctionVehiclesPipeline: mongoose.PipelineStage[] = [];

      Match(pipeline, {
        isAuctionActive: true,
        ...((fromDate && toDate) ? { auctionDate: { $gte: new Date(fromDate), $lt: end } } : {})
      });
      Lookup(pipeline, "branchs", "branchId", "_id", "branch");
      AddFields(pipeline, "branch", { $arrayElemAt: ["$branch", 0] });
      ExactMatch(auctionVehiclesPipeline, "status", AUCTION_VEHICLE_STATUS.PENDING);
      LookupWithExtraPipeline(pipeline, "auctionvehicles", "_id", "auctionId", "auctionPendingCar", auctionVehiclesPipeline);
      Match(pipeline, { $expr: { $gt: [{ $size: "$auctionPendingCar" }, 0] } });
      Project(pipeline, { title: 1, branchName: "$branch.branchName", auctionDate: 1 });
      const data = await Aggregate(Auction, pipeline);
      return { status: true, data, message: AUCTION_MESSAGES.ACTIVE_AUCTIONS_RETRIEVED_SUCCESSFULLY };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, COMMON_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getAuctionDetails(auctionId: string): Promise<AuctionServiceResponse> {
    try {
      const pipeline: mongoose.PipelineStage[] = [];
      IDMatch(pipeline, "_id", auctionId);
      Lookup(pipeline, "branchs", "branchId", "_id", "branch");
      ReplaceRoot(pipeline, {
        $mergeObjects: [
          "$$ROOT",
          {
            branch: {
              $arrayElemAt: ["$branch", 0],
            },
          },
        ],
      });
      Project(pipeline, { branchs: 0 });
      const data = await Aggregate(Auction, pipeline);
      return { status: true, data, message: AUCTION_MESSAGES.AUCTION_DETAILS_RETRIEVED_SUCCESSFULLY };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, COMMON_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getAuctionCalendar(params: GetAuctionCalendarParams): Promise<AuctionServiceResponse> {
    try {
      const end = new Date(params.endDate);
      end.setDate(end.getDate() + 1);

      const pipeline: mongoose.PipelineStage[] = [];
      Match(pipeline, {
        ...(params.startDate && params.endDate ? { auctionDate: { $gte: new Date(params.startDate), $lt: end } } : {}),
        ...(params.branchId ? { branchId: makeObjectId(params.branchId) } : {}),
        ...(params.isAuctionActive ? { isAuctionActive: params.isAuctionActive } : {}),
      });
      Lookup(pipeline, "branchs", "branchId", "_id", "branch");
      AddFields(pipeline, "branch", { $arrayElemAt: ["$branch", 0] });
      Project(pipeline, {
        title: { $trim: { input: "$title" }},
        auctionType: 1,
        isAuctionActive: 1,
        image: { $cond: { if: { $eq: ["$image", ""] }, then: defaultImages.defaultAuctionImage, else: "$image"}},
        auctionDate: 1,
        auctionTime: 1,
        date: { $dateToString: { format: "%d-%m-%Y", date: "$auctionDate" }},
        time: { $dateToString: { format: "%H:%M:%S", date: "$auctionDate" }},
        branchId: 1,
        branchName: { $trim: { input: "$branch.branchName" }},
      });
      const data = await Aggregate(Auction, pipeline);
      return { status: true, data, message: AUCTION_MESSAGES.AUCTION_CALENDAR_RETRIEVED_SUCCESSFULLY };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, COMMON_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }


}

export const auctionService = new AuctionService();
