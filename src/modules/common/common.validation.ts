import Joi from "joi";

export const commonValidation = {
  getCurrentTime: {
    query: Joi.object().keys({
      timezone: Joi.string().required(),
    }),
  },
  createTicket: {
    body: Joi.object().keys({
      type: Joi.string(),
      name: Joi.string(),
      email: Joi.string(),
      phoneNumber: Joi.string(),
      message: Joi.string(),
      attachment: Joi.string(),
      userInput: Joi.string(),
      captchaToken: Joi.string(),
      branchId: Joi.string(),
      deviceId: Joi.string(),
    }),
  },
  getAllJobVaccancies: {
    body: Joi.object().keys({
      page: Joi.number().required(),
      pageLimit: Joi.number().required(),
      search: Joi.string(),
      type: Joi.string(),
      department: Joi.string(),
      location: Joi.string(),
      startDate: Joi.string(),
      endDate: Joi.string(),
      status: Joi.string(),
    }),
  },
  getJobById: {
    query: Joi.object().keys({
      id: Joi.string().required(),
      }),
  },
  applyForJob: {
    body: Joi.object().keys({
      jobId: Joi.string().required(),
      firstName: Joi.string().required(),
      lastName: Joi.string(),
      email: Joi.string().email().required(),
      phone: Joi.object({ number: Joi.string().pattern(/^\d+$/),}),
      address: Joi.string(),
      resumeUrl: Joi.string().uri().required(),
      coverLetter: Joi.string(),
      portfolioUrl: Joi.string().uri(),
      linkedInUrl: Joi.string().uri().optional(),
      education: Joi.array().items(
        Joi.object({
          institution: Joi.string().required(),
          degree: Joi.string().required(),
          field: Joi.string().required(),
          startDate: Joi.date().iso().required(),
          endDate: Joi.date().iso().allow(null),
          current: Joi.boolean().required(),
          description: Joi.string().optional(),
        })
      ).optional(),
      experience: Joi.array().items(
        Joi.object({
          company: Joi.string().required(),
          position: Joi.string().required(),
          startDate: Joi.date().iso().required(),
          endDate: Joi.date().iso().allow(null),
          current: Joi.boolean().required(),
          description: Joi.string().optional(),
        })
      ).optional(),
      skills: Joi.array().items(Joi.string()).optional(),
      notes: Joi.array().items(
        Joi.object({
          content: Joi.string().required(),
          createdBy: Joi.string().required(),
        })
      ).optional(),
    })
  },
  sendOtp: {
    body: Joi.object().keys({
      tEmail: Joi.string().email().optional(),
      tUserType : Joi.string().required(),
      tDeviceId: Joi.string().required(),
    }),
  },

};
