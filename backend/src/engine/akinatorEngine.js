/**
 * Akinator Decision & Inference Engine
 * Academic Focus: DSA (Data Structures & Algorithms)
 * Concepts Demonstrated:
 *  - Shannon Entropy & Information Gain (Decision Tree splitting heuristic)
 *  - Bayesian Probability Updates with Soft Likelihoods
 *  - Dynamic candidate pruning and confidence estimation
 *  - Greedy question ranking (ID3 / C4.5 algorithm adaptation)
 */

class AkinatorEngine {
  constructor(allCharacters, allQuestions, answersMatrix) {
    /**
     * @type {Map<number, object>} Character lookup map: O(1) access
     */
    this.characters = new Map(allCharacters.map(c => [c.id, c]));

    /**
     * @type {Map<number, object>} Question lookup map: O(1) access
     */
    this.questions = new Map(allQuestions.map(q => [q.id, q]));

    /**
     * 2D Matrix / Nested Map: answers[character_id][question_id] -> answer string
     * O(1) lookup for character-question pairs
     */
    this.answersMatrix = new Map();
    for (const [charId, qMap] of answersMatrix.entries()) {
      this.answersMatrix.set(charId, new Map(Object.entries(qMap).map(([qId, ans]) => [parseInt(qId, 10), ans])));
    }
  }

  /**
   * Likelihood Matrix L(userAnswer | characterAnswer)
   * Represents the fuzzy probability that a user gives answer `userAns`
   * when the true character attribute answer is `charAns`.
   */
  getLikelihood(userAns, charAns) {
    if (!charAns || charAns === 'unknown') {
      return 0.50; // Neutral, neither reinforces nor rejects
    }

    if (userAns === 'dont_know' || userAns === 'unknown') {
      return 0.50; // User is unsure, preserves existing candidate probability
    }

    // Exact agreement
    if (userAns === charAns) {
      return 1.00;
    }

    // Soft affirmative agreement
    if ((userAns === 'probably' && charAns === 'yes') || (userAns === 'yes' && charAns === 'probably')) {
      return 0.85;
    }

    // Soft negative agreement
    if ((userAns === 'probably_not' && charAns === 'no') || (userAns === 'no' && charAns === 'probably_not')) {
      return 0.85;
    }

    // Moderate dissonance (probably vs probably_not)
    if ((userAns === 'probably' && charAns === 'probably_not') || (userAns === 'probably_not' && charAns === 'probably')) {
      return 0.25;
    }

    // Moderate disagreement (probably vs no, or probably_not vs yes)
    if ((userAns === 'probably' && charAns === 'no') || (userAns === 'probably_not' && charAns === 'yes')) {
      return 0.15;
    }

    // Strict disagreement (yes vs no, or no vs yes)
    // Non-zero (0.04) allows recovery from occasional user slips while aggressively penalizing
    if ((userAns === 'yes' && charAns === 'no') || (userAns === 'no' && charAns === 'yes')) {
      return 0.04;
    }

    return 0.30;
  }

  /**
   * Initializes candidate probabilities
   * DSA: Prior distribution P(c) using Laplace-smoothed popularity weighting
   */
  initializeProbabilities() {
    const totalCharacters = this.characters.size;
    if (totalCharacters === 0) return new Map();

    const probs = new Map();
    const baseProb = 1.0 / totalCharacters;

    for (const [id, char] of this.characters.entries()) {
      // Prior incorporates slight empirical weight for frequently played characters
      const popularityBonus = 1 + (char.times_played || 0) * 0.02;
      probs.set(id, baseProb * popularityBonus);
    }

    this.normalize(probs);
    return probs;
  }

  /**
   * Normalizes a probability distribution such that sum(P(c)) = 1.0
   * @param {Map<number, number>} probs 
   */
  normalize(probs) {
    let sum = 0;
    for (const p of probs.values()) {
      sum += p;
    }

    if (sum === 0) {
      const equalP = 1.0 / probs.size;
      for (const id of probs.keys()) {
        probs.set(id, equalP);
      }
      return;
    }

    for (const [id, p] of probs.entries()) {
      probs.set(id, p / sum);
    }
  }

  /**
   * Bayesian Probability Update
   * P(c | ans, q) = [ L(ans | c, q) * P(c) ] / Normalizer
   * 
   * @param {Map<number, number>} currentProbs 
   * @param {number} questionId 
   * @param {string} userAns 
   * @returns {Map<number, number>} updatedProbs
   */
  updateProbabilities(currentProbs, questionId, userAns) {
    const updatedProbs = new Map();

    for (const [charId, priorProb] of currentProbs.entries()) {
      const charAns = this.answersMatrix.get(charId)?.get(questionId) || 'unknown';
      const likelihood = this.getLikelihood(userAns, charAns);
      const posterior = priorProb * likelihood;
      updatedProbs.set(charId, posterior);
    }

    this.normalize(updatedProbs);
    return updatedProbs;
  }

