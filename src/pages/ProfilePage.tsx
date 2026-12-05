import { Award, CheckCircle2, Flame } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ACHIEVEMENTS_CATALOG, CHAPTER_COURSES, computeLevelFromXp } from '../data/curriculum.ts';
import { useApp } from '../context/AppContext.tsx';
import type { SkillLevel } from '../types/index.ts';

const LEVELS: SkillLevel[] = [
  'Absolute Beginner',
  'Web Designer',
  'JavaScript Explorer',
  'Developer',
  'Advanced Developer',
];

export function ProfilePage() {
  const { user, navigate, updateProfile } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(
    user?.skillLevel || 'Absolute Beginner'
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setBio(user.bio);
      setSkillLevel(user.skillLevel);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <div className="glass-panel rounded-3xl p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-white">Explorer Profile</h1>
          <p className="text-sm text-purple-100/80">
            Log in or create an account to customize your explorer profile and showcase earned badges.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            Log In
          </button>
        </div>
      </div>
    );
  }

  const levelInfo = computeLevelFromXp(user.xp);
  const earnedBadges = ACHIEVEMENTS_CATALOG.filter((b) =>
    user.unlockedBadges.includes(b.id)
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    setError(null);
    try {
      await updateProfile({ name, bio, skillLevel });
      setSavedNotice('Profile updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 space-y-8">
      {/* Header Card */}
      <div className="glass-panel rounded-3xl p-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <img
            src={user.avatar}
            alt={user.name}
            referrerPolicy="no-referrer"
            className="h-20 w-20 rounded-2xl object-cover border border-[#00D4FF]/50"
          />
          <div>
            <p className="text-xs font-semibold text-[#00D4FF]">
              Level {levelInfo.level} · {levelInfo.rankTitle}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">{user.name}</h1>
            <p className="mt-1 text-sm text-purple-100/85">{user.bio}</p>
          </div>
        </div>

        <div className="flex gap-6 text-xs tabular-nums">
          <div>
            <div className="text-purple-200/70">Total XP</div>
            <div className="mt-0.5 font-display text-xl font-bold text-white">{user.xp}</div>
          </div>
          <div>
            <div className="text-purple-200/70">Coins</div>
            <div className="mt-0.5 font-display text-xl font-bold text-amber-300">{user.coins}</div>
          </div>
          <div>
            <div className="text-purple-200/70">Streak</div>
            <div className="mt-0.5 font-display text-xl font-bold text-[#DDD6FE] inline-flex items-center gap-1">
              <Flame className="h-4 w-4 text-[#00D4FF]" />
              {user.streakDays}d
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Edit Profile Form */}
        <form
          onSubmit={handleSave}
          className="glass-panel rounded-2xl p-6 space-y-4 lg:col-span-6"
        >
          <h2 className="font-display text-lg font-semibold text-white">Edit Explorer Details</h2>

          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-purple-100/85">
              Display Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-level" className="block text-xs font-medium text-purple-100/85">
              Adaptive AI Mentor Level
            </label>
            <select
              id="prof-level"
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-medium text-purple-100/85">
              Bio
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          {savedNotice && (
            <div className="text-xs font-medium text-emerald-300">{savedNotice}</div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Badges & Completed Worlds */}
        <div className="glass-panel rounded-2xl p-6 space-y-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Earned Badges</h2>
            <button
              type="button"
              onClick={() => navigate('/achievements')}
              className="text-xs font-semibold text-[#00D4FF] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          {earnedBadges.length === 0 ? (
            <p className="text-xs text-purple-200/75">
              No badges earned yet. Complete your first lesson or defeat a story boss to unlock badges.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {earnedBadges.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center gap-2.5 rounded-xl border border-[#00D4FF]/35 bg-[#00D4FF]/10 px-3.5 py-2.5"
                >
                  <Award className="h-4 w-4 shrink-0 text-[#00D4FF]" />
                  <div>
                    <div className="text-xs font-semibold text-white">{b.title}</div>
                    <div className="text-[11px] text-purple-100/80">+{b.xpBonus} XP</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-purple-300/20 pt-4">
            <h3 className="text-sm font-semibold text-white">World Mastery Summary</h3>
            <ul className="mt-2.5 space-y-2 text-xs text-purple-100/85">
              {CHAPTER_COURSES.map((c) => {
                const done = c.lessons.filter((l) => user.completedLessons.includes(l.id)).length;
                return (
                  <li key={c.id} className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          done === c.lessons.length ? 'text-emerald-400' : 'text-purple-400/40'
                        }`}
                      />
                      {c.worldName}
                    </span>
                    <span className="tabular-nums text-purple-200/70">
                      {done}/{c.lessons.length}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
