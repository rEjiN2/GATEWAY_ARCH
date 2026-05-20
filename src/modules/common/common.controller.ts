import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { commonService } from "./common.service";
import { handleControllerError } from "@shared/utils";
import { GetCurrentTimeResponse } from "./common.types";
import svgCaptcha from "svg-captcha";
import { encryptCaptcha } from "@core/security";
import { OTP_CONFIG } from "@shared/constants";

class CommonController {
     getCurrentTime = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
        let result: GetCurrentTimeResponse | null = null;
        try {
            result = await commonService.getCurrentTime(req.query as any);
            res.status(httpStatus.OK).json({
                status: true,
                data: result.data,
                message: result.message ?? "Current time fetched successfully",
            });
        } catch (error) {
            handleControllerError(error, next);
        } finally {
            if (result?.data?.timeId) {
                await commonService.deleteTimeDocument(result.data.timeId);
            }
        }
    }

    generateCaptcha = async(_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const captcha = svgCaptcha.create();
            const timeStamp = Date.now();
            const encryptedCaptcha = encryptCaptcha(captcha.text, timeStamp);
            res.status(httpStatus.OK).json({
                status: true,
                data: {
                    encrypted: encryptedCaptcha,
                    captchaSvg: captcha.data,
                    timestamp: timeStamp,
                },
                message: "Captcha generated successfully",
            });
        } catch (error) {
            handleControllerError(error, next);
        }
    }

     createTicket = async(req: Request, res: Response, next: NextFunction) : Promise<void> => {
        try {
            const ticketNo = await commonService.createTicket(req.body);
            res.status(httpStatus.OK).json({ status: true, data: { ticketNo }, message: "Ticket created successfully"});
        } catch (error) {
            handleControllerError(error, next);
        }
    }

     getAllJobVaccancies = async(req: Request, res:Response, next: NextFunction): Promise<void> => {
        try {
            const jobVacancies = await commonService.getAllJobVaccancies(req.body);
            res.status(httpStatus.OK).json({ status: true, data: jobVacancies.data, totalCount: jobVacancies.totalCount, message: jobVacancies.message});
        }catch (error) {
            handleControllerError(error, next);
        }
    }

    getJobById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const job = await commonService.getJobById(req.params.id as string);
            res.status(httpStatus.OK).json({ status: true, data: job, message: job.message});
        } catch (error) {
            handleControllerError(error, next);
        }
    }

    applyForJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try{
            const applicationResult = await commonService.applyForJob(req.body);
            res.status(httpStatus.OK).json({ status: true, data: applicationResult.data, message: applicationResult.message});
        }catch(error){
            handleControllerError(error, next);
        }
    }

    sendOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try{
            const otpResult = await commonService.sendOtp(req.body);
            res.status(httpStatus.OK).json({ status: true, message: otpResult.message ,resendAfterMinutes : OTP_CONFIG.resendAfterMinutes });
        }catch(error){
            handleControllerError(error, next);
        }
    }
}

export const commonController = new CommonController();
