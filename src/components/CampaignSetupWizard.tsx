import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  Map,
  Play,
  Shield,
  Sparkles,
  Sword,
  Wand2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import {
  CAMPAIGN_LANGUAGES,
  CAMPAIGN_LANGUAGE_ORDER,
  type CampaignLanguageId,
  type HeroClassId,
  type MapBiomeId,
} from '../data/languageCampaigns.ts';
import { playPopSound, playStarChime, playVictoryFanfare } from '../utils/gameSound.ts';

const BIOME_OPTIONS: Array<{
  id: MapBiomeId;
  name: string;
  subtitle: string;
  previewBg: string;
}> = [
  {
    id: 'meadow',
    name: 'Emerald Meadow Trail',
    subtitle: 'Lush green hills, winding sandy road & sparkling river ponds',
    previewBg: 'from-[#65B741] via-[#4E9430] to-[#2C5E1E]',
  },
  {
    id: 'crystal',
    name: 'Crystal Cavern Keep',
    subtitle: 'Glowing cyan crystal bridges, mystic runes & underground lakes',
    previewBg: 'from-[#0284C7] via-[#1E3A5F] to-[#0D1B30]',
  },
  {
    id: 'cyber',
    name: 'Cyber Neon Citadel',
    subtitle: 'Dark-futuristic neon circuits, plasma portals & reactor cores',
    previewBg: 'from-[#7C3AED] via-[#3B0764] to-[#110820]',
  },
];

const HERO_OPTIONS: Array<{
  id: HeroClassId;
  name: string;
  role: string;
  weapon: string;
  accent: string;
}> = [
  {
    id: 'knight',
    name: 'Sir Pip',
    role: 'Vanguard Knight',
    weapon: 'Runeblade & Shield',
    accent: 'from-[#38BDF8] to-[#0284C7]',
  },
  {
    id: 'mage',
    name: 'Aria',
    role: 'Arcane Battlemage',
    weapon: 'Fireball Staff',
    accent: 'from-[#C084FC] to-[#7C3AED]',
  },
  {
    id: 'ranger',
    name: 'Nova',
    role: 'Cyber Ranger',
    weapon: 'Plasma Katana',
    accent: 'from-[#34D399] to-[#059669]',
  },
];

