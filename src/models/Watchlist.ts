import mongoose, { Document, Model, Schema } from "mongoose";

export interface IWatchlist extends Document {
  inventoryId: mongoose.Types.ObjectId | null;
  auctionId: mongoose.Types.ObjectId | null;
  buyerId: mongoose.Types.ObjectId | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const watchlistSchema = new Schema<IWatchlist>(
  {
    inventoryId: { type: mongoose.Types.ObjectId, default: null, index: true, ref: "inventorys" },
    auctionId:   { type: mongoose.Types.ObjectId, default: null, index: true, ref: "auctions" },
    buyerId:     { type: mongoose.Types.ObjectId, default: null, index: true, ref: "users" },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

const Watchlist: Model<IWatchlist> = mongoose.model<IWatchlist>("watchlists", watchlistSchema);

export { Watchlist };
