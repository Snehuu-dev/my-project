import { LogOut, Settings2, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { isGameSoundEnabled, playPopSound, setGameSoundEnabled } from '../utils/gameSound.ts';

export function SettingsPage() {
  const { user, navigate, updateProfile, logout } = useApp();

  const [fontSize, setFontSize] = useState(user?.preferences.editorFontSize || 14);
  const [tabSize, setTabSize] = useState<2 | 4>(user?.preferences.tabSize || 2);
  const [adaptiveHints, setAdaptiveHints] = useState(
    user?.preferences.adaptiveHints ?? true
  );
  const [soundEffects, setSoundEffects] = useState(isGameSoundEnabled());
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.preferences) {
      setFontSize(user.preferences.editorFontSize);
      setTabSize(user.preferences.tabSize);
      setAdaptiveHints(user.preferences.adaptiveHints);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <div className="glass-panel rounded-3xl p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-white">Game &amp; Editor Settings</h1>
          <p className="text-sm text-purple-100/80">
            Log in or launch the Demo Explorer to customize your coding workspace and sound preferences.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="arcade-btn-primary rounded-xl px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            Log In
          </button>
        </div>
      </div>
    );
  }

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    setNotice(null);
    setError(null);
    try {
      setGameSoundEnabled(soundEffects);
      if (soundEffects) playPopSound();
      await updateProfile({
        preferences: {
          editorFontSize: fontSize,
          tabSize,
          adaptiveHints,
          soundEffects,
        },
      });
      setNotice('Game and editor settings saved!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save preferences.');
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            Game &amp; Workspace Settings
          </h1>
          <p className="mt-1 text-sm text-purple-100/80">
            Customize your code editor defaults, sound effects, and adaptive game hints.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-xl border border-purple-300/30 px-4 py-2 text-xs font-medium text-purple-100 hover:border-rose-400/60 hover:text-rose-200 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Log Out
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Editor & Learning Preferences */}
      <form onSubmit={handleSavePrefs} className="glass-panel rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-2.5 border-b border-purple-300/20 pb-4">
          <Settings2 className="h-5 w-5 text-[#00D4FF]" />
          <h2 className="font-display text-lg font-bold text-white">
            Editor, Audio &amp; Hint Preferences
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pref-font" className="block text-xs font-medium text-purple-100/85">
              Code Editor Font Size: <span className="tabular-nums text-white">{fontSize}px</span>
            </label>
            <input
              id="pref-font"
              type="range"
              min={12}
              max={18}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="mt-2 w-full accent-[#00D4FF]"
            />
          </div>

          <div>
            <label htmlFor="pref-tab" className="block text-xs font-medium text-purple-100/85">
              Indentation Tab Size
            </label>
            <select
              id="pref-tab"
              value={tabSize}
              onChange={(e) => setTabSize(Number(e.target.value) as 2 | 4)}
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-3 py-2 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            >
              <option value={2}>2 Spaces</option>
              <option value={4}>4 Spaces</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-2.5 text-sm text-purple-100 cursor-pointer">
            <input
              type="checkbox"
              checked={soundEffects}
              onChange={(e) => setSoundEffects(e.target.checked)}
              className="h-4 w-4 rounded border-purple-300/40 bg-[#1B143B] text-[#00D4FF]"
            />
            <Volume2 className="h-4 w-4 text-[#00D4FF]" />
            <span>Enable arcade sound effects (level chimes, block snaps &amp; star fanfare)</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm text-purple-100 cursor-pointer">
            <input
              type="checkbox"
              checked={adaptiveHints}
              onChange={(e) => setAdaptiveHints(e.target.checked)}
              className="h-4 w-4 rounded border-purple-300/40 bg-[#1B143B] text-[#00D4FF]"
            />
            <span>Show adaptive progressive hints during levels and puzzles</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={savingPrefs}
          className="arcade-btn-primary rounded-xl px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
        >
          {savingPrefs ? 'Saving...' : 'Save Game Settings'}
        </button>
      </form>
    </div>
  );
}
