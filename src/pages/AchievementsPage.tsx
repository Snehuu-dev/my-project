import { Code, Compass, Crown, Flame, Lock, Shield, Sparkles, Trophy, Zap } from 'lucide-react';
import { useState } from 'react';
import { ACHIEVEMENTS_CATALOG, computeLevelFromXp } from '../data/curriculum.ts';
import { useApp } from '../context/AppContext.tsx';
import type { AchievementBadge } from '../types/index.ts';

const ICON_MAP: Record<AchievementBadge['iconName'], typeof Trophy> = {
  shield: Shield,
  flame: Flame,
  zap: Zap,
  crown: Crown,
  compass: Compass,
  code: Code,
  sparkles: Sparkles,
  trophy: Trophy,
};

export function AchievementsPage() {
  const { user, navigate } = useApp();
  const [filter, setFilter] = useState<'All' | AchievementBadge['category']>('All');

  const unlockedSet = new Set(user?.unlockedBadges || []);
  const unlockedCount = ACHIEVEMENTS_CATALOG.filter((b) => unlockedSet.has(b.id)).length;
  const levelStats = computeLevelFromXp(user?.xp || 0);

  const visible = ACHIEVEMENTS_CATALOG.filter(
    (b) => filter === 'All' || b.category === filter
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 space-y-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Achievements & Rewards Vault
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Unlock badges by completing lessons, defending worlds against Entropy Bosses, and keeping your daily coding streak alive.
          </p>
        </div>

        <div className="glass-panel flex items-center gap-6 rounded-2xl px-6 py-4 tabular-nums">
          <div>
            <div className="text-xs text-slate-400">Badges Earned</div>
            <div className="mt-0.5 font-display text-xl font-bold text-white">
              {unlockedCount} / {ACHIEVEMENTS_CATALOG.length}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <div className="text-xs text-slate-400">Current Rank</div>
            <div className="mt-0.5 font-display text-xl font-bold text-cyan-300">
              {levelStats.rankTitle}
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-purple-300/20 bg-[#1B143B]/80 p-1.5 w-fit">
        {(['All', 'Exploration', 'Story', 'Mastery', 'Streak'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === cat
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                : 'text-purple-100/80 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((badge) => {
          const unlocked = unlockedSet.has(badge.id);
          const Icon = ICON_MAP[badge.iconName];

          return (
            <div
              key={badge.id}
              className={`glass-panel flex flex-col justify-between rounded-2xl p-6 ${
                unlocked ? 'border-cyan-500/40' : 'opacity-75'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                      unlocked
                        ? 'border-[#00D4FF]/50 bg-[#00D4FF]/15 text-[#00D4FF]'
                        : 'border-purple-300/20 bg-[#150E33] text-purple-300/45'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-400 tabular-nums">
                    +{badge.xpBonus} XP
                  </span>
                </div>

                <h2 className="mt-4 font-display text-lg font-semibold text-white">
                  {badge.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {badge.description}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-800/80 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-400">{badge.requirementLabel}</span>
                {unlocked ? (
                  <span className="font-semibold text-emerald-300">Unlocked</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Lock className="h-3 w-3" />
                    Locked
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!user && (
        <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Save your achievements permanently
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              Sign in or start a 3-day free trial to earn and showcase badges on your profile.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            Create Account
          </button>
        </div>
      )}
    </div>
  );
}
