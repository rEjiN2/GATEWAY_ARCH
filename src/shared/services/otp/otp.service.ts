import config from "@config/config";
import { COMMON_MESSAGES, environment, OTP_CONFIG, OTP_MESSAGES } from "@shared/constants";
import { ApiError } from "@shared/utils/apiError";
import { checkRequiredArguments } from "@shared/utils/functions";
import httpStatus from "http-status";
import { OTP } from "../../../models/Otp";
import { Create, FindOne } from "@core/database";

const generateOTP = (length: number): string => {
  let otp = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * OTP_CONFIG.otpCharacter.length);
    otp += OTP_CONFIG.otpCharacter[randomIndex];
  }
  if (config.ENV !== environment.PROD) return "4321";
  return otp;
};

export const generateOtpPayload = async (email?: string, phone?: string) => {
    try {
    const hasEmail = checkRequiredArguments(email);
    const hasPhone = checkRequiredArguments(phone);
    
    if (!hasEmail && !hasPhone) throw new ApiError(httpStatus.BAD_REQUEST, OTP_MESSAGES.REQUIRED_ITEM);

    const orQuery: Record<string, string>[] = [];
    if (hasEmail) orQuery.push({ email: email! });
    if (hasPhone) orQuery.push({ phone: phone! });

    const existingOtp = await FindOne(OTP , { $or: orQuery });
    if (existingOtp) throw new ApiError(httpStatus.TOO_MANY_REQUESTS, `OTP already sent. Try after ${OTP_CONFIG.otpExpirationTimeInMinute} minutes` );

    const otp = generateOTP(4);

    const generatedOTP = await Create(OTP,{...(hasEmail && { email }), ...(hasPhone && { phone }), otp});
    return { status : true, otp :generatedOTP.otp, message : OTP_MESSAGES.OTP_SUCCESS }
} catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, COMMON_MESSAGES.INTERNAL_SERVER_ERROR);
  }
};
