import config from "@config/config";

export const environment = {
  DEV: "development",
  PROD: "production",
} as const;

export const routePaths = {
  publicRoutes: "publicRoutes",
  buyerRoutes: "buyerRoutes",
  sellerRoutes: "sellerRoutes",
  clientRoutes: "clientRoutes",
} as const;

export const defaultImages = {
  defaultAuctionImage: `${config.API_PATH}/public/temp/auction.jpeg`,
  defaultInventoryImage: `${config.API_PATH}/public/temp/default-car.jpg`,
} as const;

// Domain constants

export const AUCTION_VEHICLE_STATUS = {
  PENDING: "pending",
  ACTIVE: "active",
  COMPLETED: "completed",
} as const;

export const BANNER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inActive",
} as const;

export const BANNER_LANGUAGE = {
  ENGLISH: "eng",
  ARABIC: "ara",
} as const;

export const VIN_IMAGE_TYPE = {
  INVENTORY: "inventory",
  SELLER_DOCUMENT: "saller",
} as const;

export const SELLER_PLAN_TYPE: Readonly<Record<number, string>> = {
  2: "individual",
  3: "corporate",
} as const;

export const SELLER_DOC_TYPES = {
  TRN      : "trn",
  TRADE    : "trade",
  EID      : "eid",
  EID_BACK : "eid-back",
  AGREEMENT: "agreement",
} as const;

export const POST_REGISTRATION_MESSAGES = {
  USER_NOTE_APPROVED : "approved",
  USER_NOTE_CREATED  : "created",
  userNote           : (action: string, creatorName: string) =>
    `User account ${action} during registration by ${creatorName}`,
  sellerCommentLog   : (createdBy: string) =>
    `New seller has been created by ${createdBy}`,
  COMMENT_LOG_FAIL   : "Failed to create comment log",
  USER_NOTE_FAIL     : "Failed to create user note",
} as const;

export const GLOBAL_ERROR_MESSAGES = {
  INTERNAL_SERVER_ERROR: "Internal server error",
  VALIDATION_ERROR: "Validation error",
  NOT_FOUND: "Resource not found",
  UNAUTHORIZED: "Unauthorized access",
  FORBIDDEN: "Forbidden",
  BAD_REQUEST: "Bad request",
  SUCCESS: "Success",
  DATA_FETCHED_SUCCESSFULLY: "Data fetched successfully",
  DATA_CREATED_SUCCESSFULLY: "Data created successfully",
  DATA_UPDATED_SUCCESSFULLY: "Data updated successfully",
  DATA_DELETED_SUCCESSFULLY: "Data deleted successfully",
} as const;


export const VIN_IMAGE_CATEGORY = {
  CAR_IMAGE: "carimage",
  OTHER_DOCS: "other-docs",
  INTERIOR_VIDEO: "interior-video",
  EXTERIOR_VIDEO: "exterior-video",
} as const;

export const BID_STATUS = {
  OPEN: "Open",
  CLOSE: "Close",
  PAUSE: "Pause",
  SOLD: "Sold",
  UNDER_APPROVAL: "UnderApproval",
  COUNTER_OFFER: "CounterOffer",
} as const;

export const BID_TYPE = {
  CURRENT: "Current",
  PRE: "Pre",
  AFTER: "After",
} as const;

export const CLIENT_PUBLIC_ROUTE_PREFIXES = {
  BANNER   : "/banner",
  AUCTION  : "/auction",
  MASTER   : "/master",
  VEHICLE  : "/vehicle",
  BID      : "/bid",
  COMMON   : "/common",
  USER     : "/user",
  AUTH     : "/auth",
  INVENTORY: "/inventory",
  ORDER    : "/order",
  CONTACT  : "/contact-us",
  ANALYTICS: "/analytics",
} as const;

export const BUYER_LIMIT_STATUS = {
  FREE_PARKING_DAYS: 7,
  PER_DAY_STORAGE_WITH_VAT: 35,
} as const;

