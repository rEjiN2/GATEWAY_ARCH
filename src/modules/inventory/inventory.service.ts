import { ApiError } from "@utils/apiError";
import httpStatus from "http-status";
import {
  GetAuctionVehiclesParams,
  GetInventoryDetailsParams,
  InventoryServiceResponse,
  WatchlistAddParams,
  WatchlistListParams,
} from "./inventory.types";
import { AddFields, Aggregate, Create, DeleteById, ExactMatch, FindOne, IDMatch, Lookup, LookupWithExtraPipeline, makeObjectId, Match, Project, Sort, Unwind, UnwindWithPreserve } from "@core/database";
import mongoose from "mongoose";
import { defaultImages, AUCTION_VEHICLE_STATUS, VIN_IMAGE_TYPE, VIN_IMAGE_CATEGORY, WATCHLIST_MESSAGES, GLOBAL_ERROR_MESSAGES } from "@shared/constants";
import { Inventory } from "../../models/Inventory";
import { Watchlist } from "../../models/Watchlist";

export class InventoryService {
  getAuctionVehicles = async (postData: GetAuctionVehiclesParams = {} as GetAuctionVehiclesParams): Promise<InventoryServiceResponse> => {
    try {
      const pipeline: mongoose.PipelineStage[] = [];
      const auctionVehiclesPipeline: mongoose.PipelineStage[] = [];
      const watchlistPipeline: mongoose.PipelineStage[] = [];
      const vinImagesPipeline: mongoose.PipelineStage[] = [];

      const {
        auctionId,
        bodies,
        fuelTypes,
        transmissionTypes,
        interiorColors,
        exteriorColors,
        search,
        year,
        make,
        model,
        minMilage,
        maxMilage,
        minPrice,
        maxPrice,
        buyerId,
        sortKey = "createdAt",
        sortOrder = -1,
      } = postData;
      Match(pipeline, {
        inventoryStatus: 2,
        ...(bodies ? { bodyId: { $in: bodies.map(body => makeObjectId(body)) } } : {}),
        ...(fuelTypes ? { fueltypeId: { $in: fuelTypes.map(fuelType => makeObjectId(fuelType)) } } : {}),
        ...(transmissionTypes ? { transmissionId: { $in: transmissionTypes.map(transmissionType => makeObjectId(transmissionType)) } } : {}),
        ...(interiorColors ? { interiorcolorId: { $in: interiorColors.map(interiorColor => makeObjectId(interiorColor)) } } : {}),
        ...(exteriorColors ? { exteriorcolorId: { $in: exteriorColors.map(exteriorColor => makeObjectId(exteriorColor)) } } : {}),
        ...(make ? { "make.makeName": { $regex: make, $options: "i" } } : {}),
        ...(model ? { "model.modelName": { $regex: model, $options: "i" } } : {}),
        ...(year ? { year: year } : {}),
        ...(minMilage || maxMilage ? { milage: { ...(minMilage ? { $gte: minMilage } : {}), ...(maxMilage ? { $lte: maxMilage } : {}) } } : {}),
        ...(minPrice || maxPrice ? { price: { ...(minPrice ? { $gte: minPrice } : {}), ...(maxPrice ? { $lte: maxPrice } : {}) } } : {}),
        ...(buyerId ? { buyerId: buyerId } : {}),
        ...(search ? { $or: [{ "vin": { $regex: search, $options: "i" } }, { "lotNo": { $regex: search, $options: "i" } }] } : {}),
      });

      if (sortKey) {
        const validSortKey = sortKey && sortKey.trim() !== "" ? sortKey : "createdAt";
        const sortDirection: 1 | -1 = sortOrder > 0 ? 1 : -1;
        Sort(pipeline, { [validSortKey]: sortDirection });
      }
      Match(auctionVehiclesPipeline, {
        auctionId: makeObjectId(auctionId),
        status: AUCTION_VEHICLE_STATUS.PENDING,
      });
      LookupWithExtraPipeline(pipeline, "auctionvehicles", "_id", "inventoryId", "auctionVehiclesForAuction", auctionVehiclesPipeline);
      UnwindWithPreserve(pipeline, "$auctionVehiclesForAuction");
      if (buyerId) {
        IDMatch(watchlistPipeline, "buyerId", buyerId);
        LookupWithExtraPipeline(pipeline, "watchlists", "_id", "inventoryId", "watchList", watchlistPipeline);
      }
      Match(vinImagesPipeline, {
        imageType: VIN_IMAGE_TYPE.INVENTORY,
        type: VIN_IMAGE_CATEGORY.CAR_IMAGE,
        defaultimage: 1,
      });
      LookupWithExtraPipeline(pipeline, "vinimages", "_id", "referenceId", "singlevinimages", vinImagesPipeline);
      Project(pipeline, {
        lotNo: 1,
        year: 1,
        vin: 1,
        specification: 1,
        milage: 1,
        startingBid: 1,
        inventoryStatus: 1,
        status: 1,
        createdAt: 1,
        auctionId: "$auctionVehiclesForAuction.auctionId",
        displayNo: "$auctionVehiclesForAuction.displayNo",
        fixedDisplayNo: "$auctionVehiclesForAuction.fixedDisplayNo",
        branchs: "$branch.branchName",
        branchId: "$branchId",
        bodys: "$body.bodyName",
        bodyId: "$bodyId",
        drivetypes: "$driveType.drivetypeName",
        drivetypeId: "$drivetypeId",
        fueltypes: "$fuelType.fueltypeName",
        fueltypeId: "$fueltypeId",
        transmissionId: "$transmissionId",
        transmission: "$transmission.transName",
        series: "$series.seriesName",
        seriesId: "$seriesId",
        engines: "$engine.engineName",
        engineId: "$engineId",
        exteriorcolorId: "$exteriorcolorId",
        excolorCode: "$exteriorColor.colorCode",
        color: "$exteriorColor.colorName",
        interiorcolorId: "$interiorcolorId",
        incolorCode: "$interiorColor.colorCode",
        interiorcolors: "$interiorColor.colorName",
        make: "$makes.makeName",
        makeId: "$make",
        model: "$models.modelName",
        modelId: "$model",
        warehouses: "$warehouse.warehouseName",
        warehosId: "$warehosId",
        singleImages: {
          $cond: {
            if: {
              $ne: ["$singlevinimages", []],
            },
            then: {
              $arrayElemAt: ["$singlevinimages.image", 0],
            },
            else: defaultImages.defaultInventoryImage,
          },
        },
        watchlistId: "$watchList._id",
        carDescription: {
          $concat: [
            {
              $ifNull: ["$year", ""],
            },
            " ",
            {
              $ifNull: ["$makes.makeName", ""],
            },
            " ",
            {
              $ifNull: ["$models.modelName", ""],
            },
          ],
        },
      });

      const data = await Aggregate(Inventory, pipeline);
      return { status: true, data, message: "Auction vehicles retrieved successfully" }
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to fetch auction vehicles");
    }
  }

