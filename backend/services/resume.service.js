import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import { randomUUID } from "crypto";

import Resume from "../models/resume.model.js";
import User from "../models/user.model.js";
import cloudinary from "../config/cloudinary.config.js";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedExtensions = [".pdf", ".doc", ".docx"];

const allowedMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// VALIDATE MONGODB ID
const ensureValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createError("Invalid resume ID.");
  }
};

// VALIDATE USER ACCOUNT
const ensureJobSeeker = async (userId) => {
  const user = await User.findById(userId).select(
    "role isActive"
  );

  if (!user || !user.isActive) {
    throw createError(
      "User account not found or inactive.",
      404
    );
  }

  if (user.role !== "jobSeeker") {
    throw createError(
      "Only job seekers can manage resumes.",
      403
    );
  }

  return user;
};

// VALIDATE THE ACTUAL FILE CONTENT
const validateResumeFile = (file) => {
  if (!file) {
    throw createError(
      "Please select a resume file to upload."
    );
  }

  if (!file.buffer || !Buffer.isBuffer(file.buffer)) {
    throw createError("Invalid uploaded file.");
  }

  if (
    file.buffer.length === 0 ||
    file.buffer.length > MAX_FILE_SIZE
  ) {
    throw createError(
      "Resume file must be between 1 byte and 5 MB."
    );
  }

  const originalName = path
    .basename(String(file.originalname || "").replace(/\\/g, "/"))
    .trim();

  if (!originalName) {
    throw createError("Invalid resume filename.");
  }

  const extension = path.extname(originalName).toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    throw createError(
      "Only PDF, DOC and DOCX resume files are allowed."
    );
  }

  if (!allowedMimeTypes.includes(file.mimetype)) {
    throw createError("Invalid resume file MIME type.");
  }

  const buffer = file.buffer;

  // PDF signature: %PDF-
  const isPdf =
    extension === ".pdf" &&
    file.mimetype === "application/pdf" &&
    buffer.length >= 5 &&
    buffer.subarray(0, 5).toString("ascii") === "%PDF-";

  // Legacy Microsoft Word DOC signature.
  const isDoc =
    extension === ".doc" &&
    file.mimetype === "application/msword" &&
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([
        0xd0,
        0xcf,
        0x11,
        0xe0,
        0xa1,
        0xb1,
        0x1a,
        0xe1,
      ])
    );

  // DOCX files use the ZIP file signature.
  const isDocx =
    extension === ".docx" &&
    file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" &&
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    (
      (buffer[2] === 0x03 && buffer[3] === 0x04) ||
      (buffer[2] === 0x05 && buffer[3] === 0x06) ||
      (buffer[2] === 0x07 && buffer[3] === 0x08)
    );

  if (!isPdf && !isDoc && !isDocx) {
    throw createError(
      "The uploaded file content does not match its declared document format."
    );
  }

  return {
    originalName,
    extension,
  };
};

