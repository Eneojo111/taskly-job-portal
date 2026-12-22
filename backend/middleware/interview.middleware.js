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

const interviewFields = (isUpdate = false) => {
  const title = body("title");
  const description = body("description");
  const scheduledAt = body("scheduledAt");
  const duration = body("duration");
  const interviewType = body("interviewType");
  const meetingLink = body("meetingLink");
  const location = body("location");

  if (isUpdate) {
    title.optional();
    description.optional();
    scheduledAt.optional();
    duration.optional();
    interviewType.optional();
    meetingLink.optional({ values: "falsy" });
    location.optional({ values: "falsy" });
  } else {
    title
      .notEmpty()
      .withMessage("Interview title is required.");

    scheduledAt
      .notEmpty()
      .withMessage("Interview date and time are required.");

    interviewType
      .notEmpty()
      .withMessage("Interview type is required.");
  }

  return [
    title
      .trim()
      .isLength({ max: 150 })
      .withMessage("Interview title cannot exceed 150 characters."),

    description
      .optional({ values: "falsy" })
      .isString()
      .withMessage("Description must be text.")
      .isLength({ max: 3000 })
      .withMessage("Description cannot exceed 3000 characters."),

    scheduledAt
      .isISO8601()
      .withMessage("Provide a valid interview date and time."),

    duration
      .isInt({ min: 15, max: 240 })
      .withMessage("Duration must be between 15 and 240 minutes."),

    interviewType
      .isIn(["online", "onsite", "phone"])
      .withMessage("Interview type must be online, onsite or phone."),

    // Meeting link is required only for online interviews.
    meetingLink
      .if(body("interviewType").equals("online"))
      .notEmpty()
      .withMessage("Meeting link is required for online interviews.")
      .bail()
      .isURL()
      .withMessage("Provide a valid meeting URL."),

    // Physical location is required only for onsite interviews.
    location
      .if(body("interviewType").equals("onsite"))
      .notEmpty()
      .withMessage("Location is required for onsite interviews.")
      .bail()
      .isString()
      .withMessage("Location must be text.")
      .isLength({ max: 500 })
      .withMessage("Location cannot exceed 500 characters."),
  ];
};

export const validateInterviewCreation = [
  body("applicationId")
    .notEmpty()
    .withMessage("Application ID is required.")
    .isMongoId()
    .withMessage("Provide a valid application ID."),

  ...interviewFields(false),

  handleValidationErrors,
];

export const validateInterviewUpdate = [
  ...interviewFields(true),

  body("interviewerNotes")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Interviewer notes must be text.")
    .isLength({ max: 3000 })
    .withMessage("Interviewer notes cannot exceed 3000 characters."),

  handleValidationErrors,
];

export const validateInterviewFeedback = [
  body("feedback")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Feedback must be text.")
    .isLength({ max: 5000 })
    .withMessage("Feedback cannot exceed 5000 characters."),

  handleValidationErrors,
];


