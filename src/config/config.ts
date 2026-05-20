import dotenv from "dotenv";
import path from "path";
import Joi from "joi";

const envFile =
  process.env.NODE_ENV === "production"
    ? ".env.production"
    : ".env.development";
dotenv.config({ path: path.join(__dirname, `../../${envFile}`) });

const envVarsSchema = Joi.object()
  .keys({
    PORT: Joi.number().default(3000),
    NODE_ENV: Joi.string().valid("development", "production").required(),
    ROOT_PATH: Joi.string().required(),
    API_PATH: Joi.string().required(),
    MEDIA_PATH: Joi.string().required(),
    LOCAL_PATH: Joi.string().required(),
    LOCAL_API_PATH: Joi.string().required(),
    DEV_API_PATH: Joi.string().required(),
    DATABASE_URL: Joi.string().required().description("MongoDB connection URL"),
    SESSION_SECRET: Joi.string()
      .required()
      .description("Express session secret"),
    BASIC_AUTH_USERNAME: Joi.string()
      .required()
      .description("Basic auth username"),
    BASIC_AUTH_PASSWORD: Joi.string()
      .required()
      .description("Basic auth password"),
    POSTMAN_API_KEY: Joi.string().required().description("Postman API key"),
    POSTMAN_WORKSPACE_ID: Joi.string()
      .required()
      .description("Postman workspace ID"),
    POSTMAN_COLLECTION_ID: Joi.string()
      .required()
      .description("Postman collection ID"),
    ALI_C: Joi.string().required().description("ALI_C"),
    SHOULD_INITIALIZE_CRYPTO_KEYS: Joi.string()
      .required()
      .description("RSA Crypto Keys"),
    JWT_SECRET: Joi.string().required().description("JWT secret key"),
    JWT_ACCESS_EXPIRATION_MINUTES: Joi.number()
      .default(90)
      .description("Minutes after which access tokens expire"),
    JWT_REFRESH_EXPIRATION_DAYS: Joi.number()
      .default(30)
      .description("Days after which refresh tokens expire"),
    SECRET_SVG_KEY: Joi.string().optional(),
    EMAIL_DOMAIN: Joi.string().optional(),
    SENDGRID_KEY: Joi.string().optional(),
    MAX_REGISTRATIONS_PER_24HRS: Joi.number().optional(),
    OTP_EXPIRATION_MINUTES: Joi.number().optional(),
    ALLOWED_ORIGINS: Joi.string().optional().description("Comma-separated list of allowed origins"),
    HR_EMAIL : Joi.string().email().optional().description("HR email address"),
    FROM_EMAIL : Joi.string().email().optional().description("From email address for sending notifications"),
    PUBLIC_EMAIL_ENABLED: Joi.string().optional().default("TRUE"),
    MAX_PUBLIC_EMAILS_PER_USER_PER_DAY: Joi.number().optional().default(10),
    MAX_PUBLIC_EMAILS_PER_DAY_GLOBALLY: Joi.number().optional().default(100),
    PUBLIC_EMAIL_ALLOWED_DOMAINS: Joi.string()
      .optional()
      .description("Comma-separated list of allowed public email domains"),
  })
  .unknown();

const { value: envVars, error } = envVarsSchema
  .prefs({ errors: { label: "key" } })
  .validate(process.env);

if (error) throw new Error(`Config validation error: ${error.message}`);

interface Config {
  PORT: number;
  ENV: string;
  ROOT_PATH: string;
  API_PATH: string;
  MEDIA_PATH: string;
  LOCAL_PATH: string;
  LOCAL_API_PATH: string;
  DEV_API_PATH: string;
  SESSION_SECRET: string;
  BASIC_AUTH: {
    username: string;
    password: string;
  };
  POSTMAN: {
    apiKey: string;
    workspaceId: string;
    collectionId: string;
  };
  jwt: {
    secret: string;
    accessExpirationMinutes: number;
    refreshExpirationDays: number;
    resetPasswordExpirationMinutes: number;
  };
  DB_URL: string;
  SECRET_SVG?: string;
  EMAIL_DOMAIN?: string;
  SENDGRID_KEY?: string;
  MAX_REGISTRATIONS_PER_24HRS?: number;
  OTP_EXPIRATION_MINUTES?: number;
  ALI_C: string;
  SHOULD_INITIALIZE_CRYPTO_KEYS: string;
  ALLOWED_ORIGINS?: string;
  HR_EMAIL?: string;
  FROM_EMAIL?: string;
  PUBLIC_EMAIL_ENABLED: string;
  MAX_PUBLIC_EMAILS_PER_USER_PER_DAY: number;
  MAX_PUBLIC_EMAILS_PER_DAY_GLOBALLY : number;
  PUBLIC_EMAIL_ALLOWED_DOMAINS?: string;
}

const config: Config = {
  PORT: envVars.PORT,
  ENV: envVars.NODE_ENV,
  ROOT_PATH: envVars.ROOT_PATH,
  API_PATH: envVars.API_PATH,
  MEDIA_PATH: envVars.MEDIA_PATH,
  LOCAL_PATH: envVars.LOCAL_PATH,
  LOCAL_API_PATH: envVars.LOCAL_API_PATH,
  DEV_API_PATH: envVars.DEV_API_PATH,
  SESSION_SECRET: envVars.SESSION_SECRET,
  BASIC_AUTH: {
    username: envVars.BASIC_AUTH_USERNAME,
    password: envVars.BASIC_AUTH_PASSWORD,
  },
  POSTMAN: {
    apiKey: envVars.POSTMAN_API_KEY,
    workspaceId: envVars.POSTMAN_WORKSPACE_ID,
    collectionId: envVars.POSTMAN_COLLECTION_ID,
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    accessExpirationMinutes: envVars.JWT_ACCESS_EXPIRATION_MINUTES,
    refreshExpirationDays: envVars.JWT_REFRESH_EXPIRATION_DAYS,
    resetPasswordExpirationMinutes: 10,
  },
  DB_URL: envVars.DATABASE_URL,
  SECRET_SVG: envVars.SECRET_SVG_KEY,
  EMAIL_DOMAIN: envVars.EMAIL_DOMAIN,
  SENDGRID_KEY: envVars.SENDGRID_KEY,
  MAX_REGISTRATIONS_PER_24HRS: envVars.MAX_REGISTRATIONS_PER_24HRS,
  OTP_EXPIRATION_MINUTES: envVars.OTP_EXPIRATION_MINUTES,
  ALI_C: envVars.ALI_C,
  SHOULD_INITIALIZE_CRYPTO_KEYS: envVars.SHOULD_INITIALIZE_CRYPTO_KEYS,
  ALLOWED_ORIGINS: envVars.ALLOWED_ORIGINS,
  HR_EMAIL: envVars.HR_EMAIL,
  FROM_EMAIL: envVars.FROM_EMAIL,
  PUBLIC_EMAIL_ENABLED: envVars.PUBLIC_EMAIL_ENABLED,
  MAX_PUBLIC_EMAILS_PER_USER_PER_DAY: envVars.MAX_PUBLIC_EMAILS_PER_USER_PER_DAY,
  MAX_PUBLIC_EMAILS_PER_DAY_GLOBALLY: envVars.MAX_PUBLIC_EMAILS_PER_DAY_GLOBALLY,
  PUBLIC_EMAIL_ALLOWED_DOMAINS: envVars.PUBLIC_EMAIL_ALLOWED_DOMAINS,
};

export default config;
