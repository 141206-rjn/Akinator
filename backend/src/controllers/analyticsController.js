/**
 * Analytics Controller
 * Academic Focus: DSBD (Data Science & Big Data / Analytical Aggregations & Descriptive Statistics)
 */

const { query } = require('../config/db');

/**
 * High-level Summary Metrics & KPIs
 */
async function getDashboardSummary(req, res) {
  try {
    // 1. Session aggregates
    const [sessionStats] = await query(`
      SELECT 
        COUNT(*) AS total_games,
        SUM(CASE WHEN status = 'guessed_correct' THEN 1 ELSE 0 END) AS total_wins,
        SUM(CASE WHEN status = 'guessed_incorrect' THEN 1 ELSE 0 END) AS total_losses,
        SUM(CASE WHEN status = 'abandoned' THEN 1 ELSE 0 END) AS total_abandoned,
        AVG(CASE WHEN status IN ('guessed_correct', 'guessed_incorrect') THEN questions_asked_count ELSE NULL END) AS avg_questions,
        AVG(CASE WHEN status IN ('guessed_correct', 'guessed_incorrect') THEN confidence_score ELSE NULL END) AS avg_confidence
      FROM game_sessions
    `);

    const stats = sessionStats[0] || {};
    const totalGames = Number(stats.total_games || 0);
    const totalWins = Number(stats.total_wins || 0);
    const totalLosses = Number(stats.total_losses || 0);
    const completedGames = totalWins + totalLosses;
    const winRate = completedGames > 0 ? parseFloat(((totalWins / completedGames) * 100).toFixed(1)) : 0;
    const avgQuestions = stats.avg_questions ? parseFloat(Number(stats.avg_questions).toFixed(1)) : 0;
    const avgConfidence = stats.avg_confidence ? parseFloat((Number(stats.avg_confidence) * 100).toFixed(1)) : 0;

    // 2. Knowledge Base size
    const [charCountRow] = await query(`SELECT COUNT(*) AS count FROM characters`);
    const [questionCountRow] = await query(`SELECT COUNT(*) AS count FROM questions`);
    const [answersCountRow] = await query(`SELECT COUNT(*) AS count FROM character_answers`);

    const totalCharacters = Number(charCountRow[0]?.count || 0);
    const totalQuestions = Number(questionCountRow[0]?.count || 0);
    const totalAnswerEdges = Number(answersCountRow[0]?.count || 0);

    // 3. Top Guessed Characters
    const [topCharacters] = await query(`
      SELECT id, name, category, times_played, times_guessed,
        ROUND((times_guessed * 100.0 / NULLIF(times_played, 0)), 1) AS success_rate
      FROM characters
      WHERE times_played > 0 OR times_guessed > 0
      ORDER BY times_guessed DESC, times_played DESC
      LIMIT 8
    `);

    // 4. Most Discriminative / Frequently Used Questions
    const [topQuestions] = await query(`
      SELECT id, question_text, category, usage_count
      FROM questions
      ORDER BY usage_count DESC
      LIMIT 8
    `);

    // 5. Recent Game Sessions (Audit Trail)
    const [recentSessions] = await query(`
      SELECT 
        gs.session_id,
        gs.status,
        gs.questions_asked_count,
        gs.confidence_score,
        gs.started_at,
        gs.ended_at,
        pred.name AS predicted_name,
        act.name AS actual_name
      FROM game_sessions gs
      LEFT JOIN characters pred ON gs.predicted_character_id = pred.id
      LEFT JOIN characters act ON gs.actual_character_id = act.id
      ORDER BY gs.started_at DESC
      LIMIT 10
    `);

    return res.json({
      success: true,
      kpis: {
        totalGames,
        totalWins,
        totalLosses,
        winRate,
        avgQuestions,
        avgConfidence,
        totalCharacters,
        totalQuestions,
        totalAnswerEdges
      },
      topCharacters,
      topQuestions,
      recentSessions
    });
  } catch (err) {
    console.error('[Analytics Summary Error]:', err);
    return res.status(500).json({ error: 'Failed to compute analytics summary', details: err.message });
  }
}

/**
 * Step-by-step Candidate Contraction Trajectory for a Specific Session
 * Demonstrates entropy decay and Bayesian convergence
 */
async function getSessionTrajectory(req, res) {
  try {
    const { sessionId } = req.params;

    const [steps] = await query(`
      SELECT 
        pl.step_number,
        pl.question_id,
        q.question_text,
        pl.user_answer,
        pl.candidate_count_remaining,
        pl.top_candidate_prob,
        c.name AS top_candidate_name,
        pl.created_at
      FROM play_logs pl
      JOIN questions q ON pl.question_id = q.id
      LEFT JOIN characters c ON pl.top_candidate_id = c.id
      WHERE pl.session_id = ?
      ORDER BY pl.step_number ASC
    `, [sessionId]);

    const [sessionInfo] = await query(`
      SELECT gs.*, c.name AS predicted_name
      FROM game_sessions gs
      LEFT JOIN characters c ON gs.predicted_character_id = c.id
      WHERE gs.session_id = ?
    `, [sessionId]);

    return res.json({
      success: true,
      session: sessionInfo[0] || null,
      steps
    });
  } catch (err) {
    console.error('[Session Trajectory Error]:', err);
    return res.status(500).json({ error: 'Failed to fetch session trajectory', details: err.message });
  }
}

module.exports = {
  getDashboardSummary,
  getSessionTrajectory
};
