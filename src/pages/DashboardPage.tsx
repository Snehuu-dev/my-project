import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Flame,
  Gamepad2,
  Home,
  Layers,
  Play,
  ShieldCheck,
  Star,
  Swords,
  Trophy,
} from 'lucide-react';
import { CHAPTER_COURSES, computeLevelFromXp } from '../data/curriculum.ts';
import { LANGUAGE_TRACKS, PRACTICE_LANGUAGE_ORDER } from '../data/languagePractice.ts';
import { useApp } from '../context/AppContext.tsx';
import { playPopSound } from '../utils/gameSound.ts';

export function DashboardPage() {
  const { user, navigate, claimQuest, loginDemo } = useApp();

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center space-y-6">
        <div className="glass-panel rounded-3xl p-10 space-y-5 border-[#00D4FF]/35">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00D4FF]/15 text-[#00D4FF]">
            <Gamepad2 className="h-7 w-7" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white">
            Your Player Command Center &amp; Star Dossier
          </h1>
          <p className="text-sm leading-relaxed text-purple-100/85">
            Launch the instant 1-Click Demo Explorer or create a free account to save your Golden Stars, track your Job-Readiness Score, claim daily quest rewards, and unlock portfolio badges.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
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
              className="arcade-btn-primary rounded-xl px-6 py-3 text-sm font-bold text-white cursor-pointer"
            >
              Launch 1-Click Demo Explorer
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="rounded-xl border border-[#00D4FF]/45 bg-[#00D4FF]/15 px-5 py-3 text-sm font-semibold text-white hover:bg-[#00D4FF]/25 cursor-pointer"
            >
              Create Free Account
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="rounded-xl border border-purple-300/30 px-5 py-3 text-sm font-medium text-purple-100 hover:border-[#00D4FF]/50 cursor-pointer"
            >
              Log In
            </button>
          </div>
        </div>
      </div>
    );
  }

  const allLessons = CHAPTER_COURSES.flatMap((c) => c.lessons);
  const completedSet = new Set(user.completedLessons);
  const nextLessonIdx = allLessons.findIndex((l) => !completedSet.has(l.id));
  const activeLevelNum = nextLessonIdx >= 0 ? nextLessonIdx + 1 : 1;
  const nextLesson = nextLessonIdx >= 0 ? allLessons[nextLessonIdx] : allLessons[0];
  const nextChapter =
    CHAPTER_COURSES.find((c) => c.slug === nextLesson.chapterSlug) || CHAPTER_COURSES[0];

  const levelInfo = computeLevelFromXp(user.xp);
  const totalStarsEarned = user.completedLessons.length * 2 + user.completedQuizzes.length;

  // Compute Job-Readiness Score & Verified Skill Matrix
  const jobReadinessScore = Math.min(
    100,
    Math.round(
      (user.completedLessons.length / Math.max(1, allLessons.length)) * 60 +
        Math.min(1, user.completedChallenges.length / 8) * 25 +
        Math.min(1, user.defeatedBosses.length / 5) * 15
    )
  );

  const skillMatrix = [
    {
      name: 'HTML5 & Accessibility',
      unlocked: user.completedLessons.some((id) => id.startsWith('html-') || id.startsWith('intro-')),
      stage: 'Levels 1–7',
    },
    {
      name: 'CSS Grid & Flexbox UI',
      unlocked: user.completedLessons.some((id) => id.startsWith('css-')),
      stage: 'Levels 8–11',
    },
    {
      name: 'JavaScript ES6+ & DOM',
      unlocked:
        user.completedLessons.some((id) => id.startsWith('js-')) ||
        user.completedChallenges.some((id) => id.startsWith('js-')),
      stage: 'Levels 12–15',
    },
    {
      name: 'REST APIs & Async/Await',
      unlocked: user.completedLessons.some((id) => id.startsWith('dev-')),
      stage: 'Levels 16–18',
    },
    {
      name: 'Full-Stack React, Node & SQL',
      unlocked:
        user.completedLessons.some((id) => id.startsWith('adv-')) ||
        user.completedChallenges.some((id) => id.startsWith('sql-') || id.startsWith('py-')),
      stage: 'Levels 19–20',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-8">
      {/* Welcome & Player Status Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-bold text-[#00D4FF]">
            Player Command Center · {levelInfo.rankTitle} · {user.skillLevel}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Welcome back, {user.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/paths')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-400/15 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-400/25 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            2D Level Map
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/30 bg-[#1B143B]/80 px-4 py-2 text-xs font-medium text-purple-100 hover:border-[#00D4FF]/60 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Home className="h-3.5 w-3.5 text-[#00D4FF]" />
            Adventure Hub
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="rounded-xl border border-purple-300/25 px-4 py-2 text-xs font-medium text-purple-100 hover:border-[#00D4FF]/50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Profile
          </button>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="rounded-xl border border-purple-300/25 px-4 py-2 text-xs font-medium text-purple-100 hover:border-[#00D4FF]/50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Game Settings
          </button>
        </div>
      </div>

      {/* 4-Column RPG & Job-Readiness Metrics Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-purple-200/75">
            <span>Golden Stars Collected</span>
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-amber-300 tabular-nums">
            ★ {totalStarsEarned} / {allLessons.length * 3}
          </div>
          <div className="mt-2 text-xs text-purple-200/75 tabular-nums">
            {user.completedLessons.length} of {allLessons.length} levels cleared
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border-[#00D4FF]/35">
          <div className="flex items-center justify-between text-xs text-purple-200/75">
            <span>Job-Readiness Score</span>
            <Briefcase className="h-4 w-4 text-[#00D4FF]" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#00D4FF] tabular-nums">
            {jobReadinessScore}%
          </div>
          <div className="mt-2 text-xs text-purple-200/75 tabular-nums">
            {user.completedChallenges.length} lab drills · {user.defeatedBosses.length} bosses cleared
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-purple-200/75">
            <span>Explorer Level &amp; XP</span>
            <Trophy className="h-4 w-4 text-[#C4B5FD]" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
            Level {levelInfo.level} ({user.xp} XP)
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#241A4B]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#00D4FF]"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-purple-200/75">
            <span>Gold Coins &amp; Streak</span>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
            {user.streakDays}d Streak · {user.coins} Coins
          </div>
          <div className="mt-2 text-xs text-purple-200/75">
            Play 1 level daily to grow your streak
          </div>
        </div>
      </div>

      {/* Active Level Launcher + AI Mentor Sriper */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-6 sm:p-7 lg:col-span-8 flex flex-col justify-between border-[#00D4FF]/35">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[3px] border-[#26180B] bg-gradient-to-b from-[#64D8FF] via-[#29B6F6] to-[#0288D1] font-display text-2xl font-extrabold text-[#3E2723] shadow-[0_4px_0_0_#014377] tabular-nums">
              {activeLevelNum}
            </div>
            <div>
              <p className="text-xs font-bold text-[#00D4FF]">
                Next Level on Trail · World 0{nextChapter.chapterNumber}: {nextChapter.worldName}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                Level {activeLevelNum}: {nextLesson.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-purple-100/85">
                {nextLesson.summary}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-purple-300/15 pt-5">
            <div className="text-xs text-purple-200/80 tabular-nums">
              Up to 3 Golden Stars (★ ★ ★) · +{nextLesson.xpReward} XP · +{nextLesson.coinReward} Coins
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/paths')}
                className="rounded-xl border border-purple-300/30 px-4 py-2.5 text-xs font-semibold text-purple-100 hover:border-[#00D4FF]/60 cursor-pointer"
              >
                View 2D Level Map
              </button>
              <button
                type="button"
                onClick={() => navigate(`/lesson/${nextLesson.id}`)}
                className="arcade-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Play Level {activeLevelNum} Now
              </button>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 lg:col-span-4 flex flex-col justify-between">
          <div className="flex items-start gap-4">
            <img
              src="/src/assets/images/mentor_nova_avatar_1795507648158.jpg"
              alt="Sriper AI Coding Mentor"
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-xl object-cover border border-[#00D4FF]/45 shrink-0"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Sriper AI Career Mentor
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-purple-100/80">
                Practice mock interview questions, get code reviews, or ask for Hinglish/English explanations tailored to {user.skillLevel}.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/mentor')}
              className="arcade-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5" />
              Ask Sriper
            </button>
            <button
              type="button"
              onClick={() => navigate('/practice')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300/30 px-3 py-2.5 text-xs font-semibold text-purple-100 hover:border-[#00D4FF]/60 cursor-pointer"
            >
              9-Lang Code Lab
            </button>
          </div>
        </div>
      </div>

      {/* Daily Quests + Job-Ready Skill Matrix & Overworld Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Daily Quests & Verified Resume Skills */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">Daily Bounty Quests</h2>
              <span className="text-xs text-[#00D4FF]">Bonus XP &amp; Coins</span>
            </div>

            <div className="space-y-3">
              {user.dailyQuests.map((quest) => {
                const ready = quest.progress >= quest.target && !quest.claimed;
                return (
                  <div
                    key={quest.id}
                    className="rounded-xl border border-purple-300/20 bg-[#150E33]/90 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-white">{quest.title}</div>
                        <div className="text-xs text-purple-200/75">{quest.description}</div>
                      </div>
                      <span className="text-xs font-bold text-[#00D4FF] tabular-nums shrink-0">
                        +{quest.xpReward} XP
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 h-1.5 overflow-hidden rounded-full bg-[#241A4B]">
                        <div
                          className="h-full rounded-full bg-[#00D4FF]"
                          style={{
                            width: `${Math.min(100, (quest.progress / quest.target) * 100)}%`,
                          }}
                        />
                      </div>
                      {quest.claimed ? (
                        <span className="text-xs font-semibold text-emerald-300">Claimed ✓</span>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => claimQuest(quest.id).catch(() => {})}
                          className="rounded-lg bg-emerald-400 px-3 py-1 text-xs font-extrabold text-[#090517] hover:bg-emerald-300 cursor-pointer"
                        >
                          Claim Bounty
                        </button>
                      ) : (
                        <span className="text-xs text-purple-200/75 tabular-nums">
                          {quest.progress}/{quest.target}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resume Skill Verification Matrix */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">
                Verified Developer Skills
              </h2>
              <span className="text-xs text-[#C4B5FD]">Resume Matrix</span>
            </div>
            <div className="space-y-2.5">
              {skillMatrix.map((sk) => (
                <div
                  key={sk.name}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                    sk.unlocked
                      ? 'border-emerald-400/40 bg-emerald-500/10 text-white'
                      : 'border-purple-300/15 bg-[#140D30] text-purple-200/75'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 font-semibold">
                    {sk.unlocked ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 text-purple-400/50" />
                    )}
                    {sk.name}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums">
                    {sk.unlocked ? 'VERIFIED ✓' : sk.stage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: World Campaign Progress & 9-Language Arena Status */}
        <div className="glass-panel rounded-2xl p-6 lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">
              Overworld Campaign Progress
            </h2>
            <button
              type="button"
              onClick={() => navigate('/paths')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D4FF] hover:text-cyan-200 cursor-pointer"
            >
              Open 2D Level Map
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {CHAPTER_COURSES.map((ch) => {
              const done = ch.lessons.filter((l) => completedSet.has(l.id)).length;
              const pct = Math.round((done / ch.lessons.length) * 100);
              return (
                <div key={ch.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => navigate(`/courses/${ch.slug}`)}
                      className="font-semibold text-white hover:text-[#00D4FF] cursor-pointer"
                    >
                      World 0{ch.chapterNumber}: {ch.worldName} ({ch.levelLabel})
                    </button>
                    <span className="text-purple-200/75 tabular-nums">
                      {done}/{ch.lessons.length} Levels ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#241A4B]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#00D4FF]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 9-Language Practice Lab Quick-Launch Grid */}
          <div className="border-t border-purple-300/15 pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">9-Language Interview Drill Labs</h3>
              <button
                type="button"
                onClick={() => navigate('/practice')}
                className="text-xs font-semibold text-[#00D4FF] hover:text-cyan-200 cursor-pointer"
              >
                All Labs →
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
              {PRACTICE_LANGUAGE_ORDER.map((langId) => {
                const track = LANGUAGE_TRACKS[langId];
                const solved = track.problems.filter((p) =>
                  user.completedChallenges.includes(p.id)
                ).length;
                return (
                  <button
                    key={langId}
                    type="button"
                    onClick={() => navigate(`/practice/${langId}`)}
                    className="rounded-xl border border-purple-300/20 bg-[#150E33] p-2.5 text-center hover:border-[#00D4FF] cursor-pointer"
                  >
                    <div className="font-display text-xs font-bold text-white truncate">
                      {track.name}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-[#00D4FF] tabular-nums">
                      {solved}/{track.problems.length} ★
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 border-t border-purple-300/15 pt-4">
            <button
              type="button"
              onClick={() => navigate('/story')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C084FC]/40 bg-[#C084FC]/10 px-3.5 py-2 text-xs font-semibold text-[#DDD6FE] hover:bg-[#C084FC]/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Swords className="h-3.5 w-3.5 text-[#C084FC]" />
              Boss Arena ({user.defeatedBosses.length}/5)
            </button>
            <button
              type="button"
              onClick={() => navigate('/challenges')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/25 px-3.5 py-2 text-xs font-medium text-purple-100 hover:border-[#00D4FF]/50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5 text-[#00D4FF]" />
              Coding Challenges
            </button>
            <button
              type="button"
              onClick={() => navigate('/achievements')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/25 px-3.5 py-2 text-xs font-medium text-purple-100 hover:border-[#00D4FF]/50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              Badge Vault ({user.unlockedBadges.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
