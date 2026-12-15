// scripts/db-demo.js
// --------------------------------------------------------------------------
// Live Demonstration of SQL Database Connectivity & Engine Abstraction
// Academic / Project Demo: Dual-Engine Connection, Query Execution & Transactions
// --------------------------------------------------------------------------

const {
  initDatabase,
  query,
  withTransaction,
  getActiveEngine
} = require('../backend/src/config/db');

async function runDemo() {
  console.log('\n======================================================');
  console.log('   SQL DATABASE CONNECTIVITY & QUERY DEMO');
  console.log('======================================================\n');

  try {
    // 1. Initialize Connection (Attempts MySQL, seamlessly falls back to SQLite)
    console.log('[Step 1] Initializing Database Connection...');
    await initDatabase();
    const engine = getActiveEngine();
    console.log(`[Step 1 Result] Connected successfully! Active DBMS Engine: >>> ${engine.toUpperCase()} <<<\n`);

    // 2. Simple Parameterized SELECT Query
    console.log('[Step 2] Executing Parameterized SELECT Query (First 5 Characters)...');
    const [characters] = await query(
      'SELECT id, name, category, times_played FROM characters ORDER BY id ASC LIMIT 5'
    );
    console.table(characters);

    // 3. Aggregate Query to inspect Knowledge Base scale
    console.log('\n[Step 3] Fetching Knowledge Base Overview (Aggregates)...');
    const [[charCount]] = await query('SELECT COUNT(*) AS totalCharacters FROM characters');
    const [[qCount]] = await query('SELECT COUNT(*) AS totalQuestions FROM questions');
    const [[ansCount]] = await query('SELECT COUNT(*) AS totalKnowledgeLinks FROM character_answers');

    console.log(` • Total Entities (Characters) : ${charCount.totalCharacters}`);
    console.log(` • Total Discriminator Questions: ${qCount.totalQuestions}`);
    console.log(` • Total Knowledge Associations  : ${ansCount.totalKnowledgeLinks}\n`);

    // 4. ACID Transaction Demonstration (Atomic Insertion & Safe Rollback / Commit)
    console.log('[Step 4] Demonstrating ACID Relational Transaction...');
    const demoCharacterName = `Demo_Entity_${Date.now()}`;

    await withTransaction(async (client) => {
      console.log(` -> BEGIN TRANSACTION: Inserting temporary character "${demoCharacterName}"...`);
      const [insertResult] = await client.query(
        'INSERT INTO characters (name, description, category, times_played, times_guessed) VALUES (?, ?, ?, ?, ?)',
        [demoCharacterName, 'Created dynamically during SQL connectivity presentation demo', 'Demonstration', 0, 0]
      );
      console.log(` -> Row inserted with Generated ID: ${insertResult.insertId}`);

      // Verify row is queryable within the transaction scope
      const [readBack] = await client.query('SELECT id, name, category FROM characters WHERE id = ?', [insertResult.insertId]);
      console.log(' -> Verified row within transaction:', readBack[0]);

      console.log(' -> COMMIT TRANSACTION: Transaction committed safely to persistent store.');
    });

    // 5. Cleanup Demo Record
    console.log('\n[Step 5] Cleaning up demonstration record...');
    await query('DELETE FROM characters WHERE name = ?', [demoCharacterName]);
    console.log(' -> Demonstration record successfully cleaned up.');

    console.log('\n======================================================');
    console.log('   DEMO COMPLETED SUCCESSFULLY: ALL SQL CHECKS PASSED');
    console.log('======================================================\n');
    process.exit(0);
  } catch (error) {
    console.error('\n[Error during SQL Connectivity Demo]:', error);
    process.exit(1);
  }
}

runDemo();
