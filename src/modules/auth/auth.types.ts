export interface AuthServiceResponse<TData = any> {
  status: boolean;
  data?: TData;
  statusCode?: number;
  message?: string;
  step?: "terms" | "otp";
  user?: Record<string, any>;
}

export interface RegisterInput {
  phone: string;
  userType: number;
  countryCode: string;
  email: string;
  password: string;
  addedFrom: string;
  otp: string;
  forApproval?: boolean;
  businessType?: string;
  createdBy?: string;
  deviceInfo?: string;
  countryIso?: string;
  secretDeviceId?: string;
  name?: string;
  displayName?: string;
  deviceId?: string;
  secondaryPhone?: string;
  secondaryCountryCode?: string;
  secondaryCountryIso?: string;
  banks?: Array<{ isDefault: boolean; [key: string]: any }>;
  status?: number;
  warehosIds?: string[];
  branchIds?: string[];
  loginType?: number;
  roleId?: string;
  [key: string]: any;
}

export interface LoginInput {
  email?: string;
  phone?: string;
  countryCode?: string;
  password: string;
  userType: number;
  deviceInfo?: string;
  deviceId?: string;
  addedFrom?: string;
  loginFrom?: string;
}

export interface LogoutInput {
  fcmToken?: string;
}

export interface ActiveSessionsInput {
  drowssap: string;
}

export interface LogoutAllSessionsInput {
  drowssap: string;
}

export interface ResetPasswordInput {
  email?: string;
  phone?: string;
  countryCode?: string;
  role?: number;
}

export interface ChangePasswordInput {
  oldPass: string;
  newPass: string;
  source?: string;
}

export interface UpdatePasswordInput {
  email?: string;
  phone?: string;
  role?: number;
  password: string;
}

export interface VerifyOtpInput {
  otp: string;
  email?: string;
  phone?: string;
  countryCode?: string;
  userType?: number;
  update?: boolean;
}

export interface VerifyForgetPasswordOtpInput {
  otp: string;
  email?: string;
  phone?: string;
}

export interface ResendOtpInput {
  email?: string;
  phone?: string;
  countryCode?: string;
  role?: number;
  mode: string;
}
