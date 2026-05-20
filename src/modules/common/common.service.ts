import { ApiError, getContactTicketNo } from "@shared/utils";
import { downloadFileFromURL, formatToSpecifiedTimezone, generateUniqueId, getMessageID } from "@shared/utils/functions";
import httpStatus from "http-status";
import { ContactUs, Time, User } from "models";
import { applyForJobInput, CreateTicketInput, GetCurrentTimeParams, GetCurrentTimeResponse, JobApplicationResponse, JobVacancyResponse, JobVaccancyInput, SendOtpInput, SendOtpResponse } from "./common.types";
import { Limit, Match, Project, Skip, Sort } from "@core/database/aggregation.utils";
import mongoose from "mongoose";
import { Careers, JobApplication } from "models/Careers";
import { Create, FindById, FindOne } from "@core/database";
import path from "path";
import logger from "@core/logger/logger";
import { CAREERS, EMAIL_CONFIG, GLOBAL_ERROR_MESSAGES, OTP_MESSAGES, USER_MESSAGES, USER_TYPE_STATUS } from "@shared/constants";
import { sendEmail, sendEmailWithResumeAttachment, sendGeneralPublicEmail } from "@services/email/email.service";
import type { EmailAttachment } from "@services/email/email.service";

const normalizeAttachments = (attachment?: string | string[] | null, ): string[] | null => {
    if (!attachment) return null;

    if (Array.isArray(attachment)) {
        const files = attachment.filter(Boolean);
        return files.length > 0 ? files : null;
    }

    return attachment.trim() ? [attachment.trim()] : null;
};


class CommonService {
    async getCurrentTime(params: GetCurrentTimeParams): Promise<GetCurrentTimeResponse> {
        try {
            const newTime = new Time({ timestamp: new Date() });
            await newTime.save();
            const { timezone } = params;
            const { formattedTime, isoFormattedTime } = timezone ? formatToSpecifiedTimezone(newTime.timestamp, timezone) : { formattedTime: "", isoFormattedTime: "" };
            return {
                status: true,
                message: "Current time fetched successfully",
                data: {
                    timeId: newTime._id.toString(),
                    utcTime: newTime.timestamp.toUTCString(),
                    specifiedTime: formattedTime,
                    appSpecifiedTime: isoFormattedTime,
                    timezone,
                },
            };
        } catch (error) {
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Internal server error");
        }
    }

    async deleteTimeDocument(timeId: string): Promise<void> {
        try {
            await Time.findByIdAndDelete(timeId);
        } catch (error) {
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Internal server error");
        }
    }

    async createTicket(data: CreateTicketInput): Promise<string> {
        try {
            const ticketNo = await getContactTicketNo();

            const ticket = new ContactUs({
                ...data,
                ticketNo,
                attachment: normalizeAttachments(data.attachment),
            });
            await ticket.save();

            return ticketNo;
        } catch (error) {
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Internal server error");
        }
    }

    getAllJobVaccancies = async ( data : JobVaccancyInput): Promise<JobVacancyResponse> => {
        try {
           const pipeline: mongoose.PipelineStage[] = [];
           const matchConditions = {
                status: { $ne : "Closed" },
                applicationDeadline : { $gte : new Date() },
                ...(data.startDate && data.endDate ? { createdAt: { $gte: new Date(data.startDate), $lte: new Date(data.endDate) } } : {}),
                ...(data.type ? { type: data.type } : {}),
                ...(data.status ? { status: data.status } : {}),
                ...(data.department ? { department: data.department } : {}),
                ...(data.search ? { $or: [
                    { title: { $regex: data.search, $options: "i" } },
                    { description: { $regex: data.search, $options: "i" } },
                    { requirements: { $elemMatch: { $regex: data.search, $options: "i" } } },
                    { responsibilities: { $elemMatch: { $regex: data.search, $options: "i" } } },
                    { department: { $regex: data.search, $options: "i" } },
                    { benefits: { $elemMatch: { $regex: data.search, $options: "i" } } },
                    { skills: { $elemMatch: { $regex: data.search, $options: "i" } } },
                    { education: { $regex: data.search, $options: "i" } }
                ]} :{}),
            };
            Match(pipeline, matchConditions);
            Sort(pipeline, { createdAt: -1 });
            Project(pipeline, {
                title: 1,
                department: 1,
                location: 1,
                type: 1,
                description: 1,
                requirements: 1,
                responsibilities: 1,
                salary: 1,
                benefits: 1,
                skills: 1,
                experience: 1,
                education: 1,
                applicationUrl: 1,
                isRemote: 1,
                status: 1,
                applicationDeadline: 1,
                createdBy: 1,
                createdAt: 1,
            });

            if (data.page && data.pageLimit) {
                const skip = (data.page - 1) * data.pageLimit;
                Skip(pipeline, skip);
                Limit(pipeline, data.pageLimit);
            }
            const [total, jobs] = await Promise.all([
                                  Careers.countDocuments(matchConditions),
                                  Careers.aggregate(pipeline),
                                  ]);

            return {
                status: true,
                message: "Job vacancies fetched successfully",
                totalCount: total,
                data: jobs,
            };               
            
        } catch (error) {
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Internal server error");
        }
    }

