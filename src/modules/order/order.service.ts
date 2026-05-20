import { Aggregate, makeObjectId, Create } from "@core/database";
import { OrderServiceResponse, CreateOrderParams, GetOrdersParams, BuyerAnalyticsParams, TransactionAnalyticsParams } from "./order.types";
import mongoose from "mongoose";
import { Order, Reciept } from "models";
import httpStatus from "http-status";
import { ApiError } from "@shared/utils";
import { ORDER_MESSAGES, GLOBAL_ERROR_MESSAGES, USER_TYPE_STATUS } from "@shared/constants";
import { getOrderNo } from "@shared/utils/document-number.utils";

export class OrderService {
  async createOrder(userId: string, data: CreateOrderParams): Promise<OrderServiceResponse> {
    try {
      const orderNo = await getOrderNo();
      const order   = await Create(Order, {
        ...data,
        orderNo,
        userId  : makeObjectId(userId),
        branchId: data.branchId ? makeObjectId(data.branchId) : null,
        status  : "Pending",
      });
      return { status: true, data: order, message: ORDER_MESSAGES.ORDER_CREATED };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getOrders(userId: string, userType: number, params: GetOrdersParams): Promise<OrderServiceResponse> {
    try {
      const page      = params.page || 1;
      const pageLimit = params.pageLimit || 10;
      const skip      = (page - 1) * pageLimit;

      const matchFilter: Record<string, any> = {};

      const effectiveUserId = (USER_TYPE_STATUS.buyer as readonly number[]).includes(userType) ? userId : params.userId;
      if (effectiveUserId) matchFilter.userId = makeObjectId(effectiveUserId);
      if (params.branchId) matchFilter.branchId = makeObjectId(params.branchId);
      if (params.orderType) matchFilter.orderType = params.orderType;
      if (params.status) matchFilter.status = params.status;
      if (params.paymentMethod) matchFilter.paymentMethod = params.paymentMethod;
      if (params.withdrawType) matchFilter.withdrawType = params.withdrawType;
      if (params.fromDate || params.toDate) {
        matchFilter.createdAt = {
          ...(params.fromDate ? { $gte: new Date(params.fromDate) } : {}),
          ...(params.toDate ? { $lte: new Date(params.toDate) } : {}),
        };
      }
      if (params.search) {
        matchFilter.$or = [
          { orderNo              : { $regex: params.search, $options: "i" } },
          { bankReferenceNo      : { $regex: params.search, $options: "i" } },
          { transactionReferenceNo: { $regex: params.search, $options: "i" } },
        ];
      }

      const basePipeline: mongoose.PipelineStage[] = [{ $match: matchFilter }];

      const [countResult, data] = await Promise.all([
        Aggregate(Order, [...basePipeline, { $count: "total" }]),
        Aggregate(Order, [
          ...basePipeline,
          { $sort: { createdAt: -1 } },
          { $skip: skip },
          { $limit: pageLimit },
          {
            $lookup: {
              from        : "users",
              localField  : "userId",
              foreignField: "_id",
              as          : "user",
              pipeline    : [{ $project: { name: 1, email: 1, phone: 1, uniqueIdentifier: 1 } }],
            },
          },
          { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
          {
            $project: {
              orderNo               : 1,
              orderType             : 1,
              status                : 1,
              paymentMethod         : 1,
              buyMethod             : 1,
              plan                  : 1,
              deposit               : 1,
              creditLimit           : 1,
              bankReferenceNo       : 1,
              transactionReferenceNo: 1,
              transactionDate       : 1,
              withdrawType          : 1,
              withdrawStatus        : 1,
              withdrawReason        : 1,
              depositorName         : 1,
              attachments           : 1,
              source                : 1,
              createdAt             : 1,
              "user.name"           : 1,
              "user.email"          : 1,
              "user.phone"          : 1,
              "user.uniqueIdentifier": 1,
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
        message   : ORDER_MESSAGES.ORDER_FETCHED,
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getBuyerAnalytics(userId: string, userType: number, params: BuyerAnalyticsParams): Promise<OrderServiceResponse> {
    try {
      const effectiveUserId = (USER_TYPE_STATUS.buyer as readonly number[]).includes(userType) ? userId : params.userId;
      if (!effectiveUserId) {
        throw new ApiError(httpStatus.BAD_REQUEST, "userId is required");
      }
      const buyerObjId = makeObjectId(effectiveUserId);

      const [
        storageAmtResult,
        netAmtResult,
        paidAmtResult,
        totalPurchase,
        dueCars,
        storageCountResult,
      ] = await Promise.all([
        Aggregate(Reciept, [
          { $match: { buyerId: buyerObjId, recieptType: "sold" } },
          { $group: { _id: null, totalSum: { $sum: { $subtract: ["$totalStorage", "$totalStoragePaid"] } } } },
        ]),
        Aggregate(Reciept, [
          { $match: { buyerId: buyerObjId, recieptType: "sold" } },
          { $group: { _id: null, totalSum: { $sum: "$totalNetAmount" } } },
        ]),
        Aggregate(Reciept, [
          { $match: { buyerId: buyerObjId, recieptType: "sold" } },
          { $group: { _id: null, totalSum: { $sum: "$paidAmount" } } },
        ]),
        Reciept.countDocuments({ buyerId: buyerObjId, recieptType: "sold" }),
        Reciept.countDocuments({ buyerId: buyerObjId, recieptType: "sold", payStatus: 0 }),
        Aggregate(Reciept, [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$buyerId", buyerObjId] },
                  { $eq: ["$recieptType", "sold"] },
                  { $gt: [{ $subtract: ["$totalStorage", "$totalStoragePaid"] }, 0] },
                ],
              },
            },
          },
          { $count: "recordCount" },
        ]),
      ]);

      const storageAmt  = storageAmtResult[0]?.totalSum ?? 0;
      const totalNetAmt = netAmtResult[0]?.totalSum ?? 0;
      const paidAmt     = paidAmtResult[0]?.totalSum ?? 0;
      const dueAmt      = Math.max(0, totalNetAmt - paidAmt);
      const storageCount = storageCountResult[0]?.recordCount ?? 0;

      return {
        status: true,
        data  : {
          totalPurchase,
          dueCars,
          storageCount,
          storageAmt,
          dueAmt,
        },
        message: ORDER_MESSAGES.ORDER_FETCHED,
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getTransactionAnalytics(userId: string, userType: number, params: TransactionAnalyticsParams): Promise<OrderServiceResponse> {
    try {
      const effectiveUserId = (USER_TYPE_STATUS.buyer as readonly number[]).includes(userType) ? userId : params.userId;
      if (!effectiveUserId) {
        throw new ApiError(httpStatus.BAD_REQUEST, "userId is required");
      }
      const buyerObjId = makeObjectId(effectiveUserId);

      const [storageAmtResult, dueAmtResult, depositAmtResult] = await Promise.all([
        Aggregate(Reciept, [
          { $match: { buyerId: buyerObjId } },
          { $group: { _id: null, totalSum: { $sum: "$storageAmount" } } },
        ]),
        Aggregate(Reciept, [
          { $match: { buyerId: buyerObjId } },
          {
            $group: {
              _id          : "$buyerId",
              totalNetAmount: { $sum: "$totalNetAmount" },
              paidAmount   : { $sum: "$paidAmount" },
            },
          },
          {
            $project: {
              _id    : 0,
              dueAmount: { $round: [{ $subtract: ["$totalNetAmount", "$paidAmount"] }, 1] },
            },
          },
        ]),
        Aggregate(Order, [
          { $match: { userId: buyerObjId, status: "Sucess", orderType: "Deposit" } },
          { $group: { _id: null, totalSum: { $sum: "$deposit" } } },
        ]),
      ]);

      const storageAmt = storageAmtResult[0]?.totalSum ?? 0;
      const dueAmt     = dueAmtResult[0]?.dueAmount ?? 0;
      const depositAmt = depositAmtResult[0]?.totalSum ?? 0;

      return {
        status: true,
        data  : {
          storageAmt,
          dueAmt : Math.max(0, dueAmt),
          depositAmt,
        },
        message: ORDER_MESSAGES.ORDER_FETCHED,
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }
}

export const orderService = new OrderService();
