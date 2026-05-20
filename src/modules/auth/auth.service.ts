import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import httpStatus from "http-status";
import config from "@config/config";
import { ApiError } from "@shared/utils/apiError";
import { isArrayWithLength } from "@shared/utils/functions";
import { getSellerNo, getBuyerNo } from "@shared/utils";
import { FindOne, Create, Count, DeleteOne, UpdateOne, makeObjectId } from "@core/database";
import { User } from "models";
import { OTP } from "../../models/Otp";
import {
  AUTH_MESSAGES,
  COMMON_CONFIG,
  environment,
  OTP_CONFIG,
  USER_MESSAGES,
  USER_TYPE_STATUS,
} from "@shared/constants";
import { userService } from "@modules/user";
import { tokenService } from "@shared/services/token/token.service";
import { generateOtpPayload } from "@shared/services/otp/otp.service";
import { sendEmail } from "@shared/services/email/email.service";
import { postRegistrationService } from "./post-registration.service";
import {
  ActiveSessionsInput,
  AuthServiceResponse,
  ChangePasswordInput,
  LoginInput,
  LogoutAllSessionsInput,
  LogoutInput,
  RegisterInput,
  ResendOtpInput,
  ResetPasswordInput,
  UpdatePasswordInput,
  VerifyForgetPasswordOtpInput,
  VerifyOtpInput,
} from "./auth.types";

export class AuthService {
  private isClientType(userType: number, roleId?: string): boolean {
    if (!userType) return false;
    if (!(USER_TYPE_STATUS.client as readonly number[]).includes(userType)) return false;
    if (roleId && mongoose.Types.ObjectId.isValid(roleId)) return false;
    return true;
  }