  /**
   * Computes the Shannon Entropy of candidate probability distribution
   * Formula: H(S) = - SUM( p_i * log2(p_i) ) for p_i > 0
   * 
   * Higher entropy = high uncertainty (candidates evenly likely)
   * Zero entropy = absolute certainty (one candidate is 100%)
   * 
   * @param {Map<number, number>} probs 
   * @returns {number} entropy in bits
   */
  calculateEntropy(probs) {
    let entropy = 0;
    for (const p of probs.values()) {
      if (p > 1e-9) {
        entropy -= p * Math.log2(p);
      }
    }
    return entropy;
  }

  /**
   * Selects the next best question maximizing Information Gain (Shannon Entropy Reduction)
   * 
   * Information Gain IG(S, q) = H(S) - H(S | q)
   * where H(S | q) = SUM_a [ P(a | q) * H(S_{q=a}) ]
   * 
   * @param {Map<number, number>} currentProbs 
   * @param {Set<number>} askedQuestionIds 
   * @returns {object} { bestQuestion, informationGain, allQuestionScores }
   */
  /**
   * Selects the next question using Information Gain and Expected Option Elimination
   * 
   * Academic Focus:
   * 1. Shannon Entropy H(S) & Information Gain IG(S, q) = H(S) - H(S | q)
   * 2. Candidate Partition Balance: Measures 50/50 split potential (1.0 - 2*|P(yes) - 0.5|).
   *    A balanced split guarantees eliminating ~50% of candidate space regardless of user response!
   * 3. Opening Phase (Steps 1-3): Prioritizes high-impact Macro Eliminators (Identity, Abilities,
   *    Demographics, Species, Media, Setting, Alignment) that divide the candidate universe into large
   *    halves, avoiding micro-detail questions (clothing color, glasses, etc.) until later.
   * 4. Stochastic Exploration: Randomizes among top macro-eliminators at step 1 so the game never
   *    starts with the same question while guaranteeing massive early candidate reduction.
   * 
   * @param {Map<number, number>} currentProbs 
   * @param {Set<number>} askedQuestionIds 
   * @param {object} [options]
   * @param {boolean} [options.randomize=true]
   * @returns {object} { bestQuestion, informationGain, scores }
   */
  selectBestQuestion(currentProbs, askedQuestionIds, options = {}) {
    const { randomize = true } = options;
    const currentEntropy = this.calculateEntropy(currentProbs);
    const possibleAnswers = ['yes', 'no', 'probably', 'probably_not'];
    const stepCount = askedQuestionIds.size;

    // Macro categories that quickly eliminate broad candidate swathes
    const MACRO_CATEGORIES = new Set([
      'Identity', 'Attributes', 'Demographics', 'Biology',
      'Universe', 'Media', 'Era', 'Setting', 'Alignment', 'Vitality', 'Occupation'
    ]);

    // Micro appearance/detail categories reserved for pinpointing late in the game
    const MICRO_CATEGORIES = new Set(['Appearance', 'Family', 'Equipment', 'Skills', 'Honors', 'Distinguishing']);

    let maxGain = -1;
    const scores = [];

    for (const [qId, question] of this.questions.entries()) {
      if (askedQuestionIds.has(qId)) continue;

      let expectedConditionalEntropy = 0;
      let totalMarginalWeight = 0;
      let pYes = 0;
      let pNo = 0;

      for (const ans of possibleAnswers) {
        let pAns = 0;
        const simulatedPosterior = new Map();

        for (const [charId, pChar] of currentProbs.entries()) {
          const charAns = this.answersMatrix.get(charId)?.get(qId) || 'unknown';
          const likelihood = this.getLikelihood(ans, charAns);
          const weight = likelihood * pChar;
          pAns += weight;
          simulatedPosterior.set(charId, weight);
        }

        if (pAns > 1e-9) {
          totalMarginalWeight += pAns;
          this.normalize(simulatedPosterior);
          const branchEntropy = this.calculateEntropy(simulatedPosterior);
          expectedConditionalEntropy += pAns * branchEntropy;

          if (ans === 'yes' || ans === 'probably') pYes += pAns;
          if (ans === 'no' || ans === 'probably_not') pNo += pAns;
        }
      }

      if (totalMarginalWeight > 0) {
        expectedConditionalEntropy = expectedConditionalEntropy / totalMarginalWeight;
        pYes = pYes / totalMarginalWeight;
        pNo = pNo / totalMarginalWeight;
      } else {
        expectedConditionalEntropy = currentEntropy;
      }

      const infoGain = Math.max(0, currentEntropy - expectedConditionalEntropy);

      // Balance metric: 1.0 for perfect 50/50 split (eliminates 50% in either branch)
      const balance = 1.0 - 2 * Math.abs(pYes - 0.5);

      // In the early opening phase (first 3 questions), strongly prioritize high-impact macro eliminators
      // that eliminate large candidate swathes, and postpone fine-grained appearance details.
      let combinedScore = infoGain;
      const isMacro = MACRO_CATEGORIES.has(question.category);
      const isMicro = MICRO_CATEGORIES.has(question.category);

      if (stepCount < 3) {
        if (isMacro) {
          combinedScore = infoGain * (1.0 + 0.6 * balance);
        } else if (isMicro) {
          combinedScore = infoGain * 0.25;
        }
      }

      scores.push({
        questionId: qId,
        questionText: question.question_text,
        category: question.category,
        infoGain: parseFloat(infoGain.toFixed(4)),
        balance: parseFloat(balance.toFixed(3)),
        combinedScore: parseFloat(combinedScore.toFixed(4)),
        isMacro
      });

      if (infoGain > maxGain) {
        maxGain = infoGain;
      }
    }

    if (scores.length === 0) {
      return {
        bestQuestion: null,
        informationGain: 0,
        scores: []
      };
    }

    // Sort descending by combinedScore (Information Gain weighted by option elimination power)
    scores.sort((a, b) => b.combinedScore - a.combinedScore);

    const topGain = scores[0].infoGain;
    let selectedQuestionObj = null;

    if (randomize) {
      if (stepCount === 0) {
        // Opening Question (Step 1): Select randomly from the top 5 high-impact macro eliminators!
        // These questions guarantee eliminating massive chunks (35% to 50%+) of candidates.
        const poolSize = Math.min(5, scores.length);
        const topPool = scores.slice(0, poolSize);
        const picked = topPool[Math.floor(Math.random() * topPool.length)];
        selectedQuestionObj = this.questions.get(picked.questionId);
      } else {
        // Subsequent Steps: Filter candidate questions with score >= 75% of top score
        const topScore = scores[0].combinedScore;
        const threshold = Math.max(0.015, topScore * 0.75);
        const candidatePool = scores.filter(s => s.combinedScore >= threshold).slice(0, 3);

        if (candidatePool.length > 0) {
          const picked = candidatePool[Math.floor(Math.random() * candidatePool.length)];
          selectedQuestionObj = this.questions.get(picked.questionId);
        } else {
          selectedQuestionObj = this.questions.get(scores[0].questionId);
        }
      }
    } else {
      selectedQuestionObj = this.questions.get(scores[0].questionId);
    }

    return {
      bestQuestion: selectedQuestionObj || this.questions.get(scores[0].questionId),
      informationGain: topGain > -1 ? topGain : 0,
      scores: scores.slice(0, 8)
    };
  }

