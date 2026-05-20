import path from "path";
import fs from "fs";
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";

const ENV = process.env.NODE_ENV || "development";
const DEV = "development";

const logsDirectory = path.join(__dirname, "..", "..", "logs");
if (!fs.existsSync(logsDirectory)) {
  fs.mkdirSync(logsDirectory, { recursive: true });
}

const isDevelopment = ENV === DEV;

const enumerateErrorFormat = winston.format((info) => {
  if (info instanceof Error) {
    Object.assign(info, { message: info.stack });
  }
  return info;
});

const logger = winston.createLogger({
  level: isDevelopment ? "debug" : "info",
  format: winston.format.combine(
    enumerateErrorFormat(),
    isDevelopment ? winston.format.colorize() : winston.format.uncolorize(),
    winston.format.splat(),
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message }) => {
      return `${timestamp} [${level}]: ${message}`;
    })
  ),
  transports: [
    new DailyRotateFile({
      filename: `${logsDirectory}/info-%DATE%.log`,
      datePattern: "YYYY-MM-DD",
      level: "info",
      zippedArchive: true,
      maxSize: "20m",
      maxFiles: "14d",
    }),

    new DailyRotateFile({
      filename: `${logsDirectory}/error-%DATE%.log`,
      datePattern: "YYYY-MM-DD",
      level: "error",
      zippedArchive: true,
      maxSize: "20m",
      maxFiles: "14d",
    }),

    new winston.transports.Console(),
  ],
});

interface LoggerStream {
  write: (message: string) => void;
}

const loggerWithStream = logger as unknown as winston.Logger & { stream: LoggerStream };
// @ts-expect-error - winston.Logger has a stream property with different signature, but we override it for morgan
loggerWithStream.stream = {
  write: function (message: string) {
    logger.info(message.trim());
  },
};

export default loggerWithStream;

