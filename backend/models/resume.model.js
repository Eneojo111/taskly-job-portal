
import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    originalName: {
      type: String,
      required: true,
      trim: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    // Retained for resumes previously stored locally.
    filePath: {
      type: String,
      default: null,
    },

    // Cloudinary storage information.
    cloudinaryPublicId: {
      type: String,
      default: null,
    },

    fileUrl: {
      type: String,
      default: null,
    },

    storageProvider: {
      type: String,
      enum: ["local", "cloudinary"],
      default: "local",
    },

    resourceType: {
      type: String,
      default: "raw",
    },

    deliveryType: {
      type: String,
      default: "authenticated",
    },

    fileSize: {
      type: Number,
      required: true,
    },

    mimeType: {
      type: String,
      required: true,
    },

    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

resumeSchema.index({ user: 1, createdAt: -1 });

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;

