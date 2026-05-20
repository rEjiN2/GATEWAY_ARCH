import axios from "axios";
import config from "@config/config";
import logger from "@core/logger/logger";
import httpStatus from "http-status";
import { COMMON_MESSAGES, COMMUNICATION_LOG_TYPE, EMAIL_CONFIG, EMAIL_MESSAGE, OTP_MESSAGES, SENDGRID } from "@shared/constants";
import type { EmailAddress, SendEmailInput, SendEmailMeta, ReceiverInput } from "./email.types";
import { checkRequiredArguments, isEmailDomainAllowed, isValidEmail, todayDate } from "@shared/utils/functions";
import { ApiError } from "@shared/utils";
import { Create, FindOne } from "@core/database";
import { CommunicationLog } from "models";
import { generateOtpPayload } from "../otp/otp.service";
import { modes } from "./email.modes";
export type { EmailAddress, EmailAttachment, SendEmailInput, SendEmailMeta, ModeResult, ModeHandler, EmailModes, ReceiverInput } from "./email.types";

const toEmailObjects = (value?: EmailAddress | EmailAddress[] | null) => {
  if (!value) return undefined;
  const emails = Array.isArray(value) ? value : [value];
  const filtered = emails.map((e) => e.trim()).filter(Boolean);
  return filtered.length > 0 ? filtered.map((email) => ({ email })) : undefined;
};

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const responseData = error.response?.data;
    return `${error.message}${status ? ` (status ${status})` : ""}${responseData ? ` - ${JSON.stringify(responseData)}` : ""}`;
  }
  if (error instanceof Error) return error.message;
  return "Unknown error";
};

export const sendEmail = async (email: SendEmailInput, meta: SendEmailMeta = {}) => {
  if (!config.SENDGRID_KEY) {
    throw new Error("SENDGRID_KEY is not configured");
  }

  const to = toEmailObjects(email.to);
  if (!to)   throw new Error("Email 'to' is required");

  const payload = {
    personalizations: [
      {
        to,
        cc: toEmailObjects(email.cc ?? undefined),
        bcc: toEmailObjects(email.bcc ?? undefined),
      },
    ],
    from: { email: email.from },
    subject: email.subject,
    content: [{ type: "text/html", value: email.body }],
    attachments: meta.attachments?.length ? meta.attachments : undefined,
    headers: meta.messageId ? { "Message-ID": meta.messageId } : undefined,
  };

  try {
    await axios.post(SENDGRID.SENDGRID_API_URL, payload, SENDGRID.SENDGRID_HEADERS);
    logger.info(email.message);
  } catch (error) {
    const message = getErrorMessage(error);
    logger.error(`Failed to send email: ${message}`);
    throw error;
  }
};

export const sendEmailWithResumeAttachment = async (email: SendEmailInput, data: SendEmailMeta) => {
  return sendEmail(email, data);
};

export const getPublicCommunicationLog = async () => {
  try {
  let communicationLog = await FindOne(CommunicationLog, { type: COMMUNICATION_LOG_TYPE.enums.type.PUBLIC, date : todayDate()});
  if(!communicationLog) communicationLog = await Create(CommunicationLog, { type: COMMUNICATION_LOG_TYPE.enums.type.PUBLIC, date : todayDate()});
  return communicationLog;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, COMMON_MESSAGES.FAILED_TO_RETRIEVE_COMMUNICATION_LOG);
  }
}

export const isDailyPublicEmailLimitReached = async() => {
  try {
    const communicationLog = await getPublicCommunicationLog();
    return communicationLog.emailSuccessCount >= EMAIL_CONFIG.MAX_PUBLIC_EMAILS_PER_DAY_GLOBALLY;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, COMMON_MESSAGES.FAILED_TO_CHECK_EMAIL_LIMIT);
  }
}

