const mongoose = require("mongoose");
const createModel = require("../services/inMemoryModel");

const completedTaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
  completedAt: { type: Date, default: Date.now },
});

const MongoCompletedTask = mongoose.model("CompletedTask", completedTaskSchema);
const MemoryCompletedTask = createModel();

module.exports = process.env.MONGO_URI ? MongoCompletedTask : MemoryCompletedTask;