export const DOCUMENT_PREFIXES = {
  CONTACT_TICKET: "T",
  SELLER        : "SAQ",
  BUYER         : "BAQ",
  ORDER         : "ORD",
} as const;

export const AWS_BUCKET = {
  FILE_URL: "amazonaws.com",
};

export type CareersHrEmailTemplateParams = {
  jobTitle: string;
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string | null;
  resumeUrl?: string | null;
  hasAttachment?: boolean;
  applicationDate?: Date;
};

export const COMMON_CONFIG = {
  ADDED_FROM : ["App", "web"]
}

export const SENDGRID = {
  SENDGRID_API_URL: "https://api.sendgrid.com/v3/mail/send",
  SENDGRID_HEADERS: {
    headers: {
      Authorization: `Bearer ${config.SENDGRID_KEY}`,
      "Content-Type": "application/json",
    },
    timeout: 15000,
  },
};

export const WATCHLIST_MESSAGES = {
  ALREADY_IN_WATCHLIST     : "Item already in watchlist",
  WATCHLIST_ADDED          : "Added to watchlist successfully",
  WATCHLIST_REMOVED        : "Removed from watchlist successfully",
  WATCHLIST_FETCHED        : "Watchlist retrieved successfully",
  INVENTORY_NOT_ELIGIBLE   : "This vehicle is not eligible for watchlist",
  WATCHLIST_NOT_FOUND      : "Watchlist item not found",
}

export const ORDER_MESSAGES = {
  ORDER_CREATED  : "Order created successfully",
  ORDER_FETCHED  : "Orders retrieved successfully",
  ORDER_NOT_FOUND: "Order not found",
}

export const CONTACT_MESSAGES = {
  TICKETS_FETCHED : "Tickets retrieved successfully",
  TICKET_UPDATED  : "Ticket updated successfully",
  TICKET_NOT_FOUND: "Ticket not found",
  TICKET_CLOSED   : "Ticket is already closed",
  COMMENTS_FETCHED: "Comments retrieved successfully",
}

export const BID_MESSAGES = {
  BIDS_FETCHED   : "Bids retrieved successfully",
  HISTORY_FETCHED: "Bid history retrieved successfully",
}

export const AUCTION_MESSAGES = {
  ACTIVE_AUCTIONS_RETRIEVED_SUCCESSFULLY: "Active auctions retrieved successfully",
  AUCTION_DETAILS_RETRIEVED_SUCCESSFULLY: "Auction details retrieved successfully",
  AUCTION_CALENDAR_RETRIEVED_SUCCESSFULLY: "Auction calendar retrieved successfully",
}

export const BANNER_MESSAGES = {
  BANNERS_RETRIEVED_SUCCESSFULLY: "Banners retrieved successfully",
}

export const COMMON_MESSAGES = {
  INTERNAL_SERVER_ERROR: "Internal server error",
  INVALID_INPUT: "Invalid input",
  NOT_FOUND: "Resource not found",
  UNAUTHORIZED: "Unauthorized access",
  FORBIDDEN: "Forbidden",
  BAD_REQUEST: "Bad request",
  SUCCESS: "Success",
  INVALID_EMAIL_INPUT: "Invalid email input",
  DATA_FETCHED_SUCCESSFULLY: "Data fetched successfully",
  DATA_CREATED_SUCCESSFULLY: "Data created successfully",
  DATA_UPDATED_SUCCESSFULLY: "Data updated successfully",
  DATA_DELETED_SUCCESSFULLY: "Data deleted successfully",
  MISSING_REQUIRED_ARGUMENTS: "Missing required arguments",
  PUBLIC_EMAIL_DISABLED: "Public email sending is currently disabled",
  FAILED_TO_RETRIEVE_COMMUNICATION_LOG: "Failed to retrieve or create communication log",
  FAILED_TO_CHECK_EMAIL_LIMIT: "Failed to check public email limit",
  DAILY_PUBLIC_EMAIL_LIMIT_REACHED: "Daily public email limit has been reached, please try again later",
};

