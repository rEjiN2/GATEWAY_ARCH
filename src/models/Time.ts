import mongoose, { Document, Schema, Model } from "mongoose";

export interface ITime extends Document {
  timestamp: Date;
}

const timeSchema = new Schema<ITime>({
  timestamp: {
    type: Date,
    default: Date.now,
    required: true,
  },
});

const Time: Model<ITime> = mongoose.model<ITime>("Time", timeSchema);

export { Time };
