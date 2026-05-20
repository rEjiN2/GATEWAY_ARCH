import { Aggregate, makeObjectId, FindById, FindByIdAndUpdate, Create } from "@core/database";
import {
  ContactServiceResponse,
  CreateTicketParams,
  GetTicketsParams,
  UpdateTicketParams,
  GetTicketCommentsParams,
} from "./contact.types";
import mongoose from "mongoose";
import { ContactUs } from "models";
import httpStatus from "http-status";
import { ApiError } from "@shared/utils";
import { CONTACT_MESSAGES, GLOBAL_ERROR_MESSAGES, USER_TYPE_STATUS } from "@shared/constants";
import { getContactTicketNo } from "@shared/utils/document-number.utils";

export class ContactService {
  async createTicket(userId: string, data: CreateTicketParams): Promise<ContactServiceResponse> {
    try {
      const ticketNo = await getContactTicketNo();
      const ticket   = await Create(ContactUs, {
        ...data,
        ticketNo,
        userId     : userId ? makeObjectId(userId) : null,
        createdType: "client",
      });
      return { status: true, data: ticket, message: "Ticket created successfully" };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getTickets(userId: string, userType: number, params: GetTicketsParams): Promise<ContactServiceResponse> {
    try {
      const page      = params.page || 1;
      const pageLimit = params.pageLimit || 10;
      const skip      = (page - 1) * pageLimit;

      const matchFilter: Record<string, any> = {};

      const effectiveUserId = (USER_TYPE_STATUS.client as readonly number[]).includes(userType) ? userId : params.userId;
      if (effectiveUserId) matchFilter.userId = makeObjectId(effectiveUserId);
      if (params.ticketNo) matchFilter.ticketNo = params.ticketNo;
      if (params.type) matchFilter.type = params.type;
      if (params.status) matchFilter.status = params.status;
      if (params.priority) matchFilter.priority = params.priority;
      if (params.fromDate || params.toDate) {
        matchFilter.createdAt = {
          ...(params.fromDate ? { $gte: new Date(params.fromDate) } : {}),
          ...(params.toDate ? { $lte: new Date(params.toDate) } : {}),
        };
      }
      if (params.search) {
        matchFilter.$or = [
          { ticketNo: { $regex: params.search, $options: "i" } },
          { name    : { $regex: params.search, $options: "i" } },
          { email   : { $regex: params.search, $options: "i" } },
          { message : { $regex: params.search, $options: "i" } },
        ];
      }

      const basePipeline: mongoose.PipelineStage[] = [{ $match: matchFilter }];

      const [countResult, data] = await Promise.all([
        Aggregate(ContactUs, [...basePipeline, { $count: "total" }]),
        Aggregate(ContactUs, [
          ...basePipeline,
          { $sort: { createdAt: -1 } },
          { $skip: skip },
          { $limit: pageLimit },
          {
            $project: {
              ticketNo     : 1,
              type         : 1,
              name         : 1,
              email        : 1,
              message      : 1,
              status       : 1,
              priority     : 1,
              attachment   : 1,
              assignedTo   : 1,
              responded    : 1,
              createdType  : 1,
              createdByName: 1,
              createdAt    : 1,
              aging        : { $dateDiff: { startDate: "$createdAt", endDate: "$$NOW", unit: "day" } },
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
        message   : CONTACT_MESSAGES.TICKETS_FETCHED,
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getBuyerQueries(userId: string): Promise<ContactServiceResponse> {
    try {
      const pipeline: mongoose.PipelineStage[] = [
        { $match: { userId: makeObjectId(userId) } },
        {
          $project: {
            name     : 1,
            email    : 1,
            priority : 1,
            ticketNo : 1,
            message  : 1,
            branchId : 1,
            type     : 1,
            status   : 1,
            phone    : "$phoneNumber",
            assignedTo: 1,
            createdAt : 1,
            createdBy : "$createdType",
            aging     : { $dateDiff: { startDate: "$createdAt", endDate: "$$NOW", unit: "day" } },
          },
        },
        { $sort: { createdAt: -1 } },
      ];
      const data = await Aggregate(ContactUs, pipeline);
      return { status: true, data, message: CONTACT_MESSAGES.TICKETS_FETCHED };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async updateTicket(id: string, userId: string, data: UpdateTicketParams): Promise<ContactServiceResponse> {
    try {
      const ticket = await FindById(ContactUs, id);
      if (!ticket) {
        throw new ApiError(httpStatus.NOT_FOUND, CONTACT_MESSAGES.TICKET_NOT_FOUND);
      }
      if (ticket.status === "closed") {
        throw new ApiError(httpStatus.BAD_REQUEST, CONTACT_MESSAGES.TICKET_CLOSED);
      }

      const updateOperation: Record<string, any> = {};
      if (data.status) updateOperation.status = data.status;
      if (data.priority) updateOperation.priority = data.priority;

      if (data.comment) {
        const commentCreatedBy = data.createdBy ? makeObjectId(data.createdBy) : makeObjectId(userId);
        updateOperation.$push = {
          comments: {
            createdBy: commentCreatedBy,
            comment  : data.comment,
            userType : data.userType || "customer",
            isInternal: data.isInternal ?? false,
            createdAt : data.createdAt ? new Date(data.createdAt) : new Date(),
            seenIds  : [commentCreatedBy],
          },
        };
      }

      const updated = await FindByIdAndUpdate(ContactUs, id, updateOperation);
      return { status: true, data: updated, message: CONTACT_MESSAGES.TICKET_UPDATED };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }

  async getTicketComments(params: GetTicketCommentsParams): Promise<ContactServiceResponse> {
    try {
      const { id, userType, isInternal, createdBy, userId } = params;
      const internal = isInternal === "true";

      const commentMatchFilter: Record<string, any> = {};
      if (userType) commentMatchFilter["comments.userType"] = userType;
      if (isInternal !== undefined) commentMatchFilter["comments.isInternal"] = internal;
      if (createdBy) commentMatchFilter["comments.createdBy"] = makeObjectId(createdBy);

      const pipeline: mongoose.PipelineStage[] = [
        { $match: { _id: makeObjectId(id) } },
        { $unwind: "$comments" },
        { $match: commentMatchFilter },
        {
          $lookup: {
            from        : "users",
            localField  : "comments.createdBy",
            foreignField: "_id",
            as          : "createdUser",
          },
        },
        { $unwind: { path: "$createdUser", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id                      : 0,
            "comments._id"           : 1,
            "comments.comment"       : 1,
            "comments.userType"      : 1,
            "comments.isInternal"    : 1,
            "comments.createdBy"     : 1,
            "comments.createdByName" : "$createdUser.name",
            "comments.createdAt"     : 1,
            "comments.seenIds"       : { $ifNull: ["$comments.seenIds", []] },
          },
        },
        { $sort: { "comments.createdAt": -1 } },
      ];

      const comments = await Aggregate(ContactUs, pipeline);

      if (userId) {
        for (const item of comments) {
          const alreadySeen = item.comments.seenIds.some(
            (seenId: mongoose.Types.ObjectId) => seenId?.toString() === userId
          );
          if (!alreadySeen) {
            await ContactUs.updateOne(
              { _id: makeObjectId(id), "comments._id": item.comments._id },
              { $push: { "comments.$.seenIds": makeObjectId(userId) } }
            );
          }
        }
      }

      return { status: true, data: comments, message: CONTACT_MESSAGES.COMMENTS_FETCHED };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  }
}

export const contactService = new ContactService();
