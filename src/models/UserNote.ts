import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUserNote extends Document {
  userId: mongoose.Types.ObjectId;
  note: string;
  createdBy: mongoose.Types.ObjectId;
  createdByName?: string;
  createdAt: Date;
}

const userNoteSchema = new Schema<IUserNote>({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true, index: true },
  note: { type: String, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
  createdByName: { type: String },
  createdAt: { type: Date, default: Date.now, required: true },
});

const UserNote: Model<IUserNote> = mongoose.model<IUserNote>("usernotes", userNoteSchema);

export { UserNote };
