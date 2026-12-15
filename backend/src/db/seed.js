/**
 * Database Seed Script
 * Academic Focus: DBMS (Batch Insertion, Relational Integrity, Idempotent Seeding)
 */

const { initDatabase, query, withTransaction, getActiveEngine } = require('../config/db');
const { characters, questions, answersMap } = require('./seedData');
const fs = require('fs');
const path = require('path');

async function generateSeedSqlFile() {
  let sql = `-- Akinator Pre-seeded Knowledge Base (50 Characters, 32 Questions, 1600 Answers)\n`;
  sql += `USE akinator_db;\n\n`;

  // Characters
  sql += `-- 1. Characters\n`;
  for (const c of characters) {
    const escName = c.name.replace(/'/g, "\\'");
    const escDesc = c.description.replace(/'/g, "\\'");
    const escCat = c.category.replace(/'/g, "\\'");
    sql += `INSERT IGNORE INTO characters (id, name, description, category) VALUES (${c.id}, '${escName}', '${escDesc}', '${escCat}');\n`;
  }
  sql += `\n`;

  // Questions
  sql += `-- 2. Questions\n`;
  for (const q of questions) {
    const escText = q.question_text.replace(/'/g, "\\'");
    const escCat = q.category.replace(/'/g, "\\'");
    sql += `INSERT IGNORE INTO questions (id, question_text, category) VALUES (${q.id}, '${escText}', '${escCat}');\n`;
  }
  sql += `\n`;

  // Character Answers
  sql += `-- 3. Character Answers\n`;
  for (const [charId, ansObj] of Object.entries(answersMap)) {
    for (const [qId, ans] of Object.entries(ansObj)) {
      sql += `INSERT IGNORE INTO character_answers (character_id, question_id, answer) VALUES (${charId}, ${qId}, '${ans}');\n`;
    }
  }

  const sqlPath = path.join(__dirname, 'seed.sql');
  fs.writeFileSync(sqlPath, sql, 'utf8');
  console.log(`[DBMS Seed] Created seed.sql at ${sqlPath}`);
}

async function seedDatabase(force = false) {
  await initDatabase();

  console.log(`[DBMS Seed] Checking current knowledge base state (Engine: ${getActiveEngine()})...`);
  const [existingChars] = await query('SELECT COUNT(*) as count FROM characters');
  const count = existingChars[0]?.count || existingChars[0]?.['COUNT(*)'] || 0;

  if (count > 0 && !force) {
    console.log(`[DBMS Seed] Knowledge base already contains ${count} characters. Skipping re-seed.`);
    return;
  }

  console.log(`[DBMS Seed] Seeding ${characters.length} characters, ${questions.length} questions, and answer matrix...`);

  await withTransaction(async (client) => {
    // 1. Insert characters
    for (const char of characters) {
      await client.query(
        `INSERT OR IGNORE INTO characters (id, name, description, category) VALUES (?, ?, ?, ?)`,
        [char.id, char.name, char.description, char.category]
      ).catch(async () => {
        // Fallback for MySQL which uses INSERT IGNORE rather than INSERT OR IGNORE
        await client.query(
          `INSERT IGNORE INTO characters (id, name, description, category) VALUES (?, ?, ?, ?)`,
          [char.id, char.name, char.description, char.category]
        );
      });
    }

    // 2. Insert questions
    for (const q of questions) {
      await client.query(
        `INSERT OR IGNORE INTO questions (id, question_text, category) VALUES (?, ?, ?)`,
        [q.id, q.question_text, q.category]
      ).catch(async () => {
        await client.query(
          `INSERT IGNORE INTO questions (id, question_text, category) VALUES (?, ?, ?)`,
          [q.id, q.question_text, q.category]
        );
      });
    }

    // 3. Insert character answers
    for (const [charId, qMap] of Object.entries(answersMap)) {
      for (const [qId, ans] of Object.entries(qMap)) {
        await client.query(
          `INSERT OR IGNORE INTO character_answers (character_id, question_id, answer) VALUES (?, ?, ?)`,
          [parseInt(charId, 10), parseInt(qId, 10), ans]
        ).catch(async () => {
          await client.query(
            `INSERT IGNORE INTO character_answers (character_id, question_id, answer) VALUES (?, ?, ?)`,
            [parseInt(charId, 10), parseInt(qId, 10), ans]
          );
        });
      }
    }
  });

  console.log(`[DBMS Seed] Successfully seeded knowledge base!`);
}

// Auto-generate SQL file whenever seed is executed
generateSeedSqlFile().catch(console.error);

if (require.main === module) {
  seedDatabase(true)
    .then(() => {
      console.log('[DBMS Seed] Seeding finished successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[DBMS Seed Error]:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, generateSeedSqlFile };
