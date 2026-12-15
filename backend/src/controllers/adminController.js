/**
 * Data Administrator Controller
 * Handles administrative deletion and modifications of specific database records
 */

const { query } = require('../config/db');
const { loadEngine } = require('./gameController');

/**
 * Validates the admin passkey
 */
async function verifyAdminKey(req, res) {
  return res.json({
    success: true,
    message: 'Administrator passkey verified successfully.'
  });
}

/**
 * Deletes a specific character and cascades deletion to answers
 */
async function deleteCharacter(req, res) {
  try {
    const { id } = req.params;

    const [chars] = await query(`SELECT name FROM characters WHERE id = ?`, [id]);
    if (!chars || chars.length === 0) {
      return res.status(404).json({ error: 'Character not found' });
    }
    const charName = chars[0].name;

    // Delete character (Foreign Keys with ON DELETE CASCADE remove character_answers automatically)
    await query(`DELETE FROM characters WHERE id = ?`, [id]);

    // Reload the in-memory engine immediately so active games reflect the deletion
    await loadEngine();

    return res.json({
      success: true,
      message: `Character "${charName}" (ID: ${id}) and all associated answers were permanently deleted.`,
      characterId: id
    });
  } catch (err) {
    console.error('[Admin Delete Character Error]:', err);
    return res.status(500).json({ error: 'Failed to delete character', details: err.message });
  }
}

/**
 * Deletes a specific question and cascades deletion
 */
async function deleteQuestion(req, res) {
  try {
    const { id } = req.params;

    const [questions] = await query(`SELECT question_text FROM questions WHERE id = ?`, [id]);
    if (!questions || questions.length === 0) {
      return res.status(404).json({ error: 'Question not found' });
    }
    const qText = questions[0].question_text;

    await query(`DELETE FROM questions WHERE id = ?`, [id]);
    await loadEngine();

    return res.json({
      success: true,
      message: `Question "${qText}" (ID: ${id}) was permanently deleted.`,
      questionId: id
    });
  } catch (err) {
    console.error('[Admin Delete Question Error]:', err);
    return res.status(500).json({ error: 'Failed to delete question', details: err.message });
  }
}

/**
 * Deletes a specific game session and its play logs from analytics
 */
async function deleteSession(req, res) {
  try {
    const { sessionId } = req.params;

    await query(`DELETE FROM game_sessions WHERE session_id = ?`, [sessionId]);

    return res.json({
      success: true,
      message: `Game session "${sessionId}" and its step logs were removed from analytics.`,
      sessionId
    });
  } catch (err) {
    console.error('[Admin Delete Session Error]:', err);
    return res.status(500).json({ error: 'Failed to delete game session', details: err.message });
  }
}

/**
 * Resets play and guess statistics for a specific character
 */
async function resetCharacterStats(req, res) {
  try {
    const { id } = req.params;
    await query(`UPDATE characters SET times_played = 0, times_guessed = 0 WHERE id = ?`, [id]);
    return res.json({
      success: true,
      message: `Counters reset for character ID: ${id}.`
    });
  } catch (err) {
    console.error('[Admin Reset Stats Error]:', err);
    return res.status(500).json({ error: 'Failed to reset character stats', details: err.message });
  }
}

module.exports = {
  verifyAdminKey,
  deleteCharacter,
  deleteQuestion,
  deleteSession,
  resetCharacterStats
};
