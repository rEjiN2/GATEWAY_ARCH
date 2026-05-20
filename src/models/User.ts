import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUserDepartment {
  name?: string;
  code?: string;
}

export interface IUserCompanyDetails {
  primaryName?: string;
  primaryContact?: string;
  trn?: string;
}

export interface IUserBank {
  clientId: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  ibanNumber: string;
  ibanLetter: string;
  isDefault: boolean;
  isDeleted: boolean;
}

export interface IUserPrevDocs {
  trnCertificate:      string[];
  tradeLicense:        string[];
  eidCertificate:      string[];
  eidBackCertificate:  string[];
  commercialAgreement: string[];
  ibanLetter:          string[];
}

export interface IUserAdminNotification {
  notificationId?: mongoose.Types.ObjectId;
  expiresAt?: Date;
}

export interface IUserSession {
  token?: string;
  deviceInfo?: string;
  createdAt?: Date;
}

export interface IUserSapSyncUpdatedField {
  key?: string;
  value?: unknown;
}

export interface IUserSapSyncStatus {
  isUpdated: boolean;
  lastSyncedAt: Date | null;
  updatedFields: IUserSapSyncUpdatedField[];
}

export interface IUser extends Document {
  planId: mongoose.Types.ObjectId | null;
  roleId: mongoose.Types.ObjectId | null;
  roleName?: string;
  departmentId: mongoose.Types.ObjectId | null;
  department?: IUserDepartment;
  branchId: mongoose.Types.ObjectId | null;
  warehosIds: mongoose.Types.ObjectId[];
  categories: string[];
  email?: string;
  password?: string;
  oldPasswords: string[];
  phone?: string;
  name?: string;
  displayName?: string;
  userType: number;
  sellerBuyerType?: string;
  businessType: string;
  uniqueIdentifier: string;
  eid?: string;
  address?: string;
  addedFrom?: string;
  companyDetails?: IUserCompanyDetails;
  eidExpiry?: Date;
  tradeLicenceNo?: string;
  tlExpiry?: Date;
  trnCertificate?: string;
  eidCertificate?: string;
  eidBackCertificate?: string;
  tradeLicense?: string;
  commercialAgreement?: string;
  token: string;
  accessToken: string;
  refreshToken: string;
  status: number;
  whyRejected?: string;
  rejectedRemarks?: string;
  verifyStatus: number;
  loginStatus: number;
  loginFrom: string;
  resetSession: string;
  userVerify: boolean;
  deviceId: string;
  countryCode?: string;
  countryIso?: string;
  createdBy?: string;
  qwaitingDepart: mongoose.Types.ObjectId | null;
  qwaitingMappCounterId: mongoose.Types.ObjectId | null;
  creditLimit: number;
  depositAmt: number;
  unpaidAmt: number;
  overdueAmt: number;
  curBalance: number;
  walletAmount: number;
  sapId: string;
  allSapId: Array<{ db?: string; sapId?: string }>;
  secondaryPhone?: string;
  secondaryCountryCode?: string;
  secondaryCountryIso?: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isVerificationCompleted: boolean;
  isProfileCompleted: boolean;
  isAuctionMute: boolean;
  isLoginRestricted: boolean;
  tnm: boolean;
  captchaVerified: boolean;
  banks: IUserBank[];
  creditLimitValidators?: { planAdjustment?: boolean };
  walletAmountValidators?: { planAdjustment?: boolean };
  emailers?: { isSignupEmailSent?: boolean; isApprovedEmailSent?: boolean };
  isFirstOrderVerified: boolean;
  sapIntercompanyCode?: string;
  sapBusinessPartnerMaxTries?: number;
  maxDiscount: number;
  secretDeviceId?: string;
  termsAccepted: boolean;
  termsAcceptedAt: Date | null;
  termsVersion: string;
  adminNotifications: IUserAdminNotification[];
  isBiddingRestricted: boolean;
  sessions: IUserSession[];
  reifitnedIleveLssedecA?: string;
  isLoginOtpVerified: boolean;
  isForgotPasswordOtpVerified: boolean;
  sapSyncStatus?: IUserSapSyncStatus;
  failureCounter: number;
  is2faConfigured: boolean;
  twoFaSecret: string | null;
  buyerApprovedBy: string | null;
  sellerApprovedBy: string | null;
  isLeadUser: boolean;
  googleId?: string;
  facebookId?: string;
  appleId?: string;
  googleProfile?: { name?: string; email?: string; picture?: string };
  facebookProfile?: { name?: string; email?: string; picture?: string };
  appleProfile?: { name?: string; email?: string; picture?: string };
  authProvider: "local" | "google" | "facebook" | "apple";
  skipInventoryStatus?: { pending?: boolean };
  pin: string | null;
  isPinSet: boolean;
  pinAttempts: number;
  pinLockedUntil?: Date;
  pinUpdatedAt?: Date;
  isForgotPinOtpVerified: boolean;
  prevDocs?: IUserPrevDocs;
  fcmTokens: string[];
  hasOpenShift: boolean;
  imprestCashBalance: number;
  imprestUpdatedAt: Date | null;
  isActiveCashierTeamMember: boolean;
  isHeadCashier: boolean;
  accessibleCashierTeamUserIds: mongoose.Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

const bankSchema = new Schema<IUserBank>(
  {
    clientId: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString(),
    },
    bankName: { type: String, default: "" },
    accountName: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    ibanNumber: { type: String, default: "" },
    ibanLetter: { type: String, default: "" },
    isDefault: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    planId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    roleId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    roleName: String,
    departmentId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    department: {
      name: String,
      code: String,
    },
    branchId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    warehosIds: [
      {
        type: mongoose.Types.ObjectId,
        default: [],
        index: true,
      },
    ],
    categories: [String],
    email: { type: String, index: true, unique: true, lowercase: true },
    password: String,
    oldPasswords: [String],
    phone: { type: String, index: true },
    name: {
      type: String,
      // index: true,
    },
    displayName: { type: String },
    userType: { type: Number, default: 2, index: true, immutable: true },
    sellerBuyerType: String,
    businessType: { type: String, default: "external" },
    uniqueIdentifier: {
      type: String,
      index: true,
      default: "",
      immutable: true,
    },
    eid: String,
    address: String,
    addedFrom: String,
    companyDetails: {
      primaryName: String,
      primaryContact: String,
      trn: String,
    },
    eidExpiry: { type: Date },
    tradeLicenceNo: String,
    tlExpiry: { type: Date },
    trnCertificate: String,
    eidCertificate: String,
    eidBackCertificate: String,
    tradeLicense: String,
    commercialAgreement: String,
    token: { type: String, default: "", index: true },
    accessToken: { type: String, default: "" },
    refreshToken: { type: String, default: "" },
    status: { type: Number, default: 0 }, //0=not approved,1=aproved,2=rejected, 3 = suspended
    whyRejected: String,
    rejectedRemarks: String,
    verifyStatus: { type: Number, default: 0 },
    loginStatus: { type: Number, default: 0 },
    loginFrom: { type: String, default: "" }, // * admin|web|app
    resetSession: { type: String, default: "" }, //index:true
    userVerify: { type: Boolean, default: false }, //index:true
    deviceId: { type: String, default: "" },
    countryCode: String,
    countryIso: String,
    createdBy: String,
    qwaitingDepart: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    qwaitingMappCounterId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    creditLimit: { type: Number, default: 0 },
    depositAmt: { type: Number, default: 0 },
    unpaidAmt: { type: Number, default: 0 },
    overdueAmt: { type: Number, default: 0 },
    curBalance: { type: Number, default: 0 },
    walletAmount: { type: Number, default: 0 },
    sapId: { type: String, default: "" },
    allSapId: [
      {
        db: { type: String },
        sapId: { type: String },
      },
    ],
    secondaryPhone: { type: String, index: true },
    secondaryCountryCode: { type: String, index: true },
    secondaryCountryIso: { type: String, index: true },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    isVerificationCompleted: { type: Boolean, default: false },
    isProfileCompleted: { type: Boolean, default: false },
    isAuctionMute: { type: Boolean, default: false },
    isLoginRestricted: { type: Boolean, default: false },
    tnm: { type: Boolean, default: false },
    captchaVerified: { type: Boolean, default: false },
    banks: { type: [bankSchema], default: [] },
    creditLimitValidators: {
      planAdjustment: { type: Boolean, default: false },
    },
    walletAmountValidators: {
      planAdjustment: { type: Boolean, default: false },
    },
    emailers: {
      isSignupEmailSent: { type: Boolean, default: false },
      isApprovedEmailSent: { type: Boolean, default: false },
    },
    isFirstOrderVerified: { type: Boolean, default: false },
    sapIntercompanyCode: String, // SAP INTERCOMPANY ISV
    sapBusinessPartnerMaxTries: Number, // SAP BUSINESS PARTNER MAX TRIES
    maxDiscount: { type: Number, default: 0 },
    secretDeviceId: { type: String },
    termsAccepted: {
      type: Boolean,
      default: false,
    },
    termsAcceptedAt: {
      type: Date,
      default: null,
    },
    termsVersion: {
      type: String,
      default: "1.0",
    },
    adminNotifications: [
      {
        notificationId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "adminNotification",
        },
        expiresAt: { type: Date }, // Field to track expiration date
        _id: false,
      },
    ], // References to notifications
    isBiddingRestricted: { type: Boolean, default: false },
    sessions: [
      {
        _id: false,
        token: String,
        deviceInfo: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    reifitnedIleveLssedecA: {
      type: String,
      immutable: true,
      select: false,
    },
    isLoginOtpVerified: { type: Boolean, default: false },
    isForgotPasswordOtpVerified: { type: Boolean, default: false },
    sapSyncStatus: {
      isUpdated: { type: Boolean, default: false },
      lastSyncedAt: { type: Date, default: null },
      updatedFields: [
        {
          key: String,
          value: mongoose.Schema.Types.Mixed,
        },
      ],
    },
    failureCounter: { type: Number, default: 0 },
    is2faConfigured: { type: Boolean, default: false },
    twoFaSecret: { type: String, default: null },
    buyerApprovedBy: { type: String, default: null },
    sellerApprovedBy: { type: String, default: null },
    isLeadUser: { type: Boolean, default: false },
    googleId: { type: String, index: true },
    facebookId: { type: String, index: true },
    appleId: { type: String, index: true },
    googleProfile: { name: String, email: String, picture: String },
    facebookProfile: { name: String, email: String, picture: String },
    appleProfile: { name: String, email: String, picture: String },
    authProvider: {
      type: String,
      enum: ["local", "google", "facebook", "apple"],
      default: "local",
    },
    skipInventoryStatus: {
      pending: Boolean,
    },
    pin: {
      type: String,
      default: null,
    },
    isPinSet: {
      type: Boolean,
      default: false,
    },
    pinAttempts: { type: Number, default: 0 },
    pinLockedUntil: Date,
    pinUpdatedAt: Date,
    isForgotPinOtpVerified: { type: Boolean, default: false },
    prevDocs: {
      trnCertificate:      { type: [String], default: [] },
      tradeLicense:        { type: [String], default: [] },
      eidCertificate:      { type: [String], default: [] },
      eidBackCertificate:  { type: [String], default: [] },
      commercialAgreement: { type: [String], default: [] },
      ibanLetter:          { type: [String], default: [] },
    },
    fcmTokens: {
      type: [String],
      index: true,
    },
    hasOpenShift: { type: Boolean, default: false },
    imprestCashBalance: { type: Number, default: 0 },
    imprestUpdatedAt: { type: Date, default: null },
    isActiveCashierTeamMember: { type: Boolean, default: false },
    isHeadCashier: { type: Boolean, default: false },
    accessibleCashierTeamUserIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "users" }],
      default: [],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const User: Model<IUser> = mongoose.model<IUser>("users", userSchema);

export { User };
