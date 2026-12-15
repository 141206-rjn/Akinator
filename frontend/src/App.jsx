import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import GameView from './components/GameView';
import DeveloperAnalyticsPage from './components/DeveloperAnalyticsPage';
import { checkHealth, verifyAdminPasskey } from './services/api';
import { ShieldAlert, ArrowLeft, Loader2 } from 'lucide-react';

export default function App() {
  const [view, setView] = useState('public'); // 'public' | 'developer-analytics' | 'unauthorized' | 'verifying'
  const [dbEngine, setDbEngine] = useState('loading');
  const [resetTrigger, setResetTrigger] = useState(0);
  const [adminKey, setAdminKey] = useState(null);
  const [authError, setAuthError] = useState(null);

  // Parse URL to detect secret developer path and embedded passkey
  const evaluateRoute = useCallback(async () => {
    if (typeof window === 'undefined') return;

    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    const searchParams = new URLSearchParams(window.location.search);

    // Also parse hash parameters if hash routing is used (e.g. #/secret-analytics?key=...)
    let hashParams = new URLSearchParams();
    if (window.location.hash.includes('?')) {
      hashParams = new URLSearchParams(window.location.hash.split('?')[1]);
    }

    // Check if the route is requesting secret developer analytics
    const isSecretRoute =
      path.includes('secret-analytics') ||
      path.includes('admin-analytics') ||
      path.includes('dev-analytics') ||
      path.includes('/analytics') ||
      path.includes('/developer') ||
      hash.includes('secret-analytics') ||
      hash.includes('admin-analytics') ||
      hash.includes('analytics');

    // Extract embedded passkey from query params
    const embeddedKey =
      searchParams.get('key') ||
      searchParams.get('pass') ||
      searchParams.get('admin_key') ||
      searchParams.get('token') ||
      hashParams.get('key') ||
      hashParams.get('pass') ||
      hashParams.get('admin_key');

    // If this is just the public game root and no dev params
    if (!isSecretRoute && !searchParams.has('admin_key') && !searchParams.has('dev')) {
      setView('public');
      return;
    }

    // Secret route detected: verify developer credentials
    setView('verifying');
    setAuthError(null);

    const keyToValidate = embeddedKey || sessionStorage.getItem('akinator_admin_key');

    if (!keyToValidate) {
      setAuthError('Missing embedded administrator passkey in URL. Access to analytics is restricted.');
      setView('unauthorized');
      return;
    }

    try {
      await verifyAdminPasskey(keyToValidate);
      sessionStorage.setItem('akinator_admin_key', keyToValidate);
      setAdminKey(keyToValidate);
      setView('developer-analytics');
    } catch (err) {
      sessionStorage.removeItem('akinator_admin_key');
      setAdminKey(null);
      setAuthError(err.message || 'Invalid administrator passkey provided in URL.');
      setView('unauthorized');
    }
  }, []);

  useEffect(() => {
    evaluateRoute();

    window.addEventListener('popstate', evaluateRoute);
    window.addEventListener('hashchange', evaluateRoute);

    return () => {
      window.removeEventListener('popstate', evaluateRoute);
      window.removeEventListener('hashchange', evaluateRoute);
    };
  }, [evaluateRoute]);

  // Backend Health Ping
  useEffect(() => {
    let mounted = true;
    function ping() {
      checkHealth()
        .then((data) => {
          if (mounted) setDbEngine(data.dbEngine || 'active');
        })
        .catch(() => {
          if (mounted) setDbEngine('offline');
        });
    }

    ping();
    const interval = setInterval(ping, 4000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  function handleGoHome() {
    if (view === 'developer-analytics' || view === 'unauthorized') {
      window.history.pushState({}, '', '/');
      setView('public');
    }
    setResetTrigger((prev) => prev + 1);
  }

  function handleReturnToPublic() {
    window.history.pushState({}, '', '/');
    setView('public');
    setResetTrigger((prev) => prev + 1);
  }

  function handleRevokeSession() {
    sessionStorage.removeItem('akinator_admin_key');
    setAdminKey(null);
    window.history.pushState({}, '', '/');
    setView('public');
  }

  // 1. Verifying Credentials Screen
  if (view === 'verifying') {
    return (
      <div className="min-h-screen bg-[#212121] text-[#ececec] flex flex-col items-center justify-center p-4 font-mono text-xs">
        <div className="bg-[#171717] border border-[#383838] rounded-xl p-8 max-w-sm w-full text-center space-y-4">
          <Loader2 className="w-6 h-6 text-[#10a37f] animate-spin mx-auto" />
          <div className="space-y-1">
            <h2 className="text-sm font-sans font-medium text-[#ececec]">Verifying Developer Credentials</h2>
            <p className="text-[#8e8e8e] text-[11px]">Validating embedded passkey with backend engine...</p>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthorized Screen (When someone visits the secret link without the valid pass)
  if (view === 'unauthorized') {
    return (
      <div className="min-h-screen bg-[#212121] text-[#ececec] flex flex-col items-center justify-center p-4 font-sans selection:bg-[#383838]">
        <div className="bg-[#171717] border border-[#383838] rounded-xl p-8 max-w-md w-full space-y-5 text-left shadow-none">
          <div className="flex items-center space-x-3 text-rose-400">
            <div className="w-10 h-10 rounded-lg bg-rose-950/40 border border-rose-900/60 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#ececec]">401 — Access Restricted</h2>
              <p className="text-xs text-[#8e8e8e]">Private Developer Route</p>
            </div>
          </div>

          <p className="text-xs text-[#b4b4b4] leading-relaxed">
            {authError || 'Analytics and knowledge base administration require an authorized secret link with an embedded passkey.'}
          </p>

          <div className="p-3 bg-[#262626] rounded-lg border border-[#383838] text-[11px] font-mono text-[#8e8e8e] space-y-1">
            <div>• Normal users cannot access this console</div>
            <div>• Format: <code className="text-[#10a37f]">/secret-analytics?key=&lt;ADMIN_PASS&gt;</code></div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleReturnToPublic}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-[#2f2f2f] hover:bg-[#383838] border border-[#424242] text-xs font-medium text-[#ececec] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#10a37f]" />
              <span>Return to Public Game</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Dedicated Developer Analytics Page (Protected by Secret Link + Embedded Passkey)
  if (view === 'developer-analytics') {
    return (
      <DeveloperAnalyticsPage
        adminKey={adminKey}
        onReturnToPublic={handleReturnToPublic}
        onRevokeSession={handleRevokeSession}
      />
    );
  }

  // 4. Standard Public Game View (Clean, minimalist, zero developer traces or lock icons)
  return (
    <div className="min-h-screen bg-[#212121] text-[#ececec] flex flex-col font-sans selection:bg-[#383838] selection:text-white">
      {/* Public Navbar: Only contains the clickable Akinator logo */}
      <Navbar onGoHome={handleGoHome} />

      {/* Backend Offline Banner (Only shown if server is down) */}
      {dbEngine === 'offline' && (
        <div className="bg-rose-950/40 border-b border-rose-900/60 px-4 py-2 text-xs text-rose-300 text-center font-mono flex items-center justify-center gap-2">
          <span>Backend not reachable at http://localhost:5001. Ensure server is running.</span>
        </div>
      )}

      {/* Main Game Interface */}
      <main className="flex-1 flex flex-col justify-center">
        <GameView resetTrigger={resetTrigger} onGameFinished={() => {}} />
      </main>

      {/* Minimalist ChatGPT Style Footer */}
      <footer className="py-4 text-center text-xs text-[#737373] border-t border-[#2f2f2f] bg-[#171717]">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px]">
          <span>Akinator AI • Character Deduction Engine</span>
          <span className="text-[#565656]">Deductive decision tree inference</span>
        </div>
      </footer>
    </div>
  );
}
