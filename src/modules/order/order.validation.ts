import Joi from "joi";

const userBankSchema = Joi.object({
  bankName     : Joi.string().optional(),
  accountName  : Joi.string().optional(),
  accountNumber: Joi.string().optional(),
  ibanNumber   : Joi.string().optional(),
});

export const orderValidation = {
  createOrder: {
    body: Joi.object().keys({
      orderType             : Joi.string().valid("Plan", "Deposit", "Withdraw").required(),
      paymentMethod         : Joi.string().valid("cash", "card", "online", "wallet").optional(),
      buyMethod             : Joi.string().valid("offline", "online").optional(),
      plan                  : Joi.string().optional(),
      deposit               : Joi.number().optional(),
      creditLimit           : Joi.number().optional(),
      bankReferenceNo       : Joi.string().optional(),
      transactionReferenceNo: Joi.string().optional(),
      transactionDate       : Joi.string().optional(),
      withdrawType          : Joi.string().optional(),
      withdrawReason        : Joi.string().optional(),
      userBank              : userBankSchema.optional(),
      depositorName         : Joi.string().optional(),
      attachments           : Joi.array().items(Joi.string()).optional(),
      branchId              : Joi.string().optional(),
    }),
  },
  getOrders: {
    body: Joi.object().keys({
      userId       : Joi.string().optional(),
      branchId     : Joi.string().optional(),
      orderType    : Joi.string().optional(),
      status       : Joi.string().optional(),
      paymentMethod: Joi.string().optional(),
      withdrawType : Joi.string().optional(),
      search       : Joi.string().optional(),
      fromDate     : Joi.string().optional(),
      toDate       : Joi.string().optional(),
      page         : Joi.number().optional(),
      pageLimit    : Joi.number().optional(),
    }),
  },
  buyerAnalytics: {
    body: Joi.object().keys({
      userId: Joi.string().optional(),
    }),
  },
  transactionAnalytics: {
    body: Joi.object().keys({
      userId: Joi.string().optional(),
    }),
  },
};
