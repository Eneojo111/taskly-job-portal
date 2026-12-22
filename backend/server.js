import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import mongoose from "mongoose";
import logger from "./utils/logger.js";
import cors from "cors";

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

let server;
let isShuttingDown = false;

// GRACEFUL SERVER SHUTDOWN
const shutdownServer = async (reason, error = null) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  logger.warn(`${reason}: shutting down application.`);

  if (error) {
    logger.error("Shutdown triggered by an error.", {
      errorMessage: error.message,
      stack:
        NODE_ENV === "production"
          ? undefined
          : error.stack,
    });
  }

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((closeError) => {
          if (closeError) {
            return reject(closeError);
          }

          resolve();
        });

        // Stop existing connections if shutdown takes too long.
        setTimeout(() => {
          if (typeof server.closeAllConnections === "function") {
            server.closeAllConnections();
          }
        }, 10000).unref();
      });

      logger.info("HTTP server closed.");
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      logger.info("MongoDB connection closed.");
    }

    process.exit(error ? 1 : 0);
  } catch (shutdownError) {
    logger.error("Application shutdown failed.", {
      errorMessage: shutdownError.message,
    });

    process.exit(1);
  }
};

// START APPLICATION
const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(PORT, () => {
      logger.info("TASKLY JOB PORTAL SERVER STARTED", {
        environment: NODE_ENV,
        port: PORT,
        ...(NODE_ENV !== "production"
          ? {
              localUrl: `http://localhost:${PORT}`,
              healthUrl: `http://localhost:${PORT}/api/v1/health`,
              documentationUrl: `http://localhost:${PORT}/api-docs`,
            }
          : {}),
      });
    });

    server.on("error", (error) => {
      logger.error("HTTP SERVER ERROR", {
        errorMessage: error.message,
      });

      shutdownServer("SERVER_ERROR", error);
    });
  } catch (error) {
    logger.error("APPLICATION STARTUP FAILED", {
      errorMessage: error.message,
      ...(NODE_ENV !== "production"
        ? { stack: error.stack }
        : {}),
    });

    process.exit(1);
  }
};

// HANDLE DEPLOYMENT SHUTDOWN SIGNALS
process.on("SIGTERM", () => {
  shutdownServer("SIGTERM");
});

process.on("SIGINT", () => {
  shutdownServer("SIGINT");
});

// HANDLE UNHANDLED PROMISE REJECTIONS
process.on("unhandledRejection", (reason) => {
  const error =
    reason instanceof Error
      ? reason
      : new Error(String(reason));

  logger.error("UNHANDLED PROMISE REJECTION", {
    errorMessage: error.message,
    ...(NODE_ENV !== "production"
      ? { stack: error.stack }
      : {}),
  });

  shutdownServer("UNHANDLED_REJECTION", error);
});

// HANDLE UNCAUGHT EXCEPTIONS
process.on("uncaughtException", (error) => {
  logger.error("UNCAUGHT EXCEPTION", {
    errorMessage: error.message,
    ...(NODE_ENV !== "production"
      ? { stack: error.stack }
      : {}),
  });

  shutdownServer("UNCAUGHT_EXCEPTION", error);
});

startServer();


