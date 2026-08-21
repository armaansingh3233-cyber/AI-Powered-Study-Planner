const mongoose = require("mongoose");
const createModel = require("../services/inMemoryModel");

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subject: { type: String, required: true, trim: true },
    taskTitle: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    registeredDate: { type: Date, default: Date.now },
    deadline: { type: Date, required: true },
    difficulty: { type: Number, min: 1, max: 10, default: 5 },
    duration: { type: Number, required: true }, // minutes
    priority: { type: Number, required: true }, // computed via priorityCalculator.js
    completed: { type: Boolean, default: false },
    status: { type: String, enum: ["pending", "completed", "later"], default: "pending", index: true },
    completedAt: { type: Date, default: null },
    queuedAt: { type: Date, default: null }, // set when moved to "later" — used for FIFO ordering
  },
  { timestamps: true }
);

const MongoTask = mongoose.model("Task", taskSchema);
const MemoryTask = createModel();

module.exports = process.env.MONGO_URI ? MongoTask : MemoryTask;