export const USER_IMMUTABLE_FIELDS: readonly string[] = [
  "userType", "uniqueIdentifier", "creditLimit", "depositAmt", "walletAmount",
  "password", "oldPasswords", "isPhoneVerified", "isEmailVerified", "sessions",
  "token", "resetSession", "roleId", "planId", "branchId", "warehosIds",
  "status", "reifitnedIleveLssedecA", "secretDeviceId", "deviceId", "loginFrom",
  "twoFaSecret", "pin", "accessToken", "refreshToken", "isForgotPasswordOtpVerified",
  "isLoginOtpVerified", "_id", "createdAt", "updatedAt",
] as const;

export const DISPLAY_NAME_RESERVED_PATTERN = /(A[\s.]*C[\s.]*A|A[\s.]*Q[\s.]*A|A[\s.]*G|Alqaryah|alqarya|auction|cars|Gloug|ACA|AQA|A\.C\.A|AC\.A|A\.CA|AG|A\.G)/i;

export const USER_MESSAGES = {
  EMAIL_ALREADY_EXISTS      : "Email already exists",
  EMAIL_WITH_ROLE_EXISTS    : (role: string) => `You have already registered as ${role} with this email, kindly login!`,
  PHONE_WITH_ROLE_EXISTS    : (role: string) => `You have already registered as ${role} with this phone number!`,
  CHECK_VALID_SUCCESS       : "Validation successful",
  USER_NOT_FOUND            : "User not found",
  USER_EMAIL_ALREADY_EXISTS : "User with this email already exists",
  TERMS_ACCEPTED            : "User terms accepted and confirmation email sent!",
  TERMS_ACCEPTED_EMAIL_FAIL : "User terms accepted, but failed to send email confirmation.",
  USER_NOT_AUTHORIZED          : "User account is not authorized",
  OTP_SENT                     : "OTP sent successfully",
  DISPLAY_NAME_RESERVED_KEYWORD: "Display name cannot contain reserved keywords",
  SELLER_PROFILE_LOCKED        : "Profile updates are currently unavailable; kindly reach out to the admin for assistance!",
  CANNOT_UPDATE_OTHER_ACCOUNT  : "You are not allowed to update this account",
  PROFILE_UPDATED              : "Profile updated successfully",
};

export const DATE_FORMATS = {
  ISO8601: "yyyy-MM-dd", // * Example: 2023"-1"1-01
    ShortDate: "dd/MM/yyyy", // * Example: 01/11/2023
    MonthDate: "MM-dd-yyyy", // * Example: 11-01-2023
    LongDate: "MMMM d, yyyy", // * Example: November 1, 2023
    FullDate: "EEEE, LLLL dd, yyyy", // * Example: Tuesday, November 01, 2023
    Time24Hr: "HH:mm:ss", // * Example: 15:30:00 (24-hour time)
    Time12Hr: "h:mm a", // * Example: 3:30 PM (12-hour time)
    DateTime: "yyyy/MM/dd HH:mm:ss", // * Example: 2023/11/01 15:30:00
    DateTime24Hr: "yyyy-MM-dd HH:mm:ss", // * Example: 2023"-1"1-01 15:30:00
    NormalDateTime: "dd/MM/yyyy HH:mm:ss", // * Example: 11/01/2024 15:30:00
    NormalDateTime12Hr: "dd/MM/yyyy h:mm:ss a", //* Example: 11/01/2024 3:30:00 PM
    ISO8601Extended: "yyyy-MM-dd'T'HH:mm:ss.SSSX", // * Example: 2023"-1"1-01T15:30:00.000Z
    ISO8601ExtendedWithColon: "yyyy-MM-dd'T'HH:mm:ss.SSSXXX", // * Example: 2023"-1"1-01T15:30:00.000+00:00
}

