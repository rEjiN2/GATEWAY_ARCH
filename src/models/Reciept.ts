import mongoose, { Document, Model, Schema } from "mongoose";

export interface IReciept extends Document {
  branchId: mongoose.Types.ObjectId | null;
  recieptNo: string;
  inventoryVin: string;
  inventoryId: mongoose.Types.ObjectId | null;
  sellerId: mongoose.Types.ObjectId | null;
  buyerId: mongoose.Types.ObjectId | null;
  soldBidId: mongoose.Types.ObjectId | null;
  auctionId: mongoose.Types.ObjectId | null;
  saleAmount: number;
  paidAmount: number;
  storageAmount: number;
  storageVat: number;
  storageDisc: number;
  totalStoragePaid: number;
  totalStorage: number;
  discount: number;
  cashDiscount: number;
  totalAmount: number;
  totalNetAmount: number;
  payStatus: number;
  recieptType: "sold" | "cancelled" | "draft";
  gatePass: "pending" | "ready";
  invoiceStatus: "pending" | "invoiced" | "cancelled";
  paymentMethod: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const recieptSchema = new Schema<IReciept>(
  {
    branchId:        { type: mongoose.Types.ObjectId, default: null, index: true, ref: "branchs" },
    recieptNo:       { type: String, index: true },
    inventoryVin:    { type: String, index: true },
    inventoryId:     { type: mongoose.Types.ObjectId, default: null, index: true, ref: "inventorys" },
    sellerId:        { type: mongoose.Types.ObjectId, default: null, index: true, ref: "users" },
    buyerId:         { type: mongoose.Types.ObjectId, default: null, index: true, ref: "users" },
    soldBidId:       { type: mongoose.Types.ObjectId, default: null, index: true, ref: "bids" },
    auctionId:       { type: mongoose.Types.ObjectId, default: null, index: true, ref: "auctions" },
    saleAmount:      { type: Number, default: 0 },
    paidAmount:      { type: Number, default: 0 },
    storageAmount:   { type: Number, default: 0 },
    storageVat:      { type: Number, default: 0 },
    storageDisc:     { type: Number, default: 0 },
    totalStoragePaid:{ type: Number, default: 0 },
    totalStorage:    { type: Number, default: 0 },
    discount:        { type: Number, default: 0 },
    cashDiscount:    { type: Number, default: 0 },
    totalAmount:     { type: Number, default: 0 },
    totalNetAmount:  { type: Number, default: 0 },
    payStatus:       { type: Number, default: 0, index: true },
    recieptType:     { type: String, default: "draft", enum: ["sold", "cancelled", "draft"], index: true },
    gatePass:        { type: String, default: "pending", enum: ["pending", "ready"], index: true },
    invoiceStatus:   { type: String, default: "pending", enum: ["pending", "invoiced", "cancelled"], index: true },
    paymentMethod:   { type: String, default: "" },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

const Reciept: Model<IReciept> = mongoose.model<IReciept>("reciepts", recieptSchema);

export { Reciept };
