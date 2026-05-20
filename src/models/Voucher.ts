import mongoose, { Document, Model, Schema } from "mongoose";

export interface IVoucher extends Document {
  name: string;
  prefix: string;
  value: number;
  uniqueNo: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const voucherSchema = new Schema<IVoucher>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    prefix: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    value: {
      type: Number,
      required: true,
      index: true,
      min: 0,
    },
    uniqueNo: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const Voucher: Model<IVoucher> = mongoose.model<IVoucher>(
  "Voucher",
  voucherSchema,
);

export { Voucher };
