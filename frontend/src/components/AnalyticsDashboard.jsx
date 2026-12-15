import React, { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, CheckCircle2, XCircle, Clock, Database, Layers, ChevronRight, X, Trash2 } from 'lucide-react';
import { getAnalyticsSummary, getSessionTrajectory, adminDeleteSession } from '../services/api';

export default function AnalyticsDashboard({ adminKey: propAdminKey }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Drilldown Modal
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [trajectoryData, setTrajectoryData] = useState(null);
  const [trajectoryLoading, setTrajectoryLoading] = useState(false);

  const adminKey = propAdminKey || (typeof window !== 'undefined' ? sessionStorage.getItem('akinator_admin_key') : null);

  async function handleDeleteSession(e, sessionId) {
    e.stopPropagation();
    if (!window.confirm(`Admin: Are you sure you want to delete session "${sessionId}"?`)) return;
    try {
      await adminDeleteSession(sessionId, adminKey);
      await loadAnalytics();
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    setLoading(true);
    setError(null);
    try {
      const summary = await getAnalyticsSummary();
      setData(summary);
    } catch (err) {
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }

  async function openTrajectory(sessionId) {
    setSelectedSessionId(sessionId);
    setTrajectoryLoading(true);
    try {
      const traj = await getSessionTrajectory(sessionId);
      setTrajectoryData(traj);
    } catch (err) {
      console.error(err);
    } finally {
      setTrajectoryLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-12 px-4 text-center font-mono text-xs text-matte-400">
        Loading Analytics & Database Statistics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-6xl mx-auto py-12 px-4">
        <div className="bg-red-950/30 border border-red-900/50 rounded p-4 text-xs text-red-300">
          {error || 'No analytics data available.'}
        </div>
      </div>
    );
  }

  const { kpis, topCharacters, topQuestions, recentSessions } = data;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8">
      {/* Top Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-matte-800 pb-4">
        <div>
          <h1 className="text-xl font-medium text-matte-100 tracking-tight">
            Game Analytics Dashboard
          </h1>
          <p className="text-xs text-matte-400 mt-0.5">
            Descriptive statistics, empirical inference win rates, and knowledge base metrics.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="self-start sm:self-auto px-3 py-1.5 rounded bg-matte-850 hover:bg-matte-800 text-matte-300 border border-matte-750 text-xs font-mono transition-colors"
        >
          Refresh Metrics
        </button>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-matte-900 border border-matte-800 rounded-lg p-4 space-y-1">
          <span className="text-[11px] font-mono text-matte-500 uppercase block">Total Games</span>
          <div className="text-2xl font-mono font-medium text-matte-100">{kpis.totalGames}</div>
          <span className="text-[10px] text-matte-500 font-mono">
            {kpis.totalWins} Wins • {kpis.totalLosses} Losses
          </span>
        </div>

        <div className="bg-matte-900 border border-matte-800 rounded-lg p-4 space-y-1">
          <span className="text-[11px] font-mono text-matte-500 uppercase block">System Accuracy</span>
          <div className="text-2xl font-mono font-medium text-emerald-400">{kpis.winRate}%</div>
          <span className="text-[10px] text-matte-500 font-mono">Empirical Win Rate</span>
        </div>

        <div className="bg-matte-900 border border-matte-800 rounded-lg p-4 space-y-1">
          <span className="text-[11px] font-mono text-matte-500 uppercase block">Avg Questions</span>
          <div className="text-2xl font-mono font-medium text-blue-400">{kpis.avgQuestions}</div>
          <span className="text-[10px] text-matte-500 font-mono">Questions to deduction</span>
        </div>

        <div className="bg-matte-900 border border-matte-800 rounded-lg p-4 space-y-1">
          <span className="text-[11px] font-mono text-matte-500 uppercase block">Knowledge Base</span>
          <div className="text-2xl font-mono font-medium text-purple-400">{kpis.totalCharacters}</div>
          <span className="text-[10px] text-matte-500 font-mono">
            {kpis.totalQuestions} Questions • {kpis.totalAnswerEdges} Matrix cells
          </span>
        </div>
      </div>

      {/* Top Characters and Most Discriminative Questions Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Guessed Characters */}
        <div className="bg-matte-900 border border-matte-800 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-matte-800 pb-3">
            <h3 className="text-sm font-medium text-matte-200">Most Guessed Characters</h3>
            <span className="text-[10px] font-mono text-matte-500 uppercase">Popularity Rank</span>
          </div>

          {topCharacters.length === 0 ? (
            <div className="py-6 text-center text-xs text-matte-500 font-mono">
              No character play records logged yet. Play games to populate stats!
            </div>
          ) : (
            <div className="space-y-3">
              {topCharacters.map((char, idx) => (
                <div key={char.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-matte-200 font-medium">
                      <span className="text-matte-500 font-mono text-[11px] mr-2">#{idx + 1}</span>
                      {char.name}
                    </span>
                    <span className="text-matte-400 font-mono text-[11px]">
                      {char.times_guessed} guesses ({char.times_played} played)
                    </span>
                  </div>
                  <div className="w-full h-1 bg-matte-800 rounded overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded"
                      style={{
                        width: `${Math.min(100, Math.max(5, (char.times_guessed / Math.max(1, kpis.totalGames)) * 100))}%`
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Most Discriminative / Useful Questions */}
        <div className="bg-matte-900 border border-matte-800 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-matte-800 pb-3">
            <h3 className="text-sm font-medium text-matte-200">Most Useful Questions</h3>
            <span className="text-[10px] font-mono text-matte-500 uppercase">Usage Frequency</span>
          </div>

          <div className="space-y-2.5">
            {topQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="p-2.5 rounded bg-matte-850 border border-matte-800 flex items-center justify-between text-xs"
              >
                <div className="space-y-0.5 max-w-[80%]">
                  <span className="text-matte-300 block line-clamp-1">{q.question_text}</span>
                  <span className="text-[10px] font-mono text-matte-500">{q.category}</span>
                </div>
                <div className="text-right font-mono text-xs text-emerald-400 whitespace-nowrap pl-2">
                  {q.usage_count}x asked
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Game Sessions Audit Trail */}
      <div className="bg-matte-900 border border-matte-800 rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-matte-800 pb-3">
          <div>
            <h3 className="text-sm font-medium text-matte-200">Recent Game Sessions Log</h3>
            <p className="text-[11px] text-matte-500">
              Click any session to view step-by-step decision trajectory and entropy decay.
            </p>
          </div>
          <span className="text-[10px] font-mono text-matte-500 uppercase">Audit Records</span>
        </div>

        {recentSessions.length === 0 ? (
          <div className="py-6 text-center text-xs text-matte-500 font-mono">
            No games recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-matte-500 border-b border-matte-800 text-[11px]">
                  <th className="py-2 px-3">SESSION ID</th>
                  <th className="py-2 px-3">OUTCOME</th>
                  <th className="py-2 px-3">PREDICTED CHARACTER</th>
                  <th className="py-2 px-3">QUESTIONS</th>
                  <th className="py-2 px-3">CONFIDENCE</th>
                  <th className="py-2 px-3">TIME</th>
                  <th className="py-2 px-3 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-matte-800">
                {recentSessions.map((session) => {
                  const isWon = session.status === 'guessed_correct';
                  const isLost = session.status === 'guessed_incorrect';

                  return (
                    <tr
                      key={session.session_id}
                      className="hover:bg-matte-850/60 transition-colors cursor-pointer"
                      onClick={() => openTrajectory(session.session_id)}
                    >
                      <td className="py-2.5 px-3 text-matte-400 font-mono">
                        {session.session_id.substring(0, 8)}...
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] ${
                            isWon
                              ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
                              : isLost
                              ? 'bg-rose-950/60 text-rose-400 border border-rose-800/60'
                              : 'bg-matte-800 text-matte-400'
                          }`}
                        >
                          {session.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-matte-200 font-sans">
                        {session.predicted_name || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-matte-300">
                        {session.questions_asked_count}
                      </td>
                      <td className="py-2.5 px-3 text-matte-300">
                        {session.confidence_score ? `${Math.round(session.confidence_score * 100)}%` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-matte-500 text-[11px]">
                        {session.started_at ? new Date(session.started_at).toLocaleTimeString() : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); openTrajectory(session.session_id); }}
                            className="text-blue-400 hover:text-blue-300"
                          >
                            Trace &rarr;
                          </button>
                          {adminKey && (
                            <button
                              type="button"
                              onClick={(e) => handleDeleteSession(e, session.session_id)}
                              className="p-1 rounded text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors"
                              title="Admin: Delete this session record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Trajectory Modal (Step-by-Step Decision Trace) */}
      {selectedSessionId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-matte-900 border border-matte-750 rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-matte-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-matte-100">
                  Decision Trajectory Drilldown
                </h3>
                <span className="text-[11px] font-mono text-matte-500">
                  Session: {selectedSessionId}
                </span>
              </div>
              <button
                onClick={() => setSelectedSessionId(null)}
                className="p-1 rounded text-matte-400 hover:text-matte-100 hover:bg-matte-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 font-mono text-xs">
              {trajectoryLoading ? (
                <div className="py-8 text-center text-matte-400">Loading step trace...</div>
              ) : !trajectoryData || trajectoryData.steps.length === 0 ? (
                <div className="py-8 text-center text-matte-500">
                  No step logs recorded for this session.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-matte-850 p-3 rounded border border-matte-800 text-xs">
                    <span className="text-matte-400 block mb-1">Session Summary:</span>
                    <span className="text-matte-200">
                      Outcome: <strong className="text-emerald-400">{trajectoryData.session?.status}</strong> • 
                      Predicted: <strong className="text-blue-400">{trajectoryData.session?.predicted_name}</strong>
                    </span>
                  </div>

                  <div className="space-y-2">
                    {trajectoryData.steps.map((st) => (
                      <div
                        key={st.step_number}
                        className="p-3 rounded bg-matte-850 border border-matte-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-blue-400 font-semibold">Step #{st.step_number}</span>
                          <span className="px-2 py-0.5 rounded bg-matte-800 text-matte-300 uppercase text-[10px]">
                            User Answer: {st.user_answer}
                          </span>
                        </div>
                        <p className="text-matte-200 font-sans text-xs">
                          {st.question_text}
                        </p>
                        <div className="flex justify-between text-[11px] text-matte-500 pt-1 border-t border-matte-800">
                          <span>Top Candidate: {st.top_candidate_name || 'None'}</span>
                          <span>Posterior Prob: {Math.round((st.top_candidate_prob || 0) * 100)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
