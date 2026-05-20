import mongoose, { Document, Model, Schema } from "mongoose";

export interface IOrderUserBank {
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  ibanNumber?: string;
}

export interface IOrder extends Document {
  orderNo: string;
  userId: mongoose.Types.ObjectId | null;
  branchId: mongoose.Types.ObjectId | null;
  plan: string;
  deposit: number;
  creditLimit: number;
  status: "Open" | "Sucess" | "Pending" | "Processed" | "Rejected" | "Unverified";
  orderType: "Plan" | "Deposit" | "Withdraw";
  buyMethod: "offline" | "online";
  paymentMethod: "cash" | "card" | "online" | "wallet";
  proofing: string;
  bankReferenceNo: string;
  transactionReferenceNo: string;
  transactionDate: Date | null;
  receiverPaymentDate: Date | null;
  withdrawType: string;
  withdrawStatus: string;
  withdrawReason: string;
  processedBy: string;
  processedDate: Date | null;
  processedComments: string;
  userBank: IOrderUserBank;
  depositorName: string;
  attachments: string[];
  source: "default" | "cashback";
  messageId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    orderNo:                { type: String, default: "" },
    userId:                 { type: mongoose.Types.ObjectId, default: null, index: true, ref: "users" },
    branchId:               { type: mongoose.Types.ObjectId, default: null, index: true, ref: "branchs" },
    plan:                   { type: String, default: "", index: true },
    deposit:                { type: Number, default: 0, index: true },
    creditLimit:            { type: Number, default: 0, index: true },
    status:                 { type: String, default: "Pending", enum: ["Open", "Sucess", "Pending", "Processed", "Rejected", "Unverified"], index: true },
    orderType:              { type: String, default: "Plan", enum: ["Plan", "Deposit", "Withdraw"], index: true },
    buyMethod:              { type: String, default: "offline", enum: ["offline", "online"], index: true },
    paymentMethod:          { type: String, default: "cash", enum: ["cash", "card", "online", "wallet"], index: true },
    proofing:               { type: String, default: "", index: true },
    bankReferenceNo:        { type: String, default: "", trim: true, lowercase: true, index: true },
    transactionReferenceNo: { type: String, default: "", trim: true, lowercase: true, index: true },
    transactionDate:        { type: Date, default: null },
    receiverPaymentDate:    { type: Date, default: null },
    withdrawType:           { type: String, default: "", index: true },
    withdrawStatus:         { type: String, default: "", index: true },
    withdrawReason:         { type: String, default: "" },
    processedBy:            { type: String, default: "" },
    processedDate:          { type: Date, default: null },
    processedComments:      { type: String, default: "" },
    userBank: {
      bankName:      { type: String, default: "" },
      accountName:   { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      ibanNumber:    { type: String, default: "" },
    },
    depositorName: { type: String, default: "" },
    attachments:   { type: [String], default: [] },
    source:        { type: String, default: "default", enum: ["default", "cashback"], index: true },
    messageId:     { type: String, default: "" },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

const Order: Model<IOrder> = mongoose.model<IOrder>("order", orderSchema);

export { Order };
