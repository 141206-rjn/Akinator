import React, { useState } from 'react';
import { BarChart2, Users, ArrowLeft, Shield, Check, Copy, LogOut } from 'lucide-react';
import AnalyticsDashboard from './AnalyticsDashboard';
import CharactersCatalog from './CharactersCatalog';

export default function DeveloperAnalyticsPage({ adminKey, onReturnToPublic, onRevokeSession }) {
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' | 'characters'
  const [copied, setCopied] = useState(false);

  // Build the secret URL for developer bookmarking
  const secretUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/secret-analytics?key=${adminKey || 'admin123'}`
    : 'http://localhost:3000/secret-analytics?key=admin123';

  function copySecretLink() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(secretUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  return (
    <div className="min-h-screen bg-[#212121] text-[#ececec] flex flex-col font-sans selection:bg-[#383838] selection:text-white">
      {/* Top Developer Navigation Bar */}
      <header className="border-b border-[#383838] bg-[#171717] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Left: Brand + Developer Status */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onReturnToPublic}
              className="flex items-center space-x-2 text-left group transition-opacity hover:opacity-90 focus:outline-none"
              title="Return to Public Game"
            >
              <div className="w-7 h-7 rounded-lg bg-[#2f2f2f] border border-[#424242] flex items-center justify-center text-[#10a37f] font-semibold text-xs tracking-wide">
                AK
              </div>
              <span className="font-semibold text-sm tracking-tight text-[#ececec]">
                Akinator
              </span>
            </button>

            <span className="text-[#565656]">/</span>

            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-[#2f2f2f] border border-[#383838]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10a37f] animate-pulse"></span>
              <span className="text-xs font-mono font-medium text-[#10a37f]">
                Developer Console
              </span>
            </div>
          </div>

          {/* Center: Developer Tabs */}
          <nav className="flex items-center space-x-1 bg-[#262626] p-1 rounded-lg border border-[#383838]">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-[#2f2f2f] text-[#ececec] border border-[#424242]'
                  : 'text-[#8e8e8e] hover:text-[#ececec]'
              }`}
            >
              <BarChart2 className={`w-3.5 h-3.5 ${activeTab === 'analytics' ? 'text-[#10a37f]' : 'text-[#8e8e8e]'}`} />
              <span>Analytics & Metrics</span>
            </button>

            <button
              onClick={() => setActiveTab('characters')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'characters'
                  ? 'bg-[#2f2f2f] text-[#ececec] border border-[#424242]'
                  : 'text-[#8e8e8e] hover:text-[#ececec]'
              }`}
            >
              <Users className={`w-3.5 h-3.5 ${activeTab === 'characters' ? 'text-[#10a37f]' : 'text-[#8e8e8e]'}`} />
              <span>Character Database</span>
            </button>
          </nav>

          {/* Right: Exit & Revoke Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onReturnToPublic}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#2f2f2f] hover:bg-[#383838] border border-[#424242] text-[#ececec] transition-colors"
              title="Return to the normal public game view"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#10a37f]" />
              <span className="hidden sm:inline">Back to Game</span>
            </button>

            <button
              onClick={onRevokeSession}
              className="p-1.5 text-[#8e8e8e] hover:text-rose-400 hover:bg-[#262626] rounded-lg transition-colors"
              title="Revoke session and lock developer access"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Secret Link Banner for Developer Bookmark */}
      <div className="border-b border-[#2f2f2f] bg-[#1a1a1a] py-2 px-4 text-xs font-mono">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[#8e8e8e]">
          <div className="flex items-center space-x-2 truncate">
            <Shield className="w-3.5 h-3.5 text-[#10a37f] shrink-0" />
            <span className="text-[#ececec]">Secret Developer URL:</span>
            <code className="text-[#10a37f] truncate">{secretUrl}</code>
          </div>

          <button
            onClick={copySecretLink}
            className="self-start sm:self-auto flex items-center space-x-1 px-2.5 py-1 rounded bg-[#262626] hover:bg-[#2f2f2f] border border-[#383838] text-[#ececec] text-[11px] shrink-0 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-[#10a37f]" />
                <span className="text-[#10a37f]">Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-[#8e8e8e]" />
                <span>Copy Secret Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 py-4">
        {activeTab === 'analytics' ? (
          <AnalyticsDashboard adminKey={adminKey} />
        ) : (
          <CharactersCatalog adminKey={adminKey} isAdmin={true} />
        )}
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-[#737373] border-t border-[#2f2f2f] bg-[#171717]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px]">
          <span>Akinator AI • Private Developer Administration & Analytics</span>
          <span className="text-[#565656]">Accessible only via verified secret path & passkey</span>
        </div>
      </footer>
    </div>
  );
}
