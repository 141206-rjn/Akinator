import React from 'react';

export default function Navbar({ onGoHome }) {
  return (
    <header className="border-b border-[#383838] bg-[#171717]/95 sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Brand / Website Name - Clickable and responsive, redirects to home screen */}
        <button
          onClick={onGoHome}
          className="flex items-center space-x-2.5 text-left group transition-opacity hover:opacity-90 focus:outline-none"
          title="Return to Home Screen"
        >
          <div className="w-7 h-7 rounded-lg bg-[#2f2f2f] border border-[#424242] flex items-center justify-center text-[#10a37f] font-semibold text-xs tracking-wide group-hover:border-[#10a37f]/60 transition-colors">
            AK
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="font-semibold text-sm tracking-tight text-[#ececec]">
              Akinator
            </span>
          </div>
        </button>

        {/* Clean right side with no developer hints or lock buttons for normal users */}
        <div className="flex items-center">
          {/* Public users see clean minimal navbar */}
        </div>
      </div>
    </header>
  );
}
