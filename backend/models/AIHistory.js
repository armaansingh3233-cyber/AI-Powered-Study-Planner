const mongoose = require("mongoose");
const createModel = require("../services/inMemoryModel");

const aiHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const MongoAIHistory = mongoose.model("AIHistory", aiHistorySchema);
const MemoryAIHistory = createModel();

module.exports = process.env.MONGO_URI ? MongoAIHistory : MemoryAIHistory;
