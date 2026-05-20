import mongoose, { Document, Schema, Model } from "mongoose";
import { BID_STATUS, BID_TYPE } from "@shared/constants";

export type BidStatus = typeof BID_STATUS[keyof typeof BID_STATUS];
export type BidType = typeof BID_TYPE[keyof typeof BID_TYPE];

export interface IBid extends Document {
    currAmount: number;
    counterOfferAmount: number;
    reservePrice: number;
    startPrice: number;
    calcAmount: number;
    biderCount: number;
    wasAdminBid: boolean;
    counterOfferAdminId: mongoose.Types.ObjectId | null;
    counterOfferAdminName: string;
    userId: mongoose.Types.ObjectId | null;
    userName: string;
    displayName: string;
    userCreditLimit: number;
    userUniqueIdentifier: string;
    auctionId: mongoose.Types.ObjectId | null;
    inventoryId: mongoose.Types.ObjectId | null;
    lastBidAmount?: number;
    status: BidStatus; // Pre, Open, Close, Pause, Sold, UnderApproval, CounterOffer
    bidType: BidType; // Current, Pre, After
    auctionType: string; // online, offline
    comments: string;
    bidMode: string; // onsite
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IBidHistoryLog extends Document {
    currAmount: number;
    counterOfferAmount: number;
    reservePrice: number;
    startPrice: number;
    calcAmount: number;
    biderCount: number;
    wasAdminBid: boolean;
    counterOfferAdminId: mongoose.Types.ObjectId | null;
    counterOfferAdminName: string;
    userId: mongoose.Types.ObjectId | null;
    userName: string;
    displayName: string;
    userCreditLimit: number;
    userUniqueIdentifier: string;
    auctionId: mongoose.Types.ObjectId | null;
    inventoryId: mongoose.Types.ObjectId | null;
    lastBidAmount?: number;
    status: BidStatus; // Open, Close, Pause, Sold
    bidType: BidType; // Current, Pre
    isMarkedUnSoldByCron: boolean;
    isCounterOfferGiven: boolean;
    comments: string;
    bidMode: string; // onsite
    createdAt?: Date;
    updatedAt?: Date;
}

const bidSchema = new Schema<IBid>(
    {
        currAmount: { type: Number, default: 0, index: true },
        counterOfferAmount: { type: Number, default: 0, index: true },
        reservePrice: { type: Number, default: 0, index: true },
        startPrice: { type: Number, default: 0, index: true },
        calcAmount: { type: Number, default: 0, index: true },
        biderCount: { type: Number, default: 1, index: true },
        wasAdminBid: { type: Boolean, default: false, index: true },
        counterOfferAdminId: {
            type: mongoose.Types.ObjectId,
            default: null,
            index: true,
        },
        counterOfferAdminName: {
            type: String,
            default: "",
            index: true,
        },
        userId: {
            type: mongoose.Types.ObjectId,
            default: null,
            index: true,
        },
        userName: {
            type: String,
            default: "",
            index: true,
        },
        displayName: {
            type: String,
            default: "",
            index: true,
        },
        userCreditLimit: {
            type: Number,
            default: 0,
            index: true,
        },
        userUniqueIdentifier: {
            type: String,
            default: "",
            index: true,
        },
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
        lastBidAmount: Number,
        status: { type: String, default: BID_STATUS.OPEN, index: true }, // Pre, Open, Close, Pause, Sold, UnderApproval, CounterOffer
        bidType: {
            type: String,
            default: BID_TYPE.CURRENT,
            index: true,
        }, // Current //Pre //After
        auctionType: {
            type: String,
            default: "online",
            index: true,
        }, // online, offline
        comments: { type: String, default: "", index: true },
        bidMode: { type: String, default: "onsite", index: true },
    },
    {
        timestamps: {
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        },
    }
);

const bidHistoryLogSchema = new Schema<IBidHistoryLog>(
    {
        currAmount: { type: Number, default: 0, index: true },
        counterOfferAmount: { type: Number, default: 0, index: true },
        reservePrice: { type: Number, default: 0, index: true },
        startPrice: { type: Number, default: 0, index: true },
        calcAmount: { type: Number, default: 0, index: true },
        biderCount: { type: Number, default: 1, index: true },
        wasAdminBid: { type: Boolean, default: false, index: true },
        counterOfferAdminId: {
            type: mongoose.Types.ObjectId,
            default: null,
            index: true,
        },
        counterOfferAdminName: {
            type: String,
            default: "",
            index: true,
        },
        userId: {
            type: mongoose.Types.ObjectId,
            default: null,
            index: true,
        },
        userName: {
            type: String,
            default: "",
            index: true,
        },
        displayName: {
            type: String,
            default: "",
            index: true,
        },
        userCreditLimit: {
            type: Number,
            default: 0,
            index: true,
        },
        userUniqueIdentifier: {
            type: String,
            default: "",
            index: true,
        },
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
        lastBidAmount: Number,
        status: { type: String, default: BID_STATUS.OPEN, index: true }, // Open, Close, Pause, Sold,
        bidType: {
            type: String,
            default: BID_TYPE.CURRENT,
            index: true,
        }, // Current //Pre
        isMarkedUnSoldByCron: { type: Boolean, default: false, index: true },
        isCounterOfferGiven: { type: Boolean, default: false, index: true },
        comments: { type: String, default: "", index: true },
        bidMode: { type: String, default: "onsite", index: true },
    },
    {
        timestamps: {
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        },
    }
);

bidHistoryLogSchema.index({ createdAt: 1 });

const Bid: Model<IBid> = mongoose.model<IBid>("bids", bidSchema);
const BidHistoryLog: Model<IBidHistoryLog> = mongoose.model<IBidHistoryLog>("bidhistorylog", bidHistoryLogSchema);

export { Bid, BidHistoryLog };
