import Joi from "joi";

export const auctionValidation = {
  getActiveAuctions: {
    body: Joi.object().keys({
      fromDate: Joi.string().required(),
      toDate: Joi.string().required()
    }),
  },
  getAuctionDetails: {
    query: Joi.object().keys({
      auctionId: Joi.string().required(),
    }),
  },
  getAuctionCalendar: {
    query: Joi.object().keys({
      startDate: Joi.string().required(),
      endDate: Joi.string().required(),
      branchId: Joi.string().optional(),
      isAuctionActive: Joi.boolean().optional(),
    }),
  },
};

