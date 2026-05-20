import express, { Request, Response, Application, NextFunction } from "express";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import httpStatus from "http-status";
import session from "express-session";
import createMemoryStore from "memorystore";
import path from "path";
import { ApiError } from "@utils/apiError";
import sanitize from "@middleware/sanitize";
import { errorConverter, errorHandler } from "@core/errors/error.handler";
import { successHandler, morganErrorHandler } from "@config/morgan";
import config from "@config/config";
import constants from "@shared/constants";
import { authLimiter } from "@middleware/rateLimiter";
import { logRequest, basicAuthMiddleware } from "@shared/middleware";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./docs/utils/swaggerLoader";
import logger from "@core/logger";
import clientApp from "./gateways/client/client.app";

// Whenever some one create PDF Generation, Image Processing like CPU intensive task use Child Process using fork don't block the main thread

const MemoryStore = createMemoryStore(session);

const app: Application = express();

app.get("/", (_req: Request, res: Response) => {
  res.send("Server is running");
});

const notFound = (_req: Request, _res: Response, next: NextFunction): void => {
  next(new ApiError(httpStatus.NOT_FOUND, "Route not found"));
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "'unsafe-eval'",
          "js.stripe.com",
          "static.cloudflareinsights.com",
          "www.google.com",
          "www.gstatic.com",
          "*.googletagmanager.com",
          "*.google-analytics.com",
          "*.analytics.google.com",
          "*.googleads.g.doubleclick.net",
          "www.googletagmanager.com",
          "www.google-analytics.com",
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "fonts.googleapis.com",
          "cdnjs.cloudflare.com",
        ],
        fontSrc: ["'self'", "fonts.gstatic.com", "cdnjs.cloudflare.com"],
        imgSrc: [
          "'self'",
          "data:",
          "https:",
          "*.google-analytics.com",
          "*.googletagmanager.com",
        ],
        connectSrc: [
          "'self'",
          "*.google-analytics.com",
          "*.analytics.google.com",
          "*.googletagmanager.com",
          "analytics.google.com",
        ],
        frameSrc: ["js.stripe.com", "www.google.com"],
        formAction: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
        "report-uri": ["https://scotthelme.report-uri.com/r/d/csp/enforce"],
      },
      reportOnly: false,
    },
    crossOriginEmbedderPolicy: false,
    hsts:
      config.ENV === "production"
        ? {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true,
          }
        : false,
    referrerPolicy: {
      policy: "strict-origin-when-cross-origin",
    },
  })
);
app.use(compression());
app.use(sanitize);
app.use(
  session({
    store: new MemoryStore({ checkPeriod: 60000 }),
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      maxAge: 60000,
    },
  })
);

if (config.ENV === constants.environment.PROD) app.use(authLimiter);

app.use(express.static(path.join(__dirname, "..", "src", "public")));

if (config.ENV === constants.environment.DEV) {
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
  );
  app.get("/swagger.json", (_req: Request, res: Response) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });
}

app.use(logRequest);

app.use((req: Request, res: Response, next: NextFunction) => {
  if (
    req.path === "/" ||
    req.path.startsWith("/api-docs") ||
    req.path === "/swagger.json"
  ) {
    return next();
  }
  basicAuthMiddleware(req, res, next);
});

app.use(successHandler);
app.use(morganErrorHandler);

const allowedOrigins = config.ALLOWED_ORIGINS
  ? config.ALLOWED_ORIGINS.split(",").map((origin) => origin.trim())
  : [];

const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    if (!origin) {
      callback(null, true);
      return;
    }

    if (allowedOrigins.length === 0) {
      callback(null, true);
      return;
    }

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      logger.error(`Not allowed by origin ${origin}`);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "PUT", "OPTIONS"],
  credentials: true,
};

app.use((req: Request, res: Response, next: NextFunction) => {
  const ip = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress;
  const referer = (req.headers.referer as string) ||
    (req.headers.referrer as string) ||
    (req.headers["x-app-referer"] as string);
  const userAgent = req.headers["user-agent"];

  logger.info(`ip: ${ip}`);
  logger.info(`referer: ${referer}`);
  logger.info(`userAgent: ${userAgent}`);

  cors(corsOptions)(req, res, next);
});

app.use("/", clientApp);

app.use(notFound);

app.use(errorConverter);
app.use(errorHandler);

export default app;
