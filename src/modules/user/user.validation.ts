import Joi from "joi";

export const userValidation = {
  health: {
    query: Joi.object().keys({}),
  },
  checkValid: {
    body: Joi.object().keys({
      email      : Joi.string().email().optional(),
      phone      : Joi.string().pattern(/^[0-9]{8,15}$/).optional(),
      countryCode: Joi.string().optional(),
      userType   : Joi.number().valid(1, 2, 3, 4, 5).optional(),
    }),
  },
  sendOtp: {
    body: Joi.object().keys({
      mode: Joi.string().optional(),
    }),
  },
  updateUser: {
    body: Joi.object().keys({
      name                : Joi.string().optional(),
      displayName         : Joi.string().optional(),
      email               : Joi.string().email().optional(),
      phone               : Joi.string().pattern(/^[0-9]{8,15}$/).optional(),
      countryCode         : Joi.string().optional(),
      secondaryPhone      : Joi.string().optional(),
      secondaryCountryCode: Joi.string().optional(),
      secondaryCountryIso : Joi.string().optional(),
      address             : Joi.string().optional(),
      displayPhoto        : Joi.string().optional(),
      trnCertificate      : Joi.string().optional(),
      tradeLicense        : Joi.string().optional(),
      eid                 : Joi.string().optional(),
      eidExpiry           : Joi.string().optional(),
      
      eidCertificate      : Joi.string().optional(),
      eidBackCertificate  : Joi.string().optional(),
      ibanLetter          : Joi.string().optional(),
      commercialAgreement : Joi.string().optional(),
      tradeLicenceNo      : Joi.string().optional(),
      companyDetails      : Joi.object().optional(),
      isProfileCompleted  : Joi.boolean().optional(),
      loginType           : Joi.number().optional(),
      banks               : Joi.array().items(
        Joi.object({
          clientId     : Joi.string().optional(),
          bankName     : Joi.string().optional(),
          accountName  : Joi.string().optional(),
          accountNumber: Joi.string().optional(),
          ibanNumber   : Joi.string().optional(),
          ibanLetter   : Joi.string().optional(),
          isDefault    : Joi.boolean().optional(),
        })
      ).optional(),
      deletedBankIds: Joi.array().items(Joi.string()).optional(),
    }),
  },
};
