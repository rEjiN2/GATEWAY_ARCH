import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { contactService } from "./contact.service";
import { handleControllerError } from "@shared/utils";

class ContactController {
  createTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).userId as string;
      const result = await contactService.createTicket(userId, req.body);
      res.status(httpStatus.CREATED).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getTickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId   = (req as any).userId as string;
      const userType = (req as any).user?.userType as number;
      const result   = await contactService.getTickets(userId, userType, req.query as any);
      res.status(httpStatus.OK).json({
        status    : true,
        data      : result.data,
        hasMore   : result.hasMore,
        totalCount: result.totalCount,
        message   : result.message,
      });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getAllTickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId   = (req as any).userId as string;
      const userType = (req as any).user?.userType as number;
      const result   = await contactService.getTickets(userId, userType, req.body);
      res.status(httpStatus.OK).json({
        status    : true,
        data      : result.data,
        hasMore   : result.hasMore,
        totalCount: result.totalCount,
        message   : result.message,
      });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getBuyerQueries = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.params.userId || ((req as any).userId as string);
      const result = await contactService.getBuyerQueries(userId);
      res.status(httpStatus.OK).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  updateTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).userId as string;
      const result = await contactService.updateTicket(req.params.id || "", userId, req.body);
      res.status(httpStatus.OK).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };

  getTicketComments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).userId as string;
      const result = await contactService.getTicketComments({ ...req.query as any, userId });
      res.status(httpStatus.OK).json({ status: true, data: result.data, message: result.message });
    } catch (error) {
      handleControllerError(error, next);
    }
  };
}

export const contactController = new ContactController();
