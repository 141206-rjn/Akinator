const express = require('express');
const router = express.Router();
const {
  getDashboardSummary,
  getSessionTrajectory
} = require('../controllers/analyticsController');

router.get('/summary', getDashboardSummary);
router.get('/session/:sessionId', getSessionTrajectory);

module.exports = router;
