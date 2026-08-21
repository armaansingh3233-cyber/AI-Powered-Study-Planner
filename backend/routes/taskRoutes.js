const express = require("express");
const verifyToken = require("../middleware/authMiddleware");
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  completeTask,
  undoComplete,
  attemptLater,
  resumeLater,
} = require("../controllers/taskController");

const router = express.Router();

router.use(verifyToken);

router.post("/", createTask);
router.get("/", getTasks);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

router.post("/:id/complete", completeTask); // pending (heap) -> completed (stack)
router.post("/undo", undoComplete); // completed (stack) -> pending (heap)
router.post("/:id/later", attemptLater); // pending (heap) -> later (queue)
router.post("/later/resume", resumeLater); // later (queue) -> pending (heap)

module.exports = router;