export function CampaignSetupWizard({
  onClose,
  isModal = false,
}: {
  onClose?: () => void;
  isModal?: boolean;
}) {
  const {
    selectedLanguage,
    selectedBiome,
    selectedHeroClass,
    completeCampaignSetup,
    navigate,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draftLang, setDraftLang] =
    useState<CampaignLanguageId>(selectedLanguage);
  const [draftBiome, setDraftBiome] = useState<MapBiomeId>(selectedBiome);
  const [draftHero, setDraftHero] = useState<HeroClassId>(selectedHeroClass);

  const activeProfile = CAMPAIGN_LANGUAGES[draftLang];
  const activeBiome =
    BIOME_OPTIONS.find((b) => b.id === draftBiome) || BIOME_OPTIONS[0];
  const activeHero =
    HERO_OPTIONS.find((h) => h.id === draftHero) || HERO_OPTIONS[0];

  const handleSelectLanguage = (langId: CampaignLanguageId) => {
    playPopSound();
    setDraftLang(langId);
    const prof = CAMPAIGN_LANGUAGES[langId];
    setDraftBiome(prof.defaultBiome);
    setDraftHero(prof.defaultHero);
  };

  const handleFinishAndContinue = (destination: '/paths' | '/lesson/intro-001/stage/2') => {
    playVictoryFanfare();
    completeCampaignSetup({
      language: draftLang,
      biome: draftBiome,
      hero: draftHero,
    });
    if (onClose) onClose();
    navigate(destination);
  };

  return (
    <div
      className={`rounded-3xl border-2 border-amber-400/45 bg-[#130D2B]/95 p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.75)] ${
        isModal ? 'max-w-4xl w-full mx-auto' : ''
      }`}
    >
      {/* Top Wizard Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-purple-300/20 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
            <Sparkles className="h-4 w-4" />
            <span>Step {step} of 3 · Personalize Your Coding Adventure</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
            {step === 1 && '1. Choose Your Coding Language'}
            {step === 2 && '2. Customize Your 2D Map World & Hero'}
            {step === 3 && `3. Your ${activeProfile.name} Map & Games Are Ready!`}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* 3-Step Indicator Pills */}
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  playPopSound();
                  setStep(s as 1 | 2 | 3);
                }}
                className={`h-8 rounded-xl px-3 font-display text-xs font-extrabold transition-all cursor-pointer ${
                  step === s
                    ? 'bg-amber-400 text-slate-950'
                    : step > s
                      ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                      : 'bg-purple-950/70 text-purple-300'
                }`}
              >
                Step {s}
              </button>
            ))}
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close setup wizard"
              className="rounded-xl border border-purple-300/30 bg-[#1C1440] p-2 text-purple-200 hover:border-cyan-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          STEP 1: USER CHOOSES CODING LANGUAGE
         ===================================================================== */}
      {step === 1 && (
        <div className="mt-6 space-y-6">
          <p className="text-sm text-purple-100/85">
            Select the programming language you want to master. We will automatically transform your <strong className="text-white">2D Winding Level Map</strong>, <strong className="text-amber-300">6 Campaign Chapters</strong>, and <strong className="text-cyan-300">CodeCombat Hero Missions</strong> to teach that language!
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAMPAIGN_LANGUAGE_ORDER.map((langId) => {
              const prof = CAMPAIGN_LANGUAGES[langId];
              const isSelected = draftLang === langId;
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => handleSelectLanguage(prof.id)}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-amber-300 bg-gradient-to-b from-[#261B54] to-[#171136] shadow-[0_8px_28px_rgba(251,191,36,0.22)] -translate-y-0.5'
                      : 'border-purple-300/20 bg-[#171136]/80 hover:border-cyan-400/50'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-extrabold text-cyan-300">
                        {prof.shortLabel}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-300">
                          <CheckCircle2 className="h-4 w-4" />
                          Selected
                        </span>
                      ) : (
                        <span className="text-[11px] text-purple-300/75">
                          {prof.difficultyLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-xl font-extrabold text-white">
                      {prof.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-purple-100/80">
                      {prof.tagline}
                    </p>
                  </div>

                  <div className="mt-4 rounded-xl border border-purple-300/15 bg-[#0C081D] p-2.5">
                    <div className="text-[10px] font-mono text-amber-300/90">
                      {prof.fileExt}
                    </div>
                    <pre className="mt-1 overflow-x-auto font-mono text-[11px] leading-relaxed text-cyan-200">
                      {prof.sampleHeroCode.split('\n').slice(0, 3).join('\n')}
                    </pre>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-purple-300/20 pt-5">
            <div className="text-xs text-purple-100/85">
              Chosen Track:{' '}
              <strong className="text-amber-300">{activeProfile.name}</strong> (
              {activeProfile.jobRole})
            </div>

            <button
              type="button"
              onClick={() => {
                playStarChime();
                setStep(2);
              }}
              className="arcade-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold text-white cursor-pointer"
            >
              Next: Customize Map &amp; Hero
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 2: MODIFY MAP WORLD BIOME & HERO CLASS
         ===================================================================== */}
      {step === 2 && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Choose 2D Map Biome Theme */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                <Map className="h-4 w-4" />
                <span>Choose Your 2D Level Map Theme</span>
              </div>
              <div className="space-y-2.5">
                {BIOME_OPTIONS.map((b) => {
                  const active = draftBiome === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        playPopSound();
                        setDraftBiome(b.id);
                      }}
                      className={`w-full flex items-center justify-between gap-4 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-amber-300 bg-[#22174A] shadow-md'
                          : 'border-purple-300/20 bg-[#161032] hover:border-cyan-400/45'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`h-11 w-11 shrink-0 rounded-xl border-2 border-white/40 bg-gradient-to-br ${b.previewBg}`}
                        />
                        <div>
                          <div className="font-display text-sm font-extrabold text-white">
                            {b.name}
                          </div>
                          <div className="mt-0.5 text-xs text-purple-200/80">
                            {b.subtitle}
                          </div>
                        </div>
                      </div>
                      {active && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-amber-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Choose Hero Class */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                <Sword className="h-4 w-4" />
                <span>Choose Your CodeCombat Hero Class</span>
              </div>
              <div className="space-y-2.5">
                {HERO_OPTIONS.map((h) => {
                  const active = draftHero === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => {
                        playPopSound();
                        setDraftHero(h.id);
                      }}
                      className={`w-full flex items-center justify-between gap-4 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-amber-300 bg-[#22174A] shadow-md'
                          : 'border-purple-300/20 bg-[#161032] hover:border-cyan-400/45'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-white/50 bg-gradient-to-br ${h.accent} text-white`}
                        >
                          {h.id === 'knight' && <Sword className="h-5 w-5" />}
                          {h.id === 'mage' && <Wand2 className="h-5 w-5" />}
                          {h.id === 'ranger' && <Shield className="h-5 w-5" />}
                        </div>
                        <div>
                          <div className="font-display text-sm font-extrabold text-white">
                            {h.name} · {h.role}
                          </div>
                          <div className="mt-0.5 text-xs text-purple-200/80">
                            Equipped with {h.weapon}
                          </div>
                        </div>
                      </div>
                      {active && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-amber-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-purple-300/20 pt-5">
            <button
              type="button"
              onClick={() => {
                playPopSound();
                setStep(1);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/30 bg-[#1B1340] px-4 py-2.5 text-xs font-bold text-purple-100 hover:border-cyan-400 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Language Choice
            </button>

            <button
              type="button"
              onClick={() => {
                playStarChime();
                setStep(3);
              }}
              className="arcade-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold text-white cursor-pointer"
            >
              Generate My {activeProfile.name} Map &amp; Games
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 3: PREVIEW TRANSFORMED MAP, CHAPTERS & GAMES -> CONTINUE
         ===================================================================== */}
      {step === 3 && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Transformed 6 Chapters Preview */}
            <div className="lg:col-span-7 rounded-2xl border border-cyan-400/35 bg-[#171138] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold uppercase tracking-wider text-cyan-300">
                  Your Customized {activeProfile.name} Campaign Map (6 Chapters)
                </span>
                <span className="font-mono text-amber-300">20 Levels Ready</span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[0, 1, 2, 3, 4, 5].map((chapNum) => {
                  const ov = activeProfile.chapterOverrides[chapNum];
                  return (
                    <div
                      key={chapNum}
                      className="rounded-xl border border-purple-300/20 bg-[#110C28] p-3"
                    >
                      <div className="text-[11px] font-bold text-amber-300">
                        Chapter {chapNum} · {ov.worldName}
                      </div>
                      <div className="mt-0.5 font-display text-xs font-bold text-white">
                        {ov.title}
                      </div>
                      <div className="mt-1 text-[11px] text-purple-200/75 truncate">
                        1. {ov.levelTitles[0]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Transformed Hero & CodeCombat Syntax Preview */}
            <div className="lg:col-span-5 rounded-2xl border border-amber-400/35 bg-[#171138] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  Your Hero &amp; Spellbook Setup
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-[#110C28] p-3 border border-purple-300/20">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${activeHero.accent} text-white`}
                  >
                    <Sword className="h-5 w-5" />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-white">
                      {activeHero.name} ({activeHero.role})
                    </div>
                    <div className="text-purple-200/80">
                      Map: {activeBiome.name}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0A0718] p-3.5 border border-purple-300/20">
                  <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300">
                    <span>{activeProfile.fileExt}</span>
                    <span>{activeProfile.shortLabel}</span>
                  </div>
                  <pre className="mt-2 font-mono text-xs leading-relaxed text-amber-200 overflow-x-auto">
                    {activeProfile.sampleHeroCode}
                  </pre>
                </div>
              </div>

              <div className="text-xs text-emerald-300 font-semibold flex items-center gap-1.5">
                <Code2 className="h-4 w-4 shrink-0" />
                <span>All 20 levels &amp; games are now configured for {activeProfile.name}!</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-purple-300/20 pt-5">
            <button
              type="button"
              onClick={() => {
                playPopSound();
                setStep(2);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/30 bg-[#1B1340] px-4 py-2.5 text-xs font-bold text-purple-100 hover:border-cyan-400 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Map &amp; Hero
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleFinishAndContinue('/paths')}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-400/15 px-5 py-3.5 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 cursor-pointer"
              >
                <Map className="h-4 w-4" />
                Open My {activeProfile.name} 2D Map
              </button>

              <button
                type="button"
                onClick={() => handleFinishAndContinue('/lesson/intro-001/stage/2')}
                className="arcade-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold text-white cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Continue to Level 1 ({activeProfile.name}) →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
