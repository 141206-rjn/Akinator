/**
 * API Service for Akinator Backend
 */

// Connect directly to backend at port 5001 (or via VITE_API_URL if configured)
const API_BASE = import.meta.env.VITE_API_URL || (
  typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5001/api'
    : '/api'
);

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('Failed to reach backend');
  return res.json();
}

export async function startGame() {
  const res = await fetch(`${API_BASE}/game/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  if (!res.ok) throw new Error('Failed to start game session');
  return res.json();
}

export async function submitAnswer(sessionId, questionId, answer) {
  const res = await fetch(`${API_BASE}/game/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, questionId, answer })
  });
  if (!res.ok) throw new Error('Failed to submit answer');
  return res.json();
}

export async function resolveGuess(sessionId, isCorrect) {
  const res = await fetch(`${API_BASE}/game/resolve-guess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, isCorrect })
  });
  if (!res.ok) throw new Error('Failed to resolve guess');
  return res.json();
}

export async function teachCharacter(payload) {
  const res = await fetch(`${API_BASE}/game/teach`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to teach character');
  return res.json();
}

export async function restartGame(sessionId) {
  const res = await fetch(`${API_BASE}/game/restart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId })
  });
  if (!res.ok) throw new Error('Failed to restart game');
  return res.json();
}

export async function getAnalyticsSummary() {
  const res = await fetch(`${API_BASE}/analytics/summary`);
  if (!res.ok) throw new Error('Failed to fetch analytics summary');
  return res.json();
}

export async function getSessionTrajectory(sessionId) {
  const res = await fetch(`${API_BASE}/analytics/session/${sessionId}`);
  if (!res.ok) throw new Error('Failed to fetch session trajectory');
  return res.json();
}

export async function getCharacters(search = '', category = 'All') {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category && category !== 'All') params.append('category', category);
  const res = await fetch(`${API_BASE}/characters?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch characters');
  return res.json();
}

export async function getQuestions() {
  const res = await fetch(`${API_BASE}/questions`);
  if (!res.ok) throw new Error('Failed to fetch questions');
  return res.json();
}

export async function getCharacterProfile(id) {
  const res = await fetch(`${API_BASE}/characters/${id}`);
  if (!res.ok) throw new Error('Failed to fetch character profile');
  return res.json();
}

export async function verifyAdminPasskey(adminKey) {
  const res = await fetch(`${API_BASE}/admin/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': adminKey
    }
  });
  if (!res.ok) throw new Error('Invalid administrator passkey');
  return res.json();
}

export async function adminDeleteCharacter(id, adminKey) {
  const res = await fetch(`${API_BASE}/admin/characters/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': adminKey
    }
  });
  if (!res.ok) throw new Error('Failed to delete character');
  return res.json();
}

export async function adminDeleteSession(sessionId, adminKey) {
  const res = await fetch(`${API_BASE}/admin/sessions/${sessionId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': adminKey
    }
  });
  if (!res.ok) throw new Error('Failed to delete session');
  return res.json();
}

export async function adminResetCharacterStats(id, adminKey) {
  const res = await fetch(`${API_BASE}/admin/characters/${id}/reset-stats`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': adminKey
    }
  });
  if (!res.ok) throw new Error('Failed to reset stats');
  return res.json();
}
