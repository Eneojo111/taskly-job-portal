import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Company description is required"],
      maxlength: 2000,
    },

    industry: {
      type: String,
      required: [true, "Industry is required"],
      trim: true,
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      required: [true, "Company email is required"],
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      required: [true, "Company location is required"],
      trim: true,
    },

    logo: {
      type: String,
      default: null,
    },

    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// COMPANY SEARCH
companySchema.index({
  name: 1,
});

// INDUSTRY FILTERING
companySchema.index({
  industry: 1,
});

// COMPANY LOCATION FILTERING
companySchema.index({
  location: 1,
});

// ADMIN COMPANY MANAGEMENT
companySchema.index({
  isActive: 1,
  isVerified: 1,
  createdAt: -1,
});

// COMPANY REGISTRATION DATE SORTING
companySchema.index({
  createdAt: -1,
});

const Company = mongoose.model("Company", companySchema);

export default Company;
