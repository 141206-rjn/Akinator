const express = require('express');
const router = express.Router();
const { requireAdminAuth } = require('../middleware/authAdmin');
const {
  verifyAdminKey,
  deleteCharacter,
  deleteQuestion,
  deleteSession,
  resetCharacterStats
} = require('../controllers/adminController');

// All routes here strictly require admin authentication
router.use(requireAdminAuth);

router.post('/verify', verifyAdminKey);
router.delete('/characters/:id', deleteCharacter);
router.delete('/questions/:id', deleteQuestion);
router.delete('/sessions/:sessionId', deleteSession);
router.post('/characters/:id/reset-stats', resetCharacterStats);

module.exports = router;
