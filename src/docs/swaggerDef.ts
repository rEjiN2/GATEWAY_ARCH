import config from "../config/config";

const swaggerDef = {
  openapi: "3.0.0",
  info: {
    title: "API Documentation",
    version: "1.0.0",
    description: "API documentation for the backend service",
  },
  servers: [
    {
      url: config.ENV === "production" ? config.API_PATH : config.DEV_API_PATH,
      description: config.ENV === "production" ? "Production server" : "Development server",
    },
  ],
};

export default swaggerDef;

