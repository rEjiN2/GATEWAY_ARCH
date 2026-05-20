import mongoose, { Document, Model, Schema } from "mongoose";

export interface IVinImage extends Document {
  vinId: mongoose.Types.ObjectId | null;
  imageType: string;
  type: string;
  referenceId: mongoose.Types.ObjectId | null;
  image: string;
  defaultimage: number;
  order: number;
  markPdf: boolean;
  prevDocs: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const vinImageSchema = new Schema<IVinImage>(
  {
    vinId: { type: mongoose.Types.ObjectId, default: null, index: true },
    imageType: { type: String, index: true },
    type: { type: String, index: true },
    referenceId: { type: mongoose.Types.ObjectId, default: null, index: true },
    image: String,
    defaultimage: { type: Number, default: 0, index: true },
    order: { type: Number, default: 0, index: true },
    markPdf: { type: Boolean, default: false },
    prevDocs: { type: [String], default: [] },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

const VinImage: Model<IVinImage> = mongoose.model<IVinImage>("vinimages", vinImageSchema);

export { VinImage };
