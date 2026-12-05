import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Code2,
  HelpCircle,
  Lightbulb,
  MessageCircle,
  Puzzle,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import { CodeCombatArena } from '../components/CodeCombatArena.tsx';
import { CodePuzzleGame } from '../components/CodePuzzleGame.tsx';
import { CodeSandbox } from '../components/CodeSandbox.tsx';
import { CHAPTER_COURSES } from '../data/curriculum.ts';
import { getLocalizedCourse } from '../data/languageCampaigns.ts';
import { useApp } from '../context/AppContext.tsx';
import {
  playGentleRetry,
  playPopSound,
  playStarChime,
  playVictoryFanfare,
} from '../utils/gameSound.ts';

function LevelHeaderStar({
  filled,
  position,
}: {
  filled: boolean;
  position: 'left' | 'center' | 'right';
}) {
  const transformClass =
    position === 'left'
      ? '-rotate-[18deg] translate-y-1 -mr-1'
      : position === 'center'
        ? '-translate-y-1 z-10 scale-110'
        : 'rotate-[18deg] translate-y-1 -ml-1';

  return (
    <div
      className={`inline-flex items-center justify-center transition-transform duration-200 ${transformClass}`}
    >
      <svg viewBox="0 0 36 36" className="h-6 w-6 drop-shadow" aria-hidden="true">
        <path
          d="M18 2.5L22.6 11.8L32.8 13.3L25.4 20.5L27.1 30.7L18 25.9L8.9 30.7L10.6 20.5L3.2 13.3L13.4 11.8L18 2.5Z"
          fill={filled ? '#FFFDF5' : '#4A3B2C'}
          stroke="#2A1A08"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M18 5.2L21.7 12.7L30 13.9L24 19.7L25.4 28L18 24.1L10.6 28L12 19.7L6 13.9L14.3 12.7L18 5.2Z"
          fill={filled ? '#FFC82C' : '#6E5A44'}
          stroke={filled ? '#E68A00' : '#3E2F20'}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function LessonPage({
  lessonId,
  initialStage = 1,
}: {
  lessonId: string;
  initialStage?: 1 | 2 | 3 | 4;
}) {
  const {
    navigate,
    user,
    completeLesson,
    completeQuiz,
    openMentorWithCode,
    selectedLanguage,
  } = useApp();

  const localizedChapters = CHAPTER_COURSES.map((c) =>
    getLocalizedCourse(c, selectedLanguage)
  );
  const allLessons = localizedChapters.flatMap((c) => c.lessons);
  const currentIdx = allLessons.findIndex((l) => l.id === lessonId);
  const safeIdx = currentIdx >= 0 ? currentIdx : 0;
  const globalLevelNumber = safeIdx + 1;
  const lesson = allLessons[safeIdx];
  const chapter = localizedChapters.find((c) => c.slug === lesson.chapterSlug)!;
  const nextLesson =
    safeIdx < allLessons.length - 1 ? allLessons[safeIdx + 1] : null;

  const [currentStage, setCurrentStage] = useState<1 | 2 | 3 | 4>(initialStage);
  const [heroMissionWon, setHeroMissionWon] = useState(false);
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);

  const isAlreadyDone = Boolean(user?.completedLessons.includes(lesson.id));
  const isQuizAlreadyDone = Boolean(user?.completedQuizzes.includes(lesson.id));
  const quizCorrect = selectedQuiz === lesson.quiz.correctIndex;

  // 3 Golden Stars per Level:
  // Star 1 ★: Stage 2 CodeCombat Mission OR Block Puzzle Solved
  // Star 2 ★: Stage 3 Live Web Code Verified
  // Star 3 ★: Stage 4 Tech Interview Boss Quiz Passed (+40 Bonus XP)
  const star1Earned = heroMissionWon || puzzleSolved || isAlreadyDone;
  const star2Earned = isAlreadyDone || Boolean(completionBanner);
  const star3Earned = isQuizAlreadyDone || (quizSubmitted && quizCorrect);
  const totalStars =
    (star1Earned ? 1 : 0) + (star2Earned ? 1 : 0) + (star3Earned ? 1 : 0);

  const handleCheckQuiz = async () => {
    setQuizSubmitted(true);
    if (selectedQuiz === lesson.quiz.correctIndex) {
      playStarChime();
      if (user && !isQuizAlreadyDone) {
        try {
          await completeQuiz(lesson.id);
        } catch {
          // non-blocking
        }
      }
    } else {
      playGentleRetry();
    }
  };

  const handleLessonSuccess = async () => {
    playVictoryFanfare();
    if (!user) {
      setCompletionBanner(
        `Level ${globalLevelNumber} Cleared! Click "1-Click Save Progress" in the top HUD bar to save your Golden Stars and +${lesson.xpReward} XP!`
      );
      return;
    }
    const bossBadgeMap: Record<string, string> = {
      'intro-boss': 'badge-first-spark',
      'html-boss': 'badge-citadel-savior',
      'css-boss': 'badge-prism-weaver',
      'js-boss': 'badge-reactor-commander',
      'dev-boss': 'badge-async-navigator',
      'adv-boss': 'badge-universe-architect',
    };
    await completeLesson({
      lessonId: lesson.id,
      xpReward: lesson.xpReward,
      coinReward: lesson.coinReward,
      isBoss: lesson.type === 'boss',
      badgeId: bossBadgeMap[lesson.id],
      quizPassed: quizSubmitted && quizCorrect,
    });
    setCompletionBanner(
      isAlreadyDone
        ? `Level ${globalLevelNumber} re-verified! Your ${totalStars}/3 Golden Stars are synced.`
        : `Level ${globalLevelNumber} Victory! Earned +${lesson.xpReward} XP and +${lesson.coinReward} Gold Coins.`
    );
  };

  const STAGES = [
    {
      num: 1 as const,
      label: 'Stage 1: Briefing',
      sub: 'Story & Concept Analogy',
      icon: BookOpen,
      done: currentStage > 1 || isAlreadyDone,
    },
    {
      num: 2 as const,
      label: 'Stage 2: CodeCombat ★',
      sub: 'Hero Battle Mission',
      icon: Swords,
      done: star1Earned,
    },
    {
      num: 3 as const,
      label: 'Stage 3: Web Studio ★',
      sub: 'Block Puzzle & Live App',
      icon: Code2,
      done: star2Earned,
    },
    {
      num: 4 as const,
      label: 'Stage 4: Boss Quiz ★',
      sub: '+40 XP Interview Check',
      icon: HelpCircle,
      done: star3Earned,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      {/* Top Breadcrumb & 3D Level Pad + Arched Stars Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-purple-200/80">
          <button
            type="button"
            onClick={() => {
              playPopSound();
              navigate(`/courses/${chapter.slug}`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/30 bg-[#1B1340] px-3 py-1.5 font-semibold text-white hover:border-[#00D4FF] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#00D4FF]" />
            Chapter {chapter.chapterNumber}: {chapter.worldName}
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => {
              playPopSound();
              navigate('/paths');
            }}
            className="text-purple-200 hover:text-cyan-300 cursor-pointer"
          >
            2D Campaign Map
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-bold text-white">
            Level {globalLevelNumber}: {lesson.title}
          </span>
        </div>

        {/* 3D Circular Level Node + 3 Arched Stars Badge */}
        <div className="flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-[#181138] px-4 py-2">
          <div className="flex flex-col items-center">
            <div className="flex items-end justify-center -mb-1.5">
              <LevelHeaderStar filled={star1Earned} position="left" />
              <LevelHeaderStar filled={star2Earned} position="center" />
              <LevelHeaderStar filled={star3Earned} position="right" />
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#26180B] bg-gradient-to-b from-[#64D8FF] via-[#29B6F6] to-[#0288D1] font-display text-lg font-extrabold text-[#3E2723] shadow-[0_3px_0_0_#014377] tabular-nums">
              {globalLevelNumber}
            </div>
          </div>
          <div className="text-xs">
            <div className="font-display font-extrabold text-amber-300 tabular-nums">
              {totalStars} / 3 Golden Stars
            </div>
            <div className="text-purple-200/80 tabular-nums">
              +{lesson.xpReward} XP · +{lesson.coinReward} Coins
            </div>
          </div>
        </div>
      </div>

      {/* Organized 4-Stage Stepper Bar (Only 1 Stage Shown on Screen at a Time) */}
      <div
        role="tablist"
        aria-label="Level stages"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {STAGES.map((st) => {
          const Icon = st.icon;
          const active = currentStage === st.num;
          return (
            <button
              key={st.num}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => {
                playPopSound();
                setCurrentStage(st.num);
              }}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-amber-300 bg-gradient-to-r from-[#2A1B54] via-[#1C2A52] to-[#132F4C] text-white shadow-[0_8px_24px_rgba(0,212,255,0.22)] -translate-y-0.5'
                  : st.done
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100 hover:border-emerald-400/60'
                    : 'border-purple-300/20 bg-[#140E30]/90 text-purple-200 hover:border-cyan-400/45'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-xs font-black ${
                    active
                      ? 'bg-amber-400 text-slate-950'
                      : st.done
                        ? 'bg-emerald-500/25 text-emerald-300'
                        : 'bg-purple-900/60 text-purple-200'
                  }`}
                >
                  {st.done ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-extrabold text-white">
                    {st.label}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-80">{st.sub}</div>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-amber-300">
                {st.num}/4
              </span>
            </button>
          );
        })}
      </div>

      {/* Celebratory Level Completion Banner */}
      {completionBanner && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-emerald-500/25 via-[#152D44] to-[#1D1446] px-6 py-4 text-sm text-emerald-100 shadow-xl">
          <div className="flex items-center gap-3">
            <Trophy className="h-7 w-7 text-amber-300 shrink-0" />
            <div>
              <div className="font-display text-base font-extrabold text-white">
                {completionBanner}
              </div>
              <div className="text-xs text-emerald-200/90">
                {!star3Earned
                  ? 'Bonus Star Available: Head to Stage 4 (Boss Quiz) to collect your 3rd Golden Star!'
                  : `All 3 Golden Stars (★ ★ ★) collected for Level ${globalLevelNumber}!`}
              </div>
            </div>
          </div>
          {nextLesson && (
            <button
              type="button"
              onClick={() => {
                playPopSound();
                navigate(`/lesson/${nextLesson.id}/stage/1`);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFE082] px-5 py-2.5 text-xs font-extrabold text-[#26180B] shadow-[0_4px_0_0_#B28900] hover:brightness-105 cursor-pointer"
            >
              Play Level {globalLevelNumber + 1} Next
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* =====================================================================
          STAGE 1: LESSON BRIEFING, STORY INTRO & ZERO-JARGON ANALOGY
         ===================================================================== */}
      {currentStage === 1 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            {lesson.storyIntro && (
              <div className="glass-panel rounded-2xl p-6 space-y-2 border-[#C4B5FD]/35">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
                  <MessageCircle className="h-4 w-4" />
                  <span>Chapter {chapter.chapterNumber} Story Transmission</span>
                </div>
                <p className="text-sm leading-relaxed text-purple-100/95">
                  {lesson.storyIntro}
                </p>
              </div>
            )}

            <div className="glass-panel rounded-3xl p-7 space-y-6">
              <div>
                <div className="text-xs font-bold text-[#00D4FF]">
                  <span>Chapter {chapter.chapterNumber}: {chapter.worldName}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>Level {globalLevelNumber} of {allLessons.length}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="tabular-nums">{lesson.durationMinutes} min</span>
                </div>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-white">
                  {lesson.title}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-purple-100/85">
                  {lesson.summary}
                </p>
              </div>

              {/* Real-Life Analogy Card */}
              <div className="rounded-2xl border border-[#00D4FF]/35 bg-[#120C2E] p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#00D4FF]">
                  <BookOpen className="h-4 w-4" />
                  <span>Zero-Jargon Real-Life Analogy</span>
                </div>
                <p className="text-sm leading-relaxed text-purple-100/95">
                  {lesson.analogy}
                </p>
              </div>

              {/* Job-Readiness Takeaway */}
              <div className="rounded-2xl border border-[#C4B5FD]/35 bg-[#171038] p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#C4B5FD]">
                  <Briefcase className="h-4 w-4" />
                  <span>Why Employers Care About This Skill</span>
                </div>
                <p className="text-xs leading-relaxed text-purple-100/90">
                  Real engineering teams test{' '}
                  <strong className="text-white">{lesson.concepts.join(', ')}</strong> in{' '}
                  <strong className="text-[#00D4FF]">{chapter.levelLabel}</strong>{' '}
                  interviews and daily production pull requests.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="glass-panel rounded-3xl p-6 space-y-5 border border-amber-400/35">
              <div className="flex items-center gap-3">
                <img
                  src="/src/assets/images/creature_stage_guide_1795507649201.jpg"
                  alt="Pip Companion"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-2xl object-cover border border-[#00D4FF]/45 shrink-0"
                />
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    Stage 1 Mission Plan
                  </div>
                  <h2 className="font-display text-lg font-bold text-white">
                    What You Will Do in Level {globalLevelNumber}
                  </h2>
                </div>
              </div>

              <ol className="space-y-2.5 text-sm text-purple-100/90 list-decimal list-inside">
                {lesson.instructions.map((step) => (
                  <li
                    key={step}
                    className="rounded-xl border border-purple-300/20 bg-[#120C2B] px-4 py-3 text-xs leading-relaxed"
                  >
                    {step}
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playPopSound();
                    openMentorWithCode({
                      code: `${lesson.starterHtml}\n\n${lesson.starterCss}\n\n${lesson.starterJs}`,
                      lessonTitle: lesson.title,
                      mode: 'explain',
                      prompt: `Explain "${lesson.title}" to me like I am brand new, using a fun real-life example.`,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C4B5FD]/40 bg-[#C4B5FD]/10 px-4 py-2.5 text-xs font-semibold text-[#DDD6FE] hover:bg-[#C4B5FD]/20 cursor-pointer"
                >
                  <Bot className="h-4 w-4" />
                  Ask Sriper AI to Explain
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  setCurrentStage(2);
                }}
                className="arcade-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-extrabold text-white cursor-pointer"
              >
                <Swords className="h-4 w-4" />
                Continue to Stage 2: CodeCombat Mission →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STAGE 2: CODECOMBAT TACTICAL RPG HERO MISSION (STAR ★ 1)
         ===================================================================== */}
      {currentStage === 2 && (
        <div className="space-y-5">
          <CodeCombatArena
            initialMissionIdOrLevel={globalLevelNumber}
            hideMissionBar
            overrideTitle={`Level ${globalLevelNumber} Stage 2: ${lesson.title} — Hero Arena`}
            onMissionWin={() => {
              setHeroMissionWon(true);
            }}
          />

          <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-4 border-amber-400/35">
            <button
              type="button"
              onClick={() => {
                playPopSound();
                setCurrentStage(1);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/30 bg-[#1B1340] px-4 py-2.5 text-xs font-bold text-purple-100 hover:border-[#00D4FF] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Stage 1: Briefing
            </button>

            <div className="text-xs text-purple-100/85">
              {star1Earned ? (
                <span className="font-bold text-amber-300">
                  ★ Star 1 Unlocked! Ready for Stage 3: Live Web Studio.
                </span>
              ) : (
                <span>
                  Cast &amp; Run your hero script above (or click Auto-Fill Winning Spell), then continue to Stage 3!
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playPopSound();
                setCurrentStage(3);
              }}
              className="arcade-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
            >
              Continue to Stage 3: Web Studio (★ 2)
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          STAGE 3: SNAP-BLOCK PUZZLE & LIVE WEB PROJECT STUDIO (STAR ★ 2)
         ===================================================================== */}
      {currentStage === 3 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
            {/* Left Column: Snap-Block Puzzle + Instructions & Hint */}
            <div className="space-y-5 xl:col-span-5">
              {lesson.puzzle ? (
                <CodePuzzleGame
                  puzzle={lesson.puzzle}
                  onSolved={() => setPuzzleSolved(true)}
                />
              ) : (
                <div className="glass-panel rounded-2xl p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Puzzle className="h-4 w-4 text-amber-300" />
                    <span>Direct Live Project Challenge</span>
                  </div>
                  <p className="text-xs leading-relaxed text-purple-100/85">
                    Use the Quick-Insert syntax chips or click &ldquo;Auto-Fill Help&rdquo; in the editor on the right to complete this project!
                  </p>
                </div>
              )}

              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">
                    Stage 3 Project Checklist
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      playPopSound();
                      setShowHint((v) => !v);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-400/20 cursor-pointer"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                </div>

                <ol className="space-y-2 text-xs text-purple-100/90 list-decimal list-inside">
                  {lesson.instructions.map((step) => (
                    <li
                      key={step}
                      className="rounded-xl border border-purple-300/15 bg-[#120C2B] px-3.5 py-2.5 leading-relaxed"
                    >
                      {step}
                    </li>
                  ))}
                </ol>

                {showHint && (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-100">
                    {lesson.solutionHint}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Live Web Project CodeSandbox */}
            <div className="xl:col-span-7 space-y-4">
              {lesson.type === 'boss' && (
                <div className="glass-panel rounded-2xl px-5 py-3.5 border-[#C084FC]/45 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs">
                    <Swords className="h-4 w-4 text-[#C084FC]" />
                    <span className="font-bold text-white">
                      BOSS PROJECT: {chapter.bossName} ({chapter.bossTitle})
                    </span>
                  </div>
                  <span className="text-xs font-mono text-[#DDD6FE]">
                    HP: {star2Earned ? '0 / 500 (DEFEATED ★)' : '500 / 500'}
                  </span>
                </div>
              )}

              <CodeSandbox
                key={lesson.id}
                initialHtml={lesson.starterHtml}
                initialCss={lesson.starterCss}
                initialJs={lesson.starterJs}
                checks={lesson.checks}
                contextTitle={lesson.title}
                onVerifySuccess={handleLessonSuccess}
                verifyButtonLabel={
                  lesson.type === 'boss'
                    ? 'Strike Boss & Win Star ★ 2'
                    : 'Verify Code & Win Star ★ 2'
                }
                heightClass="min-h-[480px]"
              />
            </div>
          </div>

          <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-4">
            <button
              type="button"
              onClick={() => {
                playPopSound();
                setCurrentStage(2);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/30 bg-[#1B1340] px-4 py-2.5 text-xs font-bold text-purple-100 hover:border-[#00D4FF] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Stage 2: CodeCombat
            </button>

            <button
              type="button"
              onClick={() => {
                playPopSound();
                setCurrentStage(4);
              }}
              className="arcade-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
            >
              Continue to Stage 4: Boss Quiz (★ 3)
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          STAGE 4: TECH INTERVIEW BOSS QUIZ & LEVEL VICTORY (STAR ★ 3)
         ===================================================================== */}
      {currentStage === 4 && (
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="glass-panel rounded-3xl p-7 space-y-5 border-2 border-amber-400/45">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-4 w-4" />
                <span>Stage 4 of 4 · Tech Interview Checkpoint (+40 Bonus XP)</span>
              </div>
              {star3Earned && (
                <span className="rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
                  ★ Star 3 Earned!
                </span>
              )}
            </div>

            <h2 className="font-display text-2xl font-extrabold text-white">
              {lesson.quiz.question}
            </h2>

            <div className="space-y-2.5">
              {lesson.quiz.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    playPopSound();
                    setSelectedQuiz(idx);
                    setQuizSubmitted(false);
                  }}
                  className={`w-full rounded-2xl border p-4 text-left text-sm font-medium transition-all cursor-pointer ${
                    selectedQuiz === idx
                      ? 'border-[#00D4FF] bg-[#00D4FF]/15 text-white shadow-sm'
                      : 'border-purple-300/20 bg-[#181136]/85 text-purple-100 hover:border-purple-300/45'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  setCurrentStage(3);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/30 bg-[#1B1340] px-4 py-2.5 text-xs font-bold text-purple-100 hover:border-[#00D4FF] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Stage 3: Web Studio
              </button>

              <button
                type="button"
                disabled={selectedQuiz === null}
                onClick={handleCheckQuiz}
                className="arcade-btn-primary rounded-xl px-6 py-3 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
              >
                Submit Answer &amp; Claim Star ★ 3
              </button>
            </div>

            {quizSubmitted && (
              <div
                className={`rounded-2xl border p-5 text-xs leading-relaxed ${
                  quizCorrect
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-100'
                    : 'border-amber-400/45 bg-amber-400/15 text-amber-100'
                }`}
              >
                <p className="text-sm font-extrabold">
                  {quizCorrect
                    ? 'Golden Star ★ 3 Unlocked! +40 Bonus XP Added!'
                    : 'Not quite! Read the clue below and try another option:'}
                </p>
                <p className="mt-1.5">{lesson.quiz.explanation}</p>
              </div>
            )}
          </div>

          {/* Level Summary & Next Level Navigation Card */}
          <div className="glass-panel rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 border border-cyan-400/35">
            <div>
              <div className="text-xs font-bold text-cyan-300">
                Level {globalLevelNumber} Status: {totalStars} / 3 Golden Stars Earned
              </div>
              <div className="mt-1 font-display text-lg font-extrabold text-white">
                {nextLesson
                  ? `Up Next: Level ${globalLevelNumber + 1} — ${nextLesson.title}`
                  : 'Congratulations! You have reached the final level of the campaign!'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  navigate('/paths');
                }}
                className="rounded-xl border border-purple-300/35 bg-[#1B1340] px-4 py-2.5 text-xs font-bold text-purple-100 hover:border-[#00D4FF] cursor-pointer"
              >
                Return to 2D Level Map
              </button>

              {nextLesson && (
                <button
                  type="button"
                  onClick={() => {
                    playPopSound();
                    navigate(`/lesson/${nextLesson.id}/stage/1`);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFE082] px-5 py-2.5 text-xs font-extrabold text-[#26180B] shadow-[0_4px_0_0_#B28900] hover:brightness-105 cursor-pointer"
                >
                  Start Level {globalLevelNumber + 1}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
