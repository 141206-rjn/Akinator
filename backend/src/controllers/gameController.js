/**
 * Game Controller
 * Academic Focus: DSA (Inference, Entropy minimization) & DBMS (Transaction handling, session audit)
 */

const crypto = require('crypto');
const { query, withTransaction, getActiveEngine } = require('../config/db');
const AkinatorEngine = require('../engine/akinatorEngine');

// Global engine cache and active sessions storage
let globalEngine = null;
const activeSessions = new Map();

/**
 * Loads knowledge base from database and initializes the DSA Akinator Engine
 */
async function loadEngine() {
  const [characters] = await query('SELECT * FROM characters ORDER BY id ASC');
  const [questions] = await query('SELECT * FROM questions ORDER BY id ASC');
  const [answers] = await query('SELECT character_id, question_id, answer FROM character_answers');

  const answersMatrix = new Map();
  for (const row of answers) {
    if (!answersMatrix.has(row.character_id)) {
      answersMatrix.set(row.character_id, {});
    }
    answersMatrix.get(row.character_id)[row.question_id] = row.answer;
  }

  globalEngine = new AkinatorEngine(characters, questions, answersMatrix);
  console.log(`[Akinator Engine] Loaded ${characters.length} characters, ${questions.length} questions, ${answers.length} relational answers.`);
  return globalEngine;
}

/**
 * Starts a new Akinator Game Session
 */
async function startGame(req, res) {
  try {
    if (!globalEngine) {
      await loadEngine();
    }

    const sessionId = crypto.randomUUID();
    const probabilities = globalEngine.initializeProbabilities();
    const askedQuestionIds = new Set();
    const answerHistory = [];

    // Select the first question that maximizes initial Information Gain across entire candidate space
    const { bestQuestion, informationGain, scores } = globalEngine.selectBestQuestion(probabilities, askedQuestionIds);

    if (!bestQuestion) {
      return res.status(500).json({ error: 'Failed to select initial question from knowledge base' });
    }

    // Persist session to game_sessions table (DBMS Relational Logging)
    await query(
      `INSERT INTO game_sessions (session_id, status, questions_asked_count, confidence_score, started_at) 
       VALUES (?, 'in_progress', 0, 0.0, CURRENT_TIMESTAMP)`,
      [sessionId]
    );

    // Save session in active in-memory cache
    activeSessions.set(sessionId, {
      sessionId,
      probabilities,
      askedQuestionIds,
      answerHistory,
      stepNumber: 1,
      currentQuestion: bestQuestion,
      startedAt: new Date()
    });

    const currentEntropy = globalEngine.calculateEntropy(probabilities);
    const rankedCandidates = globalEngine.getRankedCandidates(probabilities, 3);

    return res.json({
      success: true,
      sessionId,
      stepNumber: 1,
      question: {
        id: bestQuestion.id,
        question_text: bestQuestion.question_text,
        category: bestQuestion.category
      },
      entropy: parseFloat(currentEntropy.toFixed(3)),
      expectedGain: informationGain,
      candidateCount: globalEngine.characters.size,
      topCandidatesPreview: rankedCandidates.map(c => ({ name: c.name, probability: c.probability }))
    });
  } catch (err) {
    console.error('[Start Game Error]:', err);
    return res.status(500).json({ error: 'Internal server error while starting game session', details: err.message });
  }
}

/**
 * Submits an answer for the current question
 */
