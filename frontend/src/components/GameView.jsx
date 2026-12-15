import React, { useState, useEffect } from 'react';
import { RotateCcw, Activity, ChevronRight } from 'lucide-react';
import GuessView from './GuessView';
import TeachingView from './TeachingView';
import ResultView from './ResultView';
import { startGame, submitAnswer, resolveGuess, restartGame } from '../services/api';

export default function GameView({ onGameFinished, resetTrigger }) {
  const [gameState, setGameState] = useState('idle'); // idle | playing | guessing | teaching | won
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Active game session data
  const [sessionId, setSessionId] = useState(null);
  const [stepNumber, setStepNumber] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [entropy, setEntropy] = useState(5.64);
  const [expectedGain, setExpectedGain] = useState(null);
  const [candidateCount, setCandidateCount] = useState(50);
  const [rankedCandidates, setRankedCandidates] = useState([]);

  // Guess data
  const [guessData, setGuessData] = useState(null);
  const [wonCharacter, setWonCharacter] = useState(null);

  // Reset when resetTrigger changes (e.g. user clicked website logo)
  useEffect(() => {
    if (resetTrigger) {
      handleRestart();
    }
  }, [resetTrigger]);

  // Initial entropy max for visual percentage (log2(50) ≈ 5.64)
  const initialEntropy = 5.64;
  const entropyReductionPercent = Math.min(
    100,
    Math.max(0, Math.round(((initialEntropy - entropy) / initialEntropy) * 100))
  );

  async function handleStartGame() {
    setLoading(true);
    setError(null);
    try {
      const data = await startGame();
      setSessionId(data.sessionId);
      setStepNumber(data.stepNumber);
      setCurrentQuestion(data.question);
      setEntropy(data.entropy);
      setExpectedGain(data.expectedGain);
      setCandidateCount(data.candidateCount);
      setRankedCandidates(data.topCandidatesPreview || []);
      setGameState('playing');
    } catch (err) {
      const msg = err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')
        ? 'Cannot reach backend at http://localhost:5001. Ensure backend is running: cd backend && npm start'
        : (err.message || 'Failed to start game session');
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleAnswer(answerValue) {
    if (!sessionId || !currentQuestion || loading) return;

    setLoading(true);
    setError(null);
    try {
      const data = await submitAnswer(sessionId, currentQuestion.id, answerValue);

      if (data.isGuess) {
        setGuessData(data);
        setRankedCandidates(data.rankedCandidates || []);
        setEntropy(data.entropy);
        setGameState('guessing');
      } else {
        setStepNumber(data.stepNumber);
        setCurrentQuestion(data.question);
        setEntropy(data.entropy);
        setExpectedGain(data.expectedGain);
        setRankedCandidates(data.rankedCandidates || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to process answer');
    } finally {
      setLoading(false);
    }
  }

  async function handleResolveGuess(isCorrect) {
    if (!sessionId || loading) return;

    setLoading(true);
    setError(null);
    try {
      const data = await resolveGuess(sessionId, isCorrect);
      if (isCorrect) {
        setWonCharacter(data.character || guessData.predictedCharacter);
        setGameState('won');
        if (onGameFinished) onGameFinished();
      } else {
        setGameState('teaching');
      }
    } catch (err) {
      setError(err.message || 'Failed to resolve guess');
    } finally {
      setLoading(false);
    }
  }

  async function handleRestart() {
    if (sessionId) {
      try {
        await restartGame(sessionId);
      } catch (e) {
        // Continue restarting anyway
      }
    }
    setGameState('idle');
    setSessionId(null);
    setStepNumber(1);
    setCurrentQuestion(null);
    setGuessData(null);
    setWonCharacter(null);
  }

  // Render Idle Screen (Clean ChatGPT style, brain logo removed)
  if (gameState === 'idle') {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <div className="bg-[#2f2f2f] border border-[#383838] rounded-2xl p-8 sm:p-10 text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#ececec] tracking-tight">
              Akinator Deductive Engine
            </h1>
            <p className="text-sm text-[#b4b4b4] max-w-md mx-auto leading-relaxed">
              Think of any character — real person, scientist, superhero, anime hero, or fictional entity.
              The algorithm will deduce who it is using Information Gain and Bayesian reasoning.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto pt-2 text-left">
            <div className="bg-[#262626] p-3.5 rounded-xl border border-[#383838]">
              <span className="text-[10px] uppercase font-mono text-[#10a37f] block font-semibold">Decision Model</span>
              <span className="text-xs text-[#ececec] font-medium block mt-0.5">Shannon Entropy</span>
              <span className="text-[11px] text-[#8e8e8e]">Adaptive Split</span>
            </div>
            <div className="bg-[#262626] p-3.5 rounded-xl border border-[#383838]">
              <span className="text-[10px] uppercase font-mono text-[#10a37f] block font-semibold">Knowledge Base</span>
              <span className="text-xs text-[#ececec] font-medium block mt-0.5">Relational Matrix</span>
              <span className="text-[11px] text-[#8e8e8e]">50+ Profiles</span>
            </div>
            <div className="bg-[#262626] p-3.5 rounded-xl border border-[#383838]">
              <span className="text-[10px] uppercase font-mono text-[#10a37f] block font-semibold">Inference</span>
              <span className="text-xs text-[#ececec] font-medium block mt-0.5">Bayesian Update</span>
              <span className="text-[11px] text-[#8e8e8e]">Convergence Trace</span>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={handleStartGame}
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#10a37f] hover:bg-[#0e8b6d] text-white font-medium text-sm transition-colors duration-150 inline-flex items-center space-x-2"
            >
              <span>{loading ? 'Bootstrapping Engine...' : 'Think of a Character & Play'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Guess Screen
  if (gameState === 'guessing' && guessData) {
    return (
      <GuessView
        guessData={guessData}
        loading={loading}
        error={error}
        onResolveGuess={handleResolveGuess}
        onRestart={handleRestart}
      />
    );
  }

  // Render Teaching Screen
  if (gameState === 'teaching') {
    return (
      <TeachingView
        sessionId={sessionId}
        predictedCharacter={guessData?.predictedCharacter}
        onSuccess={() => {
          setGameState('idle');
          if (onGameFinished) onGameFinished();
        }}
        onCancel={handleRestart}
      />
    );
  }

  // Render Won Screen
  if (gameState === 'won' && wonCharacter) {
    return (
      <ResultView
        character={wonCharacter}
        questionsCount={stepNumber}
        finalEntropy={entropy}
        onPlayAgain={handleRestart}
      />
    );
  }

  // Render Active Questioning Screen
  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      {/* Top Session Progress Bar & Controls */}
      <div className="flex items-center justify-between text-xs text-[#8e8e8e] border-b border-[#383838] pb-3">
        <div className="flex items-center space-x-3">
          <span className="font-mono text-[#ececec]">Question #{stepNumber}</span>
          <span className="text-[#565656]">•</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#262626] text-[#b4b4b4] font-mono text-[11px] border border-[#383838]">
            {currentQuestion?.category || 'General'}
          </span>
        </div>

        <button
          onClick={handleRestart}
          className="flex items-center space-x-1.5 text-[#8e8e8e] hover:text-[#ececec] text-xs py-1 px-2 rounded-lg hover:bg-[#2f2f2f] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restart</span>
        </button>
      </div>

      {/* Uncertainty & Entropy Metric Header */}
      <div className="bg-[#2f2f2f] border border-[#383838] rounded-xl p-4 grid grid-cols-3 gap-4">
        <div>
          <span className="text-[11px] text-[#8e8e8e] block font-mono">Shannon Entropy H(S)</span>
          <div className="flex items-baseline space-x-1.5 mt-0.5">
            <span className="text-base font-mono font-medium text-[#ececec]">{entropy}</span>
            <span className="text-[10px] text-[#8e8e8e]">bits</span>
          </div>
        </div>

        <div>
          <span className="text-[11px] text-[#8e8e8e] block font-mono">Uncertainty Reduction</span>
          <div className="flex items-baseline space-x-2 mt-0.5">
            <span className="text-base font-mono font-medium text-[#10a37f]">{entropyReductionPercent}%</span>
            <div className="w-20 h-1.5 rounded-full bg-[#171717] overflow-hidden my-auto">
              <div
                className="h-full bg-[#10a37f] transition-all duration-300"
                style={{ width: `${entropyReductionPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div>
          <span className="text-[11px] text-[#8e8e8e] block font-mono">Top Candidate Split</span>
          <div className="text-xs text-[#b4b4b4] font-mono mt-0.5 truncate">
            {rankedCandidates[0]?.name ? `${rankedCandidates[0].name} (${rankedCandidates[0].probability}%)` : 'Even Split'}
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-[#2f2f2f] border border-[#383838] rounded-2xl p-8 sm:p-10 text-center space-y-8">
        <div className="space-y-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#10a37f]">
            Discriminative Query
          </span>
          <h2 className="text-2xl sm:text-3xl font-medium text-[#ececec] leading-snug">
            {currentQuestion?.question_text}
          </h2>
        </div>

        {error && (
          <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300">
            {error}
          </div>
        )}

        {/* 5 Flat Matte Answer Buttons - Stacked with neutral hover */}
        <div className="flex flex-col gap-2.5 max-w-md mx-auto w-full">
          <button
            onClick={() => handleAnswer('yes')}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-[#262626] hover:bg-[#303030] text-[#ececec] border border-[#383838] hover:border-[#424242] text-sm font-medium transition-colors duration-150 text-center"
          >
            Yes
          </button>
          <button
            onClick={() => handleAnswer('probably')}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-[#262626] hover:bg-[#303030] text-[#ececec] border border-[#383838] hover:border-[#424242] text-sm font-medium transition-colors duration-150 text-center"
          >
            Probably
          </button>
          <button
            onClick={() => handleAnswer('dont_know')}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-[#262626] hover:bg-[#303030] text-[#ececec] border border-[#383838] hover:border-[#424242] text-sm font-medium transition-colors duration-150 text-center"
          >
            Don't Know
          </button>
          <button
            onClick={() => handleAnswer('probably_not')}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-[#262626] hover:bg-[#303030] text-[#ececec] border border-[#383838] hover:border-[#424242] text-sm font-medium transition-colors duration-150 text-center"
          >
            Probably Not
          </button>
          <button
            onClick={() => handleAnswer('no')}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-[#262626] hover:bg-[#303030] text-[#ececec] border border-[#383838] hover:border-[#424242] text-sm font-medium transition-colors duration-150 text-center"
          >
            No
          </button>
        </div>
      </div>

      {/* Real-time Candidate Probability Distribution */}
      {rankedCandidates.length > 0 && (
        <div className="bg-[#2f2f2f] border border-[#383838] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#8e8e8e]">
            <span className="font-mono flex items-center space-x-1.5">
              <Activity className="w-3.5 h-3.5 text-[#10a37f]" />
              <span>Posterior Probability Distribution (Top Candidates)</span>
            </span>
            <span className="text-[11px] font-mono text-[#8e8e8e]">Updated Step #{stepNumber}</span>
          </div>

          <div className="space-y-2">
            {rankedCandidates.map((cand, idx) => (
              <div key={cand.id || idx} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[#ececec] font-sans">{cand.name}</span>
                  <span className="text-[#8e8e8e]">{cand.probability}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#171717] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#10a37f] transition-all duration-300 ease-out"
                    style={{ width: `${Math.min(100, Math.max(1, cand.probability))}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
