const mongoose = require("mongoose");

const DEFAULT_RETRY_COUNT = 3;
const DEFAULT_RETRY_DELAY_MS = 2000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured");
  }

  const maxRetries = Number(process.env.DB_RETRY_COUNT || DEFAULT_RETRY_COUNT);
  const retryDelayMs = Number(
    process.env.DB_RETRY_DELAY_MS || DEFAULT_RETRY_DELAY_MS,
  );

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      await mongoose.connect(mongoUri, {
        dbName,
      });

      console.log(`MongoDB connected (${mongoose.connection.name})`);
      return;
    } catch (error) {
      const isLastAttempt = attempt === maxRetries;

      console.error(
        `MongoDB connection failed (attempt ${attempt}/${maxRetries}): ${error.message}`,
      );

      if (isLastAttempt) {
        throw error;
      }

      await sleep(retryDelayMs);
    }
  }
};

module.exports = connectDB;
