import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { ApiError } from "@utils/apiError";
import httpStatus from "http-status";

type ValidationSchema = {
  body?: Joi.ObjectSchema;
  query?: Joi.ObjectSchema;
  params?: Joi.ObjectSchema;
};

const validate = (schema: ValidationSchema) => {
  // Store schema for swagger generation
  const validateMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
    const errors: string[] = [];

    // Validate body
    if (schema.body) {
      const { error } = schema.body.validate(req.body, { abortEarly: false });
      if (error) {
        errors.push(...error.details.map((detail) => detail.message));
      }
    }

    // Validate query
    if (schema.query) {
      const { error } = schema.query.validate(req.query, { abortEarly: false });
      if (error) {
        errors.push(...error.details.map((detail) => detail.message));
      }
    }

    // Validate params
    if (schema.params) {
      const { error } = schema.params.validate(req.params, { abortEarly: false });
      if (error) {
        errors.push(...error.details.map((detail) => detail.message));
      }
    }

    if (errors.length > 0) {
      next(new ApiError(httpStatus.BAD_REQUEST, errors.join(", ")));
      return;
    }

    next();
  };
  
  // Attach schema to middleware for swagger generation
  (validateMiddleware as any)._joiSchema = schema;
  
  return validateMiddleware;
};

export default validate;

