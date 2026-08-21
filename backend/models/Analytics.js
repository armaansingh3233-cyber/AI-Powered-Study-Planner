const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    totalTasks: { type: Number, default: 0 },
    completedTasks: { type: Number, default: 0 },
    pendingTasks: { type: Number, default: 0 },
    totalStudyHours: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Analytics", analyticsSchema);
