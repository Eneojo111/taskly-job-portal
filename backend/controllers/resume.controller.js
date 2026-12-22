
import {
  createResume as createResumeService,
  getMyResumes as getMyResumesService,
  getResumeDownloadUrl,
  setDefaultResume as setDefaultResumeService,
  deleteResume as deleteResumeService,
} from "../services/resume.service.js";

// UPLOAD RESUME
export const createResume = async (req, res, next) => {
  try {
    const resume = await createResumeService(
      req.user._id || req.user.id,
      req.file
    );

    res.status(201).json({
      success: true,
      message: "Resume uploaded successfully.",
      data: resume,
    });
  } catch (error) {
    next(error);
  }
};

// GET MY RESUMES
export const getMyResumes = async (req, res, next) => {
  try {
    const resumes = await getMyResumesService(
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      count: resumes.length,
      data: resumes,
    });
  } catch (error) {
    next(error);
  }
};

// DOWNLOAD RESUME
export const downloadResume = async (req, res, next) => {
  try {
    const result = await getResumeDownloadUrl(
      req.params.resumeId,
      req.user._id || req.user.id
    );

    if (result.type === "cloudinary") {
      return res.redirect(result.downloadUrl);
    }

    // Support older resumes stored locally.
    if (result.resume.filePath) {
      return res.download(
        result.resume.filePath,
        result.resume.originalName,
        (error) => {
          if (error && !res.headersSent) {
            next(error);
          }
        }
      );
    }

    return res.status(404).json({
      success: false,
      message: "Resume file is unavailable.",
    });
  } catch (error) {
    next(error);
  }
};

// SET DEFAULT RESUME
export const setDefaultResume = async (req, res, next) => {
  try {
    const resume = await setDefaultResumeService(
      req.params.resumeId,
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Default resume updated successfully.",
      data: resume,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE RESUME
export const deleteResume = async (req, res, next) => {
  try {
    const resume = await deleteResumeService(
      req.params.resumeId,
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully.",
      data: resume,
    });
  } catch (error) {
    next(error);
  }
};

