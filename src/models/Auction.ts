import mongoose, { Document, Schema, Model } from "mongoose";

export interface IAuction extends Document {
  title: string;
  auctionNo: string;
  image: string;
  pdfimgPath: string;
  auctionDate: Date;
  auctionTime: string;
  auctionClose: number;
  isAuctionEnded: boolean;
  isAuctionPaused: boolean;
  isAuctionActive: boolean;
  duration: number;
  auctionType: string;
  auctionStart: boolean; 
  auctionHighlight: boolean;
  externalCarsAuctionLimit: number;
  greenLightBidValue: number; 
  redLightBidValue: number; 
  branchId: mongoose.Types.ObjectId | null;
  inventoryId: mongoose.Types.ObjectId[];
  isUnsoldInventoryRestored: boolean;
  isUnsoldInventoryServiceProcessed: boolean;
  auctioneerAssignments: Array<{
    auctioneerId: mongoose.Types.ObjectId | null;
    displayNo: number[];
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}

const auctionSchema = new Schema<IAuction>(
  {
    title: { type: String },
    auctionNo: { type: String },
    image: { type: String },
    pdfimgPath: { type: String },
    auctionDate: { type: Date, default: () => new Date(0) },
    auctionTime: { type: String, default: "00:00" },
    auctionClose: { type: Number, default: 0 },
    isAuctionEnded: { type: Boolean, default: false },
    isAuctionPaused: { type: Boolean, default: false },
    isAuctionActive: { type: Boolean, default: false }, // show/hide in auction list
    duration: { type: Number, default: 20 },
    auctionType: { type: String, default: "online" },
    auctionStart: { type: Boolean, default: false }, // * only when auction is started, never update to false after starting
    auctionHighlight: { type: Boolean, default: false },
    externalCarsAuctionLimit: { type: Number, default: 0 },
    greenLightBidValue: { type: Number, default: 500 }, // * green bid minimum value
    redLightBidValue: { type: Number, default: 1000 }, // * red bid minimum value
    branchId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    inventoryId: [
      {
        type: mongoose.Types.ObjectId,
        default: [new mongoose.Types.ObjectId()],
        index: true,
      },
    ],
    isUnsoldInventoryRestored: { type: Boolean, default: false },
    isUnsoldInventoryServiceProcessed: { type: Boolean, default: false },
    auctioneerAssignments: [
      {
        _id: false,
        auctioneerId: { type: mongoose.Types.ObjectId, default: null },
        displayNo: { type: [Number], default: [] },
      },
    ],
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

auctionSchema.index(
  { auctionTime: 1 },
  { collation: { locale: "en", strength: 2 } }
);

const Auction: Model<IAuction> = mongoose.model<IAuction>("auction", auctionSchema);

export { Auction };
