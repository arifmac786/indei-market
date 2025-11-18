import mongoose from "mongoose";
import { MONGO_URI, PORT } from "./config.js";
import app from "./app.js";

const startServer = async () => {
  try {
    // 1) Connect to MongoDB
    await mongoose.connect(MONGO_URI, {
      // modern mongoose doesn't need extra options
    });
    console.log("✅ MongoDB connected");

    // 2) Create express app

    // 3) Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1); // kill process on fatal error
  }
};

startServer();
