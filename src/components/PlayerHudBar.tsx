import { Briefcase, Coins, Flame, Gamepad2, Play, Sliders, Star, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { CHAPTER_COURSES, computeLevelFromXp } from '../data/curriculum.ts';
import { CAMPAIGN_LANGUAGES } from '../data/languageCampaigns.ts';
import {
  isGameSoundEnabled,
  playPopSound,
  setGameSoundEnabled,
} from '../utils/gameSound.ts';

export function PlayerHudBar() {
  const {
    user,
    route,
    navigate,
    loginDemo,
    selectedLanguage,
    selectedBiome,
    setSetupModalOpen,
  } = useApp();
  const [soundOn, setSoundOn] = useState(() => isGameSoundEnabled());

  // Keep the landing page header completely clean (single Navbar only)
  if (route === '/' || route === '/login' || route === '/signup') {
    return null;
  }

  const langProfile = CAMPAIGN_LANGUAGES[selectedLanguage];
  const allLessons = CHAPTER_COURSES.flatMap((c) => c.lessons);
  const completedCount = user?.completedLessons.length || 0;
  const quizCount = user?.completedQuizzes.length || 0;
  const challengeCount = user?.completedChallenges.length || 0;
  const bossCount = user?.defeatedBosses.length || 0;

  // Total stars earned across the 20 levels (up to 3 stars per level = 60 max)
  const starsEarned = completedCount * 2 + quizCount;

  const rawReadiness = user
    ? Math.min(
        100,
        Math.round(
          (completedCount / Math.max(1, allLessons.length)) * 60 +
            Math.min(1, challengeCount / 8) * 25 +
            Math.min(1, bossCount / 5) * 15
        )
      )
    : 15;

  const levelInfo = computeLevelFromXp(user?.xp || 120);
  const nextLessonIdx = allLessons.findIndex((l) => !user?.completedLessons.includes(l.id));
  const activeLevelNum = nextLessonIdx >= 0 ? nextLessonIdx + 1 : 1;
  const nextLesson = nextLessonIdx >= 0 ? allLessons[nextLessonIdx] : allLessons[0];

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setGameSoundEnabled(next);
    if (next) playPopSound();
  };

  return (
    <div className="border-b border-purple-300/15 bg-[#120C2C]/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-2.5 text-xs">
        {/* Left: Player Level, Rank & XP Progress Bar */}
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => {
              playPopSound();
              navigate(user ? '/dashboard' : '/paths');
            }}
            className="inline-flex items-center gap-2 text-left group cursor-pointer"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white/80 bg-gradient-to-b from-[#38BDF8] to-[#0284C7] font-display text-xs font-extrabold text-white shadow-sm">
              {levelInfo.level}
            </span>
            <div>
              <div className="font-display font-bold text-white group-hover:text-[#00D4FF] transition-colors">
                {user ? user.name : 'Player 1'} · {levelInfo.rankTitle}
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#24194A]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FACC15] to-[#00D4FF] transition-all duration-300"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] text-purple-200/75 tabular-nums">
                  {user ? user.xp : 120}/{levelInfo.nextLevelXp} XP
                </span>
              </div>
            </div>
          </button>

          {/* Gamified Stats: Stars, Streak, Coins, Job-Readiness */}
          <div className="hidden sm:flex items-center gap-3 text-purple-100/90 tabular-nums border-l border-purple-300/20 pl-4">
            <button
              type="button"
              onClick={() => {
                playPopSound();
                navigate('/paths');
              }}
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 cursor-pointer"
              title="Golden stars collected on the Level Map"
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <strong>{starsEarned}</strong>/{allLessons.length * 3} Stars
            </button>
            <span aria-hidden="true" className="text-purple-400/40">·</span>
            <span className="inline-flex items-center gap-1" title="Daily coding streak">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <strong>{user ? user.streakDays : 1}d</strong> Streak
            </span>
            <span aria-hidden="true" className="text-purple-400/40">·</span>
            <span className="inline-flex items-center gap-1" title="Quest coins earned">
              <Coins className="h-3.5 w-3.5 text-yellow-300" />
              <strong>{user ? user.coins : 40}</strong> Coins
            </span>
            <span aria-hidden="true" className="text-purple-400/40">·</span>
            <button
              type="button"
              onClick={() => {
                playPopSound();
                navigate('/paths');
              }}
              className="inline-flex items-center gap-1 text-[#00D4FF] hover:text-cyan-200 cursor-pointer"
              title="View your Career & Job-Readiness Skill Tree"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Job-Ready: <strong>{rawReadiness}%</strong>
            </button>
          </div>
        </div>

        {/* Right: Active Language & Map Customizer + Sound Toggle + Play Next Level */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playPopSound();
              setSetupModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-400/15 px-2.5 py-1.5 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 cursor-pointer"
            title="Switch coding language, 2D map biome & hero class"
          >
            <Sliders className="h-3.5 w-3.5 text-amber-300" />
            <span>{langProfile.name}</span>
            <span className="hidden md:inline text-amber-300/80 capitalize">
              · {selectedBiome} Map
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundOn ? 'Mute game sound effects' : 'Enable game sound effects'}
            title={soundOn ? 'Game Sound Effects: ON' : 'Game Sound Effects: MUTE'}
            className="inline-flex items-center gap-1 rounded-lg border border-purple-300/25 bg-[#1B1340] px-2.5 py-1.5 text-xs text-purple-100 hover:border-[#00D4FF] hover:text-white cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="h-3.5 w-3.5 text-[#00D4FF]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-purple-300/60" />
            )}
            <span className="hidden md:inline">{soundOn ? 'SFX On' : 'Muted'}</span>
          </button>

          {!user && (
            <button
              type="button"
              onClick={async () => {
                playPopSound();
                try {
                  await loginDemo();
                } catch {
                  navigate('/login');
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C4B5FD]/35 bg-[#23174E] px-3 py-1.5 text-xs font-semibold text-[#DDD6FE] hover:border-[#00D4FF] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gamepad2 className="h-3.5 w-3.5 text-[#00D4FF]" />
              1-Click Save Progress
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playPopSound();
              navigate(`/lesson/${nextLesson.id}`);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-gradient-to-r from-[#0284C7] to-[#00D4FF] px-3.5 py-1.5 text-xs font-extrabold text-[#071324] hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Play Level {activeLevelNum}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
