import mongoose, { Document, Schema, Model } from "mongoose";
import { AUCTION_VEHICLE_STATUS } from "@shared/constants";

export type AuctionVehicleStatus = typeof AUCTION_VEHICLE_STATUS[keyof typeof AUCTION_VEHICLE_STATUS];

export interface IAuctionVehicle extends Document {
  auctionId: mongoose.Types.ObjectId | null;
  inventoryId: mongoose.Types.ObjectId | null;
  runNumber: number;
  status: AuctionVehicleStatus;
  displayNo: number;
  fixedDisplayNo: number;
  bidAmount: number;
  startingBid: number;
  marketPrice: number;
  verifyStatus: string;
  export: boolean;
  isPremium: boolean;
  showReservePrice: boolean;
  showMarketPrice: boolean;
  exportCountry: string;
  greenLightBid: number;
  redLightBid: number;
  isCreatedBySalesReturn: boolean;
  isUnsoldInventoryServiceProcessed: boolean;
  auctioneerId: mongoose.Types.ObjectId | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const auctionVehicleSchema = new Schema<IAuctionVehicle>(
  {
    auctionId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    inventoryId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    runNumber: { type: Number, default: 0 },
    status: { type: String, index: true }, // sold, unsold, prebid/UnderApproval, salesReturn, selfBid
    displayNo: { type: Number, default: 0 },
    fixedDisplayNo: { type: Number, default: 0 }, // * only update until auction starts
    bidAmount: { type: Number, default: 0 },
    startingBid: { type: Number, default: 0 },
    marketPrice: { type: Number, default: 0 },
    verifyStatus: { type: String, default: AUCTION_VEHICLE_STATUS.PENDING },
    export: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
    showReservePrice: { type: Boolean, default: false },
    showMarketPrice: { type: Boolean, default: false },
    exportCountry: { type: String },
    greenLightBid: { type: Number, default: 500 }, // * green bid minimum value
    redLightBid: { type: Number, default: 1000 }, // * red bid minimum value
    isCreatedBySalesReturn: { type: Boolean, default: false, index: true },
    isUnsoldInventoryServiceProcessed: {
      type: Boolean,
      default: false,
      index: true,
    },
    auctioneerId: { type: mongoose.Types.ObjectId, default: null },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const AuctionVehicle: Model<IAuctionVehicle> = mongoose.model<IAuctionVehicle>("auctionvehicles", auctionVehicleSchema);

export { AuctionVehicle };

