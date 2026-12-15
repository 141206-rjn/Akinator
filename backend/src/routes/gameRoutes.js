const express = require('express');
const router = express.Router();
const {
  startGame,
  submitAnswer,
  resolveGuess,
  teachCharacter,
  restartGame
} = require('../controllers/gameController');

router.post('/start', startGame);
router.post('/answer', submitAnswer);
router.post('/resolve-guess', resolveGuess);
router.post('/teach', teachCharacter);
router.post('/restart', restartGame);

module.exports = router;
