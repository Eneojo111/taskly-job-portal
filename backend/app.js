import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";

// SWAGGER CONFIGURATION
import swaggerSpec from "./config/swagger.config.js";

// ROUTE IMPORTS
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import companyRoutes from "./routes/company.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import jobRoutes from "./routes/job.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import interviewRoutes from "./routes/interview.routes.js";
import savedJobRoutes from "./routes/savedJob.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import reportRoutes from "./routes/report.routes.js";

// ERROR HANDLING MIDDLEWARE
import errorHandler, {
  notFound,
} from "./middleware/error.middleware.js";

// RATE LIMITING MIDDLEWARE
import {
  apiLimiter,
  authLimiter,
} from "./middleware/rateLimit.middleware.js";

// LOGGER
import logger from "./utils/logger.js";

// INITIALIZE EXPRESS APPLICATION
const app = express();

// TRUST PROXY WHEN RUNNING BEHIND A DEPLOYMENT PROXY.
// Set TRUST_PROXY=true in the deployment environment when appropriate.
if (process.env.TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}

// GLOBAL SECURITY MIDDLEWARE
app.use(helmet());

// CORS CONFIGURATION
app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || "http://localhost:5173",
      "https://taskly-job-portal-mle.vercel.app",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// GENERAL API RATE LIMITING
app.use("/api/v1", apiLimiter);

// PARSE JSON REQUESTS
app.use(
  express.json({
    limit: "10mb",
  })
);

// PARSE URL-ENCODED REQUESTS
app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// HTTP REQUEST LOGGER
app.use(
  morgan("combined", {
    stream: {
      write: (message) => {
        logger.http(message.trim());
      },
    },
  })
);

// BASE API ROUTE
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Taskly Job Portal API",
    version: "1.0.0",
  });
});

// API HEALTH CHECK
app.get("/api/v1/health", (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    server: "running",
    database: databaseConnected
      ? "connected"
      : "disconnected",
    message: databaseConnected
      ? "Taskly API and database are running successfully."
      : "Taskly API is running but the database is unavailable.",
    timestamp: new Date().toISOString(),
  });
});

// API ROUTES
app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/companies", companyRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/applications", applicationRoutes);
app.use("/api/v1/resumes", resumeRoutes);
app.use("/api/v1/interviews", interviewRoutes);
app.use("/api/v1/saved-jobs", savedJobRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/reports", reportRoutes);

// SWAGGER DOCUMENTATION
app.use(
  "/api-docs",
  (req, res, next) => {
    res.removeHeader("Content-Security-Policy");
    next();
  },
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customSiteTitle: "Taskly Job Portal API Documentation",
  })
);

// RAW OPENAPI JSON DOCUMENT
app.get("/api-docs.json", (req, res) => {
  res.status(200).json(swaggerSpec);
});

// HANDLE UNDEFINED ROUTES
app.use(notFound);

// CENTRALIZED ERROR HANDLER
app.use(errorHandler);

// EXPORT EXPRESS APPLICATION
export default app;