export const CAREERS = {
  HR_EMAIL: config.HR_EMAIL,
  FROM_EMAIL: config.FROM_EMAIL,
  hrSubject: (jobTitle: string) => `New Job Application Received for ${jobTitle}`,
  hrBody: (params: CareersHrEmailTemplateParams) => {
    const applicationDate = (
      params.applicationDate ?? new Date()
    ).toLocaleDateString();
    const phone = params.phone?.trim() ? params.phone : "Not provided";
    const applicantName = `${params.firstName} ${params.lastName ?? ""}`.trim();

    const resumeLine = params.resumeUrl
      ? `<li>Resume: <a href="${params.resumeUrl}">Download Resume</a></li>`
      : "";

    const attachmentLine = params.hasAttachment
      ? `<p>The applicant's resume is attached to this email.</p>`
      : "";

    return `
      <div>
        <h2>New Job Application Received</h2>
        <p>A new application has been submitted for the <strong>${params.jobTitle}</strong> position.</p>
        <p>Applicant details:</p>
        <ul>
          <li>Name: ${applicantName}</li>
          <li>Email: ${params.email}</li>
          <li>Phone: ${phone}</li>
          ${resumeLine}
          <li>Application Date: ${applicationDate}</li>
        </ul>
        ${attachmentLine}
        <p>Please review this application at your earliest convenience.</p>
        <p>Best regards,<br/>System Notification</p>
      </div>
    `;
  },
  hrMessage: (jobTitle: string, withAttachment: boolean) =>
    withAttachment
      ? `New application notification with resume attachment sent to admin for ${jobTitle}`
      : `New application notification sent to admin for ${jobTitle} (without attachment)`,
  CAREERS_SUCCESS_MESSAGE: "Job application submitted successfully",
  ALREADY_APPLIED_MESSAGE: "You have already applied for this job",
  JOB_NOT_FOUND_MESSAGE: "Job not found",
  JOB_INACTIVE_MESSAGE: "Job is not active",
  DEADLINE_PASSED_MESSAGE: "Application deadline has passed",
  NO_EMAIL_CONFIGURED_MESSAGE:
    "Skipping careers email: HR_EMAIL / FROM_EMAIL not configured",
} as const;

export const DOC_KEYS = ["trnCertificate", "tradeLicense", "eidCertificate", "eidBackCertificate", "commercialAgreement", "ibanLetter"] as const;

export const COMMUNICATION_LOG_TYPE = {
  enums: {
      type: {
        PUBLIC: "public",
        PRIVATE: "private",
      },
    },
} as const;

export const USRE_TYPE = {
  1: "Admin",
  2: "Individual Seller",
  3: "Corporate Seller",
  4: "Individual Buyer",
  5: "Corporate Buyer",
} as const;

export const USER_TYPE_STATUS = {
  admin  : 1,
  seller : [2,3],
  buyer : [4,5],
  client : [2,3,4,5]
} as const;

export const USER_TYPES_FILTER = (phone: string, countryCode: string) =>
  ({
    1: { phone, countryCode, userType: 1 },
    2: { phone, countryCode, userType: { $in: [2, 3] } },
    3: { phone, countryCode, userType: { $in: [2, 3] } },
    4: { phone, countryCode, userType: { $in: [4, 5] } },
    5: { phone, countryCode, userType: { $in: [4, 5] } },
  }) as const;

export const EMAIL_CONFIG = {
  isPublicEmailEnabled : config.PUBLIC_EMAIL_ENABLED === "TRUE",
  MAX_PUBLIC_EMAILS_PER_DAY_GLOBALLY : config.MAX_PUBLIC_EMAILS_PER_DAY_GLOBALLY,
  MAX_PUBLIC_EMAILS_PER_USER_PER_DAY : config.MAX_PUBLIC_EMAILS_PER_USER_PER_DAY,
  restrictedEmailDomains : [ "@aca.com", "@mailmaxy.one" ],
  REGISTER_MODE : "register",

}  

