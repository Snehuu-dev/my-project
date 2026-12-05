import { Gamepad2, Play, Sliders, Swords } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CHAPTER_COURSES } from '../data/curriculum.ts';
import {
  CAMPAIGN_LANGUAGES,
  CAMPAIGN_LANGUAGE_ORDER,
  getLocalizedCourse,
  type MapBiomeId,
} from '../data/languageCampaigns.ts';
import { useApp } from '../context/AppContext.tsx';
import type { Lesson } from '../types/index.ts';
import { playPopSound } from '../utils/gameSound.ts';

interface FlatLevelNode {
  globalLevelNumber: number;
  lesson: Lesson;
  worldNumber: number;
  worldName: string;
  levelLabel: string;
  bossName: string;
}

// Winding coordinates (x%, y%) for a 6-node chunk on the 2D meadow trail
// Matches the exact winding S-curve layout from the user's reference image!
const WINDING_NODE_POSITIONS: Array<{ x: number; y: number }> = [
  { x: 76, y: 14 }, // Level 1 (top right)
  { x: 38, y: 15 }, // Level 2 (top left-center)
  { x: 27, y: 39 }, // Level 3 (mid-upper left)
  { x: 54, y: 52 }, // Level 4 (center bend)
  { x: 29, y: 74 }, // Level 5 (lower left bend)
  { x: 60, y: 88 }, // Level 6 (bottom right-center)
];