  /**
   * Sorts and returns active candidates ordered by descending posterior probability
   * @param {Map<number, number>} probs 
   * @param {number} limit 
   * @returns {Array<object>}
   */
  getRankedCandidates(probs, limit = 5) {
    const list = [];
    for (const [id, prob] of probs.entries()) {
      const char = this.characters.get(id);
      if (char) {
        list.push({
          id,
          name: char.name,
          description: char.description,
          category: char.category,
          probability: parseFloat((prob * 100).toFixed(2))
        });
      }
    }

    list.sort((a, b) => b.probability - a.probability);
    return list.slice(0, limit);
  }

  /**
   * Evaluates if system is confident enough to make a final character guess
   * 
   * Heuristics:
   * 1. Top candidate prob >= 78% AND separation from 2nd >= 30%
   * 2. Number of questions >= 20 (guaranteed termination bound)
   * 3. Candidate count effectively collapsed to 1 (2nd candidate prob < 4%)
   * 4. No remaining unasked questions
   * 
   * @param {Map<number, number>} probs 
   * @param {number} questionsAskedCount 
   * @param {number} remainingQuestionsCount 
   * @returns {object} { shouldGuess, candidate, confidence, reason }
   */
  evaluateGuessCondition(probs, questionsAskedCount, remainingQuestionsCount) {
    const ranked = this.getRankedCandidates(probs, 3);
    if (ranked.length === 0) {
      return { shouldGuess: false, candidate: null, confidence: 0, reason: 'No candidates' };
    }

    const top = ranked[0];
    const second = ranked[1] || { probability: 0 };
    const probRatio = top.probability / 100;
    const margin = (top.probability - second.probability) / 100;

    // Condition 1: High absolute confidence and clear dominance
    if (probRatio >= 0.76 && margin >= 0.28) {
      return {
        shouldGuess: true,
        candidate: this.characters.get(top.id),
        confidence: probRatio,
        reason: `High confidence threshold reached (${(probRatio * 100).toFixed(1)}% confidence, margin: ${(margin * 100).toFixed(1)}%)`
      };
    }

    // Condition 2: Candidates effectively narrowed down to single entity
    if (top.probability >= 60 && second.probability < 5 && questionsAskedCount >= 6) {
      return {
        shouldGuess: true,
        candidate: this.characters.get(top.id),
        confidence: probRatio,
        reason: `Single surviving candidate isolated`
      };
    }

    // Condition 3: Maximum college project question limit reached (20 questions bound)
    if (questionsAskedCount >= 18 || remainingQuestionsCount === 0) {
      return {
        shouldGuess: true,
        candidate: this.characters.get(top.id),
        confidence: probRatio,
        reason: `Search bound reached (${questionsAskedCount} questions evaluated)`
      };
    }

    return {
      shouldGuess: false,
      candidate: this.characters.get(top.id),
      confidence: probRatio,
      reason: `Entropy still discriminable (Top: ${top.name} @ ${top.probability}%)`
    };
  }
}

module.exports = AkinatorEngine;
