import mongoose from "mongoose";
import logger from "../utils/logger.js";

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error(
      "MONGODB_URI is missing from environment variables."
    );
  }

  try {
    const connection = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    logger.info("TASKLY DATABASE CONNECTED", {
      host: connection.connection.host,
      database: connection.connection.name,
      status: "connected",
    });

    return connection;
  } catch (error) {
    logger.error("DATABASE CONNECTION FAILED", {
      errorMessage: error.message,
    });

    throw error;
  }
};

export default connectDB;
