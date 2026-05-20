import { beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import { connectDB } from "../../src/core/database/connection";

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await mongoose.disconnect();
});