  getInventoryDetails = async (query: GetInventoryDetailsParams = {} as GetInventoryDetailsParams): Promise<InventoryServiceResponse> => {
    try {
      const { inventoryId, buyerId, vin, search, make, model } = query;
      const pipeline: mongoose.PipelineStage[] = [];
      const auctionVehiclesPipeline: mongoose.PipelineStage[] = [];
      const watchlistPipeline: mongoose.PipelineStage[] = [];
      const auctionPipeline: mongoose.PipelineStage[] = [];
      const vinImagesPipeline: mongoose.PipelineStage[] = [];

      const searchConditions: Record<string, any>[] = [];
      if (search) {
        searchConditions.push({ vin: { $regex: search, $options: "i" } });

        const lotNoAsNumber = Number(search);
        if (!isNaN(lotNoAsNumber)) {
          searchConditions.push({ lotNo: lotNoAsNumber });
        } else {
          searchConditions.push({ lotNo: { $regex: search, $options: "i" } });
        }
      }

      Match(pipeline, {
        _id: makeObjectId(String(inventoryId)),
        inventoryStatus: 2,
        ...(buyerId ? { buyerId } : {}),
        ...(vin ? { vin } : {}),
        ...(make ? { "make.makeName": { $regex: make, $options: "i" } } : {}),
        ...(model ? { "model.modelName": { $regex: model, $options: "i" } } : {}),
        ...(search ? { $or: searchConditions } : {}),
      });

      Lookup(pipeline, "inspections", "_id", "inventoryId", "inspection");
      AddFields(pipeline, "inspection", { $arrayElemAt: ["$inspection", 0] });
      ExactMatch(auctionVehiclesPipeline, "status", "pending");
      LookupWithExtraPipeline(pipeline, "auctionvehicles", "_id", "inventoryId", "auctionVehicles", auctionVehiclesPipeline);
      UnwindWithPreserve(pipeline, "$auctionVehicles");
      LookupWithExtraPipeline(pipeline, "auctionvehicles", "auctionVehicles.auctionId", "auctionId", "auctCar", auctionVehiclesPipeline);
      AddFields(pipeline, "nextCar", { $filter: { input: "$auctCar", as: "car", cond: { $eq: [{ $add: ["$auctionVehicles.displayNo", 1] }, "$$car.displayNo"] } } });
      AddFields(pipeline, "previousCar", { $filter: { input: "$auctCar", as: "car", cond: { $eq: [{ $subtract: ["$auctionVehicles.displayNo", 1] }, "$$car.displayNo"] } } });
      AddFields(pipeline, "isNextCarAvailable", { $cond: [{ $gt: [{ $size: ["$nextCar"] }, 0] }, true, false] });
      AddFields(pipeline, "isPreviousCarAvailable", { $cond: [{ $gt: [{ $size: ["$previousCar"] }, 0] }, true, false] });
      if (buyerId) {
        IDMatch(watchlistPipeline, "buyerId", String(buyerId));
        LookupWithExtraPipeline(pipeline, "watchlists", "_id", "inventoryId", "watchList", watchlistPipeline);
        Unwind(pipeline, "$watchList");
      }
      ExactMatch(auctionPipeline, "isAuctionActive", true);
      LookupWithExtraPipeline(pipeline, "auctions", "auctionVehicles.auctionId", "_id", "inventoryActiveAuction", auctionPipeline);
      Match(pipeline, { inventoryActiveAuction: { $ne: [] } });
      ExactMatch(vinImagesPipeline, "imageType", VIN_IMAGE_TYPE.INVENTORY);
      LookupWithExtraPipeline(pipeline, "vinimages", "_id", "referenceId", "vinimages", vinImagesPipeline);
      AddFields(pipeline, "vinimages", {
        $let: {
          vars: {
            type: [
              VIN_IMAGE_CATEGORY.CAR_IMAGE,
              VIN_IMAGE_CATEGORY.OTHER_DOCS,
              VIN_IMAGE_CATEGORY.INTERIOR_VIDEO,
              VIN_IMAGE_CATEGORY.EXTERIOR_VIDEO
            ]
          },
          in: {
            $filter: {
              input: "$vinimages",
              as: "img",
              cond: {
                $in: ["$$img.type", "$$type"]
              }
            }
          }
        }
      });
      AddFields(pipeline, "singlevinimages", {
        $filter: {
          input: "$vinimages",
          as: "img",
          cond: {
            $and: [
              {
                $eq: ["$$img.type", VIN_IMAGE_CATEGORY.CAR_IMAGE]
              },
              {
                $eq: ["$$img.defaultimage", 1]
              }
            ]
          }
        }
      });
      Project(pipeline, {
        lotNo: 1,
        vin: 1,
        inventoryRemarks: 1,
        year: 1,
        startingBid: 1,
        cylinder: 1,
        inventoryStatus: 1,
        status: 1,
        createdAt: 1,
        displayNo: 1,
        primaryDamage: 1,
        secondaryDamage: 1,
        watchList: 1,
        inventoryType: 1,
        milage: 1,
        auctionId: "$auctionVehicles.auctionId",
        auctionDisplayNo: "$auctionVehicles.displayNo",
        isNextCarAvailable: 1,
        isPreviousCarAvailable: 1,
        branchs: "$branch.branchName",
        branchId: "$branchId",
        bodyId: "$bodyId",
        drivetypes: "$driveType.drivetypeName",
        drivetypeId: "$drivetypeId",
        fueltypes: "$fuelType.fueltypeName",
        fueltypeId: "$fueltypeId",
        transmissionId: "$transmissionId",
        transmission: "$transmission.transName",
        series: "$series.seriesName",
        seriesId: "$seriesId",
        engines: "$engine.engineName",
        enginesId: "$engineId",
        exteriorode: "$exteriorColor.colorCode",
        color: "$exteriorColor.colorName",
        interiocolorId: "$interiorcolorId",
        excolorCrcolorId: "$exteriorcolorId",
        incolorCode: "$interiorColor.colorCode",
        interiorcolors: "$interiorColor.colorName",
        make: "$makes.makeName",
        makeId: "$make",
        model: "$models.modelName",
        modelId: "$model",
        warehouses: "$warehouse.warehouseName",
        warehosId: "$warehosId",
        carDescription: {
          $concat: [
            "$year",
            " ",
            "$makes.makeName",
            " ",
            "$models.modelName"
          ]
        },
        singleImages: {
          $cond: {
            if: {
              $ne: ["$singlevinimages", []]
            },
            then: {
              $arrayElemAt: [
                "$singlevinimages.image",
                0
              ]
            },
            else: defaultImages.defaultInventoryImage,
          }
        },
        vinimages: {
          $cond: {
            if: {
              $ne: ["$vinimages", []]
            },
            then: {
              $filter: {
                input: "$vinimages",
                as: "image",
                cond: {
                  $eq: ["$$image.type", VIN_IMAGE_CATEGORY.CAR_IMAGE]
                }
              }
            },
            else: [
              {
                image:
                  defaultImages.defaultInventoryImage,
              }
            ]
          }
        },
        inspection: "$inspection.components",
        isKeyAvailable: {
          $cond: {
            if: {
              $eq: [
                "$inspection.components.key.status",
                true
              ]
            },
            then: true,
            else: false
          }
        },
        radar: {
          $cond: {
            if: {
              $eq: [
                "$inspection.components.radar.status",
                true
              ]
            },
            then: "Yes",
            else: "No"
          }
        },
        key: {
          $cond: {
            if: {
              $eq: [
                "$inspection.components.key.status",
                true
              ]
            },
            then: "Yes",
            else: "No"
          }
        },
        battery: {
          $cond: {
            if: {
              $eq: [
                "$inspection.components.battery.status",
                true
              ]
            },
            then: "Yes",
            else: "No"
          }
        }
      });

      const data = await Aggregate(Inventory, pipeline);
      return { status: true, data, message: "Inventory details retrieved successfully" }
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Failed to fetch inventory details");
    }
  }

