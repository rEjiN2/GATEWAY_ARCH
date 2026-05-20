import { OTP_CONFIG } from "@shared/constants";
import mongoose, { Document, Model, Schema } from "mongoose";

export interface IOTP extends Document {
    userId: mongoose.Types.ObjectId;
    email?: string;
    phone?: string;
    otp: string;
    mode: string;
    createdAt: Date;
}

const otpSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
    index: true,
  },
  email: {
    type: String,
    required: false,
  },
  phone: {
    type: String,
    required: false,
  },
  otp: {
    type: String,
    required: true,
  },
  mode: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: `${OTP_CONFIG.otpExpirationTimeInMinute}m`,
  },
});

const OTP : Model<IOTP> = mongoose.model<IOTP>("OTP", otpSchema);

export { OTP };