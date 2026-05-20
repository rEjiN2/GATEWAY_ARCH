export interface UserServiceResponse<TData> {
  status: boolean;
  data?: TData;
  statusCode?: number;
  message?: string;
}

export interface CheckValidInput {
  email: string;
  phone?: string;
  countryCode?: string;
  userType?: number;
}

export interface CheckUserWithPhoneAndRoleInput {
  phone: string;
  countryCode: string;
  userType: number;
}

export interface SendOtpInput {
  mode?: string;
}

export interface UpdateUserBank {
  clientId?: string;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  ibanNumber?: string;
  ibanLetter?: string;
  isDefault?: boolean;
}

export interface UpdateUserInput {
  name?: string;
  displayName?: string;
  email?: string;
  phone?: string;
  countryCode?: string;
  secondaryPhone?: string;
  secondaryCountryCode?: string;
  secondaryCountryIso?: string;
  address?: string;
  displayPhoto?: string;
  trnCertificate?: string;
  tradeLicense?: string;
  eidCertificate?: string;
  eidBackCertificate?: string;
  ibanLetter?: string;
  commercialAgreement?: string;
  tradeLicenceNo?: string;
  companyDetails?: Record<string, any>;
  isProfileCompleted?: boolean;
  loginType?: number;
  banks?: UpdateUserBank[];
  deletedBankIds?: string[];
}
