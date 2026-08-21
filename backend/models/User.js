const mongoose = require("mongoose");
const createModel = require("../services/inMemoryModel");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

const MongoUser = mongoose.model("User", userSchema);
const MemoryUser = createModel(["email"]);

module.exports = process.env.MONGO_URI ? MongoUser : MemoryUser;
