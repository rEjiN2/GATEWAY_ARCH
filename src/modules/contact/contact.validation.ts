import Joi from "joi";

export const contactValidation = {
  createTicket: {
    body: Joi.object().keys({
      type       : Joi.string().valid("query", "complaint", "suggestion", "feedback", "other").required(),
      name       : Joi.string().required(),
      email      : Joi.string().email().required(),
      message    : Joi.string().required(),
      phoneNumber: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
      branchId   : Joi.string().optional(),
      attachment : Joi.array().items(Joi.string()).optional(),
    }),
  },
  getTickets: {
    query: Joi.object().keys({
      ticketNo : Joi.string().optional(),
      type     : Joi.string().optional(),
      status   : Joi.string().optional(),
      priority : Joi.string().optional(),
      search   : Joi.string().optional(),
      fromDate : Joi.string().optional(),
      toDate   : Joi.string().optional(),
      page     : Joi.number().optional(),
      pageLimit: Joi.number().optional(),
    }),
  },
  getAllTickets: {
    body: Joi.object().keys({
      ticketNo : Joi.string().optional(),
      type     : Joi.string().optional(),
      status   : Joi.string().optional(),
      priority : Joi.string().optional(),
      search   : Joi.string().optional(),
      fromDate : Joi.string().optional(),
      toDate   : Joi.string().optional(),
      page     : Joi.number().optional(),
      pageLimit: Joi.number().optional(),
    }),
  },
  updateTicket: {
    params: Joi.object().keys({
      id: Joi.string().required(),
    }),
    body: Joi.object().keys({
      status    : Joi.string().optional(),
      priority  : Joi.string().optional(),
      comment   : Joi.string().optional(),
      createdBy : Joi.string().optional(),
      userType  : Joi.string().optional(),
      isInternal: Joi.boolean().optional(),
      createdAt : Joi.string().optional(),
    }),
  },
  getTicketComments: {
    query: Joi.object().keys({
      id        : Joi.string().required(),
      userId    : Joi.string().optional(),
      userType  : Joi.string().optional(),
      isInternal: Joi.string().optional(),
      createdBy : Joi.string().optional(),
    }),
  },
};