const sendEmailTemplate = async (email: SendEmailInput & { id: string }, data: Record<string, any>) => {
  if (!config.SENDGRID_KEY) throw new Error(EMAIL_MESSAGE.SENDGRID_KEY_NOT_DEFINED);

  const to = toEmailObjects(email.to);
  if (!to) throw new Error(EMAIL_MESSAGE.EMAIL_TO_REQ);

  const personalization: Record<string, any> = { to, dynamic_template_data: data };

  if (email.cc) personalization.cc = toEmailObjects(email.cc);
  if (email.bcc) personalization.bcc = toEmailObjects(email.bcc);

  const payload = {
    template_id: email.id,
    from: { email: email.from },
    personalizations: [personalization],
  };

  try {
    await axios.post(SENDGRID.SENDGRID_API_URL, payload, SENDGRID.SENDGRID_HEADERS);
    logger.info(email.message);
  } catch (error) {
    logger.error(`Failed to send template email: ${getErrorMessage(error)}`);
    throw error;
  }
};

const incrementPublicEmailSuccessCount = async () => {
  await CommunicationLog.findOneAndUpdate(
    { type: COMMUNICATION_LOG_TYPE.enums.type.PUBLIC, date: todayDate() },
    { $inc: { emailSuccessCount: 1 } },
    { upsert: true }
  );
};

const incrementPublicEmailFailureCount = async () => {
  await CommunicationLog.findOneAndUpdate(
    { type: COMMUNICATION_LOG_TYPE.enums.type.PUBLIC, date: todayDate() },
    { $inc: { emailFailureCount: 1 } },
    { upsert: true }
  );
};

const _sendPublicEmail = async (mode: string, receiver: ReceiverInput, data: Record<string, any>) => {
  if (!modes[mode]) throw new ApiError(httpStatus.BAD_REQUEST, `Public email template (${mode}) is not valid!`);

  const { to, cc, bcc, from } = receiver;
  const modeResult = modes[mode](to, ...Object.values(data));
  const { id, subject, body, message, simple, template, attachment, reply, bcc: BCC } = modeResult;

  const mail = {
    from: from ?? config.FROM_EMAIL!,
    to,
    cc,
    bcc: bcc ?? BCC,
    subject,
    body: body ?? "",
    message,
  };

  try {
    if (simple) await sendEmail(mail, data);
    if (reply) await sendEmail(mail, data);
    if (template) await sendEmailTemplate({ ...mail, id: id! }, data);
    if (attachment) await sendEmail(mail, data);
    await incrementPublicEmailSuccessCount();
  } catch (error) {
    await incrementPublicEmailFailureCount();
    throw error;
  }
};

export const sendGeneralPublicEmail = async (mode: string, receiver: string, payload: any, isOTP = false) => {
  try {
  if (!checkRequiredArguments(mode, receiver, payload)) throw new ApiError(httpStatus.BAD_REQUEST, COMMON_MESSAGES.MISSING_REQUIRED_ARGUMENTS);
  if (!config.PUBLIC_EMAIL_ENABLED) throw new ApiError(httpStatus.SERVICE_UNAVAILABLE, COMMON_MESSAGES.PUBLIC_EMAIL_DISABLED);

  const isDailyLimitReached = await isDailyPublicEmailLimitReached();
  if (isDailyLimitReached) throw new ApiError(httpStatus.TOO_MANY_REQUESTS, COMMON_MESSAGES.DAILY_PUBLIC_EMAIL_LIMIT_REACHED);

  if (!isValidEmail(receiver)) throw new ApiError(httpStatus.BAD_REQUEST, COMMON_MESSAGES.INVALID_EMAIL_INPUT);
  if (!isEmailDomainAllowed(receiver)) throw new ApiError(httpStatus.BAD_REQUEST, COMMON_MESSAGES.INVALID_EMAIL_INPUT);

  if (isOTP) {
    const otpPayload = await generateOtpPayload(receiver);
    payload.otp = otpPayload.otp;
  }

  await _sendPublicEmail(mode, { to: receiver }, payload);
  return { status: true, message: OTP_MESSAGES.OTP_SUCCESS };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, COMMON_MESSAGES.INTERNAL_SERVER_ERROR);
  }
}
