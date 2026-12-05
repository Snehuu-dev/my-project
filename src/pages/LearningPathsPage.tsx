import { Briefcase, Map, Swords } from 'lucide-react';
import { useState } from 'react';
import { CodeCombatArena } from '../components/CodeCombatArena.tsx';
import { CodingIntroGame } from '../components/CodingIntroGame.tsx';
import { JobReadinessGame } from '../components/JobReadinessGame.tsx';
import { StageMapWithCreature } from '../components/StageMapWithCreature.tsx';
import { useApp } from '../context/AppContext.tsx';
import { playPopSound } from '../utils/gameSound.ts';

export function LearningPathsPage() {
  const { navigate } = useApp();
  const [activeTab, setActiveTab] = useState<'map' | 'codecombat' | 'career'>('codecombat');

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-8">
      {/* Header & Clean 3-Tab Switcher (One View at a Time) */}
      <div className="flex flex-col justify-between gap-5 border-b border-purple-300/20 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#00D4FF]">
            ADVENTURE MODE · 6 WORLDS · 20+ MISSIONS
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Enter the coding arena
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-purple-100/80">
            Learn by doing: guide your hero with code, collect rewards and unlock new worlds.
          </p>
        </div>

        {/* 3-Tab View Switcher */}
        <div
          role="tablist"
          aria-label="Campaign map views"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-purple-300/25 bg-[#140E30] p-1.5"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'map'}
            onClick={() => {
              playPopSound();
              setActiveTab('map');
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'map'
                ? 'bg-gradient-to-r from-[#5B9B1E] via-[#0288D1] to-[#00D4FF] text-white shadow-md'
                : 'text-purple-200 hover:text-white'
            }`}
          >
            <Map className="h-4 w-4" />
            World map
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'codecombat'}
            onClick={() => {
              playPopSound();
              setActiveTab('codecombat');
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'codecombat'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md'
                : 'text-purple-200 hover:text-white'
            }`}
          >
            <Swords className="h-4 w-4" />
            Play missions
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'career'}
            onClick={() => {
              playPopSound();
              setActiveTab('career');
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'career'
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white shadow-md'
                : 'text-purple-200 hover:text-white'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            Career quests
          </button>
        </div>
      </div>

      {/* TAB 1: WORLD MAP */}
      {activeTab === 'map' && <StageMapWithCreature />}

      {/* TAB 2: PLAY MISSIONS */}
      {activeTab === 'codecombat' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-purple-100/85">
              Choose a mission, use guided command blocks to build your first instructions, then edit the real code and run your hero through the arena.
            </p>
            <button
              type="button"
              onClick={() => {
                playPopSound();
                navigate('/courses');
              }}
              className="rounded-xl border border-purple-300/35 bg-[#1D1542]/80 px-4 py-2 text-xs font-semibold text-purple-100 hover:border-[#00D4FF]/60 cursor-pointer"
            >
              Explore all worlds →
            </button>
          </div>
          <CodeCombatArena initialMissionIdOrLevel={1} />
        </div>
      )}

      {/* TAB 3: Career Class & App Layer Simulators */}
      {activeTab === 'career' && (
        <div className="space-y-12">
          <JobReadinessGame />
          <CodingIntroGame />
        </div>
      )}
    </div>
  );
}
