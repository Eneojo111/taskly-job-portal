import mongoose from "mongoose";

const savedJobSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// PREVENT DUPLICATE BOOKMARKS
savedJobSchema.index(
  {
    user: 1,
    job: 1,
  },
  {
    unique: true,
  }
);

// JOB SEEKER SAVED JOB LISTING AND PAGINATION
savedJobSchema.index({
  user: 1,
  createdAt: -1,
});

const SavedJob = mongoose.model("SavedJob", savedJobSchema);

export default SavedJob;