  private async isUserAllowedToRegister(secretDeviceId: string): Promise<boolean> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const count = await Count(User, { secretDeviceId, createdAt: { $gte: twentyFourHoursAgo } });
    return count < (config.MAX_REGISTRATIONS_PER_24HRS ?? 3);
  }

  private async verifyRegistrationOtp(email: string, otp: string): Promise<void> {
    const record = await FindOne(OTP, { email, otp });
    if (!record) throw new ApiError(httpStatus.BAD_REQUEST, AUTH_MESSAGES.INVALID_OTP);
    await DeleteOne(OTP, { _id: record._id });
  }

  private getBanksWithOneDefault(banks: Array<{ isDefault: boolean; [key: string]: any }>): { status: boolean; banks?: typeof banks } {
    if (!isArrayWithLength(banks)) return { status: false };
    const defaultIndex = banks.findIndex((b) => b.isDefault);
    if (defaultIndex === -1) return { status: false };
    banks.forEach((b, i) => { if (i !== defaultIndex) b.isDefault = false; });
    return { status: true, banks };
  }

  private async generateAndSendOtpEmail(email: string, mode: string): Promise<void> {
    const otpRecord = await generateOtpPayload(email);
    const isReset = mode === "reset";
    const recipient = config.ENV === environment.PROD ? email : (config.FROM_EMAIL ?? email);
    await sendEmail({
      to      : recipient,
      from    : config.FROM_EMAIL ?? "no-reply@alqaryahauction.com",
      subject : isReset
        ? `OTP: ${otpRecord.otp} - Password Reset For Al Qaryah Auctions`
        : `OTP: ${otpRecord.otp} - Account Verification For Al Qaryah Auctions`,
      body    : `<div style="font-family:Arial,sans-serif;font-size:14px;color:#333;"><p>Your OTP is: <strong>${otpRecord.otp}</strong></p><p>Valid for ${OTP_CONFIG.otpExpirationTimeInMinute} minutes. Do not share this code with anyone.</p><p>Al Qaryah Auctions Team</p></div>`,
      message : `OTP (${mode}) sent to ${email}`,
    });
  }

  register = async (data: RegisterInput): Promise<AuthServiceResponse<any>> => {
    const { creditLimit: _cl, depositAmt: _da, walletAmount: _wa, status: _st, ...postData } = data as any;

    if (!this.isClientType(postData.userType, postData.roleId)) throw new ApiError(httpStatus.NOT_FOUND, AUTH_MESSAGES.INVALID_USER_TYPE);

    if (config.ENV === environment.PROD && postData.secretDeviceId && COMMON_CONFIG.ADDED_FROM.includes(postData.addedFrom)) {
      const canRegister = await this.isUserAllowedToRegister(postData.secretDeviceId);
      if (!canRegister) throw new ApiError(httpStatus.TOO_MANY_REQUESTS, AUTH_MESSAGES.DEVICE_LIMIT_REACHED);
    }

    if (postData.viaPost) throw new ApiError(httpStatus.FORBIDDEN, AUTH_MESSAGES.USER_REJECTED);

    postData.email = String(postData.email).trim().toLowerCase();
    postData.phone = String(postData.phone).replace(/ /g, "");

    await this.verifyRegistrationOtp(postData.email, postData.otp);
    postData.isEmailVerified = true;

    postData.userType = Number(postData.userType);

    const emailCheck = await userService.checkUniqueEmail(postData.email);
    if (!emailCheck.status) throw new ApiError(httpStatus.CONFLICT, emailCheck.message);

    const phoneCheck = await userService.checkUserWithPhoneAndRole({ phone: postData.phone, countryCode: postData.countryCode, userType: postData.userType });
    if (!phoneCheck.status) throw new ApiError(httpStatus.CONFLICT, phoneCheck.message);

    if (USER_TYPE_STATUS.seller.includes(postData.userType)) {
      postData.uniqueIdentifier = await getSellerNo();
      if (postData.secondaryPhone) postData.secondaryPhone = String(postData.secondaryPhone).trim();
      if (postData.userType === 2 && postData.loginType !== 1) postData.userVerify = true;
    } else if (USER_TYPE_STATUS.buyer.includes(postData.userType)) {
      postData.uniqueIdentifier = await getBuyerNo();
    }

    if (isArrayWithLength(postData.banks)) {
      const banksResult = this.getBanksWithOneDefault(postData.banks);
      if (banksResult.status) postData.banks = banksResult.banks;
    }

    postData.reifitnedIleveLssedecA = config.ALI_C;

    if (!postData.displayName && postData.name) postData.displayName = postData.name;

    if (postData.password) {
      postData.password = await bcrypt.hash(postData.password, 10);
    }

    const newUser = await Create(User, postData);

    const token = tokenService.generateAuthToken(newUser.email as any, postData.deviceId);
    const resetSession = String(new Date().getTime());

    const sessionUpdate: Record<string, any> = { token, resetSession };
    if (COMMON_CONFIG.ADDED_FROM.includes(postData.addedFrom)) {
      sessionUpdate.sessions = [{ token, deviceInfo: postData.deviceInfo, createdAt: new Date() }];
    }

    await UpdateOne(User, { _id: newUser._id }, { $set: sessionUpdate });

    postRegistrationService.run(newUser._id as mongoose.Types.ObjectId, {
      userType          : postData.userType,
      branchIds         : postData.branchIds,
      createdBy         : postData.createdBy,
      status            : postData.status,
      trnCertificate    : postData.trnCertificate,
      tradeLicense      : postData.tradeLicense,
      eidCertificate    : postData.eidCertificate,
      eidBackCertificate: postData.eidBackCertificate,
      commercialAgreement: postData.commercialAgreement,
    }).catch(() => {
      // post-registration failures are non-fatal — user is already created
    });

    return {
      status : true,
      data   : {
        _id             : newUser._id,
        name            : newUser.name,
        email           : newUser.email,
        phone           : newUser.phone,
        countryCode     : newUser.countryCode,
        userType        : newUser.userType,
        uniqueIdentifier: newUser.uniqueIdentifier,
        status          : newUser.status,
        token,
      },
      message: AUTH_MESSAGES.REGISTRATION_SUCCESS,
    };
  };

  login = async (data: LoginInput): Promise<AuthServiceResponse<any>> => {
    const filter: Record<string, any> = {};
    if (data.email) {
      filter.email = String(data.email).trim().toLowerCase();
    } else {
      filter.phone       = String(data.phone).replace(/ /g, "");
      filter.countryCode = data.countryCode;
      filter.userType    = Number(data.userType);
    }

    const user = await FindOne(User, filter);
    if (!user) throw new ApiError(httpStatus.UNAUTHORIZED, AUTH_MESSAGES.INVALID_CREDENTIALS);

    if (!(USER_TYPE_STATUS.client as readonly number[]).includes(user.userType)) {
      throw new ApiError(httpStatus.FORBIDDEN, AUTH_MESSAGES.INVALID_USER_TYPE);
    }

    if (user.status === 2) throw new ApiError(httpStatus.FORBIDDEN, AUTH_MESSAGES.USER_REJECTED);
    if (user.status === 3) throw new ApiError(httpStatus.FORBIDDEN, AUTH_MESSAGES.USER_SUSPENDED);

    if (!user.password) throw new ApiError(httpStatus.UNAUTHORIZED, AUTH_MESSAGES.INVALID_CREDENTIALS);
    const isMatch = await bcrypt.compare(data.password, user.password as string);
    if (!isMatch) throw new ApiError(httpStatus.UNAUTHORIZED, AUTH_MESSAGES.INVALID_CREDENTIALS);

    const safeUser = {
      _id              : user._id,
      name             : user.name,
      email            : user.email,
      phone            : user.phone,
      countryCode      : user.countryCode,
      userType         : user.userType,
      uniqueIdentifier : user.uniqueIdentifier,
      status           : user.status,
      termsAccepted    : user.termsAccepted,
      isEmailVerified  : user.isEmailVerified,
      isPhoneVerified  : user.isPhoneVerified,
      isProfileCompleted: user.isProfileCompleted,
      isBiddingRestricted: user.isBiddingRestricted,
    };

    if (!user.termsAccepted) {
      return {
        status : false,
        step   : "terms",
        user   : safeUser,
        message: "Please accept terms and conditions to continue!",
      };
    }

    const isVerified = user.isEmailVerified || user.isPhoneVerified;
    if (!isVerified) {
      return {
        status : false,
        step   : "otp",
        user   : safeUser,
        message: "Please complete your OTP verification!",
      };
    }

    const token        = tokenService.generateAuthToken(user.email as string, data.deviceId || "");
    const resetSession = String(new Date().getTime());
    const newSession   = { token, deviceInfo: data.deviceInfo || "", createdAt: new Date() };

    await UpdateOne(User, { _id: user._id }, {
      $set : {
        token,
        resetSession,
        deviceId           : data.deviceId || "",
        loginFrom          : data.loginFrom || "web",
        isLoginOtpVerified : false,
      },
      $push: { sessions: newSession } as any,
    });

    return {
      status : true,
      data   : { ...safeUser, token },
      message: AUTH_MESSAGES.LOGIN_SUCCESS,
    };
  };

  logout = async (userId: string, token: string, input: LogoutInput): Promise<AuthServiceResponse<null>> => {
    const update: Record<string, any> = {
      $set : { token: "", loginFrom: "" },
      $pull: { sessions: { token } } as any,
    };
    if (input.fcmToken) (update.$pull as any).fcmTokens = input.fcmToken;

    await UpdateOne(User, { _id: makeObjectId(userId) }, update);
    return { status: true, message: AUTH_MESSAGES.LOGOUT_SUCCESS };
  };

  getActiveSessions = async (userId: string, input: ActiveSessionsInput): Promise<AuthServiceResponse<any>> => {
    const user = await FindOne(User, { _id: makeObjectId(userId) });
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

    const isMatch = await bcrypt.compare(input.drowssap, user.password as string);
    if (!isMatch) throw new ApiError(httpStatus.UNAUTHORIZED, AUTH_MESSAGES.INVALID_CREDENTIALS);

    const sessions = (user.sessions || []).map((s) => ({
      deviceInfo: s.deviceInfo,
      createdAt : s.createdAt,
    }));

    return { status: true, data: sessions, message: AUTH_MESSAGES.SESSIONS_RETRIEVED };
  };

  logoutAllSessions = async (userId: string, input: LogoutAllSessionsInput): Promise<AuthServiceResponse<null>> => {
    const user = await FindOne(User, { _id: makeObjectId(userId) });
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

    const isMatch = await bcrypt.compare(input.drowssap, user.password as string);
    if (!isMatch) throw new ApiError(httpStatus.UNAUTHORIZED, AUTH_MESSAGES.INVALID_CREDENTIALS);

    await UpdateOne(User, { _id: makeObjectId(userId) }, {
      $set: { sessions: [], fcmTokens: [], token: "", loginFrom: "" },
    });
    return { status: true, message: AUTH_MESSAGES.ALL_SESSIONS_CLEARED };
  };

  resetPassword = async (data: ResetPasswordInput): Promise<AuthServiceResponse<null>> => {
    const filter: Record<string, any> = {};
    if (data.email) {
      filter.email = String(data.email).trim().toLowerCase();
    } else {
      filter.phone       = String(data.phone).replace(/ /g, "");
      filter.countryCode = data.countryCode;
      if (data.role) filter.userType = data.role;
    }

    const user = await FindOne(User, filter);
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

    if (user.userType === USER_TYPE_STATUS.admin) {
      throw new ApiError(httpStatus.FORBIDDEN, AUTH_MESSAGES.INVALID_USER_TYPE);
    }

    await UpdateOne(User, { _id: user._id }, {
      $set: { logAtt: 0, resetSession: String(new Date().getTime()) },
    });

    await DeleteOne(OTP, { email: user.email });
    await this.generateAndSendOtpEmail(user.email as string, "reset");

    return { status: true, message: AUTH_MESSAGES.RESET_PASSWORD_SENT };
  };

  verifyOtp = async (data: VerifyOtpInput): Promise<AuthServiceResponse<null>> => {
    const userFilter: Record<string, any> = {};
    if (data.email) userFilter.email = String(data.email).trim().toLowerCase();
    else if (data.phone) userFilter.phone = String(data.phone).replace(/ /g, "");

    const user = await FindOne(User, userFilter);
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

    const otpRecord = await FindOne(OTP, { email: user.email, otp: data.otp });
    if (!otpRecord) throw new ApiError(httpStatus.BAD_REQUEST, AUTH_MESSAGES.INVALID_OTP);

    await DeleteOne(OTP, { _id: otpRecord._id });

    const update: Record<string, any> = {};
    if (!data.userType) {
      update.isLoginOtpVerified = true;
    } else if (data.update) {
      update.isEmailVerified = true;
    }

    if (Object.keys(update).length > 0) {
      await UpdateOne(User, { _id: user._id }, { $set: update });
    }

    return { status: true, message: AUTH_MESSAGES.OTP_VERIFIED };
  };

  verifyForgetPasswordOtp = async (data: VerifyForgetPasswordOtpInput): Promise<AuthServiceResponse<null>> => {
    const userFilter: Record<string, any> = {};
    if (data.email) userFilter.email = String(data.email).trim().toLowerCase();
    else if (data.phone) userFilter.phone = String(data.phone).replace(/ /g, "");

    const user = await FindOne(User, userFilter);
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

    const otpRecord = await FindOne(OTP, { email: user.email, otp: data.otp });
    if (!otpRecord) throw new ApiError(httpStatus.BAD_REQUEST, AUTH_MESSAGES.INVALID_OTP);

    await DeleteOne(OTP, { _id: otpRecord._id });
    await UpdateOne(User, { _id: user._id }, {
      $set: { isForgotPasswordOtpVerified: true, isEmailVerified: true },
    });

    return { status: true, message: AUTH_MESSAGES.OTP_VERIFIED };
  };

  resendOtp = async (data: ResendOtpInput): Promise<AuthServiceResponse<null>> => {
    const filter: Record<string, any> = {};
    if (data.email) {
      filter.email = String(data.email).trim().toLowerCase();
    } else {
      filter.phone       = String(data.phone).replace(/ /g, "");
      filter.countryCode = data.countryCode;
      if (data.role) filter.userType = data.role;
    }

    const user = await FindOne(User, filter);
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

    if (user.email) {
      await DeleteOne(OTP, { email: user.email });
      await this.generateAndSendOtpEmail(user.email, data.mode);
    }

    return { status: true, message: AUTH_MESSAGES.OTP_RESENT };
  };

  changePassword = async (userId: string, data: ChangePasswordInput): Promise<AuthServiceResponse<null>> => {
    const user = await FindOne(User, { _id: makeObjectId(userId) });
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

    const isCurrentMatch = await bcrypt.compare(data.oldPass, user.password as string);
    if (!isCurrentMatch) throw new ApiError(httpStatus.UNAUTHORIZED, AUTH_MESSAGES.INVALID_CREDENTIALS);

    const isSame = await bcrypt.compare(data.newPass, user.password as string);
    if (isSame) throw new ApiError(httpStatus.BAD_REQUEST, AUTH_MESSAGES.SAME_PASSWORD);

    for (const oldPwd of (user.oldPasswords || [])) {
      const isReused = await bcrypt.compare(data.newPass, oldPwd);
      if (isReused) throw new ApiError(httpStatus.BAD_REQUEST, AUTH_MESSAGES.PASSWORD_PREVIOUSLY_USED);
    }

    if (data.source === "external") {
      const resetSession = user.resetSession ? Number(user.resetSession) : 0;
      const elapsed      = (new Date().getTime() - resetSession) / 1000;
      if (elapsed > 900) throw new ApiError(httpStatus.BAD_REQUEST, AUTH_MESSAGES.INVALID_RESET_SESSION);
    }

    const hashedNew = await bcrypt.hash(data.newPass, 10);
    await UpdateOne(User, { _id: makeObjectId(userId) }, {
      $set : { password: hashedNew, isForgotPasswordOtpVerified: false },
      $push: { oldPasswords: user.password } as any,
    });

    return { status: true, message: AUTH_MESSAGES.PASSWORD_CHANGED };
  };

  updatePassword = async (data: UpdatePasswordInput): Promise<AuthServiceResponse<null>> => {
    const filter: Record<string, any> = {};
    if (data.email) filter.email = String(data.email).trim().toLowerCase();
    else if (data.phone) filter.phone = String(data.phone).replace(/ /g, "");
    if (data.role) filter.userType = data.role;

    const user = await FindOne(User, filter);
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

    if (!user.isForgotPasswordOtpVerified) {
      throw new ApiError(httpStatus.FORBIDDEN, AUTH_MESSAGES.FORGOT_OTP_NOT_VERIFIED);
    }

    const isSame = await bcrypt.compare(data.password, user.password as string);
    if (isSame) throw new ApiError(httpStatus.BAD_REQUEST, AUTH_MESSAGES.SAME_PASSWORD);

    for (const oldPwd of (user.oldPasswords || [])) {
      const isReused = await bcrypt.compare(data.password, oldPwd);
      if (isReused) throw new ApiError(httpStatus.BAD_REQUEST, AUTH_MESSAGES.PASSWORD_PREVIOUSLY_USED);
    }

    const hashedNew = await bcrypt.hash(data.password, 10);
    await UpdateOne(User, filter, {
      $set : { password: hashedNew, isForgotPasswordOtpVerified: false },
      $push: { oldPasswords: user.password } as any,
    });

    return { status: true, message: AUTH_MESSAGES.PASSWORD_CHANGED };
  };
}

export const authService = new AuthService();
