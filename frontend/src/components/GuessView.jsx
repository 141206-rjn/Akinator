import React from 'react';
import { Check, X, Sparkles } from 'lucide-react';

export default function GuessView({ guessData, loading, error, onResolveGuess, onRestart }) {
  const { predictedCharacter, confidence, reason, stepNumber } = guessData;

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 space-y-6">
      <div className="bg-[#2f2f2f] border border-[#383838] rounded-2xl p-8 sm:p-10 text-center space-y-6">
        {/* Confidence Badge */}
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#10a37f]/15 border border-[#10a37f]/30 text-xs font-mono text-[#10a37f]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Decision Bound Satisfied: {confidence}% Confidence</span>
        </div>

        {/* Character Title */}
        <div className="space-y-2">
          <span className="text-xs uppercase font-mono tracking-wider text-[#8e8e8e]">
            Deduction Complete at Question #{stepNumber}
          </span>
          <h2 className="text-3xl font-semibold text-[#ececec] tracking-tight">
            {predictedCharacter?.name}
          </h2>
          <span className="inline-block px-3 py-0.5 rounded-full bg-[#262626] text-[#b4b4b4] text-xs font-mono border border-[#383838]">
            {predictedCharacter?.category || 'General'}
          </span>
          <p className="text-sm text-[#b4b4b4] max-w-md mx-auto pt-2 leading-relaxed">
            {predictedCharacter?.description}
          </p>
        </div>

        {/* Decision Rationale */}
        <div className="bg-[#262626] border border-[#383838] rounded-xl p-3.5 text-xs text-[#b4b4b4] font-mono max-w-md mx-auto text-left">
          <span className="text-[#8e8e8e] block text-[10px] uppercase font-semibold">Decision Rationale</span>
          <span className="mt-0.5 block">{reason}</span>
        </div>

        {error && (
          <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Confirmation Question & Actions */}
        <div className="pt-4 space-y-4">
          <p className="text-base text-[#ececec] font-medium">
            Is this the character you were thinking of?
          </p>

          <div className="flex flex-col gap-2.5 max-w-sm mx-auto w-full">
            <button
              onClick={() => onResolveGuess(true)}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#262626] hover:bg-[#303030] text-[#ececec] border border-[#383838] hover:border-[#424242] font-medium text-sm flex items-center justify-center space-x-2 transition-colors duration-150"
            >
              <Check className="w-4 h-4 text-[#10a37f]" />
              <span>Yes, Exactly!</span>
            </button>

            <button
              onClick={() => onResolveGuess(false)}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#262626] hover:bg-[#303030] text-[#ececec] border border-[#383838] hover:border-[#424242] font-medium text-sm flex items-center justify-center space-x-2 transition-colors duration-150"
            >
              <X className="w-4 h-4 text-[#8e8e8e]" />
              <span>No, Wrong Guess</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