export const EMAIL_MESSAGE = {
  SENDGRID_KEY_NOT_DEFINED : "SENDGRID_KEY is not configured",
  EMAIL_TO_REQ : "Email 'to' is required"
}

export const OTP_CONFIG = {
  otpExpirationTimeInMinute : 5,
  otpCharacter : "0123456789",
  resendAfterMinutes : 5,
}

export const OTP_MESSAGES = {
  REQUIRED_ITEM : "Email or phone is required",
  OTP_SUCCESS : "OTP sent successfully!",
  OTP_FAILED : "Failed to genrate OTP"
}

export const AUTH_MESSAGES = {
  REGISTRATION_SUCCESS       : "User registered successfully",
  INVALID_USER_TYPE          : "Invalid user type or role",
  DEVICE_LIMIT_REACHED       : "Registration limit reached for this device",
  INVALID_OTP                : "Invalid or expired OTP",
  OTP_VERIFIED               : "OTP verified successfully",
  USER_REJECTED              : "Your account has been rejected",
  USER_SUSPENDED             : "Your account has been suspended",
  INVALID_CREDENTIALS        : "Invalid credentials",
  LOGIN_SUCCESS              : "Login successful",
  LOGOUT_SUCCESS             : "Logged out successfully",
  ALL_SESSIONS_CLEARED       : "All sessions logged out successfully",
  SESSIONS_RETRIEVED         : "Active sessions retrieved successfully",
  RESET_PASSWORD_SENT        : "Password reset OTP sent to your email",
  PASSWORD_CHANGED           : "Password changed successfully",
  OTP_RESENT                 : "OTP resent successfully",
  SAME_PASSWORD              : "New password cannot be same as current password",
  PASSWORD_PREVIOUSLY_USED   : "Password was previously used. Please choose a different one.",
  INVALID_RESET_SESSION      : "Reset session expired. Please restart the forgot password flow.",
  FORGOT_OTP_NOT_VERIFIED    : "Please verify your OTP before resetting password",
}

export const MAILS = {
  TERMS_ACCEPTED: (userEmail: string, name: string) => ({
    to      : config.ENV === environment.DEV ? "rejinonly1234@gmail.com" : userEmail,
    from    : config.FROM_EMAIL ?? "no-reply@alqaryahauction.com",
    subject : "Terms and Conditions Acceptance - Al-Qaryah Auction",
    body    : `
      <div style="font-family: Arial, sans-serif; font-size: 14px; color: #333;">
        <div style="margin-bottom: 20px;">Dear ${name},</div>
        <div style="margin-bottom: 20px;">Thank you for accepting the Terms and Conditions for Al-Qaryah Auction.</div>
        <div style="margin-bottom: 20px;">
          This email confirms that you have successfully accepted our Terms and Conditions on ${new Date().toLocaleDateString()}.
          Your agreement to our terms helps ensure a fair and transparent experience for all users on our platform.
        </div>
        <div style="margin-bottom: 20px;">If you have any questions or need further assistance, please don't hesitate to contact our customer support team.</div>
        <div>Best regards,</div>
        <div>Al-Qaryah Auction Team</div>
      </div>
    `,
    message : "Terms acceptance confirmation email sent",
  }),
};

export default {
  environment,
  routePaths,
  defaultImages,
  AUCTION_VEHICLE_STATUS,
  BANNER_STATUS,
  BANNER_LANGUAGE,
  VIN_IMAGE_TYPE,
  VIN_IMAGE_CATEGORY,
  BID_STATUS,
  BID_TYPE,
  CLIENT_PUBLIC_ROUTE_PREFIXES,
  BUYER_LIMIT_STATUS,
  DOCUMENT_PREFIXES,
  CAREERS,
};
