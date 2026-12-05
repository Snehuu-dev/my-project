import {
  CheckCircle2,
  ChevronRight,
  Code2,
  Flame,
  Heart,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  StepForward,
  Sword,
  Trophy,
  Wand2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import {
  CODECOMBAT_MISSIONS,
  getMissionForLessonOrLevel,
  simulateCodeCombatMission,
  type CodeCombatMission,
  type SimulationResult,
} from '../data/codeCombatMissions.ts';
import {
  CAMPAIGN_LANGUAGES,
  CAMPAIGN_LANGUAGE_ORDER,
} from '../data/languageCampaigns.ts';
import {
  playGentleRetry,
  playPopSound,
  playStarChime,
  playVictoryFanfare,
} from '../utils/gameSound.ts';

type HeroClassId = 'knight' | 'mage' | 'ranger';

interface HeroClassMeta {
  id: HeroClassId;
  name: string;
  title: string;
  accent: string;
  weapon: string;
}

const HERO_CLASSES: HeroClassMeta[] = [
  {
    id: 'knight',
    name: 'Sir Pip',
    title: 'Vanguard Knight',
    accent: '#38BDF8',
    weapon: 'Runeblade & Shield',
  },
  {
    id: 'mage',
    name: 'Aria',
    title: 'Arcane Battlemage',
    accent: '#C084FC',
    weapon: 'Fireball Staff',
  },
  {
    id: 'ranger',
    name: 'Nova',
    title: 'Cyber Ranger',
    accent: '#34D399',
    weapon: 'Plasma Katana',
  },
];

interface CodeCombatArenaProps {
  initialMissionIdOrLevel?: string | number;
  onMissionWin?: (mission: CodeCombatMission, stars: number) => void;
  compactHeader?: boolean;
  hideMissionBar?: boolean;
  overrideTitle?: string;
}

export function CodeCombatArena({
  initialMissionIdOrLevel = 1,
  onMissionWin,
  compactHeader = false,
  hideMissionBar = false,
  overrideTitle,
}: CodeCombatArenaProps) {
  const {
    user,
    completeLesson,
    selectedLanguage,
    setSelectedLanguage,
    selectedHeroClass,
    setSelectedHeroClass,
    selectedBiome,
  } = useApp();

  const [selectedMissionId, setSelectedMissionId] = useState<string>(() => {
    return getMissionForLessonOrLevel(initialMissionIdOrLevel).id;
  });

  useEffect(() => {
    const resolved = getMissionForLessonOrLevel(initialMissionIdOrLevel);
    setSelectedMissionId(resolved.id);
  }, [initialMissionIdOrLevel]);

  const mission = useMemo(
    () =>
      CODECOMBAT_MISSIONS.find((m) => m.id === selectedMissionId) ||
      CODECOMBAT_MISSIONS[0],
    [selectedMissionId]
  );

  const language = selectedLanguage;
  const setLanguage = setSelectedLanguage;
  const heroClass = selectedHeroClass;
  const setHeroClass = setSelectedHeroClass;

  const [codeByMission, setCodeByMission] = useState<Record<string, string>>({});
  const [clearedStarsByMission, setClearedStarsByMission] = useState<
    Record<string, number>
  >({
    'cc-level-1': 3,
  });

  const getLanguageStarterCode = (m: CodeCombatMission, lang: typeof language) => {
    if (lang === 'python') return m.starterCodePy;
    if (lang === 'cpp') {
      return `// C++20 Tactical Hero Script\n${m.starterCodeJs.replace(
        /\bconst enemy\b/g,
        'auto enemy'
      )}`;
    }
    if (lang === 'java') {
      return `// Java 21 Tactical Hero Script\n${m.starterCodeJs.replace(
        /\bconst enemy\b/g,
        'var enemy'
      )}`;
    }
    if (lang === 'typescript') {
      return `// TypeScript 5 Tactical Hero Script\n${m.starterCodeJs}`;
    }
    return m.starterCodeJs;
  };

  const getLanguageSolutionCode = (m: CodeCombatMission, lang: typeof language) => {
    if (lang === 'python') return m.solutionCodePy;
    if (lang === 'cpp') {
      return m.solutionCodeJs.replace(/\bconst enemy\b/g, 'auto enemy');
    }
    if (lang === 'java') {
      return m.solutionCodeJs.replace(/\bconst enemy\b/g, 'var enemy');
    }
    return m.solutionCodeJs;
  };

  const codeKey = `${mission.id}:${language}`;
  const currentCode =
    codeByMission[codeKey] ?? getLanguageStarterCode(mission, language);

  const setCurrentCode = (next: string) => {
    setCodeByMission((prev) => ({ ...prev, [codeKey]: next }));
  };

  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [frameIndex, setFrameIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2>(1);
  const timerRef = useRef<number | null>(null);

  // Reset simulation when switching missions or languages
  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsPlaying(false);
    setSimResult(null);
    setFrameIndex(0);
  }, [mission.id, language]);

  // Playback interval loop
  useEffect(() => {
    if (!isPlaying || !simResult) return;

    const intervalMs = playbackSpeed === 2 ? 260 : 480;
    timerRef.current = window.setInterval(() => {
      setFrameIndex((prev) => {
        const next = prev + 1;
        if (next >= simResult.frames.length - 1) {
          setIsPlaying(false);
          const finalFrame = simResult.frames[simResult.frames.length - 1];
          if (simResult.success) {
            playVictoryFanfare();
          } else if (finalFrame?.actionType === 'defeat') {
            playGentleRetry();
          }
          return simResult.frames.length - 1;
        }

        const frame = simResult.frames[next];
        if (frame.actionType === 'collect' || frame.actionType === 'potion') {
          playStarChime();
        } else if (frame.actionType === 'attack' || frame.actionType === 'cast') {
          playPopSound();
        }
        return next;
      });
    }, intervalMs);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPlaying, simResult, playbackSpeed]);

  const currentFrame = useMemo(() => {
    if (!simResult || simResult.frames.length === 0) {
      return {
        stepIndex: 0,
        activeLine: 0,
        heroX: mission.heroStart.x,
        heroY: mission.heroStart.y,
        heroHp: mission.heroStart.hp,
        heroMaxHp: mission.heroStart.maxHp,
        heroFacing: 'right' as const,
        actionType: 'idle' as const,
        enemies: mission.enemies,
        items: mission.items,
        logMessage: `Ready for battle! Write code or click spells in the Spellbook, then press CAST & RUN.`,
      };
    }
    return simResult.frames[Math.min(frameIndex, simResult.frames.length - 1)];
  }, [simResult, frameIndex, mission]);

  const handleRunSimulation = (customCode?: string) => {
    playPopSound();
    const codeToRun = customCode ?? currentCode;
    const result = simulateCodeCombatMission(mission, codeToRun, language);
    setSimResult(result);
    setFrameIndex(0);
    setIsPlaying(true);

    if (result.success) {
      setClearedStarsByMission((prev) => ({
        ...prev,
        [mission.id]: Math.max(prev[mission.id] ?? 0, result.starsEarned),
      }));
      if (user) {
        void completeLesson({
          lessonId: mission.lessonId,
          xpReward: mission.xpReward,
          coinReward: 50,
          isBoss: mission.levelNumber === 8,
        });
      }
      if (onMissionWin) {
        onMissionWin(mission, result.starsEarned);
      }
    }
  };

  const handleStepForward = () => {
    playPopSound();
    if (!simResult) {
      const result = simulateCodeCombatMission(mission, currentCode, language);
      setSimResult(result);
      setFrameIndex(Math.min(1, result.frames.length - 1));
      setIsPlaying(false);
      return;
    }
    setIsPlaying(false);
    setFrameIndex((prev) => Math.min(prev + 1, simResult.frames.length - 1));
  };

  const handleReset = () => {
    playPopSound();
    setIsPlaying(false);
    setSimResult(null);
    setFrameIndex(0);
  };

  const handleAutoSolve = () => {
    playStarChime();
    const winningCode = getLanguageSolutionCode(mission, language);
    setCurrentCode(winningCode);
    handleRunSimulation(winningCode);
  };

  const handleInsertSpell = (snippet: string) => {
    playPopSound();
    const trimmed = currentCode.replace(/\s+$/, '');
    const nextCode = trimmed ? `${trimmed}\n${snippet}\n` : `${snippet}\n`;
    setCurrentCode(nextCode);
  };

  const isMissionCompleted = (m: CodeCombatMission): number => {
    if (clearedStarsByMission[m.id]) return clearedStarsByMission[m.id];
    if (user?.completedLessons.includes(m.lessonId)) return 3;
    return 0;
  };

  const nextMission = useMemo(() => {
    const idx = CODECOMBAT_MISSIONS.findIndex((m) => m.id === mission.id);
    if (idx >= 0 && idx < CODECOMBAT_MISSIONS.length - 1) {
      return CODECOMBAT_MISSIONS[idx + 1];
    }
    return null;
  }, [mission.id]);

  const codeLines = currentCode.split('\n');
  const collectedGemsCount = currentFrame.items.filter((i) => i.collected).length;
  const totalGemsCount = currentFrame.items.length;
  const defeatedEnemiesCount = currentFrame.enemies.filter((e) => e.defeated).length;
  const totalEnemiesCount = currentFrame.enemies.length;

  const biomePalette = {
    meadow: {
      outerBg: 'from-[#1E4D2B] via-[#183D22] to-[#112A18]',
      floorTile: 'bg-[#65B741]/90 border-[#4E9430]',
      altFloorTile: 'bg-[#59A538]/90 border-[#47882B]',
      wallTile: 'bg-[#2C5E1E] border-[#1D4013]',
      waterTile: 'bg-[#38BDF8]/80 border-[#0284C7]',
    },
    dungeon: {
      outerBg: 'from-[#1F192E] via-[#171224] to-[#0F0B1A]',
      floorTile: 'bg-[#332B47] border-[#473D61]',
      altFloorTile: 'bg-[#2C253E] border-[#3F3556]',
      wallTile: 'bg-[#181324] border-[#2D2442]',
      waterTile: 'bg-[#0284C7]/75 border-[#0369A1]',
    },
    crystal: {
      outerBg: 'from-[#132A4A] via-[#0F203C] to-[#0A1528]',
      floorTile: 'bg-[#1E3A5F] border-[#38BDF8]/40',
      altFloorTile: 'bg-[#173052] border-[#38BDF8]/30',
      wallTile: 'bg-[#0D1B30] border-[#1E3A5F]',
      waterTile: 'bg-[#06B6D4]/70 border-[#22D3EE]',
    },
    cyber: {
      outerBg: 'from-[#23113A] via-[#180B2B] to-[#0D061A]',
      floorTile: 'bg-[#271542] border-[#A855F7]/40',
      altFloorTile: 'bg-[#201038] border-[#00D4FF]/35',
      wallTile: 'bg-[#110820] border-[#4C1D95]',
      waterTile: 'bg-[#EC4899]/60 border-[#F472B6]',
    },
  }[selectedBiome || mission.worldBiome];

  const activeHeroMeta =
    HERO_CLASSES.find((h) => h.id === heroClass) || HERO_CLASSES[0];

  return (
    <div className="rounded-3xl border-2 border-amber-400/35 bg-[#120D28]/95 shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden">
      {/* Top Bar: CodeCombat Level Node Switcher & Hero Class Selector */}
      <div className="border-b border-purple-400/20 bg-gradient-to-r from-[#1A1238] via-[#22174A] to-[#172347] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-[0_4px_0_#9A3412]">
              <Sword className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  Adventure Arena
                </span>
                <span className="text-xs text-cyan-300 font-semibold">
                  · {mission.conceptBadge}
                </span>
              </div>
              {!compactHeader && (
                <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">
                  {overrideTitle || `Level ${mission.levelNumber}: ${mission.title}`}
                </h2>
              )}
            </div>
          </div>

          {/* Hero Class Picker */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-200/75">
              Hero Class:
            </span>
            {HERO_CLASSES.map((hc) => {
              const active = hc.id === heroClass;
              return (
                <button
                  key={hc.id}
                  type="button"
                  onClick={() => {
                    playPopSound();
                    setHeroClass(hc.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-[0_3px_0_#92400E]'
                      : 'border border-purple-400/30 bg-[#1B1339] text-purple-100 hover:border-cyan-400/60'
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  {hc.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Circular Level Pads Bar (Levels 1-8) */}
        {!hideMissionBar && (
          <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-1.5 pt-2">
            {CODECOMBAT_MISSIONS.map((m) => {
              const isSelected = m.id === mission.id;
              const stars = isMissionCompleted(m);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playPopSound();
                    setSelectedMissionId(m.id);
                  }}
                  className={`group relative flex items-center gap-2.5 rounded-2xl px-3.5 py-2 transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white shadow-[0_4px_0_#075985] -translate-y-0.5'
                      : 'border border-purple-400/25 bg-[#160F30]/90 text-purple-100 hover:border-cyan-400/50'
                  }`}
                >
                  {/* Mini 3D Circular Number Pad */}
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full font-display text-xs font-black ${
                      isSelected
                        ? 'bg-[#0C4A6E] text-amber-300'
                        : stars > 0
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'bg-purple-900/70 text-white'
                    }`}
                  >
                    {m.levelNumber}
                  </span>
                  <div className="text-left">
                    <div className="text-xs font-bold leading-tight whitespace-nowrap">
                      {m.title.split(':')[1]?.trim() || m.title}
                    </div>
                    <div className="flex items-center gap-0.5 text-[11px] font-bold">
                      {[1, 2, 3].map((s) => (
                        <span
                          key={s}
                          className={
                            s <= stars ? 'text-amber-300' : 'text-slate-500/70'
                          }
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main split-screen coding game: live battlefield and guided code editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): 2D Tactical RPG Battlefield */}
        <div
          className={`lg:col-span-7 flex flex-col justify-between bg-gradient-to-b ${biomePalette.outerBg} p-5 border-b lg:border-b-0 lg:border-r border-purple-400/20`}
        >
          {/* Top Battlefield HUD: Hero HP, Mission Goals & Par Stars */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-slate-950/75 px-4 py-3 backdrop-blur-md">
            {/* Hero Stats */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                <div className="w-28">
                  <div className="flex justify-between text-[11px] font-bold text-white tabular-nums">
                    <span>{activeHeroMeta.name}</span>
                    <span>
                      {currentFrame.heroHp}/{currentFrame.heroMaxHp} HP
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-emerald-400 transition-all duration-300"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(
                            100,
                            (currentFrame.heroHp / currentFrame.heroMaxHp) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {totalGemsCount > 0 && (
                <div className="text-xs font-bold text-amber-300 tabular-nums">
                  💎 {collectedGemsCount}/{totalGemsCount} Loot
                </div>
              )}
              {totalEnemiesCount > 0 && (
                <div className="text-xs font-bold text-cyan-300 tabular-nums">
                  ⚔ {defeatedEnemiesCount}/{totalEnemiesCount} Foes
                </div>
              )}
            </div>

            {/* 3 Golden Star Objectives */}
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="text-slate-300">Bonus 3★ Goal:</span>
              <span className="text-amber-300 tabular-nums">
                ≤ {mission.parLines} lines
              </span>
            </div>
          </div>

          {/* Mission Briefing Banner */}
          <div className="mt-3 rounded-2xl border border-cyan-400/25 bg-slate-950/65 px-4 py-2.5 text-xs text-slate-200">
            <strong className="text-amber-300">Mission Orders:</strong>{' '}
            {mission.briefing}
          </div>

          {/* 2D Tile Grid Arena */}
          <div className="my-4 flex items-center justify-center">
            <div
              className="cv-battle-grid relative grid gap-1.5 rounded-3xl border-4 border-slate-900/90 bg-slate-950/80 p-3 shadow-[inset_0_4px_20px_rgba(0,0,0,0.7)]"
              style={{
                gridTemplateColumns: `repeat(${mission.gridWidth}, minmax(0, 1fr))`,
                width: '100%',
                maxWidth: '540px',
              }}
            >
              {mission.tiles.map((rowStr, rIdx) =>
                rowStr.split('').map((tileChar, cIdx) => {
                  const isAlt = (rIdx + cIdx) % 2 === 1;
                  const isHeroHere =
                    currentFrame.heroX === cIdx && currentFrame.heroY === rIdx;
                  const enemyHere = currentFrame.enemies.find(
                    (e) => !e.defeated && e.x === cIdx && e.y === rIdx
                  );
                  const defeatedEnemyHere = currentFrame.enemies.find(
                    (e) => e.defeated && e.x === cIdx && e.y === rIdx
                  );
                  const itemHere = currentFrame.items.find(
                    (it) => !it.collected && it.x === cIdx && it.y === rIdx
                  );
                  const isAttackTarget =
                    (currentFrame.actionType === 'attack' ||
                      currentFrame.actionType === 'cast') &&
                    currentFrame.targetPos?.x === cIdx &&
                    currentFrame.targetPos?.y === rIdx;

                  let tileClass = isAlt
                    ? biomePalette.altFloorTile
                    : biomePalette.floorTile;
                  if (tileChar === '#') tileClass = biomePalette.wallTile;
                  if (tileChar === '~') tileClass = biomePalette.waterTile;

                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`relative aspect-square rounded-xl border-2 flex items-center justify-center select-none transition-all duration-200 ${tileClass} ${
                        isAttackTarget
                          ? 'ring-4 ring-amber-400 scale-105 bg-orange-500/40'
                          : ''
                      }`}
                    >
                      {/* Coordinate label on hover */}
                      <span className="pointer-events-none absolute bottom-0.5 right-1 text-[9px] font-mono text-white/25">
                        {cIdx},{rIdx}
                      </span>

                      {/* Wall / Tree / Rock */}
                      {tileChar === '#' && (
                        <div className="flex flex-col items-center justify-center">
                          {mission.worldBiome === 'meadow' ? (
                            <svg viewBox="0 0 36 36" className="h-9 w-9 drop-shadow">
                              <rect x="15" y="24" width="6" height="8" rx="1" fill="#78350F" />
                              <polygon points="18,3 5,21 31,21" fill="#15803D" />
                              <polygon points="18,9 7,26 29,26" fill="#22C55E" />
                            </svg>
                          ) : (
                            <div className="h-8 w-8 rounded-lg border-2 border-slate-700/80 bg-slate-800/90 shadow-inner flex items-center justify-center">
                              <div className="h-3 w-3 rounded-sm bg-slate-700" />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Water waves */}
                      {tileChar === '~' && (
                        <span className="text-lg opacity-80" aria-hidden="true">
                          〰️
                        </span>
                      )}

                      {/* Floor Spikes */}
                      {tileChar === '^' && (
                        <svg viewBox="0 0 36 36" className="h-8 w-8">
                          <polygon points="8,28 12,12 16,28" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
                          <polygon points="15,28 19,9 23,28" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
                          <polygon points="21,28 25,13 29,28" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
                        </svg>
                      )}

                      {/* Exit Goal Portal */}
                      {tileChar === 'G' && (
                        <div className="relative flex h-10 w-10 items-center justify-center">
                          <div className="absolute inset-0 animate-ping rounded-full bg-amber-400/35" />
                          <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-amber-200 bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 shadow-[0_0_16px_rgba(251,191,36,0.85)]">
                            <Trophy className="h-4 w-4 text-slate-950" />
                          </div>
                        </div>
                      )}

                      {/* Collectible Items: Gem, Potion, Chest */}
                      {itemHere && (
                        <div className="z-10 flex flex-col items-center animate-bounce">
                          {itemHere.kind === 'gem' && (
                            <svg viewBox="0 0 32 32" className="h-8 w-8 drop-shadow-[0_2px_6px_rgba(56,189,248,0.8)]">
                              <polygon
                                points="16,3 28,12 16,29 4,12"
                                fill="#38BDF8"
                                stroke="#E0F2FE"
                                strokeWidth="2"
                              />
                              <polygon points="16,3 22,12 16,29 10,12" fill="#7DD3FC" opacity="0.65" />
                            </svg>
                          )}
                          {itemHere.kind === 'potion' && (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-emerald-200 bg-emerald-500 text-xs font-black text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.8)]">
                              +HP
                            </div>
                          )}
                          {itemHere.kind === 'chest' && (
                            <div className="flex h-8 w-9 items-center justify-center rounded-lg border-2 border-amber-200 bg-gradient-to-b from-amber-400 to-amber-600 text-[11px] font-black text-slate-950 shadow-md">
                              ★
                            </div>
                          )}
                        </div>
                      )}

                      {/* Defeated Enemy Marker */}
                      {defeatedEnemyHere && !enemyHere && !isHeroHere && (
                        <span className="text-xs font-bold text-slate-400/60">
                          ✕
                        </span>
                      )}

                      {/* Living Enemy Unit with HP Bar */}
                      {enemyHere && (
                        <div className="z-20 flex flex-col items-center">
                          {/* Enemy Name + Mini HP Bar */}
                          <div className="mb-0.5 rounded bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-extrabold text-rose-300 border border-rose-500/40 whitespace-nowrap">
                            {enemyHere.name} {enemyHere.hp}HP
                          </div>
                          {enemyHere.kind === 'dragon' ? (
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-rose-300 bg-gradient-to-br from-rose-600 via-purple-700 to-amber-500 shadow-[0_0_15px_rgba(244,63,94,0.8)]">
                              <Flame className="h-5 w-5 text-amber-200" />
                            </div>
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-rose-300 bg-gradient-to-b from-rose-500 to-rose-800 text-xs font-black text-white shadow-md">
                              {enemyHere.kind === 'ogre' ? '👹' : '👾'}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Player Hero Sprite */}
                      {isHeroHere && (
                        <div className="z-30 relative flex flex-col items-center">
                          {/* Speech Bubble */}
                          {currentFrame.speechBubble && (
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-amber-300 bg-slate-950 px-2 py-0.5 text-[10px] font-extrabold text-amber-300 shadow-lg">
                              {currentFrame.speechBubble}
                            </div>
                          )}
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-white shadow-[0_6px_14px_rgba(0,0,0,0.65)] transition-transform ${
                              currentFrame.actionType === 'attack' ||
                              currentFrame.actionType === 'cast'
                                ? 'scale-125 ring-4 ring-amber-300'
                                : ''
                            }`}
                            style={{
                              background:
                                heroClass === 'knight'
                                  ? 'linear-gradient(135deg, #38BDF8, #0284C7)'
                                  : heroClass === 'mage'
                                    ? 'linear-gradient(135deg, #C084FC, #7C3AED)'
                                    : 'linear-gradient(135deg, #34D399, #059669)',
                            }}
                          >
                            {heroClass === 'knight' && (
                              <Sword className="h-5 w-5 text-white" />
                            )}
                            {heroClass === 'mage' && (
                              <Wand2 className="h-5 w-5 text-white" />
                            )}
                            {heroClass === 'ranger' && (
                              <Shield className="h-5 w-5 text-white" />
                            )}
                          </div>
                        </div>
                      )}

                      {/* Floating Damage / Loot Text */}
                      {currentFrame.floatingText &&
                        currentFrame.floatingText.x === cIdx &&
                        currentFrame.floatingText.y === rIdx && (
                          <div
                            className="pointer-events-none absolute -top-6 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-950/95 px-2 py-0.5 text-[11px] font-black shadow-lg border border-white/20"
                            style={{ color: currentFrame.floatingText.color }}
                          >
                            {currentFrame.floatingText.text}
                          </div>
                        )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Bottom Execution Controls & Timeline Bar */}
          <div className="space-y-3 rounded-2xl border border-white/15 bg-slate-950/80 p-3.5 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleRunSimulation()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 px-5 py-2.5 text-xs font-black text-slate-950 shadow-[0_4px_0_#92400E] hover:brightness-105 active:translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 fill-slate-950" />
                  CAST &amp; RUN CODE
                </button>

                <button
                  type="button"
                  onClick={handleStepForward}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  Step
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/30 bg-purple-950/60 px-3 py-2.5 text-xs font-semibold text-purple-200 hover:border-cyan-400/50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  ResetHero
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPlaybackSpeed((prev) => (prev === 1 ? 2 : 1))
                  }
                  className="rounded-lg border border-purple-400/30 bg-[#1B133A] px-2.5 py-1.5 text-[11px] font-bold text-amber-300 cursor-pointer"
                >
                  Speed: {playbackSpeed}x
                </button>
                {simResult && (
                  <span className="text-xs font-mono text-slate-300 tabular-nums">
                    Step {frameIndex}/{simResult.frames.length - 1}
                  </span>
                )}
              </div>
            </div>

            {/* Live Action Log + Victory Banner */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs ${
                simResult &&
                frameIndex === simResult.frames.length - 1 &&
                simResult.success
                  ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-100'
                  : simResult &&
                      frameIndex === simResult.frames.length - 1 &&
                      !simResult.success
                    ? 'border border-amber-400/50 bg-amber-500/15 text-amber-100'
                    : 'bg-slate-900/90 text-cyan-200'
              }`}
            >
              <div className="flex items-center gap-2 font-medium">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                <span>{currentFrame.logMessage}</span>
              </div>

              {simResult &&
                frameIndex === simResult.frames.length - 1 &&
                simResult.success &&
                nextMission && (
                  <button
                    type="button"
                    onClick={() => {
                      playPopSound();
                      setSelectedMissionId(nextMission.id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-black text-slate-950 hover:bg-emerald-300 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Next Mission: Level {nextMission.levelNumber}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols): Spellbook Methods Palette + Line-Highlighted IDE */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[#110C26] p-5">
          <div className="space-y-4">
            {/* Language Switcher + Auto-Fill Winning Spell Button */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-purple-400/30 bg-[#1B133B] p-1">
                {CAMPAIGN_LANGUAGE_ORDER.map((langId) => {
                  const prof = CAMPAIGN_LANGUAGES[langId];
                  const active = language === langId;
                  return (
                    <button
                      key={langId}
                      type="button"
                      onClick={() => {
                        playPopSound();
                        setLanguage(langId);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-amber-300 to-cyan-300 text-slate-950'
                          : 'text-purple-200 hover:text-white'
                      }`}
                    >
                      {prof.name}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAutoSolve}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400/25 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Wand2 className="h-3.5 w-3.5" />
                Auto-Fill Winning Spell
              </button>
            </div>

            {/* Clickable Spellbook Equipment Palette */}
            <div className="rounded-2xl border border-purple-400/25 bg-[#181134] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  Guided commands · {CAMPAIGN_LANGUAGES[language].shortLabel} · Click to insert
                </span>
                <span className="text-[11px] text-purple-300/75">
                  {activeHeroMeta.weapon}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {mission.spellbook.map((spell) => {
                  const sig =
                    language === 'python'
                      ? spell.signaturePy
                      : spell.signatureJs;
                  const snippet =
                    language === 'python' ? spell.insertPy : spell.insertJs;
                  return (
                    <button
                      key={sig}
                      type="button"
                      onClick={() => handleInsertSpell(snippet)}
                      className="group flex flex-col items-start rounded-xl border border-cyan-400/25 bg-[#110B26] px-3 py-2 text-left transition-all hover:border-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                    >
                      <code className="font-mono text-xs font-bold text-cyan-300 group-hover:text-amber-300">
                        + {sig}
                      </code>
                      <span className="mt-0.5 text-[11px] text-purple-200/75">
                        {spell.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Code Editor with Active Line Execution Tracker */}
            <div className="overflow-hidden rounded-2xl border border-purple-400/30 bg-[#0B071B]">
              <div className="flex items-center justify-between border-b border-purple-400/20 bg-[#150E30] px-4 py-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Code2 className="h-4 w-4 text-cyan-400" />
                  <span>
                    {CAMPAIGN_LANGUAGES[language].fileExt}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  {currentFrame.activeLine > 0 && (
                    <span className="font-mono font-bold text-amber-300">
                      Executing Line {currentFrame.activeLine}
                    </span>
                  )}
                  <span className="text-purple-300/75 tabular-nums">
                    Par: {mission.parLines} lines
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-12">
                {/* Line Numbers Column with Active Line Highlight */}
                <div className="col-span-1 select-none border-r border-purple-400/15 bg-[#100A24] py-3 text-center font-mono text-xs leading-6">
                  {codeLines.map((_, idx) => {
                    const lineNum = idx + 1;
                    const isExecuting = currentFrame.activeLine === lineNum;
                    return (
                      <div
                        key={lineNum}
                        className={`${
                          isExecuting
                            ? 'bg-amber-400 font-black text-slate-950'
                            : 'text-purple-400/50'
                        }`}
                      >
                        {lineNum}
                      </div>
                    );
                  })}
                </div>

                {/* Editable Code Textarea */}
                <div className="col-span-11">
                  <textarea
                    value={currentCode}
                    onChange={(e) => setCurrentCode(e.target.value)}
                    spellCheck={false}
                    rows={9}
                    aria-label="Hero mission code editor"
                    className="code-editor w-full resize-y bg-transparent p-3 font-mono text-xs leading-6 text-cyan-100 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Mission Goals Checklist & Pro Tip */}
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-purple-400/25 bg-[#171033] p-3.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-white">
                Mission Objectives (3 Golden Stars)
              </div>
              <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                <div className="flex items-center gap-2 text-purple-100">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      simResult?.goalsStatus.reachedGoal
                        ? 'text-emerald-400'
                        : 'text-slate-600'
                    }`}
                  />
                  <span>Reach Exit Portal (G)</span>
                </div>
                {mission.goals.collectAllGems && (
                  <div className="flex items-center gap-2 text-purple-100">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        simResult?.goalsStatus.collectedGems
                          ? 'text-emerald-400'
                          : 'text-slate-600'
                      }`}
                    />
                    <span>Collect All Gems/Chests</span>
                  </div>
                )}
                {mission.goals.defeatAllEnemies && (
                  <div className="flex items-center gap-2 text-purple-100">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        simResult?.goalsStatus.defeatedEnemies
                          ? 'text-emerald-400'
                          : 'text-slate-600'
                      }`}
                    />
                    <span>Defeat Blocking Enemies</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-amber-200">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      simResult?.goalsStatus.underParLines
                        ? 'text-amber-400'
                        : 'text-slate-600'
                    }`}
                  />
                  <span>Bonus ★: ≤ {mission.parLines} lines of code</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-cyan-100">
              <strong className="text-cyan-300">Mentor Tip:</strong>{' '}
              {mission.proTip}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
