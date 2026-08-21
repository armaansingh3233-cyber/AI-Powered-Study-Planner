const mongoose = require("mongoose");

// Connects to MongoDB Atlas if MONGO_URI is set. If it's not set yet (e.g. you
// haven't created your Atlas cluster), the server still boots and runs on the
// in-memory store — nothing breaks, you just don't get persistence yet.

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.log("[db.js] MONGO_URI not set — running without MongoDB (in-memory mode).");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("[db.js] MongoDB connected");
  } catch (err) {
    console.error("[db.js] MongoDB connection error:", err.message);
    console.log("[db.js] Continuing without MongoDB (in-memory mode).");
  }
};

module.exports = connectDB;
