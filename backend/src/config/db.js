/**
 * Database Connection & Adapter Layer
 * Academic Focus: DBMS (Connection Pooling, Multi-engine Relational Support, ACID Transactions)
 * 
 * Supports primary MySQL via mysql2/promise, with an automatic embedded SQLite
 * fallback (node:sqlite) if MySQL server is not active locally.
 */

const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

let pool = null;
let sqliteDb = null;
let activeEngine = 'unknown';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'akinator_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

/**
 * Normalizes parameterized SQL between MySQL (?) and SQLite (?)
 */
function normalizeQueryForSqlite(sql) {
  // Convert MySQL specific AUTO_INCREMENT, ENUM, TIMESTAMP syntax for SQLite compatibility if needed
  return sql
    .replace(/INT AUTO_INCREMENT PRIMARY KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/ENGINE=InnoDB DEFAULT CHARSET=utf8mb4/gi, '')
    .replace(/CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci/gi, '')
    .replace(/ENUM\([^)]+\)/gi, 'TEXT');
}

/**
 * Initializes the SQLite embedded engine as a seamless fallback
 */
function initSqliteEngine() {
  const { DatabaseSync } = require('node:sqlite');
  const dbPath = path.join(__dirname, '../../akinator.sqlite');
  sqliteDb = new DatabaseSync(dbPath);
  activeEngine = 'sqlite';

  // Enable foreign keys in SQLite
  sqliteDb.exec('PRAGMA foreign_keys = ON;');

  // Create tables in SQLite with identical relational structure
  const sqliteSchema = `
    CREATE TABLE IF NOT EXISTS characters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      category TEXT NOT NULL DEFAULT 'General',
      times_played INTEGER NOT NULL DEFAULT 0,
      times_guessed INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_text TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL DEFAULT 'General',
      usage_count INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS character_answers (
      character_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      answer TEXT CHECK(answer IN ('yes', 'no', 'probably', 'probably_not', 'unknown')) NOT NULL,
      PRIMARY KEY (character_id, question_id),
      FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_char_ans_lookup ON character_answers(question_id, answer);

    CREATE TABLE IF NOT EXISTS game_sessions (
      session_id TEXT PRIMARY KEY,
      status TEXT CHECK(status IN ('in_progress', 'guessed_correct', 'guessed_incorrect', 'abandoned')) NOT NULL DEFAULT 'in_progress',
      questions_asked_count INTEGER NOT NULL DEFAULT 0,
      predicted_character_id INTEGER NULL,
      actual_character_id INTEGER NULL,
      confidence_score REAL NOT NULL DEFAULT 0.0,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      ended_at DATETIME NULL,
      FOREIGN KEY (predicted_character_id) REFERENCES characters(id) ON DELETE SET NULL,
      FOREIGN KEY (actual_character_id) REFERENCES characters(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS play_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      step_number INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      user_answer TEXT CHECK(user_answer IN ('yes', 'no', 'probably', 'probably_not', 'unknown')) NOT NULL,
      candidate_count_remaining INTEGER NOT NULL,
      top_candidate_id INTEGER NULL,
      top_candidate_prob REAL NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES game_sessions(session_id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
      FOREIGN KEY (top_candidate_id) REFERENCES characters(id) ON DELETE SET NULL
    );
  `;
  sqliteDb.exec(sqliteSchema);
  console.log(`[DBMS Engine] SQLite embedded database initialized successfully at: ${dbPath}`);
}

/**
 * Initializes the database connection
 */
async function initDatabase() {
  try {
    // Attempt initial connection to MySQL server (without specifying DB first to create if absent)
    const rootConn = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password
    });

    await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await rootConn.end();

    // Now establish connection pool with target database
    pool = mysql.createPool(dbConfig);
    activeEngine = 'mysql';
    console.log(`[DBMS Engine] Connected to MySQL (${dbConfig.host}:${dbConfig.port}, Database: ${dbConfig.database})`);

    // Execute schema if needed
    const schemaPath = path.join(__dirname, '../db/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      const statements = schemaSql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--') && !s.toLowerCase().startsWith('create database') && !s.toLowerCase().startsWith('use '));

      for (const statement of statements) {
        try {
          await pool.query(statement);
        } catch (stmtErr) {
          // Table exists or minor notice
        }
      }
    }
  } catch (err) {
    console.warn(`\n============================================================`);
    console.warn(`[DBMS Warning] Could not connect to MySQL: ${err.message}`);
    console.warn(`[DBMS Fallback] Switching to built-in SQLite engine (node:sqlite)`);
    console.warn(`All relational queries, schemas, and transactions will execute seamlessly.`);
    console.warn(`============================================================\n`);
    initSqliteEngine();
  }
}

/**
 * Universal Query Execution (Compatible with mysql2 [rows, fields] signature)
 * @param {string} sql 
 * @param {Array} params 
 * @returns {Promise<[Array, Object]>}
 */
async function query(sql, params = []) {
  if (activeEngine === 'mysql' && pool) {
    return await pool.query(sql, params);
  }

  if (activeEngine === 'sqlite' && sqliteDb) {
    const trimmed = sql.trim();
    const isSelect = /^(SELECT|PRAGMA|EXPLAIN)/i.test(trimmed);

    try {
      if (isSelect) {
        const stmt = sqliteDb.prepare(sql);
        const rows = stmt.all(...params);
        return [rows, null];
      } else {
        const stmt = sqliteDb.prepare(sql);
        const result = stmt.run(...params);
        const mysqlStyleResult = {
          insertId: Number(result.lastInsertRowid),
          affectedRows: result.changes,
          changedRows: result.changes
        };
        return [mysqlStyleResult, null];
      }
    } catch (err) {
      console.error(`[SQLite Query Error]: ${err.message} \nQuery: ${sql}`);
      throw err;
    }
  }

  throw new Error('No database engine is currently initialized.');
}

/**
 * Universal Transaction Helper
 */
async function withTransaction(callback) {
  if (activeEngine === 'mysql' && pool) {
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    try {
      const result = await callback(connection);
      await connection.commit();
      return result;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } else if (activeEngine === 'sqlite' && sqliteDb) {
    sqliteDb.exec('BEGIN TRANSACTION;');
    try {
      // For sqlite, pass a client with compatible query() method
      const client = {
        query: async (sql, params = []) => {
          const isSelect = /^(SELECT|PRAGMA)/i.test(sql.trim());
          if (isSelect) {
            const rows = sqliteDb.prepare(sql).all(...params);
            return [rows, null];
          } else {
            const res = sqliteDb.prepare(sql).run(...params);
            return [{ insertId: Number(res.lastInsertRowid), affectedRows: res.changes }, null];
          }
        }
      };
      const result = await callback(client);
      sqliteDb.exec('COMMIT;');
      return result;
    } catch (err) {
      sqliteDb.exec('ROLLBACK;');
      throw err;
    }
  }
}

function getActiveEngine() {
  return activeEngine;
}

module.exports = {
  initDatabase,
  query,
  withTransaction,
  getActiveEngine
};
