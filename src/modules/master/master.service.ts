import mongoose from "mongoose";
import { ApiError } from "@utils/apiError";
import httpStatus from "http-status";
import {
  GetMakeListParams,
  GetBodyListParams,
  GetModelListParams,
  GetBranchListParams,
  MasterServiceResponse,
  GetSellerPlanListParams,
} from "./master.types";
import {
  Aggregate,
  Match,
  Project,
  Lookup,
  LookupWithExtraPipeline,
  AddCountStage,
  AddFields,
} from "@core/database";
import { makeObjectId } from "@core/database";
import { Buyerlimit, Master, Sellerplan } from "../../models/Master";
import { Branch } from "../../models/Branch";
import { BUYER_LIMIT_STATUS } from "@shared/constants";

export class MasterService {
  async getMakeList(postData: GetMakeListParams = {}): Promise<MasterServiceResponse> {
    const pipeline: mongoose.PipelineStage[] = [];
    const { make } = postData || {};

    try {
      if (make) {
        const trimmedMake = make.trim();
        Match(pipeline, { makeName: { $regex: trimmedMake, $options: "i" } });
      }
      Project(pipeline, { makeName: 1, status: 1 });
      const data = await Aggregate(Master.Make, pipeline);
      return { status: true, data, message: "Makes retrieved successfully" };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to fetch makes");
    }
  }

  async getBodyList(postData: GetBodyListParams = {}): Promise<MasterServiceResponse> {
    const { body } = postData || {};
    const pipeline: mongoose.PipelineStage[] = [];
    const inventoryPipeline: mongoose.PipelineStage[] = [];

    try {
      if (body) {
        const trimmedBody = body.trim();
        Match(pipeline, { bodyName: { $regex: trimmedBody, $options: "i", }, });
      }

      Match(inventoryPipeline, { "inventoryStatus": 2 });
      AddCountStage(inventoryPipeline, "totalBodyInventories");
      LookupWithExtraPipeline(pipeline, "inventorys", "_id", "bodyId", "inventory", inventoryPipeline);
      Project(pipeline, { bodyName: 1, bodyCode: 1, status: 1, inventorysCount: { $ifNull: [{ $arrayElemAt: ["$inventory.totalBodyInventories", 0] }, 0] } });
      const data = await Aggregate(Master.Bodys, pipeline);
      return { status: true, data, message: "Bodies retrieved successfully" };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to fetch bodies");
    }
  }

  async getModelList(postData: GetModelListParams = {}): Promise<MasterServiceResponse> {
    const { make, model, makeId } = postData || {};
    const pipeline: mongoose.PipelineStage[] = [];

    try {

      Match(pipeline, {
        ...(model ? { modelName: { $regex: model.trim(), $options: "i" } } : {}),
        ...(makeId ? { makeId: makeObjectId(makeId) } : {}),
      });
      Lookup(pipeline, "makes", "makeId", "_id", "makes");
      AddFields(pipeline, "makes", { $arrayElemAt: ["$makes.makeName", 0] });
      Match(pipeline, {
        ...(make ? { makeName: { $regex: make.trim(), $options: "i" } } : {}),
      });
      Project(pipeline, { modelName: 1, status: 1, makeName: 1, makeId: 1 });
      const data = await Aggregate(Master.Model, pipeline);
      return { status: true, data, message: "Models retrieved successfully" };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to fetch models");
    }
  }

  async getBranchList(postData: GetBranchListParams = {}): Promise<MasterServiceResponse> {
    const { branchName, branchIds } = postData || {};
    const pipeline: mongoose.PipelineStage[] = [];

    try {
      Match(pipeline, {
        ...(branchName ? { branchName: { $regex: branchName.trim(), $options: "i" } } : {}),
        ...(branchIds ? { _id: { $in: branchIds.map(id => makeObjectId(id)) } } : {}),
      });
      Project(pipeline, {
        branchName: 1,
        branchImage: 1,
        branchAddress: 1,
        branchMobile: 1,
        branchEmail: 1,
        contactPerson1: 1,
        contactPerson2: 1,
        openingDay: 1,
        branchDesc: 1,
        status: 1,
        createdAt: 1,
        Trnno: 1,
        fullbranchName: 1,
        mapUrl: 1,
      });
      const data = await Aggregate(Branch, pipeline);
      return { status: true, data, message: "List retrieved successfully" };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to fetch branches");
    }
  }

  async getBuyerLimitList(): Promise<MasterServiceResponse> {
  try {
    const pipeline: mongoose.PipelineStage[] = [];
    Project(pipeline, {
      package: 1,
      deposit: 1,
      creditlimit: 1,
      purchaselimit: 1,
      status: 1,
      parkingDays: { $literal: BUYER_LIMIT_STATUS.FREE_PARKING_DAYS },
      perDayStorageWithVat: { $literal: BUYER_LIMIT_STATUS.PER_DAY_STORAGE_WITH_VAT },
      createdAt: 1,
    })
    const data = await Aggregate(Buyerlimit, pipeline);
    return { status: true, data, message: "Buyer limit list retrieved successfully" };
  } catch (error) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to fetch buyer limit list");
  }
  }

  async getSellerPlanList(data : GetSellerPlanListParams = {}): Promise<MasterServiceResponse> {
    try {
      const pipeline: mongoose.PipelineStage[] = [];
      Match(pipeline, {
        ...(data.branchId ? { branchId: makeObjectId(data.branchId) } : {}),
        defaultbranchplan: 1,
      });
      Project(pipeline, {
        planName: 1,
        planFor: 1,
        listingFee: 1,
        runs:1,
        auctionTypeFee: 1,
        increment: 1,
        amountValue: 1,
        status: 1,
        defaultbranchplan: 1,
        initialfee: 1,
        branchId: 1,
        tiers: 1,
        branch: 1,
        branchName: "$branch.branchName",
        createdAt: 1,
      })

      const result = await Aggregate(Sellerplan, pipeline);
      return { status: true, data: result, message: "Seller plan list retrieved successfully" };
    }
    catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to fetch seller plan list");
    }
}
}

export const masterService = new MasterService();

