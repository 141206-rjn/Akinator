import React, { useState } from 'react';
import { BookOpen, Check, X, ShieldAlert, ArrowLeft } from 'lucide-react';
import { teachCharacter } from '../services/api';

export default function TeachingView({ sessionId, predictedCharacter, onSuccess, onCancel }) {
  const [characterName, setCharacterName] = useState('');
  const [characterDescription, setCharacterDescription] = useState('');
  const [characterCategory, setCharacterCategory] = useState('General');
  const [distinguishingQuestion, setDistinguishingQuestion] = useState('');
  const [newCharacterAnswer, setNewCharacterAnswer] = useState('yes');
  const [predictedCharacterAnswer, setPredictedCharacterAnswer] = useState('no');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const categories = [
    'General',
    'Science & History',
    'Science & Tech',
    'Business & Tech',
    'Sports',
    'Music & Entertainment',
    'Superheroes & Comics',
    'Fantasy & Sci-Fi',
    'Anime & Manga',
    'Gaming',
    'Animation',
    'Television Drama',
    'Television Comedy'
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    if (!characterName.trim() || !characterDescription.trim()) {
      setError('Please provide character name and a short description.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await teachCharacter({
        sessionId,
        characterName: characterName.trim(),
        characterDescription: characterDescription.trim(),
        characterCategory,
        distinguishingQuestion: distinguishingQuestion.trim(),
        newCharacterAnswer,
        predictedCharacterAnswer
      });
      onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to update database');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <div className="bg-[#2f2f2f] border border-[#383838] rounded-2xl p-7 space-y-6">
        <div className="border-b border-[#383838] pb-4">
          <div className="flex items-center space-x-2 text-xs font-mono text-[#10a37f] uppercase tracking-wider mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Knowledge Base Learning • Teaching Mode</span>
          </div>
          <h2 className="text-xl font-medium text-[#ececec]">
            You defeated the algorithm!
          </h2>
          <p className="text-xs text-[#b4b4b4] mt-1">
            The system failed to deduce your character. Teach the engine by registering your character
            and a distinguishing question into the knowledge base.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          {/* Character Name */}
          <div className="space-y-1">
            <label className="text-[#ececec] font-sans font-medium block">
              Character Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Son Goku, Taylor Swift, Ada Lovelace"
              value={characterName}
              onChange={(e) => setCharacterName(e.target.value)}
              className="w-full bg-[#262626] border border-[#383838] rounded-xl px-3 py-2 text-[#ececec] font-sans focus:outline-none focus:border-[#10a37f]"
            />
          </div>

          {/* Description & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[#ececec] font-sans font-medium block">
                Category
              </label>
              <select
                value={characterCategory}
                onChange={(e) => setCharacterCategory(e.target.value)}
                className="w-full bg-[#262626] border border-[#383838] rounded-xl px-3 py-2 text-[#ececec] font-sans focus:outline-none focus:border-[#10a37f]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[#ececec] font-sans font-medium block">
                Short Description *
              </label>
              <input
                type="text"
                required
                placeholder="Brief summary of role or background"
                value={characterDescription}
                onChange={(e) => setCharacterDescription(e.target.value)}
                className="w-full bg-[#262626] border border-[#383838] rounded-xl px-3 py-2 text-[#ececec] font-sans focus:outline-none focus:border-[#10a37f]"
              />
            </div>
          </div>

          {/* Distinguishing Question */}
          <div className="pt-2 border-t border-[#383838] space-y-3">
            <div className="space-y-1">
              <label className="text-[#ececec] font-sans font-medium block">
                Distinguishing Question (Optional)
              </label>
              <p className="text-[11px] text-[#8e8e8e] font-sans">
                A question whose answer distinguishes {characterName || 'your character'} from {predictedCharacter?.name || 'the guessed character'}.
              </p>
              <input
                type="text"
                placeholder={`e.g. Does your character possess flight powers?`}
                value={distinguishingQuestion}
                onChange={(e) => setDistinguishingQuestion(e.target.value)}
                className="w-full bg-[#262626] border border-[#383838] rounded-xl px-3 py-2 text-[#ececec] font-sans focus:outline-none focus:border-[#10a37f]"
              />
            </div>

            {distinguishingQuestion.trim().length > 5 && (
              <div className="grid grid-cols-2 gap-3 p-3 bg-[#262626] rounded-xl border border-[#383838]">
                <div className="space-y-1">
                  <span className="text-[11px] text-[#b4b4b4] font-sans block truncate">
                    For {characterName || 'New Character'}:
                  </span>
                  <select
                    value={newCharacterAnswer}
                    onChange={(e) => setNewCharacterAnswer(e.target.value)}
                    className="w-full bg-[#171717] border border-[#383838] rounded-lg px-2 py-1.5 text-[#ececec] text-xs focus:outline-none focus:border-[#10a37f]"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                    <option value="probably">Probably</option>
                    <option value="probably_not">Probably Not</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-[#b4b4b4] font-sans block truncate">
                    For {predictedCharacter?.name || 'Guessed Character'}:
                  </span>
                  <select
                    value={predictedCharacterAnswer}
                    onChange={(e) => setPredictedCharacterAnswer(e.target.value)}
                    className="w-full bg-[#171717] border border-[#383838] rounded-lg px-2 py-1.5 text-[#ececec] text-xs focus:outline-none focus:border-[#10a37f]"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="probably">Probably</option>
                    <option value="probably_not">Probably Not</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-xl bg-[#262626] hover:bg-[#383838] text-[#b4b4b4] font-sans text-xs transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#10a37f] hover:bg-[#0e8b6d] text-white font-sans text-xs font-medium transition-colors"
            >
              {loading ? 'Saving to Database...' : 'Save & Enrich Knowledge Base'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
