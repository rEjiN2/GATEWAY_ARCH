import mongoose, { Document, Model, Schema } from "mongoose";

export interface ICommentLogHierarchy {
  message?: string;
  comment?: string;
  by?: string;
  at?: Date;
  seenBy?: mongoose.Types.ObjectId[];
}

export interface ICommentLog extends Document {
  referenceName?: string;
  referenceType?: string;
  referenceId: mongoose.Types.ObjectId | null;
  message?: string;
  commentBy?: string;
  seenIds?: mongoose.Types.ObjectId[];
  hierarchy?: ICommentLogHierarchy[];
  createdAt?: Date;
  updatedAt?: Date;
}

const commentLogSchema = new Schema<ICommentLog>(
  {
    referenceName: { type: String, index: true },
    referenceType: { type: String, index: true },
    referenceId: { type: mongoose.Types.ObjectId, default: null, index: true },
    message: String,
    commentBy: String,
    seenIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "users" }],
    hierarchy: [
      {
        _id: false,
        message: String,
        comment: String,
        by: String,
        at: { type: Date, default: () => new Date() },
        seenBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "users" }],
      },
    ],
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

const CommentLog: Model<ICommentLog> = mongoose.model<ICommentLog>("commentlogs", commentLogSchema);

export { CommentLog };
