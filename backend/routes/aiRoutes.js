const express = require("express");
const verifyToken = require("../middleware/authMiddleware");
const { askCoach, getHistory, getInsight } = require("../controllers/aiController");

const router = express.Router();

router.use(verifyToken);
router.post("/ask", askCoach);
router.get("/history", getHistory);
router.get("/insight", getInsight);

module.exports = router;
