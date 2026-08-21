const express = require("express");
const verifyToken = require("../middleware/authMiddleware");
const { getDailySchedule, getWeeklySchedule } = require("../controllers/scheduleController");

const router = express.Router();

router.use(verifyToken);
router.get("/daily", getDailySchedule);
router.get("/weekly", getWeeklySchedule);

module.exports = router;
