import Joi from "joi";

export const bidValidation = {
  getPreBids: {
    body: Joi.object().keys({
      inventoryId: Joi.string().required(),
      auctionId  : Joi.string().required(),
    }),
  },
  getBids: {
    body: Joi.object().keys({
      userId     : Joi.string().optional(),
      auctionId  : Joi.string().optional(),
      inventoryId: Joi.string().optional(),
      status     : Joi.string().optional(),
      bidType    : Joi.string().optional(),
      search     : Joi.string().optional(),
      fromDate   : Joi.string().optional(),
      toDate     : Joi.string().optional(),
      page       : Joi.number().optional(),
      pageLimit  : Joi.number().optional(),
    }),
  },
  getBidHistory: {
    body: Joi.object().keys({
      userId     : Joi.string().optional(),
      inventoryId: Joi.string().optional(),
      status     : Joi.string().optional(),
      bidType    : Joi.string().optional(),
      search     : Joi.string().optional(),
      page       : Joi.number().optional(),
      pageLimit  : Joi.number().optional(),
    }),
  },
};
