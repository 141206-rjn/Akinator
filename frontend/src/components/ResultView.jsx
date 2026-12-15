import React from 'react';
import { RotateCcw, Check } from 'lucide-react';

export default function ResultView({ character, questionsCount, finalEntropy, onPlayAgain }) {
  return (
    <div className="max-w-2xl mx-auto py-14 px-4 space-y-6">
      <div className="bg-[#2f2f2f] border border-[#383838] rounded-2xl p-8 sm:p-10 text-center space-y-6">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#10a37f]/20 border border-[#10a37f]/40 flex items-center justify-center text-[#10a37f]">
          <Check className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase font-mono tracking-wider text-[#10a37f] font-semibold">
            Character Successfully Deduced
          </span>
          <h2 className="text-3xl font-semibold text-[#ececec] tracking-tight">
            {character?.name}
          </h2>
          <span className="inline-block px-3 py-1 rounded-full bg-[#262626] text-[#b4b4b4] text-xs font-mono border border-[#383838]">
            {character?.category || 'General'}
          </span>
          <p className="text-sm text-[#b4b4b4] max-w-md mx-auto pt-2 leading-relaxed">
            {character?.description}
          </p>
        </div>

        {/* Efficiency Metrics */}
        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto pt-2 text-left font-mono text-xs">
          <div className="bg-[#262626] p-3.5 rounded-xl border border-[#383838]">
            <span className="text-[10px] uppercase text-[#8e8e8e] block">Questions Asked</span>
            <span className="text-base text-[#ececec] font-medium">{questionsCount}</span>
          </div>
          <div className="bg-[#262626] p-3.5 rounded-xl border border-[#383838]">
            <span className="text-[10px] uppercase text-[#8e8e8e] block">Final Entropy</span>
            <span className="text-base text-[#ececec] font-medium">{finalEntropy} bits</span>
          </div>
        </div>

        <div className="pt-3">
          <button
            onClick={onPlayAgain}
            className="px-6 py-2.5 rounded-xl bg-[#10a37f] hover:bg-[#0e8b6d] text-white font-medium text-sm transition-colors inline-flex items-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
