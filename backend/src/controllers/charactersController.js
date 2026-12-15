/**
 * Characters & Knowledge Base Controller
 * Academic Focus: DBMS (Relational Joins, Filtering, Catalog Retrieval)
 */

const { query } = require('../config/db');

/**
 * Lists characters with optional search query and category filter
 */
async function getAllCharacters(req, res) {
  try {
    const { search, category } = req.query;
    let sql = `SELECT id, name, description, category, times_played, times_guessed, created_at FROM characters WHERE 1=1`;
    const params = [];

    if (search && search.trim()) {
      sql += ` AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)`;
      params.push(`%${search.trim().toLowerCase()}%`, `%${search.trim().toLowerCase()}%`);
    }

    if (category && category !== 'All') {
      sql += ` AND category = ?`;
      params.push(category);
    }

    sql += ` ORDER BY name ASC`;

    const [characters] = await query(sql, params);
    const [categories] = await query(`SELECT DISTINCT category FROM characters ORDER BY category ASC`);

    return res.json({
      success: true,
      count: characters.length,
      categories: categories.map(c => c.category),
      characters
    });
  } catch (err) {
    console.error('[Get Characters Error]:', err);
    return res.status(500).json({ error: 'Failed to retrieve characters', details: err.message });
  }
}

/**
 * Lists all questions currently in the knowledge base
 */
async function getAllQuestions(req, res) {
  try {
    const [questions] = await query(`SELECT id, question_text, category, usage_count, created_at FROM questions ORDER BY id ASC`);
    return res.json({
      success: true,
      count: questions.length,
      questions
    });
  } catch (err) {
    console.error('[Get Questions Error]:', err);
    return res.status(500).json({ error: 'Failed to retrieve questions', details: err.message });
  }
}

/**
 * Retrieves character details and their answer attributes (Relational INNER JOIN)
 */
async function getCharacterProfile(req, res) {
  try {
    const { id } = req.params;

    const [chars] = await query(`SELECT * FROM characters WHERE id = ?`, [id]);
    if (!chars || chars.length === 0) {
      return res.status(404).json({ error: 'Character not found' });
    }

    // Relational join with questions to fetch mapped attributes
    const [answers] = await query(`
      SELECT 
        q.id AS question_id,
        q.question_text,
        q.category AS question_category,
        ca.answer
      FROM character_answers ca
      JOIN questions q ON ca.question_id = q.id
      WHERE ca.character_id = ?
      ORDER BY q.id ASC
    `, [id]);

    return res.json({
      success: true,
      character: chars[0],
      attributes: answers
    });
  } catch (err) {
    console.error('[Get Character Profile Error]:', err);
    return res.status(500).json({ error: 'Failed to retrieve character profile', details: err.message });
  }
}

module.exports = {
  getAllCharacters,
  getAllQuestions,
  getCharacterProfile
};
