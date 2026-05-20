import Joi from "joi";

export const masterValidation = {
  getMakeList: {
    body: Joi.object().keys({
      make: Joi.string().optional(),
    }),
  },
  getBodyList: {
    body: Joi.object().keys({
      body: Joi.string().optional(),
    }),
  },
  getModelList: {
    body: Joi.object().keys({
      make: Joi.string().optional(),
      model: Joi.string().optional(),
      makeId: Joi.string().optional(),
    }),
  },
  getBranchList: {
    body: Joi.object().keys({
      branchName: Joi.string().optional(),
      branchIds: Joi.array().items(Joi.string()).optional(),
    }),
  },
  getSellerPlanList: {
    body: Joi.object().keys({
      branchId: Joi.string().optional(),
    }),
  },
  
};

