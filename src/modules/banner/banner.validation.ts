import Joi from "joi";
import { BANNER_STATUS, BANNER_LANGUAGE } from "@shared/constants";

export const bannerValidation = {
  getBanners: {
    query: Joi.object().keys({
      status: Joi.string().valid(...Object.values(BANNER_STATUS)).optional(),
      langspec: Joi.string().valid(...Object.values(BANNER_LANGUAGE), "en").optional(),
    }),
  },
};

