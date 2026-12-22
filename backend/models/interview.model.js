import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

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

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    scheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 3000,
    },

    scheduledAt: {
      type: Date,
      required: true,
    },

    duration: {
      type: Number,
      default: 30,
      min: 15,
      max: 240,
    },

    interviewType: {
      type: String,
      enum: ["online", "onsite", "phone"],
      required: true,
    },

    meetingLink: {
      type: String,
      trim: true,
    },

    location: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["scheduled", "rescheduled", "completed", "cancelled"],
      default: "scheduled",
    },

    interviewerNotes: {
      type: String,
      trim: true,
      maxlength: 3000,
    },

    feedback: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
  },
  {
    timestamps: true,
  }
);

// JOB SEEKER INTERVIEW LISTING
interviewSchema.index({
  applicant: 1,
  scheduledAt: 1,
});

// JOB SEEKER INTERVIEW STATUS FILTERING
interviewSchema.index({
  applicant: 1,
  status: 1,
  scheduledAt: 1,
});

// EMPLOYER INTERVIEW LISTING
interviewSchema.index({
  company: 1,
  scheduledAt: 1,
});

// EMPLOYER INTERVIEW STATUS FILTERING
interviewSchema.index({
  company: 1,
  status: 1,
  scheduledAt: 1,
});

// APPLICATION INTERVIEW LOOKUP
interviewSchema.index({
  application: 1,
});

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
