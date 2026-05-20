import mongoose from "mongoose";
import config from "../../config/config";
import logger from "../logger";

const { DB_URL } = config;

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(DB_URL);
    logger.info("Connected to the MongoDB database");
  } catch (err) {
    const error = err as Error;
    logger.error("Error connecting to the MongoDB database:", error.message);
    throw err;
  }
};