function CartoonArchedStar({
  filled,
  position,
}: {
  filled: boolean;
  position: 'left' | 'center' | 'right';
}) {
  const transformClass =
    position === 'left'
      ? '-rotate-[18deg] translate-y-1.5 -mr-1'
      : position === 'center'
        ? '-translate-y-1 z-10 scale-110'
        : 'rotate-[18deg] translate-y-1.5 -ml-1';

  return (
    <div className={`inline-flex items-center justify-center transition-transform duration-200 ${transformClass}`}>
      <svg
        viewBox="0 0 36 36"
        className="h-7 w-7 sm:h-8 sm:w-8 drop-shadow-[0_3px_2px_rgba(30,20,5,0.55)]"
        aria-hidden="true"
      >
        {/* Outer dark cartoon stroke + white sticker border */}
        <path
          d="M18 2.5L22.6 11.8L32.8 13.3L25.4 20.5L27.1 30.7L18 25.9L8.9 30.7L10.6 20.5L3.2 13.3L13.4 11.8L18 2.5Z"
          fill={filled ? '#FFFDF5' : '#4A3B2C'}
          stroke="#2A1A08"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Inner chunky star body */}
        <path
          d="M18 5.2L21.7 12.7L30 13.9L24 19.7L25.4 28L18 24.1L10.6 28L12 19.7L6 13.9L14.3 12.7L18 5.2Z"
          fill={filled ? '#FFC82C' : '#6E5A44'}
          stroke={filled ? '#E68A00' : '#3E2F20'}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Glossy top-left star highlight */}
        {filled && (
          <path
            d="M18 7.5L15.3 13L9.5 13.8L13.5 17.5"
            fill="none"
            stroke="#FFF6B3"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}

export function StageMapWithCreature({
  initialChapterSlug,
}: {
  initialChapterSlug?: string;
} = {}) {
  const {
    navigate,
    user,
    selectedLanguage,
    setSelectedLanguage,
    selectedBiome,
    setSelectedBiome,
    selectedHeroClass,
    setSetupModalOpen,
  } = useApp();

  const langProfile = CAMPAIGN_LANGUAGES[selectedLanguage];

  const localizedChapters = useMemo(
    () => CHAPTER_COURSES.map((c) => getLocalizedCourse(c, selectedLanguage)),
    [selectedLanguage]
  );

  const allLevelNodes: FlatLevelNode[] = useMemo(
    () =>
      localizedChapters
        .flatMap((course) =>
          course.lessons.map((lesson) => ({
            globalLevelNumber: 0,
            lesson,
            worldNumber: course.chapterNumber,
            worldName: course.worldName,
            levelLabel: course.levelLabel,
            bossName: course.bossName,
          }))
        )
        .map((item, idx) => ({
          ...item,
          globalLevelNumber: idx + 1,
        })),
    [localizedChapters]
  );

  // Group all 20 levels by their actual Campaign Chapter (Chapters 0 to 5)
  const firstUnfinishedNode =
    allLevelNodes.find((node) => !user?.completedLessons.includes(node.lesson.id)) ||
    allLevelNodes[0];

  const defaultChapterIdx = initialChapterSlug
    ? Math.max(
        0,
        localizedChapters.findIndex((c) => c.slug === initialChapterSlug)
      )
    : Math.max(
        0,
        localizedChapters.findIndex(
          (c) => c.chapterNumber === firstUnfinishedNode.worldNumber
        )
      );

  const [selectedChapterIdx, setSelectedChapterIdx] =
    useState<number>(defaultChapterIdx);

  const activeChapter =
    localizedChapters[selectedChapterIdx] || localizedChapters[0];

  const chapterNodes = allLevelNodes.filter(
    (n) => n.worldNumber === activeChapter.chapterNumber
  );

  const [selectedGlobalNum, setSelectedGlobalNum] = useState<number>(() => {
    if (initialChapterSlug) {
      const firstInChap = allLevelNodes.find(
        (n) => n.lesson.chapterSlug === initialChapterSlug
      );
      if (firstInChap) return firstInChap.globalLevelNumber;
    }
    return firstUnfinishedNode.globalLevelNumber;
  });

  const selectedNode =
    chapterNodes.find((n) => n.globalLevelNumber === selectedGlobalNum) ||
    chapterNodes[0] ||
    allLevelNodes[0];

  const getLevelStars = (lesson: Lesson): number => {
    const done = Boolean(user?.completedLessons.includes(lesson.id));
    const quizDone = Boolean(user?.completedQuizzes.includes(lesson.id));
    if (done && quizDone) return 3;
    if (done) return 2;
    if (quizDone) return 1;
    if (!user && lesson.order === 1 && lesson.chapterSlug === 'zero-to-coder-intro') {
      return 3;
    }
    return 0;
  };

  const handleSelectChapter = (chapterIdx: number) => {
    playPopSound();
    setSelectedChapterIdx(chapterIdx);
    const targetChapter = localizedChapters[chapterIdx];
    const firstNode = allLevelNodes.find(
      (n) => n.worldNumber === targetChapter.chapterNumber
    );
    if (firstNode) {
      setSelectedGlobalNum(firstNode.globalLevelNumber);
    }
  };

  const handleClickLevelNode = (node: FlatLevelNode) => {
    playPopSound();
    setSelectedGlobalNum(node.globalLevelNumber);
  };

  const totalEarnedStars = allLevelNodes.reduce(
    (sum, n) => sum + getLevelStars(n.lesson),
    0
  );

  const chapterEarnedStars = chapterNodes.reduce(
    (sum, n) => sum + getLevelStars(n.lesson),
    0
  );

  // Evenly spread node positions along the winding S-curve based on how many levels the chapter has (3 or 4 levels per chapter)
  const getNodePosition = (idx: number, total: number) => {
    if (total <= 3) {
      const positions3 = [
        WINDING_NODE_POSITIONS[0],
        WINDING_NODE_POSITIONS[2],
        WINDING_NODE_POSITIONS[5],
      ];
      return positions3[idx] || WINDING_NODE_POSITIONS[idx];
    }
    if (total === 4) {
      const positions4 = [
        WINDING_NODE_POSITIONS[0],
        WINDING_NODE_POSITIONS[1],
        WINDING_NODE_POSITIONS[3],
        WINDING_NODE_POSITIONS[5],
      ];
      return positions4[idx] || WINDING_NODE_POSITIONS[idx];
    }
    return WINDING_NODE_POSITIONS[idx] || { x: 50, y: 50 };
  };

  const mapBiomeColors: Record<
    MapBiomeId,
    {
      label: string;
      mainBg: string;
      terraceFill: string;
      ridgeFill: string;
      waterOuter: string;
      waterStroke: string;
      waterInner: string;
      pathBorder: string;
      pathFill: string;
      pathDash: string;
    }
  > = {
    meadow: {
      label: 'Sunny Emerald Meadow',
      mainBg: '#9ED649',
      terraceFill: '#83BF34',
      ridgeFill: '#5A8F1B',
      waterOuter: '#4FC3F7',
      waterStroke: '#7CB342',
      waterInner: '#81D4FA',
      pathBorder: '#C89D54',
      pathFill: '#F7DF9C',
      pathDash: '#FFF3CD',
    },
    crystal: {
      label: 'Crystal Ice Cavern',
      mainBg: '#1B3B5A',
      terraceFill: '#142D47',
      ridgeFill: '#0E2034',
      waterOuter: '#00D4FF',
      waterStroke: '#38BDF8',
      waterInner: '#67E8F9',
      pathBorder: '#38BDF8',
      pathFill: '#BAE6FD',
      pathDash: '#F0F9FF',
    },
    cyber: {
      label: 'Neon Cyber Citadel',
      mainBg: '#1D1138',
      terraceFill: '#150B2A',
      ridgeFill: '#2E1065',
      waterOuter: '#EC4899',
      waterStroke: '#A855F7',
      waterInner: '#F472B6',
      pathBorder: '#7C3AED',
      pathFill: '#DDD6FE',
      pathDash: '#FFFFFF',
    },
  };

  const biomeSkin = mapBiomeColors[selectedBiome] || mapBiomeColors.meadow;

  const LEVEL_STAGES = [
    {
      stageNum: 1,
      title: `Stage 1: ${langProfile.name} Briefing & Analogy`,
      subtitle: 'Story intro, zero-jargon analogy & step-by-step roadmap',
      badge: 'Guide',
      accent: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200',
    },
    {
      stageNum: 2,
      title: `Stage 2: CodeCombat (${langProfile.name})`,
      subtitle: `Write ${langProfile.name} commands (${langProfile.fileExt}) on the 2D battlefield`,
      badge: 'Star ★ 1',
      accent: 'border-amber-400/45 bg-amber-400/15 text-amber-200',
    },
    {
      stageNum: 3,
      title: `Stage 3: ${langProfile.name} Puzzle & Live Studio`,
      subtitle: 'Snap code blocks and build the live interactive project',
      badge: 'Star ★ 2',
      accent: 'border-purple-400/40 bg-purple-500/15 text-purple-100',
    },
    {
      stageNum: 4,
      title: `Stage 4: ${langProfile.name} Boss Quiz`,
      subtitle: 'Pass the +40 XP job-readiness check to earn your 3rd Star',
      badge: 'Star ★ 3',
      accent: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Active Language, Map Biome & Hero Customizer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/35 bg-[#161032]/90 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Active Track:
          </span>
          {CAMPAIGN_LANGUAGE_ORDER.map((langId) => {
            const p = CAMPAIGN_LANGUAGES[langId];
            const isSelected = langId === selectedLanguage;
            return (
              <button
                key={langId}
                type="button"
                onClick={() => {
                  playPopSound();
                  setSelectedLanguage(langId);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-300 to-cyan-300 text-slate-950 shadow-sm'
                    : 'border border-purple-300/25 bg-[#1E1642] text-purple-100 hover:border-cyan-400/50'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-xl border border-purple-300/25 bg-[#120C29] p-1 text-xs">
            {(['meadow', 'crystal', 'cyber'] as MapBiomeId[]).map((bId) => (
              <button
                key={bId}
                type="button"
                onClick={() => {
                  playPopSound();
                  setSelectedBiome(bId);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize cursor-pointer ${
                  selectedBiome === bId
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-purple-200 hover:text-white'
                }`}
              >
                {bId} Map
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              playPopSound();
              setSetupModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-400/15 px-3 py-1.5 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 cursor-pointer"
          >
            <Sliders className="h-3.5 w-3.5" />
            Customize Language &amp; Map
          </button>
        </div>
      </div>

      {/* Chapter Selector Bar (Chapters 0 to 5) */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#00D4FF]">
              <Gamepad2 className="h-4 w-4" />
              <span>
                {langProfile.name} Campaign Map · {biomeSkin.label} · Hero:{' '}
                <strong className="capitalize text-amber-300">{selectedHeroClass}</strong>
              </span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Select a {langProfile.name} Chapter, Then Tap Any Numbered Level Pad
            </h2>
          </div>
          <div className="text-xs font-mono font-bold text-amber-300 tabular-nums">
            Total Campaign Progress: ★ {totalEarnedStars} / {allLevelNodes.length * 3} Stars
          </div>
        </div>

        {/* 6 Campaign Chapter Tabs */}
        <div
          role="tablist"
          aria-label="Campaign chapters"
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
        >
          {localizedChapters.map((chap, idx) => {
            const active = selectedChapterIdx === idx;
            const nodesInChap = allLevelNodes.filter(
              (n) => n.worldNumber === chap.chapterNumber
            );
            const firstLv = nodesInChap[0]?.globalLevelNumber ?? 1;
            const lastLv =
              nodesInChap[nodesInChap.length - 1]?.globalLevelNumber ?? 1;
            const starsInChap = nodesInChap.reduce(
              (s, n) => s + getLevelStars(n.lesson),
              0
            );

            return (
              <button
                key={chap.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleSelectChapter(idx)}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-amber-300 bg-gradient-to-b from-[#253B16] via-[#172C3D] to-[#171238] text-white shadow-[0_6px_20px_rgba(0,212,255,0.22)] -translate-y-0.5'
                    : 'border-purple-300/20 bg-[#140E30]/90 text-purple-100 hover:border-cyan-400/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className={active ? 'text-amber-300' : 'text-cyan-300'}>
                      CHAPTER {chap.chapterNumber}
                    </span>
                    <span className="font-mono text-amber-300 tabular-nums">
                      ★ {starsInChap}/{nodesInChap.length * 3}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-sm font-extrabold text-white line-clamp-1">
                    {chap.worldName}
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-purple-200/75 tabular-nums line-clamp-1">
                  Levels {firstLv}–{lastLv} · {chap.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left 2D Illustrated Winding Level Map | Right 4-Stage Level Launcher */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* LEFT: Illustrated 2D Winding Map (Adapts to Meadow, Crystal, or Cyber Biome) */}
        <div className="lg:col-span-7">
          <div
            className="relative overflow-hidden rounded-[32px] border-4 border-[#3E2723] shadow-2xl select-none"
            style={{ backgroundColor: biomeSkin.mainBg }}
          >
            {/* Top Map Banner */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 bg-[#231709]/90 px-5 py-3 text-xs backdrop-blur-md border-b-2 border-[#4E3418]">
              <div>
                <span className="font-display font-extrabold text-[#FFE082]">
                  Chapter {activeChapter.chapterNumber}: {activeChapter.worldName}
                </span>
                <span className="ml-2 text-amber-100/80">
                  ({activeChapter.title})
                </span>
              </div>
              <span className="inline-flex items-center gap-2 font-mono font-bold text-white tabular-nums">
                <span>
                  ★ {chapterEarnedStars} / {chapterNodes.length * 3} Chapter Stars
                </span>
              </span>
            </div>

            {/* 2D Game World Canvas */}
            <div
              className="relative aspect-[4/4.1] w-full overflow-hidden"
              style={{ backgroundColor: biomeSkin.mainBg }}
            >
              {/* Illustrated Vector Background: Terraced World, Rivers, Winding Road, Trees, Rocks & Mushrooms */}
              <svg
                viewBox="0 0 800 860"
                className="absolute inset-0 h-full w-full object-cover"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect width="800" height="860" fill={biomeSkin.mainBg} />
                <path
                  d="M0 0 H190 Q240 120 140 220 Q70 300 125 430 Q180 560 95 700 L0 740 Z"
                  fill={biomeSkin.terraceFill}
                />
                <path
                  d="M0 220 Q70 300 125 430 L125 460 Q70 330 0 250 Z"
                  fill={biomeSkin.ridgeFill}
                />
                <path
                  d="M800 0 H640 Q560 150 660 280 Q760 400 620 540 Q500 660 660 860 H800 Z"
                  fill={biomeSkin.terraceFill}
                />
                <path
                  d="M660 280 Q760 400 620 540 L620 572 Q760 432 660 312 Z"
                  fill={biomeSkin.ridgeFill}
                />

                {/* Top-Left Sparkling River Pond */}
                <ellipse
                  cx="110"
                  cy="55"
                  rx="165"
                  ry="95"
                  fill={biomeSkin.waterOuter}
                  stroke={biomeSkin.waterStroke}
                  strokeWidth="14"
                />
                <ellipse cx="105" cy="50" rx="140" ry="75" fill={biomeSkin.waterInner} />
                <ellipse cx="70" cy="40" rx="22" ry="8" fill="#E1F5FE" opacity="0.7" />

                {/* Mid-Right Sparkling Lake */}
                <path
                  d="M810 210 Q610 310 665 445 Q710 535 810 560 Z"
                  fill={biomeSkin.waterOuter}
                  stroke={biomeSkin.waterStroke}
                  strokeWidth="16"
                />
                <path
                  d="M810 235 Q635 320 685 435 Q725 510 810 535 Z"
                  fill={biomeSkin.waterInner}
                />
                <ellipse cx="735" cy="365" rx="26" ry="9" fill="#E1F5FE" opacity="0.75" />

                {/* Winding Adventure Path — Outer Border */}
                <path
                  d="M 520 -10 C 520 95, 670 85, 610 135 C 540 190, 355 95, 300 140 C 210 210, 200 285, 220 340 C 245 415, 445 390, 435 455 C 425 535, 220 545, 230 635 C 240 725, 455 710, 485 765 C 510 810, 495 850, 495 875"
                  fill="none"
                  stroke={biomeSkin.pathBorder}
                  strokeWidth="104"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Winding Adventure Path — Inner Fill */}
                <path
                  d="M 520 -10 C 520 95, 670 85, 610 135 C 540 190, 355 95, 300 140 C 210 210, 200 285, 220 340 C 245 415, 445 390, 435 455 C 425 535, 220 545, 230 635 C 240 725, 455 710, 485 765 C 510 810, 495 850, 495 875"
                  fill="none"
                  stroke={biomeSkin.pathFill}
                  strokeWidth="82"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Path Dashed Trail Highlights */}
                <path
                  d="M 520 -10 C 520 95, 670 85, 610 135 C 540 190, 355 95, 300 140 C 210 210, 200 285, 220 340 C 245 415, 445 390, 435 455 C 425 535, 220 545, 230 635 C 240 725, 455 710, 485 765 C 510 810, 495 850, 495 875"
                  fill="none"
                  stroke={biomeSkin.pathDash}
                  strokeWidth="10"
                  strokeDasharray="24 28"
                  strokeLinecap="round"
                  opacity="0.75"
                />

                {/* Decorative Rocks */}
                <g transform="translate(310, 270)">
                  <polygon points="0,35 22,5 54,12 65,40 30,48" fill="#E6E2D8" stroke="#A69F91" strokeWidth="3" />
                  <polygon points="22,5 54,12 38,32 12,28" fill="#F7F5F0" />
                </g>
                <g transform="translate(725, 580)">
                  <polygon points="0,38 25,6 60,14 70,42 32,50" fill="#E6E2D8" stroke="#A69F91" strokeWidth="3" />
                  <polygon points="25,6 60,14 42,34 15,30" fill="#F7F5F0" />
                </g>

                {/* Center Pine Tree */}
                <g transform="translate(415, 115)">
                  <ellipse cx="42" cy="142" rx="28" ry="10" fill="#5D9421" />
                  <rect x="34" y="108" width="16" height="34" rx="4" fill="#5D3A1A" />
                  <path d="M42 10 L82 75 Q42 88 2 75 Z" fill="#558B2F" />
                  <path d="M42 38 L86 112 Q42 125 -2 112 Z" fill="#689F38" />
                  <path d="M42 10 L62 72 Q42 78 24 72 Z" fill="#7CB342" opacity="0.6" />
                </g>

                {/* Top-Left Duo Trees */}
                <g transform="translate(110, 10)">
                  <rect x="28" y="88" width="12" height="28" fill="#5D3A1A" />
                  <rect x="68" y="85" width="14" height="32" fill="#5D3A1A" />
                  <path d="M34 15 L62 85 Q34 95 6 85 Z" fill="#689F38" />
                  <path d="M75 5 L108 85 Q75 96 42 85 Z" fill="#558B2F" />
                </g>

                {/* Left Tiered Pine Tree */}
                <g transform="translate(65, 385)">
                  <ellipse cx="40" cy="135" rx="26" ry="9" fill="#5D9421" />
                  <rect x="33" y="106" width="14" height="28" fill="#5D3A1A" />
                  <path d="M40 70 L78 112 Q40 122 2 112 Z" fill="#33691E" />
                  <path d="M40 42 L72 86 Q40 96 8 86 Z" fill="#558B2F" />
                  <path d="M40 14 L64 58 Q40 66 16 58 Z" fill="#689F38" />
                </g>

                {/* Right Lush Leafy Oak Tree */}
                <g transform="translate(555, 355)">
                  <ellipse cx="75" cy="185" rx="45" ry="14" fill="#5D9421" />
                  <path d="M63 125 L60 185 H90 L87 125 Z" fill="#6D4C2A" />
                  <circle cx="45" cy="95" r="42" fill="#2E7D32" />
                  <circle cx="105" cy="95" r="42" fill="#2E7D32" />
                  <circle cx="75" cy="65" r="48" fill="#388E3C" />
                  <circle cx="75" cy="105" r="44" fill="#43A047" />
                  <circle cx="62" cy="58" r="24" fill="#66BB6A" opacity="0.6" />
                </g>

                {/* Lower Center Cypress Tree */}
                <g transform="translate(362, 575)">
                  <ellipse cx="26" cy="128" rx="20" ry="7" fill="#5D9421" />
                  <rect x="21" y="98" width="10" height="30" fill="#6D4C2A" />
                  <ellipse cx="26" cy="60" rx="24" ry="48" fill="#2E7D32" />
                  <ellipse cx="22" cy="54" rx="15" ry="36" fill="#43A047" />
                </g>

                {/* Red-Spotted Mushrooms */}
                <g transform="translate(675, 86)">
                  <rect x="10" y="14" width="10" height="14" rx="4" fill="#FFF8E1" />
                  <path d="M2 16 Q15 -2 28 16 Z" fill="#E53935" />
                  <circle cx="11" cy="10" r="2.5" fill="#FFFFFF" />
                  <circle cx="19" cy="11" r="2" fill="#FFFFFF" />
                </g>
                <g transform="translate(320, 705)">
                  <rect x="12" y="16" width="12" height="16" rx="4" fill="#FFF8E1" />
                  <path d="M2 18 Q18 -3 34 18 Z" fill="#E53935" />
                  <circle cx="13" cy="10" r="3" fill="#FFFFFF" />
                  <circle cx="22" cy="12" r="2.5" fill="#FFFFFF" />
                </g>

                {/* Wooden Signpost */}
                <g transform="translate(650, 675)">
                  <rect x="26" y="20" width="10" height="62" rx="3" fill="#8D5B2B" />
                  <polygon points="4,16 58,24 58,48 4,40" fill="#D7995B" stroke="#6D411A" strokeWidth="3" />
                  <polygon points="14,28 26,21 26,26 44,29 44,36 26,33 26,38" fill="#FFF3E0" />
                </g>
              </svg>

              {/* Interactive Numbered 3D Circular Level Pads for This Chapter */}
              {chapterNodes.map((node, localIdx) => {
                const pos = getNodePosition(localIdx, chapterNodes.length);
                const stars = getLevelStars(node.lesson);
                const isSelected =
                  node.globalLevelNumber === selectedNode.globalLevelNumber;
                const isCompleted = Boolean(
                  user?.completedLessons.includes(node.lesson.id)
                );
                const isBoss = node.lesson.type === 'boss';

                return (
                  <div
                    key={node.lesson.id}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
                  >
                    {isSelected && (
                      <div className="mb-1 flex items-center gap-1 rounded-full border-2 border-[#231709] bg-[#FFF8E1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#231709] shadow-md animate-bounce">
                        <span>⚔️ Hero Here</span>
                        <span>·</span>
                        <span>{isCompleted ? 'Cleared!' : 'Ready!'}</span>
                      </div>
                    )}

                    {/* 3 Arched Golden Cartoon Stars */}
                    <div className="flex items-end justify-center -mb-2.5 z-20 pointer-events-none">
                      <CartoonArchedStar filled={stars >= 1} position="left" />
                      <CartoonArchedStar filled={stars >= 2} position="center" />
                      <CartoonArchedStar filled={stars >= 3} position="right" />
                    </div>

                    {/* Chunky 3D Glossy Blue Circular Level Pad */}
                    <button
                      type="button"
                      onClick={() => handleClickLevelNode(node)}
                      onDoubleClick={() => navigate(`/lesson/${node.lesson.id}`)}
                      aria-label={`Level ${node.globalLevelNumber}: ${node.lesson.title} (${stars} of 3 stars)`}
                      className={`group relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border-[3.5px] border-[#26180B] transition-transform duration-150 cursor-pointer ${
                        isSelected
                          ? 'scale-110 ring-4 ring-[#FFF59D] shadow-[0_8px_0_0_#014377,0_14px_24px_rgba(0,0,0,0.45)]'
                          : 'hover:scale-105 shadow-[0_6px_0_0_#014377,0_10px_18px_rgba(0,0,0,0.35)]'
                      } ${
                        isBoss
                          ? 'bg-gradient-to-b from-[#CE93D8] via-[#AB47BC] to-[#7B1FA2]'
                          : 'bg-gradient-to-b from-[#64D8FF] via-[#29B6F6] to-[#0288D1]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-1 rounded-full border-2 border-white/45"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-2.5 top-2 h-3 w-6 -rotate-12 rounded-full bg-white/65"
                      />
                      <span className="relative z-10 font-display text-2xl sm:text-3xl font-extrabold text-[#3E2723] drop-shadow-[0_1px_0_rgba(255,255,255,0.65)] tabular-nums">
                        {node.globalLevelNumber}
                      </span>
                    </button>

                    {/* Level Title Label Below Pad */}
                    <button
                      type="button"
                      onClick={() => handleClickLevelNode(node)}
                      className={`mt-2 rounded-full border-2 border-[#26180B] px-3 py-0.5 text-[11px] font-extrabold whitespace-nowrap shadow-sm cursor-pointer ${
                        isSelected
                          ? 'bg-[#FFE082] text-[#26180B]'
                          : 'bg-[#26180B]/90 text-white hover:bg-[#26180B]'
                      }`}
                    >
                      {isBoss
                        ? `⚔️ Boss: ${node.bossName}`
                        : `Level ${node.globalLevelNumber}: ${node.lesson.title}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Organized 4-Stage Level Breakdown & Launcher */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <div className="glass-panel rounded-3xl p-6 space-y-5 border-2 border-[#00D4FF]/45">
            {/* Level Header + 3 Stars */}
            <div className="flex items-center gap-4 border-b border-purple-300/20 pb-4">
              <div className="flex flex-col items-center shrink-0">
                <div className="flex items-end justify-center -mb-2">
                  <CartoonArchedStar
                    filled={getLevelStars(selectedNode.lesson) >= 1}
                    position="left"
                  />
                  <CartoonArchedStar
                    filled={getLevelStars(selectedNode.lesson) >= 2}
                    position="center"
                  />
                  <CartoonArchedStar
                    filled={getLevelStars(selectedNode.lesson) >= 3}
                    position="right"
                  />
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-[#26180B] bg-gradient-to-b from-[#64D8FF] via-[#29B6F6] to-[#0288D1] font-display text-2xl font-extrabold text-[#3E2723] shadow-[0_4px_0_0_#014377]">
                  {selectedNode.globalLevelNumber}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#00D4FF]">
                  Chapter {selectedNode.worldNumber}: {selectedNode.worldName}
                </div>
                <h3 className="mt-0.5 font-display text-xl font-extrabold text-white">
                  Level {selectedNode.globalLevelNumber}: {selectedNode.lesson.title}
                </h3>
                <p className="mt-1 text-xs text-purple-100/80">
                  {selectedNode.lesson.summary}
                </p>
              </div>
            </div>

            {/* 4 Organized Stages Inside This Level */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold uppercase tracking-wider text-amber-300">
                  4 Stages in Level {selectedNode.globalLevelNumber}
                </span>
                <span className="text-purple-200/75 tabular-nums">
                  +{selectedNode.lesson.xpReward} XP Total
                </span>
              </div>

              <div className="space-y-2">
                {LEVEL_STAGES.map((st) => (
                  <button
                    key={st.stageNum}
                    type="button"
                    onClick={() => {
                      playPopSound();
                      navigate(
                        `/lesson/${selectedNode.lesson.id}/stage/${st.stageNum}`
                      );
                    }}
                    className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all hover:brightness-110 cursor-pointer ${st.accent}`}
                  >
                    <div>
                      <div className="text-xs font-extrabold text-white">
                        {st.title}
                      </div>
                      <div className="mt-0.5 text-[11px] opacity-85">
                        {st.subtitle}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-slate-950/60 px-2.5 py-1 text-[11px] font-extrabold text-amber-300">
                      {st.badge} →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Primary CTA to Start at Stage 1 or Stage 2 */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  navigate(`/lesson/${selectedNode.lesson.id}/stage/2`);
                }}
                className="arcade-btn-primary inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-extrabold text-white cursor-pointer"
              >
                <Swords className="h-4 w-4" />
                Play CodeCombat Stage
              </button>
              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  navigate(`/lesson/${selectedNode.lesson.id}/stage/1`);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-cyan-400/45 bg-cyan-500/15 px-4 py-3.5 text-xs font-extrabold text-cyan-100 hover:bg-cyan-500/25 cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Start From Stage 1
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
