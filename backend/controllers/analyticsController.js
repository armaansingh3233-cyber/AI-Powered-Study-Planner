const Task = require("../models/Task");
const { buildSubjectHours } = require("../utils/analyticsHashMap");

async function getAnalytics(req, res) {
  try {
    const [pending, completed, later] = await Promise.all([
      Task.find({ userId: req.userId, status: "pending" }),
      Task.find({ userId: req.userId, status: "completed" }),
      Task.find({ userId: req.userId, status: "later" }),
    ]);

    const totalTasks = pending.length + completed.length + later.length;
    const completedCount = completed.length;
    const pendingCount = pending.length + later.length;

    const totalStudyHours = Math.round(
      completed.reduce((sum, t) => sum + (t.duration || 0) / 60, 0) * 10
    ) / 10;

    const subjectHours = buildSubjectHours(completed); // DSA: Hash Map aggregation

    const completionPercentage = totalTasks ? Math.round((completedCount / totalTasks) * 100) : 0;
    const productivityScore = Math.min(
      100,
      Math.round(completionPercentage * 0.7 + Math.min(totalStudyHours, 20) * 1.5)
    );

    return res.json({
      totalTasks,
      completedTasks: completedCount,
      pendingTasks: pendingCount,
      totalStudyHours,
      subjectHours,
      completionPercentage,
      productivityScore,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load analytics", error: err.message });
  }
}

module.exports = { getAnalytics };
