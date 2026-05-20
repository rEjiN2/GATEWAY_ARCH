import Joi from "joi";

const bankSchema = Joi.object({
  clientId     : Joi.string().optional(),
  bankName     : Joi.string().required(),
  accountName  : Joi.string().required(),
  accountNumber: Joi.string().required(),
  ibanNumber   : Joi.string().required(),
  ibanLetter   : Joi.string().optional().allow(""),
  isDefault    : Joi.boolean().optional(),
  isDeleted    : Joi.boolean().optional(),
});

export const authValidation = {
  register: {
    body: Joi.object().keys({
      phone                : Joi.string().required(),
      userType             : Joi.number().required(),
      countryCode          : Joi.string().required(),
      email                : Joi.string().email().required(),
      password             : Joi.string().required(),
      addedFrom            : Joi.string().required(),
      otp                  : Joi.string().required(),
      forApproval          : Joi.boolean().optional(),
      businessType         : Joi.string().optional(),
      createdBy            : Joi.string().optional(),
      deviceInfo           : Joi.string().optional(),
      countryIso           : Joi.string().optional(),
      secretDeviceId       : Joi.string().optional(),
      name                 : Joi.string().optional(),
      displayName          : Joi.string().optional(),
      deviceId             : Joi.string().optional(),
      secondaryPhone       : Joi.string().optional(),
      secondaryCountryCode : Joi.string().optional(),
      secondaryCountryIso  : Joi.string().optional(),
      banks                : Joi.array().items(bankSchema).optional(),
      status               : Joi.number().valid(0, 1, 2).optional(),
      warehosIds           : Joi.array().items(Joi.string()).optional(),
      branchIds            : Joi.array().items(Joi.string()).optional(),
      loginType            : Joi.number().optional(),
      roleId               : Joi.string().optional(),
      trnCertificate       : Joi.string().optional().allow(""),
      tradeLicense         : Joi.string().optional().allow(""),
      eidCertificate       : Joi.string().optional().allow(""),
      eidBackCertificate   : Joi.string().optional().allow(""),
      commercialAgreement  : Joi.string().optional().allow(""),
    }),
  },

  login: {
    body: Joi.object()
      .keys({
        email      : Joi.string().email().optional(),
        phone      : Joi.string().optional(),
        countryCode: Joi.string().optional(),
        password   : Joi.string().required(),
        userType   : Joi.number().required(),
        deviceInfo : Joi.string().optional(),
        deviceId   : Joi.string().optional(),
        addedFrom  : Joi.string().optional(),
        loginFrom  : Joi.string().optional(),
      })
      .or("email", "phone"),
  },

  logout: {
    body: Joi.object().keys({
      fcmToken: Joi.string().optional(),
    }),
  },

  activeSessions: {
    body: Joi.object().keys({
      drowssap: Joi.string().required(),
    }),
  },

  logoutAllSessions: {
    body: Joi.object().keys({
      drowssap: Joi.string().required(),
    }),
  },

  resetPassword: {
    body: Joi.object()
      .keys({
        email      : Joi.string().email().optional(),
        phone      : Joi.string().optional(),
        countryCode: Joi.string().optional(),
        role       : Joi.number().optional(),
      })
      .or("email", "phone"),
  },

  changePassword: {
    body: Joi.object().keys({
      oldPass: Joi.string().required(),
      newPass: Joi.string().required(),
      source : Joi.string().optional(),
    }),
  },

  updatePassword: {
    body: Joi.object()
      .keys({
        email   : Joi.string().email().optional(),
        phone   : Joi.string().optional(),
        role    : Joi.number().optional(),
        password: Joi.string().required(),
      })
      .or("email", "phone"),
  },

  verifyOtp: {
    body: Joi.object().keys({
      otp        : Joi.string().required(),
      email      : Joi.string().email().optional(),
      phone      : Joi.string().optional(),
      countryCode: Joi.string().optional(),
      userType   : Joi.number().optional(),
      update     : Joi.boolean().optional(),
    }),
  },

  verifyForgetPasswordOtp: {
    body: Joi.object()
      .keys({
        otp  : Joi.string().required(),
        email: Joi.string().email().optional(),
        phone: Joi.string().optional(),
      })
      .or("email", "phone"),
  },

  resendOtp: {
    body: Joi.object()
      .keys({
        email      : Joi.string().email().optional(),
        phone      : Joi.string().optional(),
        countryCode: Joi.string().optional(),
        role       : Joi.number().optional(),
        mode       : Joi.string().required(),
      })
      .or("email", "phone"),
  },
};
