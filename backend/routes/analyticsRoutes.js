const express = require("express");
const verifyToken = require("../middleware/authMiddleware");
const { getAnalytics } = require("../controllers/analyticsController");

const router = express.Router();

router.use(verifyToken);
router.get("/", getAnalytics);

module.exports = router;
