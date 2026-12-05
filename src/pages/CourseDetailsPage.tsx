import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Code2,
  HelpCircle,
  ListChecks,
  Map,
  Play,
  Shield,
  Star,
  Swords,
} from 'lucide-react';
import { useState } from 'react';
import { StageMapWithCreature } from '../components/StageMapWithCreature.tsx';
import { CHAPTER_COURSES } from '../data/curriculum.ts';
import {
  CAMPAIGN_LANGUAGES,
  getLocalizedCourse,
} from '../data/languageCampaigns.ts';
import { useApp } from '../context/AppContext.tsx';
import { playPopSound } from '../utils/gameSound.ts';

export function CourseDetailsPage({ slug }: { slug: string }) {
  const { navigate, user, selectedLanguage } = useApp();
  const [activeTab, setActiveTab] = useState<'levels' | 'map'>('levels');

  const rawCourse =
    CHAPTER_COURSES.find((c) => c.slug === slug) || CHAPTER_COURSES[0];
  const course = getLocalizedCourse(rawCourse, selectedLanguage);
  const langProfile = CAMPAIGN_LANGUAGES[selectedLanguage];

  // Compute global level numbers (1..20)
  const allLessons = CHAPTER_COURSES.flatMap((c) => c.lessons);
  const getGlobalLevelNumber = (lessonId: string) => {
    const idx = allLessons.findIndex((l) => l.id === lessonId);
    return idx >= 0 ? idx + 1 : 1;
  };

  const completedCount = user
    ? course.lessons.filter((l) => user.completedLessons.includes(l.id)).length
    : 0;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            playPopSound();
            navigate('/courses');
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-cyan-300 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All 6 Chapters
        </button>

        {/* Chapter View Switcher: Levels & Stages vs 2D Chapter Map */}
        <div
          role="tablist"
          aria-label="Chapter view tabs"
          className="inline-flex rounded-2xl border border-purple-300/25 bg-[#140E30] p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'levels'}
            onClick={() => {
              playPopSound();
              setActiveTab('levels');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'levels'
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                : 'text-purple-200 hover:text-white'
            }`}
          >
            <ListChecks className="h-4 w-4" />
            Levels &amp; 4-Stage Breakdown
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'map'}
            onClick={() => {
              playPopSound();
              setActiveTab('map');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'map'
                ? 'bg-gradient-to-r from-[#5B9B1E] via-[#0288D1] to-[#00D4FF] text-white'
                : 'text-purple-200 hover:text-white'
            }`}
          >
            <Map className="h-4 w-4" />
            Chapter 2D Winding Map
          </button>
        </div>
      </div>

      {/* Chapter Header Card */}
      <div className="glass-panel overflow-hidden rounded-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="p-8 sm:p-10 lg:col-span-7 flex flex-col justify-center">
            <div className="text-xs font-bold text-cyan-300">
              <span>Chapter {course.chapterNumber}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{course.worldName}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="text-amber-300">{langProfile.shortLabel} Track</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
              {course.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {course.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-6 text-xs text-slate-300 tabular-nums">
              <div>
                <div className="text-slate-400">Levels Cleared</div>
                <div className="mt-0.5 font-semibold text-white">
                  {completedCount} / {course.lessons.length} Levels
                </div>
              </div>
              <div>
                <div className="text-slate-400">Chapter Stars</div>
                <div className="mt-0.5 font-semibold text-amber-300">
                  ★ {completedCount * 3} / {course.lessons.length * 3} Stars
                </div>
              </div>
              <div>
                <div className="text-slate-400">Total Reward</div>
                <div className="mt-0.5 font-semibold text-cyan-300">
                  {course.totalXp} XP
                </div>
              </div>
              <div>
                <div className="text-slate-400">Chapter Boss</div>
                <div className="mt-0.5 font-semibold text-pink-300">
                  {course.bossName}
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  navigate(`/lesson/${course.lessons[0].id}/stage/1`);
                }}
                className="arcade-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold text-white cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                {completedCount > 0
                  ? 'Continue Chapter'
                  : `Start Level ${getGlobalLevelNumber(course.lessons[0].id)} · Stage 1`}
              </button>
              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  setActiveTab(activeTab === 'map' ? 'levels' : 'map');
                }}
                className="rounded-xl border border-amber-400/45 bg-amber-400/15 px-5 py-3 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 cursor-pointer"
              >
                {activeTab === 'map'
                  ? 'View 4-Stage Level List'
                  : 'View Chapter on 2D Map'}
              </button>
            </div>
          </div>

          <div className="relative min-h-[240px] lg:col-span-5 bg-[#120B2B]">
            <img
              src={course.heroImage}
              alt={course.worldName}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#140F2D] via-transparent to-transparent" />
          </div>
        </div>
      </div>

      {/* TAB 1: Organized Levels & 4-Stage Breakdown */}
      {activeTab === 'levels' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-white">
                Chapter {course.chapterNumber} Levels &amp; Stages
              </h2>
              <p className="mt-1 text-xs text-purple-200/80">
                Every Level is divided into 4 focused stages: click any Stage button below to jump directly into that stage.
              </p>
            </div>

            <div className="space-y-4">
              {course.lessons.map((lesson) => {
                const isCompleted = user?.completedLessons.includes(lesson.id);
                const globalLv = getGlobalLevelNumber(lesson.id);

                return (
                  <div
                    key={lesson.id}
                    className="glass-panel rounded-3xl p-6 space-y-4 border border-purple-300/25"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-4">
                        {/* 3D Circular Level Number Pad */}
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#26180B] bg-gradient-to-b from-[#64D8FF] via-[#29B6F6] to-[#0288D1] font-display text-xl font-extrabold text-[#3E2723] shadow-[0_3px_0_0_#014377] tabular-nums">
                          {globalLv}
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-purple-300/80">
                            <span className="font-bold text-cyan-300 tabular-nums">
                              Level {globalLv} (Chapter Mission 0{lesson.order})
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {lesson.durationMinutes} min
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-300 font-bold tabular-nums">
                              +{lesson.xpReward} XP
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-extrabold text-white">
                            {lesson.title}
                          </h3>
                          <p className="text-xs text-purple-100/80">
                            {lesson.summary}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/15 border border-amber-400/40 px-3.5 py-2 text-xs font-extrabold text-amber-300">
                            <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                            3 / 3 Stars Cleared
                          </span>
                        ) : lesson.type === 'boss' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-purple-500/20 border border-purple-400/40 px-3.5 py-2 text-xs font-extrabold text-[#C084FC]">
                            <Shield className="h-4 w-4" />
                            Chapter Boss Level
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 px-3.5 py-2 text-xs font-extrabold text-cyan-200">
                            4 Stages Available
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 4 Direct Stage Launch Buttons for This Level */}
                    <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2 lg:grid-cols-4 border-t border-purple-300/15">
                      <button
                        type="button"
                        onClick={() => {
                          playPopSound();
                          navigate(`/lesson/${lesson.id}/stage/1`);
                        }}
                        className="flex items-center justify-between rounded-xl border border-cyan-400/30 bg-[#120C2B] px-3.5 py-2.5 text-left text-xs hover:border-cyan-400 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 font-bold text-white">
                          <BookOpen className="h-3.5 w-3.5 text-cyan-300" />
                          Stage 1: Briefing
                        </span>
                        <span className="text-[11px] text-cyan-300">Guide →</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playPopSound();
                          navigate(`/lesson/${lesson.id}/stage/2`);
                        }}
                        className="flex items-center justify-between rounded-xl border border-amber-400/35 bg-[#120C2B] px-3.5 py-2.5 text-left text-xs hover:border-amber-400 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 font-bold text-white">
                          <Swords className="h-3.5 w-3.5 text-amber-300" />
                          Stage 2: CodeCombat
                        </span>
                        <span className="text-[11px] font-bold text-amber-300">
                          ★ 1 →
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playPopSound();
                          navigate(`/lesson/${lesson.id}/stage/3`);
                        }}
                        className="flex items-center justify-between rounded-xl border border-purple-400/35 bg-[#120C2B] px-3.5 py-2.5 text-left text-xs hover:border-purple-400 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 font-bold text-white">
                          <Code2 className="h-3.5 w-3.5 text-purple-300" />
                          Stage 3: Web Studio
                        </span>
                        <span className="text-[11px] font-bold text-amber-300">
                          ★ 2 →
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playPopSound();
                          navigate(`/lesson/${lesson.id}/stage/4`);
                        }}
                        className="flex items-center justify-between rounded-xl border border-emerald-400/35 bg-[#120C2B] px-3.5 py-2.5 text-left text-xs hover:border-emerald-400 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 font-bold text-white">
                          <HelpCircle className="h-3.5 w-3.5 text-emerald-300" />
                          Stage 4: Boss Quiz
                        </span>
                        <span className="text-[11px] font-bold text-amber-300">
                          ★ 3 →
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Outcomes & Boss Summary */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-white">
                What You Will Master in Chapter {course.chapterNumber}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                {course.outcomes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-white">
                Chapter Boss &amp; Prerequisites
              </h2>
              <p className="mt-3 text-sm text-slate-300">
                Final Boss:{' '}
                <strong className="text-white">{course.bossName}</strong> —{' '}
                {course.bossTitle}
              </p>
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-400">
                  Recommended Prerequisites
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
                  {course.prerequisites.map((pre) => (
                    <li key={pre}>· {pre}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Chapter 2D Winding Level Map */}
      {activeTab === 'map' && (
        <StageMapWithCreature initialChapterSlug={course.slug} />
      )}
    </div>
  );
}
