import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    coverLetter: {
      type: String,
      trim: true,
      maxlength: 5000,
    },

    resumeUrl: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "reviewing",
        "shortlisted",
        "rejected",
        "accepted",
        "withdrawn",
      ],
      default: "pending",
    },

    employerNotes: {
      type: String,
      trim: true,
      maxlength: 3000,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// PREVENT DUPLICATE APPLICATIONS
applicationSchema.index(
  {
    job: 1,
    applicant: 1,
  },
  {
    unique: true,
  }
);

// EXISTING INDEXES
applicationSchema.index({
  applicant: 1,
  createdAt: -1,
});

applicationSchema.index({
  job: 1,
  status: 1,
});

// PERFORMANCE INDEXES

// Applicant applications filtered by status and sorted by date.
applicationSchema.index({
  applicant: 1,
  status: 1,
  createdAt: -1,
});

// Company applications filtered by job and status,
// sorted by newest application.
applicationSchema.index({
  job: 1,
  status: 1,
  createdAt: -1,
});

// Company applications without a status filter.
applicationSchema.index({
  job: 1,
  createdAt: -1,
});

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;
