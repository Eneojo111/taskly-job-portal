
import { body, validationResult } from "express-validator";

export const validateJobCreation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Job title is required"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Job description is required"),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Job category is required"),

  body("location")
    .trim()
    .notEmpty()
    .withMessage("Job location is required"),

  body("employmentType")
    .isIn([
      "full-time",
      "part-time",
      "contract",
      "internship",
      "temporary",
    ])
    .withMessage("Invalid employment type"),

  body("workplaceType")
    .optional()
    .isIn(["onsite", "remote", "hybrid"])
    .withMessage("Invalid workplace type"),

  body("experienceLevel")
    .optional()
    .isIn(["entry", "junior", "mid", "senior", "lead"])
    .withMessage("Invalid experience level"),

  body("vacancies")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Vacancies must be at least 1"),

  body("salary.min")
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage("Minimum salary must be a valid non-negative number"),

  body("salary.max")
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage("Maximum salary must be a valid non-negative number"),

  body("applicationDeadline")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Application deadline must be a valid date"),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    next();
  },
];

export const validateJobUpdate = [
  body("status").not().exists()
    .withMessage("Use the status endpoint to change job status"),

  body("company").not().exists()
    .withMessage("Company cannot be changed"),

  body("postedBy").not().exists()
    .withMessage("Job creator cannot be changed"),

  body("isFeatured").not().exists()
    .withMessage("Featured status cannot be changed through this endpoint"),

  body("title").optional().trim().notEmpty(),

  body("description").optional().trim().notEmpty(),

  body("employmentType")
    .optional()
    .isIn([
      "full-time",
      "part-time",
      "contract",
      "internship",
      "temporary",
    ]),

  body("workplaceType")
    .optional()
    .isIn(["onsite", "remote", "hybrid"]),

  body("experienceLevel")
    .optional()
    .isIn(["entry", "junior", "mid", "senior", "lead"]),

  body("vacancies").optional().isInt({ min: 1 }),

  body("applicationDeadline")
    .optional({ nullable: true })
    .isISO8601(),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    next();
  },
];
