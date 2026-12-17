import mongoose from "mongoose";
import { config } from "./config.js";

export const validateMongoUri = (uri) => {
  if (!uri) throw new Error("AUTH_MONGO_URI is not set");

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("AUTH_MONGO_URI must be a valid MongoDB connection URI");
  }
  if (!["mongodb:", "mongodb+srv:"].includes(parsed.protocol)) {
    throw new Error("AUTH_MONGO_URI must use mongodb:// or mongodb+srv://");
  }

  const databaseName = decodeURIComponent(parsed.pathname.slice(1));
  if (!databaseName || databaseName.includes("/") || databaseName.includes("\\")) {
    throw new Error("AUTH_MONGO_URI must include one database name only (for example, /auth_db)");
  }
  return uri;
};

export const connectDB = async () => {
  const uri = validateMongoUri(config.mongoUri);
  const connection = await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });
  console.log(`MongoDB connected: ${connection.connection.host}`);
  return connection;
};
