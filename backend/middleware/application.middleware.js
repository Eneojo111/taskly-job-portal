
import { body, validationResult } from "express-validator";

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array(),
    });
  }

  next();
};

// VALIDATE JOB APPLICATION
export const validateApplication = [
  body("jobId")
    .trim()
    .notEmpty()
    .withMessage("Job ID is required.")
    .isMongoId()
    .withMessage("A valid job ID is required."),

  body("coverLetter")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Cover letter must be text.")
    .trim()
    .isLength({ max: 5000 })
    .withMessage("Cover letter cannot exceed 5000 characters."),

  body("resumeUrl")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Please provide a valid resume URL."),

  handleValidationErrors,
];

// VALIDATE APPLICATION STATUS UPDATE
export const validateApplicationStatus = [
  body("status")
    .notEmpty()
    .withMessage("Application status is required.")
    .isIn(["reviewing", "shortlisted", "rejected", "accepted"])
    .withMessage("Invalid application status."),

  body("employerNotes")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Employer notes must be text.")
    .trim()
    .isLength({ max: 3000 })
    .withMessage("Employer notes cannot exceed 3000 characters."),

  handleValidationErrors,
];
