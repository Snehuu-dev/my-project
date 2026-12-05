import { Search, Sliders } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CHAPTER_COURSES } from '../data/curriculum.ts';
import {
  CAMPAIGN_LANGUAGES,
  CAMPAIGN_LANGUAGE_ORDER,
  getLocalizedCourse,
} from '../data/languageCampaigns.ts';
import { useApp } from '../context/AppContext.tsx';
import { playPopSound } from '../utils/gameSound.ts';

export function CoursesPage() {
  const {
    navigate,
    user,
    selectedLanguage,
    setSelectedLanguage,
    setSetupModalOpen,
  } = useApp();
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('All');

  const langProfile = CAMPAIGN_LANGUAGES[selectedLanguage];

  const localizedCourses = useMemo(
    () => CHAPTER_COURSES.map((c) => getLocalizedCourse(c, selectedLanguage)),
    [selectedLanguage]
  );

  const levels = [
    'All',
    'Absolute Beginner',
    'Web Designer',
    'JavaScript Explorer',
    'Developer',
    'Advanced Developer',
  ];

  const filtered = localizedCourses.filter((course) => {
    const matchesLevel = levelFilter === 'All' || course.levelLabel === levelFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      course.title.toLowerCase().includes(q) ||
      course.worldName.toLowerCase().includes(q) ||
      course.description.toLowerCase().includes(q) ||
      course.lessons.some((l) => l.title.toLowerCase().includes(q));
    return matchesLevel && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      {/* Language Switcher & Map Customizer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/35 bg-[#161032]/90 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Language Track:
          </span>
          {CAMPAIGN_LANGUAGE_ORDER.map((langId) => {
            const p = CAMPAIGN_LANGUAGES[langId];
            const active = selectedLanguage === langId;
            return (
              <button
                key={langId}
                type="button"
                onClick={() => {
                  playPopSound();
                  setSelectedLanguage(langId);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-amber-300 to-cyan-300 text-slate-950'
                    : 'border border-purple-300/25 bg-[#1E1642] text-purple-100 hover:border-cyan-400/50'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            playPopSound();
            setSetupModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-400/15 px-3.5 py-1.5 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 cursor-pointer"
        >
          <Sliders className="h-3.5 w-3.5" />
          Customize Map &amp; Hero
        </button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Explore {langProfile.name} Coding Worlds &amp; Chapters
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-purple-100/80">
            {langProfile.tagline}
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/60" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chapters, puzzles, or bosses..."
            className="w-full rounded-xl border border-purple-400/25 bg-[#120B2B]/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-purple-300/50 focus:border-[#00D4FF] focus:outline-none"
          />
        </div>
      </div>

      {/* Interactive Level Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-purple-400/20 bg-[#120B2B]/70 p-1.5">
        {levels.map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              levelFilter === lvl
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                : 'text-purple-100/80 hover:bg-purple-900/40 hover:text-white'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <p className="text-base font-medium text-white">No chapters match &ldquo;{search}&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setLevelFilter('All');
            }}
            className="mt-4 rounded-lg border border-purple-400/35 px-4 py-2 text-xs font-medium text-[#00D4FF] hover:border-[#00D4FF] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((course) => {
            const completedCount = user
              ? course.lessons.filter((l) => user.completedLessons.includes(l.id)).length
              : 0;
            const percent = Math.round((completedCount / course.lessons.length) * 100);

            return (
              <article
                key={course.id}
                className="glass-panel glass-panel-hover flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="relative h-48 w-full overflow-hidden bg-[#0D0820]">
                  <img
                    src={course.heroImage}
                    alt={course.worldName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#110A29] via-[#110A29]/35 to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="text-xs text-purple-300/80">
                    <span>Chapter {course.chapterNumber}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{course.levelLabel}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="tabular-nums">{course.lessons.length} Levels</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="text-amber-300 tabular-nums">
                      ★ {completedCount * 3}/{course.lessons.length * 3} Stars
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-2xl font-bold text-white">
                    {course.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-purple-100/80">
                    {course.description}
                  </p>

                  <div className="mt-5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-purple-300/80 tabular-nums">
                      <span>
                        Progress: {completedCount} / {course.lessons.length} missions
                      </span>
                      <span>{percent}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C1240]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#C084FC] via-[#38BDF8] to-[#00D4FF] transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-purple-400/15 pt-4">
                    <span className="text-xs text-purple-300/80 tabular-nums">
                      Boss: {course.bossName} · {course.totalXp} XP
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/courses/${course.slug}`)}
                        className="rounded-lg border border-purple-400/30 px-3.5 py-2 text-xs font-medium text-purple-100 hover:border-[#00D4FF]/60 cursor-pointer"
                      >
                        Syllabus
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/lesson/${course.lessons[0].id}`)}
                        className="rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#00D4FF] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        {completedCount > 0 ? 'Continue' : 'Start Chapter'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