  watchlistAdd = async (userId: string, userType: number, data: WatchlistAddParams): Promise<InventoryServiceResponse> => {
    try {
      const buyerId = [4, 5].includes(userType) ? userId : data.buyerId;
      if (!buyerId) throw new ApiError(httpStatus.BAD_REQUEST, GLOBAL_ERROR_MESSAGES.BAD_REQUEST);

      const inventory = await FindOne(Inventory, { _id: makeObjectId(data.inventoryId), inventoryStatus: 2 });
      if (!inventory) throw new ApiError(httpStatus.BAD_REQUEST, WATCHLIST_MESSAGES.INVENTORY_NOT_ELIGIBLE);

      const existing = await FindOne(Watchlist, {
        inventoryId: makeObjectId(data.inventoryId),
        auctionId  : makeObjectId(data.auctionId),
        buyerId    : makeObjectId(buyerId),
      });
      if (existing) throw new ApiError(httpStatus.CONFLICT, WATCHLIST_MESSAGES.ALREADY_IN_WATCHLIST);

      const entry = await Create(Watchlist, {
        inventoryId: makeObjectId(data.inventoryId),
        auctionId  : makeObjectId(data.auctionId),
        buyerId    : makeObjectId(buyerId),
      });

      return { status: true, data: entry, message: WATCHLIST_MESSAGES.WATCHLIST_ADDED };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  watchlistDelete = async (watchlistId: string): Promise<InventoryServiceResponse> => {
    try {
      const entry = await FindOne(Watchlist, { _id: makeObjectId(watchlistId) });
      if (!entry) throw new ApiError(httpStatus.NOT_FOUND, WATCHLIST_MESSAGES.WATCHLIST_NOT_FOUND);

      await DeleteById(Watchlist, watchlistId);
      return { status: true, message: WATCHLIST_MESSAGES.WATCHLIST_REMOVED };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  watchlistList = async (userId: string, userType: number, data: WatchlistListParams): Promise<InventoryServiceResponse> => {
    try {
      const buyerId = [4, 5].includes(userType) ? userId : data.buyerId;
      const page      = data.page || 1;
      const pageLimit = data.pageLimit || 10;
      const skip      = (page - 1) * pageLimit;

      const matchFilter: Record<string, any> = {};
      if (buyerId) matchFilter.buyerId = makeObjectId(buyerId);

      const pipeline: mongoose.PipelineStage[] = [{ $match: matchFilter }];

      pipeline.push({ $sort: { createdAt: -1 } });

      pipeline.push({
        $lookup: {
          from        : "inventorys",
          localField  : "inventoryId",
          foreignField: "_id",
          as          : "inventory",
        },
      });
      pipeline.push({ $unwind: { path: "$inventory", preserveNullAndEmptyArrays: true } });

      pipeline.push({
        $lookup: {
          from        : "vinimages",
          localField  : "inventoryId",
          foreignField: "inventoryId",
          as          : "images",
          pipeline    : [{ $match: { imageType: "inventory" } }, { $limit: 1 }],
        },
      });

      pipeline.push({
        $project: {
          inventoryId              : 1,
          auctionId                : 1,
          buyerId                  : 1,
          createdAt                : 1,
          "inventory.lotNo"        : 1,
          "inventory.vin"          : 1,
          "inventory.year"         : 1,
          "inventory.make"         : 1,
          "inventory.models"       : 1,
          "inventory.milage"       : 1,
          "inventory.transmission" : 1,
          "inventory.engine"       : 1,
          "inventory.fuelType"     : 1,
          "inventory.driveType"    : 1,
          "inventory.startingBid"  : 1,
          image                    : { $arrayElemAt: ["$images.image", 0] },
        },
      });

      const countResult = await Aggregate(Watchlist, [...pipeline.slice(0, 1), { $count: "total" }]);
      const totalCount  = countResult[0]?.total || 0;

      pipeline.push({ $skip: skip }, { $limit: pageLimit });

      const data_ = await Aggregate(Watchlist, pipeline);

      return {
        status    : true,
        data      : data_,
        hasMore   : skip + data_.length < totalCount,
        totalCount,
        message   : WATCHLIST_MESSAGES.WATCHLIST_FETCHED,
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }
}

export const inventoryService = new InventoryService();