const express = require('express');
const router = express.Router();
const {
  getAllCharacters,
  getAllQuestions,
  getCharacterProfile
} = require('../controllers/charactersController');

router.get('/characters', getAllCharacters);
router.get('/questions', getAllQuestions);
router.get('/characters/:id', getCharacterProfile);

module.exports = router;