async function submitAnswer(req, res) {
  try {
    const { sessionId, questionId, answer } = req.body;

    if (!sessionId || !questionId || !answer) {
      return res.status(400).json({ error: 'Missing required fields: sessionId, questionId, and answer' });
    }

    const session = activeSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found or expired. Please restart the game.' });
    }

    // Normalize answer
    const validAnswers = ['yes', 'no', 'probably', 'probably_not', 'dont_know'];
    if (!validAnswers.includes(answer)) {
      return res.status(400).json({ error: `Invalid answer. Must be one of: ${validAnswers.join(', ')}` });
    }

    // 1. Bayesian probability update using fuzzy likelihood model
    const updatedProbs = globalEngine.updateProbabilities(session.probabilities, questionId, answer);
    session.probabilities = updatedProbs;
    session.askedQuestionIds.add(questionId);
    session.answerHistory.push({ questionId, answer, step: session.stepNumber });

    // 2. Compute post-answer statistics
    const rankedCandidates = globalEngine.getRankedCandidates(updatedProbs, 5);
    const topCandidate = rankedCandidates[0];
    const topProbDecimal = topCandidate ? topCandidate.probability / 100 : 0;
    const currentEntropy = globalEngine.calculateEntropy(updatedProbs);

    // 3. DBMS Audit Logging (play_logs table)
    await query(
      `INSERT INTO play_logs (session_id, step_number, question_id, user_answer, candidate_count_remaining, top_candidate_id, top_candidate_prob, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [
        sessionId,
        session.stepNumber,
        questionId,
        answer === 'dont_know' ? 'unknown' : answer,
        rankedCandidates.length,
        topCandidate ? topCandidate.id : null,
        topProbDecimal
      ]
    );

    // Increment question usage in DB
    await query(`UPDATE questions SET usage_count = usage_count + 1 WHERE id = ?`, [questionId]);

    // 4. Evaluate stopping condition / final character guess trigger
    const remainingQuestionsCount = globalEngine.questions.size - session.askedQuestionIds.size;
    const guessEvaluation = globalEngine.evaluateGuessCondition(updatedProbs, session.stepNumber, remainingQuestionsCount);

    if (guessEvaluation.shouldGuess) {
      // System is ready to make a guess!
      session.predictedCandidate = guessEvaluation.candidate;
      session.predictedConfidence = guessEvaluation.confidence;

      // Update session record in DB
      await query(
        `UPDATE game_sessions 
         SET questions_asked_count = ?, predicted_character_id = ?, confidence_score = ?
         WHERE session_id = ?`,
        [session.stepNumber, guessEvaluation.candidate.id, guessEvaluation.confidence, sessionId]
      );

      return res.json({
        success: true,
        isGuess: true,
        stepNumber: session.stepNumber,
        predictedCharacter: {
          id: guessEvaluation.candidate.id,
          name: guessEvaluation.candidate.name,
          description: guessEvaluation.candidate.description,
          category: guessEvaluation.candidate.category
        },
        confidence: Math.round(guessEvaluation.confidence * 100),
        reason: guessEvaluation.reason,
        entropy: parseFloat(currentEntropy.toFixed(3)),
        rankedCandidates
      });
    }

    // 5. Select next question maximizing Information Gain
    const { bestQuestion, informationGain, scores } = globalEngine.selectBestQuestion(updatedProbs, session.askedQuestionIds);

    if (!bestQuestion) {
      // Fallback: make guess with highest probability candidate if no questions remain
      const fallbackCandidate = globalEngine.characters.get(topCandidate.id);
      return res.json({
        success: true,
        isGuess: true,
        stepNumber: session.stepNumber,
        predictedCharacter: fallbackCandidate,
        confidence: Math.round(topProbDecimal * 100),
        reason: 'All available discriminative questions exhausted',
        entropy: parseFloat(currentEntropy.toFixed(3)),
        rankedCandidates
      });
    }

    session.stepNumber += 1;
    session.currentQuestion = bestQuestion;

    return res.json({
      success: true,
      isGuess: false,
      stepNumber: session.stepNumber,
      question: {
        id: bestQuestion.id,
        question_text: bestQuestion.question_text,
        category: bestQuestion.category
      },
      entropy: parseFloat(currentEntropy.toFixed(3)),
      expectedGain: informationGain,
      rankedCandidates
    });
  } catch (err) {
    console.error('[Submit Answer Error]:', err);
    return res.status(500).json({ error: 'Failed to process answer', details: err.message });
  }
}

/**
 * Resolves whether the system's character guess was correct
 */
async function resolveGuess(req, res) {
  try {
    const { sessionId, isCorrect } = req.body;
    const session = activeSessions.get(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found or expired' });
    }

    if (isCorrect) {
      const charId = session.predictedCandidate ? session.predictedCandidate.id : null;

      // Update game_sessions table
      await query(
        `UPDATE game_sessions 
         SET status = 'guessed_correct', actual_character_id = ?, ended_at = CURRENT_TIMESTAMP
         WHERE session_id = ?`,
        [charId, sessionId]
      );

      // Increment character stats
      if (charId) {
        await query(
          `UPDATE characters 
           SET times_guessed = times_guessed + 1, times_played = times_played + 1 
           WHERE id = ?`,
          [charId]
        );
      }

      activeSessions.delete(sessionId);

      return res.json({
        success: true,
        won: true,
        message: 'Akinator successfully deduced the character!',
        character: session.predictedCandidate
      });
    } else {
      // Akinator was wrong -> proceed to Teaching Flow
      return res.json({
        success: true,
        won: false,
        message: 'Akinator guessed incorrectly. System entering Teaching Mode.',
        predictedCharacter: session.predictedCandidate
      });
    }
  } catch (err) {
    console.error('[Resolve Guess Error]:', err);
    return res.status(500).json({ error: 'Failed to resolve guess', details: err.message });
  }
}

/**
 * Teaching Mode: Adds a new character and distinguishing question
 * Academic Focus: DBMS ACID Transactions & Dynamic Knowledge Graph Expansion
 */
async function teachCharacter(req, res) {
  try {
    const {
      sessionId,
      characterName,
      characterDescription,
      characterCategory,
      distinguishingQuestion,
      newCharacterAnswer,
      predictedCharacterAnswer
    } = req.body;

    if (!characterName || !characterDescription) {
      return res.status(400).json({ error: 'Character name and description are required' });
    }

    const session = activeSessions.get(sessionId);
    const predictedCharId = session?.predictedCandidate?.id || null;

    const cleanName = characterName.trim();

    // 1. Check if character already exists in the database
    let [existingChars] = await query(
      `SELECT id, name, description, category FROM characters WHERE LOWER(TRIM(name)) = LOWER(TRIM(?))`,
      [cleanName]
    );

    // If not exact match, check for close substring match (e.g. "Einstein" vs "Albert Einstein")
    if (!existingChars || existingChars.length === 0) {
      if (cleanName.length >= 4) {
        const [closeChars] = await query(
          `SELECT id, name, description, category FROM characters 
           WHERE LOWER(name) LIKE ? OR ? LIKE ('%' || LOWER(name) || '%')`,
          [`%${cleanName.toLowerCase()}%`, cleanName.toLowerCase()]
        );
        if (closeChars && closeChars.length > 0) {
          existingChars = closeChars;
        }
      }
    }

    // If character ALREADY exists: Do NOT accept as new character.
    // Instead, diagnose where the user made mistake(s) relative to the database.
    if (existingChars && existingChars.length > 0) {
      const existingChar = existingChars[0];

      // Retrieve all stored question answers for this character from DB
      const [charAnswers] = await query(
        `SELECT ca.question_id, ca.answer as expected_answer, q.question_text, q.category 
         FROM character_answers ca
         JOIN questions q ON q.id = ca.question_id
         WHERE ca.character_id = ?`,
        [existingChar.id]
      );
      const expectedMap = new Map(charAnswers.map(a => [a.question_id, a]));

      // Retrieve user's answer history from session or play_logs
      let userHistory = session?.answerHistory || [];
      if (userHistory.length === 0 && sessionId) {
        const [logs] = await query(
          `SELECT step_number as step, question_id as questionId, user_answer as answer 
           FROM play_logs WHERE session_id = ? ORDER BY step_number ASC`,
          [sessionId]
        );
        userHistory = logs || [];
      }

      // Analyze every question asked and find discrepancies
      const discrepancies = [];
      const matchingAnswers = [];

      for (const rec of userHistory) {
        const qId = rec.questionId;
        const userAns = rec.answer;
        const expectedRec = expectedMap.get(qId);
        const questionText = expectedRec?.question_text || globalEngine?.questions.get(qId)?.question_text || `Question #${qId}`;
        const expectedAns = expectedRec ? expectedRec.expected_answer : 'unknown';

        // Check for direct contradiction (Yes vs No, No vs Yes)
        const isDirectConflict =
          (userAns === 'yes' && expectedAns === 'no') ||
          (userAns === 'no' && expectedAns === 'yes');

        // Check for divergence (Probably vs No, Probably Not vs Yes)
        const isSoftConflict =
          (userAns === 'probably' && (expectedAns === 'no' || expectedAns === 'probably_not')) ||
          (userAns === 'probably_not' && (expectedAns === 'yes' || expectedAns === 'probably'));

        // Check for uncertainty
        const isUncertain = (userAns === 'dont_know' || userAns === 'unknown') && (expectedAns !== 'unknown');

        if (isDirectConflict || isSoftConflict) {
          discrepancies.push({
            stepNumber: rec.step,
            questionId: qId,
            questionText,
            category: expectedRec?.category || 'General',
            userAnswer: userAns,
            expectedAnswer: expectedAns,
            severity: isDirectConflict ? 'conflict' : 'divergence',
            explanation: isDirectConflict
              ? `You answered "${userAns.toUpperCase()}", but ${existingChar.name} is recorded as "${expectedAns.toUpperCase()}".`
              : `You answered "${userAns}", whereas ${existingChar.name} is expected to be "${expectedAns}".`
          });
        } else if (isUncertain) {
          discrepancies.push({
            stepNumber: rec.step,
            questionId: qId,
            questionText,
            category: expectedRec?.category || 'General',
            userAnswer: "Don't Know",
            expectedAnswer: expectedAns,
            severity: 'uncertainty',
            explanation: `You answered "Don't Know", while ${existingChar.name} has a known attribute of "${expectedAns.toUpperCase()}".`
          });
        } else {
          matchingAnswers.push({
            stepNumber: rec.step,
            questionId: qId,
            questionText,
            userAnswer: userAns,
            expectedAnswer: expectedAns
          });
        }
      }

      // Update session audit record with the actual existing character
      if (sessionId) {
        await query(
          `UPDATE game_sessions 
           SET status = 'guessed_incorrect', actual_character_id = ?, ended_at = CURRENT_TIMESTAMP
           WHERE session_id = ?`,
          [existingChar.id, sessionId]
        );
        await query(`UPDATE characters SET times_played = times_played + 1 WHERE id = ?`, [existingChar.id]);
        activeSessions.delete(sessionId);
      }

      return res.json({
        success: false,
        alreadyExists: true,
        character: {
          id: existingChar.id,
          name: existingChar.name,
          description: existingChar.description,
          category: existingChar.category
        },
        message: `"${existingChar.name}" already exists in the knowledge base!`,
        discrepancies,
        matchingAnswers,
        totalQuestionsAsked: userHistory.length
      });
    }

    // 2. Character is brand new: Proceed with transaction insertion
    let newCharId = null;
    let newQuestionId = null;

    await withTransaction(async (client) => {
      const [insertRes] = await client.query(
        `INSERT INTO characters (name, description, category, times_played, times_guessed) 
         VALUES (?, ?, ?, 1, 0)`,
        [characterName.trim(), characterDescription.trim(), characterCategory || 'General']
      );
      newCharId = insertRes.insertId;

      // 2. Insert distinguishing question if provided
      if (distinguishingQuestion && distinguishingQuestion.trim().length > 5) {
        const qText = distinguishingQuestion.trim().endsWith('?') ? distinguishingQuestion.trim() : `${distinguishingQuestion.trim()}?`;
        const [existingQ] = await client.query(`SELECT id FROM questions WHERE LOWER(question_text) = LOWER(?)`, [qText]);

        if (existingQ && existingQ.length > 0) {
          newQuestionId = existingQ[0].id;
        } else {
          const [insertQRes] = await client.query(
            `INSERT INTO questions (question_text, category, usage_count) VALUES (?, 'Distinguishing', 1)`,
            [qText]
          );
          newQuestionId = insertQRes.insertId;
        }

        // Insert answers for both new character and guessed character
        if (newCharacterAnswer && ['yes', 'no', 'probably', 'probably_not', 'unknown'].includes(newCharacterAnswer)) {
          await client.query(
            `INSERT INTO character_answers (character_id, question_id, answer) 
             VALUES (?, ?, ?) 
             ON DUPLICATE KEY UPDATE answer = VALUES(answer)`,
            [newCharId, newQuestionId, newCharacterAnswer]
          ).catch(async () => {
            // SQLite UPSERT syntax
            await client.query(
              `INSERT INTO character_answers (character_id, question_id, answer)
               VALUES (?, ?, ?)
               ON CONFLICT(character_id, question_id) DO UPDATE SET answer = excluded.answer`,
              [newCharId, newQuestionId, newCharacterAnswer]
            );
          });
        }

        if (predictedCharId && predictedCharacterAnswer && ['yes', 'no', 'probably', 'probably_not', 'unknown'].includes(predictedCharacterAnswer)) {
          await client.query(
            `INSERT INTO character_answers (character_id, question_id, answer) 
             VALUES (?, ?, ?) 
             ON DUPLICATE KEY UPDATE answer = VALUES(answer)`,
            [predictedCharId, newQuestionId, predictedCharacterAnswer]
          ).catch(async () => {
            await client.query(
              `INSERT INTO character_answers (character_id, question_id, answer)
               VALUES (?, ?, ?)
               ON CONFLICT(character_id, question_id) DO UPDATE SET answer = excluded.answer`,
              [predictedCharId, newQuestionId, predictedCharacterAnswer]
            );
          });
        }
      }

      // 3. Populate new character's answers from the session's question history!
      if (session && session.answerHistory) {
        for (const record of session.answerHistory) {
          const dbAns = record.answer === 'dont_know' ? 'unknown' : record.answer;
          await client.query(
            `INSERT INTO character_answers (character_id, question_id, answer)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE answer = VALUES(answer)`,
            [newCharId, record.questionId, dbAns]
          ).catch(async () => {
            await client.query(
              `INSERT INTO character_answers (character_id, question_id, answer)
               VALUES (?, ?, ?)
               ON CONFLICT(character_id, question_id) DO UPDATE SET answer = excluded.answer`,
              [newCharId, record.questionId, dbAns]
            );
          });
        }
      }

      // 4. Update session status to guessed_incorrect
      if (sessionId) {
        await client.query(
          `UPDATE game_sessions 
           SET status = 'guessed_incorrect', actual_character_id = ?, ended_at = CURRENT_TIMESTAMP
           WHERE session_id = ?`,
          [newCharId, sessionId]
        );
      }
    });

    // Cleanup session and refresh knowledge base
    if (sessionId) {
      activeSessions.delete(sessionId);
    }
    await loadEngine();

    return res.json({
      success: true,
      message: `Knowledge base updated! Learned about "${characterName}".`,
      characterId: newCharId
    });
  } catch (err) {
    console.error('[Teach Character Error]:', err);
    return res.status(500).json({ error: 'Failed to teach character to knowledge base', details: err.message });
  }
}

/**
 * Restart or abandon game session
 */
async function restartGame(req, res) {
  try {
    const { sessionId } = req.body;
    if (sessionId && activeSessions.has(sessionId)) {
      await query(
        `UPDATE game_sessions SET status = 'abandoned', ended_at = CURRENT_TIMESTAMP WHERE session_id = ? AND status = 'in_progress'`,
        [sessionId]
      );
      activeSessions.delete(sessionId);
    }
    return startGame(req, res);
  } catch (err) {
    console.error('[Restart Game Error]:', err);
    return res.status(500).json({ error: 'Failed to restart game' });
  }
}

module.exports = {
  startGame,
  submitAnswer,
  resolveGuess,
  teachCharacter,
  restartGame,
  loadEngine
};
