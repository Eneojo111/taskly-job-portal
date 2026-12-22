import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Job description is required"],
    },

    responsibilities: {
      type: [String],
      default: [],
    },

    requirements: {
      type: [String],
      default: [],
    },

    qualifications: {
      type: [String],
      default: [],
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    industry: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    workplaceType: {
      type: String,
      enum: ["onsite", "remote", "hybrid"],
      default: "onsite",
    },

    employmentType: {
      type: String,
      enum: [
        "full-time",
        "part-time",
        "contract",
        "internship",
        "temporary",
      ],
      required: true,
    },

    experienceLevel: {
      type: String,
      enum: ["entry", "junior", "mid", "senior", "lead"],
      default: "entry",
    },

    salary: {
      min: {
        type: Number,
        min: 0,
        default: null,
      },
      max: {
        type: Number,
        min: 0,
        default: null,
      },
      currency: {
        type: String,
        default: "NGN",
        uppercase: true,
      },
      isNegotiable: {
        type: Boolean,
        default: false,
      },
    },

    skills: {
      type: [String],
      default: [],
    },

    vacancies: {
      type: Number,
      default: 1,
      min: 1,
    },

    applicationDeadline: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["draft", "open", "closed", "archived"],
      default: "draft",
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// FULL-TEXT SEARCH
jobSchema.index({
  title: "text",
  description: "text",
  skills: "text",
  category: "text",
});

// EXISTING INDEXES
jobSchema.index({ company: 1, status: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ employmentType: 1 });
jobSchema.index({ createdAt: -1 });

// PERFORMANCE INDEXES

// Company job listings sorted by creation date.
jobSchema.index({
  company: 1,
  createdAt: -1,
});

// Company jobs filtered by status and sorted by creation date.
jobSchema.index({
  company: 1,
  status: 1,
  createdAt: -1,
});

// Public job listings filtered by status and sorted by creation date.
jobSchema.index({
  status: 1,
  createdAt: -1,
});

// Salary sorting.
jobSchema.index({
  "salary.max": -1,
});

jobSchema.index({
  "salary.min": 1,
});

const Job = mongoose.model("Job", jobSchema);

export default Job;
