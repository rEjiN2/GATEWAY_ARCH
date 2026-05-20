import { Aggregate, makeObjectId, Match, Project, Sort, Unwind, Lookup, AddFields } from "@core/database";
import { GetPrebidParams, GetBidsParams, GetBidHistoryParams, BidServiceResponse } from "./bid.types";
import mongoose from "mongoose";
import { Bid, BidHistoryLog } from "models";
import httpStatus from "http-status";
import { ApiError } from "@shared/utils";
import { BID_MESSAGES, BID_STATUS, BID_TYPE, GLOBAL_ERROR_MESSAGES, USER_TYPE_STATUS } from "@shared/constants";

export class BidService {
  async getPreBids(_data: GetPrebidParams = {} as GetPrebidParams): Promise<BidServiceResponse> {
    try {
      const pipeline: mongoose.PipelineStage[] = [];

      Match(pipeline, {
        status     : BID_STATUS.OPEN,
        bidType    : BID_TYPE.PRE,
        inventoryId: makeObjectId(_data.inventoryId),
        auctionId  : makeObjectId(_data.auctionId),
      });
      Sort(pipeline, { createdAt: -1 });
      Lookup(pipeline, "inventorys", "inventoryId", "_id", "inventorys");
      Unwind(pipeline, "$inventorys");
      Lookup(pipeline, "auctions", "auctionId", "_id", "auctions");
      Unwind(pipeline, "$auctions");
      if (_data.userId) {
        Lookup(pipeline, "bids", "auctionId", "auctionId", "userbids");
        AddFields(pipeline, "userbids", {
          $filter: {
            input: "$userbids",
            as   : "userbid",
            cond : {
              $and: [
                { $eq: ["$$userbid.userId", _data.userId] },
                { $eq: ["$$userbid.inventoryId", _data.inventoryId] },
                { $eq: ["$$userbid.status", BID_STATUS.OPEN] },
                { $eq: ["$$userbid.bidType", BID_TYPE.PRE] },
              ],
            },
          },
        });
      }
      Project(pipeline, {
        userName  : "$userName",
        bidStatus : "$status",
        bidType   : "$bidType",
        createdAt : "$createdAt",
        bidDetails: {
          userBidAmount  : { $arrayElemAt: ["$userbids.calcAmount", -1] },
          latestBidAmount: "$calcAmount",
        },
      });

      const data = await Aggregate(Bid, pipeline);
      return { status: true, data, message: "Pre bids retrieved successfully" };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getBids(userId: string, userType: number, params: GetBidsParams): Promise<BidServiceResponse> {
    try {
      const page      = params.page || 1;
      const pageLimit = params.pageLimit || 10;
      const skip      = (page - 1) * pageLimit;

      const matchFilter: Record<string, any> = {};

      const effectiveUserId = (USER_TYPE_STATUS.buyer as readonly number[]).includes(userType) ? userId : params.userId;
      if (effectiveUserId) matchFilter.userId = makeObjectId(effectiveUserId);
      if (params.auctionId) matchFilter.auctionId = makeObjectId(params.auctionId);
      if (params.inventoryId) matchFilter.inventoryId = makeObjectId(params.inventoryId);
      if (params.status) matchFilter.status = params.status;
      if (params.bidType) matchFilter.bidType = params.bidType;
      if (params.fromDate || params.toDate) {
        matchFilter.createdAt = {
          ...(params.fromDate ? { $gte: new Date(params.fromDate) } : {}),
          ...(params.toDate ? { $lte: new Date(params.toDate) } : {}),
        };
      }
      if (params.search) {
        matchFilter.$or = [
          { userName   : { $regex: params.search, $options: "i" } },
          { displayName: { $regex: params.search, $options: "i" } },
        ];
      }

      const basePipeline: mongoose.PipelineStage[] = [{ $match: matchFilter }];

      const [countResult, data] = await Promise.all([
        Aggregate(Bid, [...basePipeline, { $count: "total" }]),
        Aggregate(Bid, [
          ...basePipeline,
          { $sort: { createdAt: -1 } },
          { $skip: skip },
          { $limit: pageLimit },
          {
            $lookup: {
              from        : "inventorys",
              localField  : "inventoryId",
              foreignField: "_id",
              as          : "inventory",
              pipeline    : [{ $project: { vin: 1, year: 1, make: 1, models: 1, engine: 1, milage: 1, lotNo: 1 } }],
            },
          },
          { $unwind: { path: "$inventory", preserveNullAndEmptyArrays: true } },
          {
            $lookup: {
              from        : "auctions",
              localField  : "auctionId",
              foreignField: "_id",
              as          : "auction",
              pipeline    : [{ $project: { title: 1 } }],
            },
          },
          { $unwind: { path: "$auction", preserveNullAndEmptyArrays: true } },
          {
            $lookup: {
              from        : "vinimages",
              localField  : "inventoryId",
              foreignField: "inventoryId",
              as          : "images",
              pipeline    : [{ $match: { imageType: "inventory" } }, { $limit: 1 }],
            },
          },
          {
            $project: {
              userName           : 1, displayName: 1,
              bidStatus          : "$status", bidType: 1,
              currAmount         : 1, calcAmount: 1, counterOfferAmount: 1,
              createdAt          : 1, auctionId: 1, inventoryId: 1,
              "inventory.vin"    : 1, "inventory.year": 1, "inventory.make": 1,
              "inventory.models" : 1, "inventory.engine": 1, "inventory.milage": 1,
              "inventory.lotNo"  : 1, "auction.title": 1,
              image              : { $arrayElemAt: ["$images.image", 0] },
            },
          },
        ]),
      ]);

      const totalCount = countResult[0]?.total || 0;
      return {
        status    : true,
        data,
        hasMore   : skip + data.length < totalCount,
        totalCount,
        message   : BID_MESSAGES.BIDS_FETCHED,
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getBidHistory(userId: string, userType: number, params: GetBidHistoryParams): Promise<BidServiceResponse> {
    try {
      const page      = params.page || 1;
      const pageLimit = params.pageLimit || 10;
      const skip      = (page - 1) * pageLimit;

      const matchFilter: Record<string, any> = {};

      const effectiveUserId = (USER_TYPE_STATUS.buyer as readonly number[]).includes(userType) ? userId : params.userId;
      if (effectiveUserId) matchFilter.userId = makeObjectId(effectiveUserId);
      if (params.inventoryId) matchFilter.inventoryId = makeObjectId(params.inventoryId);
      if (params.status) matchFilter.status = params.status;
      if (params.bidType) matchFilter.bidType = params.bidType;
      if (params.search) {
        matchFilter.$or = [
          { userName: { $regex: params.search, $options: "i" } },
        ];
      }

      const basePipeline: mongoose.PipelineStage[] = [{ $match: matchFilter }];

      const [countResult, data] = await Promise.all([
        Aggregate(BidHistoryLog, [...basePipeline, { $count: "total" }]),
        Aggregate(BidHistoryLog, [
          ...basePipeline,
          { $sort: { createdAt: -1 } },
          { $skip: skip },
          { $limit: pageLimit },
          {
            $lookup: {
              from        : "inventorys",
              localField  : "inventoryId",
              foreignField: "_id",
              as          : "inventory",
              pipeline    : [{ $project: { vin: 1, year: 1, make: 1, models: 1, engine: 1, milage: 1, lotNo: 1 } }],
            },
          },
          { $unwind: { path: "$inventory", preserveNullAndEmptyArrays: true } },
          {
            $lookup: {
              from        : "auctions",
              localField  : "auctionId",
              foreignField: "_id",
              as          : "auction",
              pipeline    : [{ $project: { title: 1 } }],
            },
          },
          { $unwind: { path: "$auction", preserveNullAndEmptyArrays: true } },
          {
            $lookup: {
              from        : "vinimages",
              localField  : "inventoryId",
              foreignField: "inventoryId",
              as          : "images",
              pipeline    : [{ $match: { imageType: "inventory" } }, { $limit: 1 }],
            },
          },
          {
            $project: {
              userName           : 1, displayName: 1,
              bidStatus          : "$status", bidType: 1,
              currAmount         : 1, calcAmount: 1,
              isMarkedUnSoldByCron: 1, isCounterOfferGiven: 1,
              createdAt          : 1, auctionId: 1, inventoryId: 1,
              "inventory.vin"    : 1, "inventory.year": 1, "inventory.make": 1,
              "inventory.models" : 1, "inventory.engine": 1, "inventory.milage": 1,
              "inventory.lotNo"  : 1, "auction.title": 1,
              image              : { $arrayElemAt: ["$images.image", 0] },
            },
          },
        ]),
      ]);

      const totalCount = countResult[0]?.total || 0;
      return {
        status    : true,
        data,
        hasMore   : skip + data.length < totalCount,
        totalCount,
        message   : BID_MESSAGES.HISTORY_FETCHED,
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }
}

export const bidService = new BidService();
