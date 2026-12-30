import { useState, type FormEvent } from 'react';
import { Lock, LogOut, Save, Shield } from 'lucide-react';
import { api } from '../lib/api';
import { usePageMeta } from '../lib/usePageMeta';
import type { AdminStats } from '../shared/types';

export default function AdminPage() {
  usePageMeta('Admin Console', 'Protected Cinedeon administration settings.');

  const [passcode, setPasscode] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [minRating, setMinRating] = useState('8.0');
  const [minVotes, setMinVotes] = useState('5000');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const login = await api.adminLogin(passcode);
      const loaded = await api.getAdminStats(login.token);
      setToken(login.token);
      setStats(loaded);
      setMinRating(String(loaded.config.minRating));
      setMinVotes(String(loaded.config.minVoteCount));
      setPasscode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setStatusMsg(null);
    setBusy(true);
    try {
      const res = await api.updateAdminConfig(token, {
        minRating: Number(minRating),
        minVoteCount: Number(minVotes),
      });
      const refreshed = await api.getAdminStats(token);
      setStats(refreshed);
      setMinRating(String(res.config.minRating));
      setMinVotes(String(res.config.minVoteCount));
      setStatusMsg('Discovery thresholds updated and API cache cleared.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setStats(null);
    setStatusMsg(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <div className="mb-10 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.22em] uppercase text-[#E8C77E] font-medium mb-3">
            Protected Extension
          </p>
          <h1 className="font-display text-4xl text-[#F5F3EC]">Admin Console</h1>
          <p className="mt-2 text-sm text-[#A7B2AE]">
            Configure global rating and vote-count eligibility thresholds across the discovery API.
          </p>
        </div>
        {token && (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs rounded-sm border border-[#F5F3EC]/15 text-[#A7B2AE] hover:text-[#F5F3EC]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        )}
      </div>

      {!token || !stats ? (
        <form
          onSubmit={handleLogin}
          className="max-w-md p-7 rounded-sm bg-[#092A27] border border-[#D6AD55]/25 space-y-5"
        >
          <div className="flex items-center gap-2.5 text-[#E8C77E]">
            <Lock className="w-5 h-5" />
            <h2 className="font-display text-xl text-[#F5F3EC]">Administrator Access</h2>
          </div>
          <p className="text-xs text-[#A7B2AE] leading-relaxed">
            Enter your server-configured <code className="text-[#E8C77E]">ADMIN_PASSCODE</code>{' '}
            to manage discovery thresholds.
          </p>
          {error && (
            <p className="p-3 rounded-sm bg-[#A83A36]/20 border border-[#A83A36]/50 text-xs text-[#F5F3EC]">
              {error}
            </p>
          )}
          <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
            <span>Passcode</span>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="px-4 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/30 text-[#F5F3EC] focus:outline-none focus:border-[#D6AD55]"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 px-5 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors disabled:opacity-60"
          >
            {busy ? 'Verifying...' : 'Unlock Console'}
          </button>
        </form>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10">
              <p className="text-xs text-[#A7B2AE]">Countries</p>
              <p className="mt-1 font-display text-3xl text-[#F5F3EC] tabular-nums">{stats.totalCountries}</p>
            </div>
            <div className="p-5 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10">
              <p className="text-xs text-[#A7B2AE]">Curated Films</p>
              <p className="mt-1 font-display text-3xl text-[#F5F3EC] tabular-nums">{stats.totalMovies}</p>
            </div>
            <div className="p-5 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10">
              <p className="text-xs text-[#A7B2AE]">Languages</p>
              <p className="mt-1 font-display text-3xl text-[#F5F3EC] tabular-nums">{stats.totalLanguages}</p>
            </div>
            <div className="p-5 rounded-sm bg-[#092A27] border border-[#F5F3EC]/10">
              <p className="text-xs text-[#A7B2AE]">Avg Rating</p>
              <p className="mt-1 font-display text-3xl text-[#E8C77E] tabular-nums">{stats.averageRating}</p>
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="p-6 sm:p-8 rounded-sm bg-[#092A27] border border-[#D6AD55]/25 space-y-5"
          >
            <div className="flex items-center gap-2 text-[#E8C77E]">
              <Shield className="w-5 h-5" />
              <h2 className="font-display text-2xl text-[#F5F3EC]">Configurable Discovery Rules</h2>
            </div>

            {error && (
              <p className="p-3 rounded-sm bg-[#A83A36]/20 border border-[#A83A36]/50 text-xs text-[#F5F3EC]">
                {error}
              </p>
            )}
            {statusMsg && (
              <p className="p-3 rounded-sm bg-[#063B35] border border-[#D6AD55]/45 text-xs text-[#E8C77E]">
                {statusMsg}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
                <span>Default Minimum Rating (5.0–9.5)</span>
                <input
                  type="number"
                  step="0.1"
                  min="5.0"
                  max="9.5"
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  className="px-4 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/30 text-[#F5F3EC] tabular-nums focus:outline-none focus:border-[#D6AD55]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs text-[#A7B2AE]">
                <span>Minimum Vote Count</span>
                <input
                  type="number"
                  step="500"
                  min="0"
                  max="5000000"
                  value={minVotes}
                  onChange={(e) => setMinVotes(e.target.value)}
                  className="px-4 py-2.5 text-sm rounded-sm bg-[#071A19] border border-[#D6AD55]/30 text-[#F5F3EC] tabular-nums focus:outline-none focus:border-[#D6AD55]"
                />
              </label>
            </div>

            <div className="text-xs text-[#A7B2AE] pt-2">
              Data mode: <strong className="text-[#F5F3EC]">{stats.dataMode === 'live' ? 'Live TMDB API' : 'Curated Demonstration Mode'}</strong>
              <span aria-hidden="true"> &middot; </span>
              Contact submissions: <span className="tabular-nums">{stats.contactSubmissions}</span>
              <span aria-hidden="true"> &middot; </span>
              Cached entries: <span className="tabular-nums">{stats.cacheEntries}</span>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-sm bg-[#D6AD55] text-[#071A19] text-sm font-semibold hover:bg-[#E8C77E] transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              Save Thresholds
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
