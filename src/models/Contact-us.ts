import mongoose, { Document, Model, Schema } from "mongoose";

interface IContactUsComment {
  comment?: string;
  userType?: "assigne" | "assignTo" | "customer";
  isInternal: boolean;
  seenIds: mongoose.Types.ObjectId[];
  createdBy?: mongoose.Types.ObjectId | null;
  createdAt: Date | string;
}

interface IContactUsResponse {
  by?: mongoose.Types.ObjectId | null;
  name?: string;
  at?: Date;
  resolution?: string;
}

export interface IContactUs extends Document {
  ticketNo: string;
  branchId: mongoose.Types.ObjectId | null;
  userId: mongoose.Types.ObjectId | null;
  type: "query" | "complaint" | "suggestion" | "feedback" | "other";
  name: string;
  email: string;
  message: string;
  attachment: string[] | null;
  status: "open" | "closed";
  priority: "low" | "medium" | "high";
  isCompanyUser: boolean;
  phoneNumber: number | string;
  assignedTo: mongoose.Types.ObjectId | null;
  assignedBy: mongoose.Types.ObjectId | null;
  comments: IContactUsComment[];
  closedBy: mongoose.Types.ObjectId | null;
  createdType: "client" | "admin";
  createdByName: string;
  responded: IContactUsResponse;
  isTicketClosedMailSent: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  aging?: number;
}

const contactUsSchema = new Schema<IContactUs>(
  {
    ticketNo: { type: String, required: true, index: true },
    branchId: {
      type: mongoose.Types.ObjectId,
      ref: "branchs",
      default: null,
      index: true,
    },
    userId: {
      type: mongoose.Types.ObjectId,
      ref: "users",
      default: null,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["query", "complaint", "suggestion", "feedback", "other"],
      default: "other",
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    message: {
      type: String,
      required: true,
    },
    attachment: {
      type: [String],
      default: null,
    },
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },
    isCompanyUser: {
      type: Boolean,
      default: false,
    },
    phoneNumber: {
      type: Number,
      default: "",
      required: true,
    },
    assignedTo: {
      type: mongoose.Types.ObjectId,
      ref: "users",
      index: true,
    },
    assignedBy: {
      type: mongoose.Types.ObjectId,
      ref: "users",
      index: true,
    },
    comments: [
      {
        comment: {
          type: String,
          required: false,
        },
        userType: {
          type: String,
          enum: ["assigne", "assignTo", "customer"],
          required: false,
        },
        isInternal: {
          type: Boolean,
          default: false,
        },
        seenIds: [
          {
            type: mongoose.Types.ObjectId,
            ref: "users",
            default: [],
          },
        ],
        createdBy: {
          type: mongoose.Types.ObjectId,
          ref: "users",
          required: false,
        },
        createdAt: {
          type: Date,
          default: "",
        },
      },
    ],
    closedBy: {
      type: mongoose.Types.ObjectId,
      ref: "users",
      required: false,
    },
    createdType: {
      type: String,
      default: "client",
      enum: ["client", "admin"],
    },
    createdByName: {
      type: String,
      default: "",
    },
    responded: {
      by: {
        type: mongoose.Types.ObjectId,
        ref: "users",
        index: true,
      },
      name: {
        type: String,
      },
      at: {
        type: Date,
      },
      resolution: {
        type: String,
      },
    },
    isTicketClosedMailSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

contactUsSchema.virtual("aging").get(function (this: IContactUs) {
  if (!this.createdAt) {
    return 0;
  }

  const now = new Date();
  const diffTime = Math.abs(now.getTime() - this.createdAt.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

contactUsSchema.set("toJSON", { virtuals: true });
contactUsSchema.set("toObject", { virtuals: true });

const ContactUs: Model<IContactUs> = mongoose.model<IContactUs>(
  "ContactUs",
  contactUsSchema,
);

export { ContactUs };
