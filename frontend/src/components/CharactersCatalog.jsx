import React, { useState, useEffect } from 'react';
import { Search, Filter, Database, X, Eye, Users, Shield, Trash2, Key, Lock, Unlock, AlertTriangle } from 'lucide-react';
import { getCharacters, getCharacterProfile, verifyAdminPasskey, adminDeleteCharacter } from '../services/api';

export default function CharactersCatalog({ adminKey: propAdminKey, isAdmin: propIsAdmin }) {
  const [characters, setCharacters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  // Character Profile Modal (Relational Join View)
  const [selectedCharId, setSelectedCharId] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Administrator State
  const [adminKey, setAdminKey] = useState(
    () => propAdminKey || (typeof window !== 'undefined' ? sessionStorage.getItem('akinator_admin_key') || '' : '')
  );
  const [isAdmin, setIsAdmin] = useState(
    () => (propIsAdmin !== undefined ? propIsAdmin : (typeof window !== 'undefined' ? !!sessionStorage.getItem('akinator_admin_key') : false))
  );
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [adminError, setAdminError] = useState(null);
  const [adminActionStatus, setAdminActionStatus] = useState(null);

  // Delete Confirmation State
  const [charToDelete, setCharToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCharactersList();
  }, [selectedCategory]);

  async function fetchCharactersList() {
    setLoading(true);
    try {
      const data = await getCharacters(search, selectedCategory);
      setCharacters(data.characters || []);
      if (data.categories && categories.length === 0) {
        setCategories(['All', ...data.categories]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearchSubmit(e) {
    e.preventDefault();
    fetchCharactersList();
  }

  async function viewProfile(id) {
    setSelectedCharId(id);
    setProfileLoading(true);
    try {
      const profile = await getCharacterProfile(id);
      setProfileData(profile);
    } catch (err) {
      console.error(err);
    } finally {
      setProfileLoading(false);
    }
  }

  async function handleAdminLogin(e) {
    e.preventDefault();
    setAdminError(null);
    try {
      await verifyAdminPasskey(passkeyInput);
      setAdminKey(passkeyInput);
      setIsAdmin(true);
      sessionStorage.setItem('akinator_admin_key', passkeyInput);
      setShowAdminModal(false);
      setPasskeyInput('');
      setAdminActionStatus('Administrator access granted.');
      setTimeout(() => setAdminActionStatus(null), 3500);
    } catch (err) {
      setAdminError(err.message || 'Invalid administrator passkey');
    }
  }

  function handleAdminLogout() {
    setAdminKey('');
    setIsAdmin(false);
    sessionStorage.removeItem('akinator_admin_key');
    setAdminActionStatus('Administrator mode locked.');
    setTimeout(() => setAdminActionStatus(null), 3000);
  }

  async function confirmDeleteCharacter() {
    if (!charToDelete || !adminKey) return;
    setDeleting(true);
    try {
      const res = await adminDeleteCharacter(charToDelete.id, adminKey);
      setAdminActionStatus(res.message || `Deleted "${charToDelete.name}".`);
      setCharToDelete(null);
      await fetchCharactersList();
      setTimeout(() => setAdminActionStatus(null), 4000);
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-matte-800 pb-4">
        <div>
          <h1 className="text-xl font-medium text-matte-100 tracking-tight">
            Relational Knowledge Base Catalog
          </h1>
          <p className="text-xs text-matte-400 mt-0.5">
            Explore entities stored in the knowledge base. Inspect relational mappings and attributes.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="text-xs font-mono text-matte-400 bg-matte-850 px-3 py-1.5 rounded border border-matte-800">
            Total Characters: <span className="text-blue-400 font-semibold">{characters.length}</span>
          </div>

          {/* Administrator Mode Trigger */}
          {isAdmin ? (
            <button
              onClick={handleAdminLogout}
              className="flex items-center space-x-1.5 text-xs font-mono px-3 py-1.5 rounded bg-amber-950/40 text-amber-300 border border-amber-800/60 hover:bg-amber-900/40 transition-colors"
              title="Click to lock Admin Mode"
            >
              <Unlock className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Mode: ON</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAdminModal(true)}
              className="flex items-center space-x-1.5 text-xs font-mono px-3 py-1.5 rounded bg-matte-850 text-matte-400 border border-matte-800 hover:text-matte-200 hover:bg-matte-800 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Admin Action Notification Banner */}
      {adminActionStatus && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-900/60 rounded text-xs text-emerald-300 font-mono flex items-center justify-between">
          <span>{adminActionStatus}</span>
          <button onClick={() => setAdminActionStatus(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-matte-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search character name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-matte-900 border border-matte-800 rounded pl-9 pr-3 py-2 text-xs text-matte-100 placeholder-matte-500 focus:outline-none focus:border-blue-500"
          />
        </form>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
          {categories.slice(0, 6).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded text-xs font-mono whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white font-medium'
                  : 'bg-matte-900 text-matte-400 hover:text-matte-200 border border-matte-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Characters Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-matte-500 font-mono">
          Querying relational table...
        </div>
      ) : characters.length === 0 ? (
        <div className="py-12 text-center text-xs text-matte-500 font-mono">
          No characters match the query.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {characters.map((char) => (
            <div
              key={char.id}
              className={`bg-matte-900 border rounded-lg p-4 space-y-3 flex flex-col justify-between transition-colors ${
                isAdmin ? 'border-amber-900/40 hover:border-amber-700/60' : 'border-matte-800 hover:border-matte-700'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-medium text-matte-100 leading-tight">
                    {char.name}
                  </h3>
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-matte-850 text-matte-400 border border-matte-800 shrink-0">
                    {char.category}
                  </span>
                </div>
                <p className="text-xs text-matte-400 line-clamp-2 leading-relaxed">
                  {char.description}
                </p>
              </div>

              <div className="pt-2 border-t border-matte-800 flex items-center justify-between text-[11px] font-mono text-matte-500">
                <span>
                  Guessed: <strong className="text-matte-300">{char.times_guessed}</strong> / {char.times_played}
                </span>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => viewProfile(char.id)}
                    className="text-blue-400 hover:text-blue-300 flex items-center space-x-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect</span>
                  </button>

                  {/* Admin Delete Action Button */}
                  {isAdmin && (
                    <button
                      onClick={() => setCharToDelete(char)}
                      className="text-rose-400 hover:text-rose-300 flex items-center space-x-1 px-1.5 py-0.5 rounded bg-rose-950/40 border border-rose-900/60 transition-colors"
                      title="Admin: Permanently delete this character"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin Authentication Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-matte-900 border border-matte-750 rounded-lg max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-matte-800 pb-3">
              <div className="flex items-center space-x-2 text-sm font-medium text-matte-100">
                <Key className="w-4 h-4 text-amber-400" />
                <span>Administrator Verification</span>
              </div>
              <button
                onClick={() => { setShowAdminModal(false); setAdminError(null); }}
                className="text-matte-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-matte-400 leading-relaxed">
              Enter your Administrator Passkey to unlock selective deletion of database entities.
            </p>

            {adminError && (
              <div className="p-2.5 bg-rose-950/40 border border-rose-900/60 rounded text-xs text-rose-300 font-mono">
                {adminError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-3 font-mono text-xs">
              <input
                type="password"
                required
                placeholder="Enter ADMIN_KEY (e.g. admin123)"
                value={passkeyInput}
                onChange={(e) => setPasskeyInput(e.target.value)}
                className="w-full bg-matte-850 border border-matte-750 rounded px-3 py-2 text-matte-100 focus:outline-none focus:border-amber-500"
              />

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAdminModal(false); setAdminError(null); }}
                  className="px-3 py-1.5 rounded bg-matte-800 hover:bg-matte-750 text-matte-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-medium"
                >
                  Unlock Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {charToDelete && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-matte-900 border border-rose-900/60 rounded-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-center space-x-2 text-rose-400 text-sm font-semibold">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirm Entity Deletion</span>
            </div>

            <div className="space-y-2 text-xs text-matte-300">
              <p>
                Are you sure you want to permanently delete{' '}
                <strong className="text-white">"{charToDelete.name}"</strong>?
              </p>
              <div className="p-3 bg-matte-850 rounded border border-matte-800 font-mono text-[11px] text-matte-400 space-y-1">
                <div>• Character record will be removed from <code className="text-matte-200">characters</code></div>
                <div>• All associated answer mappings in <code className="text-matte-200">character_answers</code> will be cascade deleted</div>
                <div>• The deduction engine will reload in real-time</div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 text-xs font-mono">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setCharToDelete(null)}
                className="px-3 py-1.5 rounded bg-matte-800 hover:bg-matte-750 text-matte-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteCharacter}
                className="px-4 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-medium"
              >
                {deleting ? 'Deleting...' : 'Yes, Permanently Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Character Profile Modal (Relational Join View) */}
      {selectedCharId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-matte-900 border border-matte-750 rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-matte-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-matte-100">
                  Relational Attributes: {profileData?.character?.name || 'Loading...'}
                </h3>
                <span className="text-[11px] font-mono text-matte-500">
                  SELECT * FROM character_answers JOIN questions WHERE character_id = {selectedCharId}
                </span>
              </div>
              <button
                onClick={() => setSelectedCharId(null)}
                className="p-1 rounded text-matte-400 hover:text-matte-100 hover:bg-matte-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 font-mono text-xs">
              {profileLoading ? (
                <div className="py-8 text-center text-matte-400">Loading attribute mappings...</div>
              ) : !profileData ? (
                <div className="py-8 text-center text-matte-500">Failed to load profile.</div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-matte-850 p-3 rounded border border-matte-800 text-xs font-sans">
                    <p className="text-matte-300">{profileData.character.description}</p>
                    <div className="mt-2 text-[11px] font-mono text-matte-500">
                      Category: {profileData.character.category} • Total Deductions: {profileData.character.times_guessed}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono uppercase text-matte-400 block">
                      Answer Attribute Mappings ({profileData.attributes.length} Questions)
                    </span>
                    <div className="space-y-1.5">
                      {profileData.attributes.map((att) => {
                        const isYes = att.answer === 'yes';
                        const isNo = att.answer === 'no';
                        return (
                          <div
                            key={att.question_id}
                            className="p-2 rounded bg-matte-850 border border-matte-800 flex items-center justify-between text-xs"
                          >
                            <span className="text-matte-300 font-sans max-w-[75%]">
                              {att.question_text}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded uppercase font-mono text-[10px] ${
                                isYes
                                  ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
                                  : isNo
                                  ? 'bg-rose-950/60 text-rose-400 border border-rose-800/60'
                                  : 'bg-matte-800 text-matte-300'
                              }`}
                            >
                              {att.answer}
                            </span>
                          </div>
                        );
                      })}
                    </div>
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