// UPLOAD A RESUME TO CLOUDINARY
const uploadToCloudinary = (file, userId) => {
  return new Promise((resolve, reject) => {
    const publicId = `resume-${userId}-${randomUUID()}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        type: "authenticated",
        folder: "job-portal/resumes",
        public_id: publicId,
        overwrite: false,
        use_filename: false,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result || !result.public_id) {
          return reject(
            new Error("Cloudinary did not return a valid upload result.")
          );
        }

        resolve(result);
      }
    );

    uploadStream.on("error", reject);
    uploadStream.end(file.buffer);
  });
};

// DELETE A RESUME FROM CLOUDINARY
const deleteFromCloudinary = async (publicId) => {
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
    type: "authenticated",
    invalidate: true,
  });

  if (
    result.result !== "ok" &&
    result.result !== "not found"
  ) {
    throw new Error(
      "Unable to delete resume from Cloudinary."
    );
  }

  return result;
};

// UPLOAD RESUME
export const createResume = async (userId, file) => {
  await ensureJobSeeker(userId);

  const { originalName } = validateResumeFile(file);

  const uploadedFile = await uploadToCloudinary(
    file,
    userId
  );

  try {
    const resume = await Resume.create({
      user: userId,
      originalName,
      fileName: uploadedFile.public_id,
      cloudinaryPublicId: uploadedFile.public_id,
      fileUrl: uploadedFile.secure_url,
      storageProvider: "cloudinary",
      resourceType: "raw",
      deliveryType: "authenticated",
      fileSize: uploadedFile.bytes || file.buffer.length,
      mimeType: file.mimetype,
      isDefault: false,
    });

    return resume;
  } catch (error) {
    // CLEAN UP CLOUDINARY IF DATABASE SAVING FAILS.
    try {
      await deleteFromCloudinary(uploadedFile.public_id);
    } catch (cleanupError) {
      console.error(
        "Cloudinary cleanup failed:",
        cleanupError.message
      );
    }

    throw error;
  }
};

// GET ALL RESUMES BELONGING TO THE LOGGED-IN USER
export const getMyResumes = async (userId) => {
  await ensureJobSeeker(userId);

  return Resume.find({
    user: userId,
  }).sort({
    isDefault: -1,
    createdAt: -1,
  });
};

// GET ONE RESUME BELONGING TO THE LOGGED-IN USER
export const getResumeById = async (
  resumeId,
  userId
) => {
  ensureValidId(resumeId);

  await ensureJobSeeker(userId);

  const resume = await Resume.findOne({
    _id: resumeId,
    user: userId,
  });

  if (!resume) {
    throw createError("Resume not found.", 404);
  }

  return resume;
};

// SET DEFAULT RESUME
export const setDefaultResume = async (
  resumeId,
  userId
) => {
  ensureValidId(resumeId);

  await ensureJobSeeker(userId);

  const resume = await Resume.findOne({
    _id: resumeId,
    user: userId,
  });

  if (!resume) {
    throw createError("Resume not found.", 404);
  }

  await Resume.updateMany(
    { user: userId },
    { $set: { isDefault: false } }
  );

  resume.isDefault = true;

  await resume.save();

  return resume;
};

// DELETE RESUME
export const deleteResume = async (
  resumeId,
  userId
) => {
  const resume = await getResumeById(
    resumeId,
    userId
  );

  if (
    resume.storageProvider === "cloudinary" &&
    resume.cloudinaryPublicId
  ) {
    await deleteFromCloudinary(
      resume.cloudinaryPublicId
    );
  } else if (resume.filePath) {
    try {
      await fs.unlink(resume.filePath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }
  }

  await Resume.findByIdAndDelete(resume._id);

  return resume;
};

// GENERATE A SECURE, TIME-LIMITED CLOUDINARY DOWNLOAD URL
export const getResumeDownloadUrl = async (
  resumeId,
  userId
) => {
  const resume = await getResumeById(
    resumeId,
    userId
  );

  // SUPPORT OLDER LOCALLY STORED RESUMES.
  if (
    resume.storageProvider !== "cloudinary" ||
    !resume.cloudinaryPublicId
  ) {
    return {
      type: "local",
      resume,
    };
  }

  const fileFormat = path
    .extname(resume.originalName)
    .replace(".", "")
    .toLowerCase();

  if (!allowedExtensions.includes(`.${fileFormat}`)) {
    throw createError(
      "Unable to determine the resume file format."
    );
  }

  // DOWNLOAD URL EXPIRES AFTER FIVE MINUTES.
  const expiresAt =
    Math.floor(Date.now() / 1000) + 300;

  const downloadUrl =
    cloudinary.utils.private_download_url(
      resume.cloudinaryPublicId,
      fileFormat,
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: expiresAt,
        attachment: true,
      }
    );

  return {
    type: "cloudinary",
    resume,
    downloadUrl,
  };
};


