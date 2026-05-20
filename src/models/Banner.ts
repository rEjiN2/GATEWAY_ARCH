import mongoose, { Document, Schema, Model } from "mongoose";
import { BANNER_STATUS, BANNER_LANGUAGE } from "@shared/constants";

export type BannerStatus = typeof BANNER_STATUS[keyof typeof BANNER_STATUS];
export type BannerLanguage = typeof BANNER_LANGUAGE[keyof typeof BANNER_LANGUAGE];

export interface IBanner extends Document {
  title: string;
  heading: string;
  description: string;
  image: string;
  status: BannerStatus;
  isWeb: boolean;
  isLang: BannerLanguage;
  createdAt?: Date;
  updatedAt?: Date;
}

const bannerSchema = new Schema<IBanner>(
  {
    title: { type: String, default: "" },
    heading: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    status: {
      type: String,
      enum: Object.values(BANNER_STATUS),
      default: BANNER_STATUS.ACTIVE,
    },
    isWeb: { type: Boolean, default: true },
    isLang: {
      type: String,
      enum: Object.values(BANNER_LANGUAGE),
      default: BANNER_LANGUAGE.ENGLISH,
    },
  },
  {
    timestamps: true,
  }
);

const Banner: Model<IBanner> = mongoose.model<IBanner>("banner", bannerSchema);

export { Banner };

