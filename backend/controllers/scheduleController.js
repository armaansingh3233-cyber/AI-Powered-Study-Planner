const { buildSchedule } = require("../services/dsa/scheduler");
const Task = require("../models/Task");

async function getDailySchedule(req, res) {
  try {
    const tasks = await Task.find({ userId: req.userId, status: "pending" });
    const { schedule, unscheduled } = buildSchedule(tasks, { days: 1 }); // DSA: Greedy
    return res.json({ schedule: schedule[0], unscheduled });
  } catch (err) {
    return res.status(500).json({ message: "Failed to build schedule", error: err.message });
  }
}

async function getWeeklySchedule(req, res) {
  try {
    const tasks = await Task.find({ userId: req.userId, status: "pending" });
    const { schedule, unscheduled } = buildSchedule(tasks, { days: 7 }); // DSA: Greedy
    return res.json({ schedule, unscheduled });
  } catch (err) {
    return res.status(500).json({ message: "Failed to build schedule", error: err.message });
  }
}

module.exports = { getDailySchedule, getWeeklySchedule };
