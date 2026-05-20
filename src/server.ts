import { Server } from "http";
import logger from "./core/logger";
import config from "./config/config";
import app from "./app";
import { connectDB } from "./core/database/connection";
import { environment } from "./shared/constants";

const { PORT, ENV } = config;
const { DEV } = environment;

let server: Server;

connectDB()
  .then(() => {
    server = app.listen(PORT, "0.0.0.0", () => {
      logger.info(`Listening on port ${PORT}`);
    });
  })
  .catch((err: Error) => {
    logger.error(`Error connecting to database: ${err}`);
    // process.exit(1);
  });

const exitHandler = (): void => {
  if (server && ENV === DEV) {
    logger.info("UNHANDLED REJECTION! Shutting down...");
    server.close(() => {
      process.exit(1);
    });
  }
};

const unexpectedErrorHandler = (error: Error): void => {
  logger.error(`Unexpected error handler - ${error}`);
  exitHandler();
};

process.on("uncaughtException", unexpectedErrorHandler);
process.on("unhandledRejection", unexpectedErrorHandler);
