import mongoose, { Document, Schema, Model } from "mongoose";

export interface ICareer extends Document {
  title: string;
  department: string;
  location: string;
  type: "Full-Time" | "Part-Time" | "Contract" | "Internship";
  description: string;
  requirements: string[];
  responsibilities: string[];
  salary: {
    min: number;
    max: number;
    currency: string;
  };
  applicationDeadline: Date;
  benefits: string[];
  skills: string[];
  experience: string;
  education: string;
  applicationUrl: string;
  status: "Active" | "Closed" | "On-Hold";
  publishedDate: Date;
  createdBy: mongoose.Schema.Types.ObjectId;
  isRemote: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IJobApplication extends Document {
  jobId: mongoose.Schema.Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  resumeUrl: string;
  coverLetter: string;
  portfolioUrl: string;
  linkedInUrl: string;
  githubUrl: string;
  education: {
    institution: string;
    degree: string;
    field: string;
    startDate: Date;
    endDate: Date;
    current: boolean;
    description: string;
  }[];
  experience: {
    company: string;
    position: string;
    startDate: Date;
    endDate: Date;
    current: boolean;
    description: string;
  }[];
  skills: string[];
  status:
    | "Applied"
    | "Screening"
    | "Interview"
    | "Technical"
    | "Offer"
    | "Rejected"
    | "Hired";
  notes: {
    content: string;
    createdBy: mongoose.Schema.Types.ObjectId;
    createdAt: Date;
  }[];
  referredBy: string;
  applicationSource: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const careerSchema = new Schema<ICareer>(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["Full-Time", "Part-Time", "Contract", "Internship"],
      required: [true, "Job type is required"],
    },
    description: {
      type: String,
      required: [true, "Job description is required"],
    },
    requirements: {
      type: [String],
      required: [true, "Job requirements are required"],
    },
    responsibilities: {
      type: [String],
      required: [true, "Job responsibilities are required"],
    },
    salary: {
      min: {
        type: Number,
        default: null,
      },
      max: {
        type: Number,
        default: null,
      },
      currency: {
        type: String,
        default: "AED",
      },
    },
    applicationDeadline: {
      type: Date,
      required: [true, "Application deadline is required"],
    },
    benefits: [String],
    skills: [String],
    experience: {
      type: String,
    },
    education: {
      type: String,
    },
    applicationUrl: {
      type: String,
    },
    status: {
      type: String,
      enum: ["Active", "Closed", "On-Hold"],
      default: "Active",
    },
    publishedDate: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isRemote: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const jobApplicationSchema = new Schema<IJobApplication>(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobVacancy",
      required: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"],
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    resumeUrl: {
      type: String,
      required: true,
    },
    coverLetter: {
      type: String,
    },
    portfolioUrl: {
      type: String,
    },
    linkedInUrl: {
      type: String,
    },
    githubUrl: {
      type: String,
    },
    education: [
      {
        institution: String,
        degree: String,
        field: String,
        startDate: Date,
        endDate: Date,
        current: Boolean,
        description: String,
      },
    ],
    experience: [
      {
        company: String,
        position: String,
        startDate: Date,
        endDate: Date,
        current: Boolean,
        description: String,
      },
    ],
    skills: [String],
    status: {
      type: String,
      enum: [
        "Applied",
        "Screening",
        "Interview",
        "Technical",
        "Offer",
        "Rejected",
        "Hired",
      ],
      default: "Applied",
    },
    notes: [
      {
        content: String,
        createdBy: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    referredBy: {
      type: String,
    },
    applicationSource: {
      type: String,
      enum: ["Website", "LinkedIn", "Indeed", "Glassdoor", "Referral", "Other"],
      default: "Website",
    },
  },
  {
    timestamps: true,
  },
);

const Careers: Model<ICareer> = mongoose.model<ICareer>("Careers", careerSchema,);
const JobApplication: Model<IJobApplication> = mongoose.model<IJobApplication>("JobApplication", jobApplicationSchema);

export { Careers, JobApplication };
