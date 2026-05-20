import { ApiError } from "@shared/utils";
import { CheckUserWithPhoneAndRoleInput, CheckValidInput, SendOtpInput, UpdateUserBank, UpdateUserInput } from "./user.types";
import httpStatus from "http-status";
import { Aggregate, FindOne, IDMatch, Lookup, makeObjectId, Project, Unwind } from "@core/database";
import mongoose from "mongoose";
import { User, VinImage, UserNote } from "models";
import { USER_MESSAGES, USRE_TYPE, USER_TYPES_FILTER, GLOBAL_ERROR_MESSAGES, MAILS, USER_IMMUTABLE_FIELDS, DISPLAY_NAME_RESERVED_PATTERN, USER_TYPE_STATUS, VIN_IMAGE_TYPE, DOC_KEYS } from "@shared/constants";
import { sendEmail } from "@services/email/email.service";
import { generateUniqueId, getMessageID } from "@shared/utils/functions";
import { DeleteOne } from "@core/database";
import { generateOtpPayload } from "@shared/services/otp/otp.service";
import { OTP } from "../../models/Otp";
import config from "@config/config";
import { environment, OTP_CONFIG } from "@shared/constants";

export class UserService {

  checkUniqueEmail = async (email: string): Promise<any> => {
    try {
      const existingUser = await FindOne(User, { email });
      if (existingUser) return { status: false, message: USER_MESSAGES.EMAIL_WITH_ROLE_EXISTS(USRE_TYPE[existingUser.userType as keyof typeof USRE_TYPE]) };
      return { status: true };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  };

  checkUserWithPhoneAndRole = async (input: CheckUserWithPhoneAndRoleInput): Promise<any> => {
    try {
      const userTypesFilter = USER_TYPES_FILTER(input.phone, input.countryCode);
      const existingUser = await FindOne(User, userTypesFilter[input.userType as keyof typeof userTypesFilter]);
      if (existingUser) return { status: false, message: USER_MESSAGES.PHONE_WITH_ROLE_EXISTS(USRE_TYPE[existingUser.userType as keyof typeof USRE_TYPE]) };
      return { status: true };
    } catch (error) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  };

  checkValid = async (_data: CheckValidInput): Promise<any> => {
    try {
      const errors = {} as any;
      if (_data.email) {
        const emailCheck = await this.checkUniqueEmail(_data.email);
        if (!emailCheck.status) errors.email = emailCheck.message;
      }

      if (_data.phone && _data.countryCode && _data.userType) {
        const phoneCheck = await this.checkUserWithPhoneAndRole({ phone: _data.phone, countryCode: _data.countryCode, userType: _data.userType });
        if (!phoneCheck.status) errors.phone = phoneCheck.message;
      }

      if (Object.keys(errors).length > 0) throw new ApiError(httpStatus.BAD_REQUEST, GLOBAL_ERROR_MESSAGES.VALIDATION_ERROR, true, errors);
      return { status: true, data: true, message: USER_MESSAGES.CHECK_VALID_SUCCESS };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  };

  getUser = async (filter: any): Promise<any> => {
    try {
      const user = await FindOne(User, filter);
      if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);
      return { status: true, data: user };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  };

  acceptTerms = async (userId: string): Promise<any> => {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { termsAccepted: true, termsAcceptedAt: new Date(), termsVersion: "1.0" },
        { new: true }
      );
      if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

      try {
        const uniqueId = generateUniqueId(32);
        const messageId = getMessageID(uniqueId);
        await sendEmail(MAILS.TERMS_ACCEPTED(user.email ?? "", user.name ?? "User"), { messageId });
        return { status: true, message: USER_MESSAGES.TERMS_ACCEPTED };
      } catch (_emailError) {
        return { status: true, message: USER_MESSAGES.TERMS_ACCEPTED_EMAIL_FAIL };
      }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  };

  getMe = async (userId: string): Promise<any> => {
    try {
      const pipeline = [] as mongoose.PipelineStage[];
      IDMatch(pipeline, "_id" , makeObjectId(userId))
      Lookup(pipeline,"userverifications","_id","userId","userVerification");
      Unwind(pipeline, "$userVerification");
      Project(pipeline, {
        email: 1,
        phone: 1,
        userType: 1,
        businessType: 1,
        uniqueIdentifier: 1,
        token: 1,
        status: 1,
        countryCode: 1,
        countryIso: 1,
        creditLimit: 1,
        depositAmt: 1,
        walletAmount: 1,
        isEmailVerified: 1,
        isPhoneVerified: 1,
        isVerificationCompleted: 1,
        isProfileCompleted: 1,
        isAuctionMute: 1,
        isLoginRestricted: 1,
        isBiddingRestricted: 1,
        captchaVerified: 1,
        sessions: 1,
        banks: 1,
        createdAt: 1,
        eid: 1,
        eidBackCertificate: 1,
        eidCertificate: 1,
        eidExpiry: 1,
        tlExpiry: 1,
        name: { $ifNull: ["$name", null] },
        displayName: { $ifNull: ["$displayName", null] },
        trnCertificate: 1,
        address: 1,
        companyDetails: 1,
        tradeLicenceNo: 1,
        tradeLicense: 1,
        rejectedRemarks: 1,
        termsAccepted: 1,
        isApproved: {
          $cond: {
            if: { $eq: ["$status", 1] },
            then: true,
            else: false,
          },
        },
        isUserResponded: "$userVerification.isResponded",
        remarks: {
          $reverseArray: "$userVerification.remarks",
        },
        isPinSet: 1,
      });

      const user = await Aggregate(User, pipeline);
      if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);
      return { status: true, data: user, message: GLOBAL_ERROR_MESSAGES.DATA_FETCHED_SUCCESSFULLY };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  };

  sendOtp = async (userId: string, input: SendOtpInput): Promise<any> => {
    try {
      const user = await FindOne(User, { _id: makeObjectId(userId) });
      if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

      if (user.status !== 1) throw new ApiError(httpStatus.FORBIDDEN, USER_MESSAGES.USER_NOT_AUTHORIZED);

      const email = user.email as string;
      const mode  = input.mode || "verify";

      await DeleteOne(OTP, { email });
      const otpRecord = await generateOtpPayload(email);

      const isReset   = mode === "reset";
      const recipient = config.ENV === environment.PROD ? email : (config.FROM_EMAIL ?? email);

      await sendEmail({
        to     : recipient,
        from   : config.FROM_EMAIL ?? "no-reply@alqaryahauction.com",
        subject: isReset
          ? `OTP: ${otpRecord.otp} - Password Reset For Al Qaryah Auctions`
          : `OTP: ${otpRecord.otp} - Account Verification For Al Qaryah Auctions`,
        body   : `<div style="font-family:Arial,sans-serif;font-size:14px;color:#333;"><p>Your OTP is: <strong>${otpRecord.otp}</strong></p><p>Valid for ${OTP_CONFIG.otpExpirationTimeInMinute} minutes. Do not share this code with anyone.</p><p>Al Qaryah Auctions Team</p></div>`,
        message: `OTP (${mode}) sent to ${email}`,
      });

      return { status: true, data: user, message: USER_MESSAGES.OTP_SENT };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  };

  private validateDisplayName(displayName: string): void {
    if (DISPLAY_NAME_RESERVED_PATTERN.test(displayName.trim())) {
      throw new ApiError(httpStatus.BAD_REQUEST, USER_MESSAGES.DISPLAY_NAME_RESERVED_KEYWORD);
    }
  }

  private processBankOperations(
    existingBanks: any[],
    banks?: UpdateUserBank[],
    deletedBankIds?: string[]
  ): any[] {
    let result: any[] = [...existingBanks];

    if (deletedBankIds && deletedBankIds.length > 0) {
      result = result.filter((b) => !deletedBankIds.includes(b.clientId));
    }

    if (banks && banks.length > 0) {
      for (const bank of banks) {
        if (bank.clientId) {
          const idx = result.findIndex((b) => b.clientId === bank.clientId);
          if (idx >= 0) {
            result[idx] = { ...result[idx], ...bank };
          } else {
            result.push(bank);
          }
        } else {
          result.push({
            ...bank,
            clientId : new mongoose.Types.ObjectId().toString(),
            isDefault: bank.isDefault ?? false,
            isDeleted: false,
          });
        }
      }
    }

    // Ensure exactly one default; if none, first bank becomes default
    const defaultCount = result.filter((b) => b.isDefault).length;
    if (defaultCount !== 1 && result.length > 0) {
      result = result.map((b, i) => ({ ...b, isDefault: i === 0 }));
    }

    return result;
  }

  private async saveUserDocuments(userId: string, newImages: Record<string, any>, oldUser: any): Promise<void> {
    const DOC_FIELDS = [
      { key: "trnCertificate",      type: "trn"       },
      { key: "tradeLicense",        type: "trade"     },
      { key: "eidCertificate",      type: "eid"       },
      { key: "eidBackCertificate",  type: "eid-back"  },
      { key: "commercialAgreement", type: "agreement" },
      { key: "ibanLetter",          type: "iban"      },
    ];

    const refId = makeObjectId(userId);

    for (const { key, type } of DOC_FIELDS) {
      const newImage: string | undefined = newImages[key];
      if (!newImage) continue;

      const existing = await VinImage.findOne({
        imageType  : VIN_IMAGE_TYPE.SELLER_DOCUMENT,
        referenceId: refId,
        type,
      });

      if (existing) {
        if (existing.image === newImage) continue;
        await VinImage.updateOne(
          { _id: existing._id },
          { $set: { image: newImage }, $push: { prevDocs: existing.image } }
        );
      } else {
        const oldImage: string | undefined = (oldUser as any)?.[key];
        await VinImage.create({
          imageType  : VIN_IMAGE_TYPE.SELLER_DOCUMENT,
          referenceId: refId,
          image      : newImage,
          type,
          prevDocs   : oldImage ? [oldImage] : [],
        });
      }
    }
  }

  updateUser = async (userId: string, userType: number, input: UpdateUserInput): Promise<any> => {
    try {
      if (userType === 1) throw new ApiError(httpStatus.FORBIDDEN, USER_MESSAGES.USER_NOT_AUTHORIZED);

      const user = await FindOne(User, { _id: makeObjectId(userId) });
      if (!user) throw new ApiError(httpStatus.NOT_FOUND, USER_MESSAGES.USER_NOT_FOUND);

      if ((USER_TYPE_STATUS.seller as readonly number[]).includes(userType) && user.status === 1) {
        throw new ApiError(httpStatus.FORBIDDEN, USER_MESSAGES.SELLER_PROFILE_LOCKED);
      }

      const { banks, deletedBankIds, ...rest } = input;
      const updateData: Record<string, any> = { ...rest };

      USER_IMMUTABLE_FIELDS.forEach((f) => delete updateData[f]);
      if (updateData.displayName) this.validateDisplayName(updateData.displayName);

      if (updateData.email && String(updateData.email).toLowerCase() !== String(user.email).toLowerCase()) {
        updateData.email = String(updateData.email).trim().toLowerCase();
        const emailCheck = await this.checkUniqueEmail(updateData.email);
        if (!emailCheck.status) throw new ApiError(httpStatus.CONFLICT, emailCheck.message);
      } else {
        delete updateData.email;
      }

      if (updateData.phone && String(updateData.phone) !== String(user.phone)) {
        updateData.phone = String(updateData.phone).replace(/ /g, "");
        const phoneCheck = await this.checkUserWithPhoneAndRole({
          phone      : updateData.phone,
          countryCode: updateData.countryCode || (user.countryCode as string),
          userType,
        });
        if (!phoneCheck.status) throw new ApiError(httpStatus.CONFLICT, phoneCheck.message);
      } else {
        delete updateData.phone;
      }

      if (banks !== undefined || deletedBankIds !== undefined) {
        updateData.banks = this.processBankOperations(
          (user.banks as any[]) || [],
          banks,
          deletedBankIds
        );
      }

      if (Object.keys(updateData).length === 0 && banks === undefined && deletedBankIds === undefined) {
        const current = await User.findById(makeObjectId(userId), {
          _id: 1, name: 1, displayName: 1, email: 1, phone: 1, countryCode: 1,
          userType: 1, uniqueIdentifier: 1, status: 1, isProfileCompleted: 1,
          isEmailVerified: 1, isPhoneVerified: 1, termsAccepted: 1, displayPhoto: 1,
          banks: 1, updatedAt: 1,
        });
        return { status: true, data: current, message: USER_MESSAGES.PROFILE_UPDATED };
      }

      const pushOps: Record<string, string> = {};
      for (const key of DOC_KEYS) {
        const newVal = updateData[key] as string | undefined;
        const oldVal = (user as any)[key] as string | undefined;
        if (newVal && oldVal && newVal !== oldVal) {
          pushOps[`prevDocs.${key}`] = oldVal;
        }
      }

      const updated = await User.findByIdAndUpdate(
        makeObjectId(userId),
        {
          $set: updateData,
          ...(Object.keys(pushOps).length > 0 ? { $push: pushOps } : {}),
        },
        {
          new       : true,
          projection: {
            _id               : 1,
            name              : 1,
            displayName       : 1,
            email             : 1,
            phone             : 1,
            countryCode       : 1,
            address           : 1,
            uniqueIdentifier  : 1,
            banks             : 1,
            eid               : 1,
            eidBackCertificate: 1,
            eidExpiry         : 1,
            eidCertificate    : 1,
            tradeLicenceNo    : 1,
            tradeLicense      : 1,
            trnCertificate    : 1,
            tlExpiry          : 1
          },
        }
      );

      // Audit note — track which fields changed
      const changedFields = Object.keys(updateData).filter((k) => k !== "banks");
      if (banks !== undefined || deletedBankIds !== undefined) changedFields.push("banks");
      if (changedFields.length > 0) {
        await UserNote.create({
          userId       : makeObjectId(userId),
          note         : `User account updated. Changed fields: ${changedFields.join(", ")}`,
          createdBy    : makeObjectId(userId),
          createdByName: user.name as string,
          createdAt    : new Date(),
        })
      }
      await this.saveUserDocuments(userId, updateData, user);

      return { status: true, data: updated, message: USER_MESSAGES.PROFILE_UPDATED };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error instanceof Error ? error.message : GLOBAL_ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  };

}

export const userService = new UserService();
