import Joi from "joi";

export const inventoryValidation = {
  getAuctionVehicles: {
    body: Joi.object().keys({
      auctionId: Joi.string().required(),
      buyerId: Joi.string().optional(),
      search: Joi.string().optional(),
      make: Joi.alternatives().try(Joi.string(), Joi.number()).optional(),
      model: Joi.alternatives().try(Joi.string(), Joi.number()).optional(),
      year: Joi.number().optional(),
      bodies: Joi.array().items(Joi.string()).optional(),
      transmissionTypes: Joi.array().items(Joi.string()).optional(),
      interiorColors: Joi.array().items(Joi.string()).optional(),
      exteriorColors: Joi.array().items(Joi.string()).optional(),
      minMilage: Joi.number().optional(),
      maxMilage: Joi.number().optional(),
      minPrice: Joi.number().optional(),
      maxPrice: Joi.number().optional(),
      sortKey: Joi.string().optional(),
      sortOrder: Joi.number().optional(),
      cursor: Joi.object().optional(),
      limit: Joi.number().optional(),
    }),
  },
  getInventoryDetails: {
    query: Joi.object().keys({
      inventoryId: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
      buyerId: Joi.alternatives().try(Joi.string(), Joi.number()).optional(),
      vin: Joi.string().optional(),
      search: Joi.string().optional(),
    }),
  },
  watchlistAdd: {
    body: Joi.object().keys({
      inventoryId: Joi.string().required(),
      auctionId  : Joi.string().required(),
      buyerId    : Joi.string().optional(),
    }),
  },
  watchlistDelete: {
    body: Joi.object().keys({
      watchlistId: Joi.string().required(),
    }),
  },
  watchlistList: {
    body: Joi.object().keys({
      buyerId  : Joi.string().optional(),
      page     : Joi.number().optional(),
      pageLimit: Joi.number().optional(),
    }),
  },
};