    getJobById = async (id: string) : Promise <any>  => {
        try {
            const job = await FindById(Careers, id);
            return { status: true, data : job, message: "Job details fetched successfully"};
        }catch(error){
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Internal server error");
        }
    }

    applyForJob = async (data : applyForJobInput) : Promise<JobApplicationResponse> => {
        try {
            if(data.phone) data.phone = data.phone.number;
            const job = await FindById(Careers, data.jobId);
            const alreadyApplied = await FindOne(JobApplication, { jobId: data.jobId, email: data.email });
            if(alreadyApplied)  return { status: false, message: CAREERS.ALREADY_APPLIED_MESSAGE } 
            if(!job)  return { status: false, message: CAREERS.JOB_NOT_FOUND_MESSAGE } 
            if(job.status !== "Active") return { status: false, message: CAREERS.JOB_INACTIVE_MESSAGE } 
            if(new Date(job.applicationDeadline) < new Date()) return { status: false, message: CAREERS.DEADLINE_PASSED_MESSAGE }

            const jobTitle = typeof job.title === "string" && job.title.trim() ? job.title : "Job";
            const uniqueId  = generateUniqueId(32);
            const messageId = getMessageID(uniqueId);
            const adminMessageId = getMessageID(generateUniqueId(32));

            
            const resumeFileName = path.basename(data.resumeUrl);
            const attachments: EmailAttachment[] = [];

            if(data.resumeUrl){
                try {
                    const content = await downloadFileFromURL(data.resumeUrl);
                    attachments.push({
                        content: content,
                        filename: resumeFileName,
                        type: "application/pdf",
                        disposition: "attachment",
                    })
                } catch (error) {
                    logger.warn(`Failed to download resume for jobId=${data.jobId}: ${error instanceof Error ? error.message : String(error)}`);
                }
            }

            if (!CAREERS.HR_EMAIL || !CAREERS.FROM_EMAIL) {
                logger.warn(CAREERS.NO_EMAIL_CONFIGURED_MESSAGE);
            } else {
                const emailInput = {
                    to: CAREERS.HR_EMAIL,
                    from: CAREERS.FROM_EMAIL,
                    subject: CAREERS.hrSubject(jobTitle),
                    body: CAREERS.hrBody({
                        jobTitle: jobTitle,
                        firstName: data.firstName,
                        lastName: data.lastName,
                        email: data.email,
                        phone: data.phone ?? null,
                        resumeUrl: data.resumeUrl ?? null,
                        hasAttachment: attachments.length > 0,
                    }),
                    message: CAREERS.hrMessage(jobTitle, attachments.length > 0),
                };

                if (attachments.length > 0) {
                    await sendEmailWithResumeAttachment(emailInput, { messageId: adminMessageId, attachments });
                } else {
                    await sendEmail(emailInput, { messageId: adminMessageId });
                }

                emailInput.to = data.email;
                await sendEmail(emailInput, { messageId });
            }
            
            const savedApplication =  await Create(JobApplication, {...data, status:"Applied"});
            return { status : true, data: savedApplication, message: CAREERS.CAREERS_SUCCESS_MESSAGE };
        } catch (error) {
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : "Internal server error");
        }
    }

    sendOtp = async (data: SendOtpInput) : Promise<SendOtpResponse> => {
        try {
            const isUserExist = await FindOne(User, { email: data.tEmail, userType : USER_TYPE_STATUS[data.tUserType as unknown as keyof typeof USER_TYPE_STATUS] });
            if(isUserExist) return { status: false, message: USER_MESSAGES.USER_EMAIL_ALREADY_EXISTS};

            await sendGeneralPublicEmail(EMAIL_CONFIG.REGISTER_MODE, data.tEmail, { name: data.tUserType }, true);
            return { status: true, message: OTP_MESSAGES.OTP_SUCCESS };
        } catch (error) {
            if (error instanceof ApiError) throw error;
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
        }
    }

}

export const commonService = new CommonService();
