import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    targetType: {
      type: String,
      enum: ["user", "job", "company"],
      required: true,
    },

    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    reason: {
      type: String,
      required: [true, "Please provide a reason for the report."],
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      required: [true, "Please describe the issue."],
      trim: true,
      maxlength: 3000,
    },

    status: {
      type: String,
      enum: ["pending", "underReview", "resolved", "dismissed"],
      default: "pending",
      index: true,
    },

    adminNotes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ targetType: 1, targetId: 1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reporter: 1, createdAt: -1 });

const Report = mongoose.model("Report", reportSchema);

export default Report;