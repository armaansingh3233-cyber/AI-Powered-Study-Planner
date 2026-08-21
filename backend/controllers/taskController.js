const { calculatePriority } = require("../utils/priorityCalculator");
const PriorityQueue = require("../services/dsa/PriorityQueue");
const TaskStack = require("../services/dsa/TaskStack");
const TaskQueue = require("../services/dsa/TaskQueue");
const Task = require("../models/Task");
const CompletedTask = require("../models/CompletedTask");

// Data now lives in MongoDB, scoped per user (req.userId). The DSA classes
// still do the actual ordering work: we load the relevant rows, feed them
// through a real heap/stack/queue, and return the DSA-derived order — Mongo
// is just persistence, not the algorithm.

async function createTask(req, res) {
  const { subject, taskTitle, description, deadline, difficulty, duration } = req.body;

  if (!subject || !taskTitle || !deadline) {
    return res.status(400).json({ message: "subject, taskTitle, and deadline are required" });
  }

  const priority = calculatePriority({ deadline, difficulty, duration });

  try {
    const task = await Task.create({
      userId: req.userId,
      subject,
      taskTitle,
      description: description || "",
      deadline,
      difficulty: Number(difficulty) || 5,
      duration: Number(duration) || 60,
      priority,
      status: "pending",
    });
    return res.status(201).json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to create task", error: err.message });
  }
}

async function getTasks(req, res) {
  try {
    const [pendingDocs, completedDocs, laterDocs] = await Promise.all([
      Task.find({ userId: req.userId, status: "pending" }),
      Task.find({ userId: req.userId, status: "completed" }).sort({ completedAt: 1 }),
      Task.find({ userId: req.userId, status: "later" }).sort({ queuedAt: 1 }),
    ]);

    // DSA: Priority Queue — push every pending task, read back in heap order.
    const pq = new PriorityQueue();
    pendingDocs.forEach((t) => pq.push(t));

    // DSA: Stack — push completed tasks oldest-first, so top-of-stack = most recent.
    const stack = new TaskStack();
    completedDocs.forEach((t) => stack.push(t));

    // DSA: Queue — enqueue deferred tasks oldest-first, FIFO order preserved.
    const queue = new TaskQueue();
    laterDocs.forEach((t) => queue.enqueue(t));

    return res.json({
      pending: pq.toArray(),
      completed: stack.toArray(),
      later: queue.toArray(),
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load tasks", error: err.message });
  }
}

async function updateTask(req, res) {
  const { id } = req.params;
  try {
    const task = await Task.findOne({ _id: id, userId: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });

    Object.assign(task, req.body);

    if (req.body.deadline || req.body.difficulty || req.body.duration) {
      task.priority = calculatePriority(task);
    }

    await task.save();
    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update task", error: err.message });
  }
}

async function deleteTask(req, res) {
  const { id } = req.params;
  try {
    const removed = await Task.findOneAndDelete({ _id: id, userId: req.userId });
    if (!removed) return res.status(404).json({ message: "Task not found" });
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete task", error: err.message });
  }
}

async function completeTask(req, res) {
  const { id } = req.params;
  try {
    const task = await Task.findOne({ _id: id, userId: req.userId, status: "pending" });
    if (!task) return res.status(404).json({ message: "Task not found in pending queue" });

    task.status = "completed";
    task.completed = true;
    task.completedAt = new Date();
    await task.save();

    await CompletedTask.create({ userId: req.userId, taskId: task._id, completedAt: task.completedAt });

    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to complete task", error: err.message });
  }
}

async function undoComplete(req, res) {
  try {
    // DSA: Stack pop — most recently completed task comes back first.
    const task = await Task.findOne({ userId: req.userId, status: "completed" }).sort({ completedAt: -1 });
    if (!task) return res.status(404).json({ message: "No completed tasks to undo" });

    task.status = "pending";
    task.completed = false;
    task.completedAt = null;
    await task.save();

    await CompletedTask.deleteOne({ taskId: task._id });

    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to undo", error: err.message });
  }
}

async function attemptLater(req, res) {
  const { id } = req.params;
  try {
    const task = await Task.findOne({ _id: id, userId: req.userId, status: "pending" });
    if (!task) return res.status(404).json({ message: "Task not found in pending queue" });

    task.status = "later";
    task.queuedAt = new Date();
    await task.save();

    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to defer task", error: err.message });
  }
}

async function resumeLater(req, res) {
  try {
    // DSA: Queue dequeue — oldest deferred task comes back first (FIFO).
    const task = await Task.findOne({ userId: req.userId, status: "later" }).sort({ queuedAt: 1 });
    if (!task) return res.status(404).json({ message: "No deferred tasks" });

    task.status = "pending";
    task.queuedAt = null;
    await task.save();

    return res.json(task);
  } catch (err) {
    return res.status(500).json({ message: "Failed to resume task", error: err.message });
  }
}

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  completeTask,
  undoComplete,
  attemptLater,
  resumeLater,
};
