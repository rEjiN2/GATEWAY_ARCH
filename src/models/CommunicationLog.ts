import mongoose, { Document, Model, Schema } from "mongoose";
import { COMMUNICATION_LOG_TYPE } from "@shared/constants";

export type CommunicationLogType = typeof COMMUNICATION_LOG_TYPE.enums.type[keyof typeof COMMUNICATION_LOG_TYPE.enums.type];

export interface ICommunicationLog extends Document {
    type: CommunicationLogType;
    date: Date;
    emailSuccessCount: number;
    emailFailureCount: number;
    smsSuccessCount: number;
    smsFailureCount: number;
}

const communicationLogSchema = new Schema<ICommunicationLog>({
    type: {
        type: String,
        enum: Object.values(COMMUNICATION_LOG_TYPE.enums.type),
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    emailSuccessCount: {
        type: Number,
        default: 0,
    },
    emailFailureCount: {
        type: Number,
        default: 0,
    },
    smsSuccessCount: {
        type: Number,
        default: 0,
    },
    smsFailureCount: {
        type: Number,
        default: 0,
    },
});

communicationLogSchema.index({ type: 1, date: 1 }, { unique: true });

const CommunicationLog: Model<ICommunicationLog> = mongoose.model<ICommunicationLog>(
    "CommunicationLog",
    communicationLogSchema
);

export { CommunicationLog };
