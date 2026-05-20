import mongoose, { Document, Schema, Model } from "mongoose";

export interface IBranch extends Document {
  branchName: string;
  Trnno: string;
  fullbranchName: string;
  branchAddress: string;
  branchMobile: string;
  branchEmail: string;
  contactPerson1: string;
  contactPerson2: string;
  openingDay: string;
  branchImage: string;
  branchDesc: string;
  mapUrl: string;
  sapDbCode: string;
  sapAuctioneer: string; // SAP AUCTIONEER ISV
  branchIdentifier: string; // Ind2|Sajja
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const branchSchema = new Schema<IBranch>(
  {
    branchName: String,
    Trnno: String,
    fullbranchName: String,
    branchAddress: String,
    branchMobile: String,
    branchEmail: String,
    contactPerson1: String,
    contactPerson2: String,
    openingDay: String,
    branchImage: String,
    branchDesc: String,
    mapUrl: String,
    sapDbCode: String,
    sapAuctioneer: String, // SAP AUCTIONEER ISV
    branchIdentifier: { type: String, default: "New" }, // Ind2|Sajja
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const Branch: Model<IBranch> = mongoose.model<IBranch>("branchs", branchSchema);

export { Branch };

