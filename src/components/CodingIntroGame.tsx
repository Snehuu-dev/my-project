import { CheckCircle2, Gamepad2, Play, RotateCcw, Sparkles, Trophy, Wand2, Zap } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

interface CommandBlock {
  id: string;
  plainLabel: string;
  whatItMeans: string;
  layer: 'HTML (Structure)' | 'CSS (Style)' | 'JS (Action)' | 'API (Real Data)';
  codeLine: string;
  xpValue: number;
}

const COMMAND_BLOCKS: CommandBlock[] = [
  {
    id: 'heading',
    plainLabel: '1. Spawn the Hero Banner (HTML)',
    whatItMeans: '<h1> tells the browser: "Create the main headline on the screen!"',
    layer: 'HTML (Structure)',
    codeLine: '<h1>Player 1: Ready to Code!</h1>',
    xpValue: 25,
  },
  {
    id: 'style',
    plainLabel: '2. Equip Cyber Armor & Glow (CSS)',
    whatItMeans: 'CSS paints colors, gradients, and layout—like equipping armor in an RPG.',
    layer: 'CSS (Style)',
    codeLine: '.card { background: linear-gradient(#7C3AED, #00D4FF); }',
    xpValue: 35,
  },
  {
    id: 'action',
    plainLabel: '3. Wire the Combo Button (JavaScript)',
    whatItMeans: 'JavaScript listens for clicks and updates live game scores or app state.',
    layer: 'JS (Action)',
    codeLine: 'button.addEventListener("click", () => score += 100)',
    xpValue: 50,
  },
  {
    id: 'api',
    plainLabel: '4. Connect Live Job Feed (Backend API)',
    whatItMeans: 'APIs fetch live data from servers—like loading real job listings or leaderboards.',
    layer: 'API (Real Data)',
    codeLine: 'const jobs = await fetch("/api/remote-dev-jobs")',
    xpValue: 70,
  },
];

export function CodingIntroGame() {
  const { navigate } = useApp();
  const [activeBlocks, setActiveBlocks] = useState<string[]>(['heading', 'style']);
  const [sparkCount, setSparkCount] = useState(1);
  const [heroTitle, setHeroTitle] = useState('Player 1: Ready to Code!');

  const toggleBlock = (id: string) => {
    setActiveBlocks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hasHeading = activeBlocks.includes('heading');
  const hasStyle = activeBlocks.includes('style');
  const hasAction = activeBlocks.includes('action');
  const hasApi = activeBlocks.includes('api');

  const earnedPreviewXp = COMMAND_BLOCKS.filter((b) => activeBlocks.includes(b.id)).reduce(
    (sum, b) => sum + b.xpValue,
    0
  );

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-10 space-y-8 border-[#00D4FF]/30">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D4FF]">
            <Gamepad2 className="h-4 w-4" />
            <span>Zero Experience Mini-Game · Learn By Playing</span>
          </div>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            How Does Code Actually Build an App? Play This 30-Second Sim
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-purple-100/85">
            Toggle the 4 power-up blocks below to see how <strong className="text-white">HTML</strong> (skeleton),{' '}
            <strong className="text-white">CSS</strong> (visual style),{' '}
            <strong className="text-white">JavaScript</strong> (brain), and{' '}
            <strong className="text-white">APIs</strong> (live server data) team up inside every modern tech company.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start lg:self-end">
          <div className="rounded-xl border border-[#00D4FF]/40 bg-[#00D4FF]/10 px-4 py-2 text-xs font-bold text-[#00D4FF] tabular-nums">
            Sim Power: +{earnedPreviewXp} XP ({activeBlocks.length}/4 Active)
          </div>
        </div>
      </div>

      {/* Playable 1-Click Beginner Game */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: Interactive Power-Up Blocks */}
        <div className="rounded-2xl border border-purple-400/25 bg-[#0E0922]/95 p-5 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Step 1: Equip Your Code Power-Ups
              </h3>
              <p className="text-xs text-purple-200/75">
                Tap each block to activate or deactivate that layer of the app:
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveBlocks(['heading']);
                setSparkCount(0);
                setHeroTitle('Player 1: Ready to Code!');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-purple-400/30 px-2.5 py-1.5 text-xs text-purple-200 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          <div className="space-y-2.5">
            {COMMAND_BLOCKS.map((block) => {
              const active = activeBlocks.includes(block.id);
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => toggleBlock(block.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#00D4FF] bg-gradient-to-r from-[#231554] to-[#132952] shadow-md shadow-cyan-500/10'
                      : 'border-purple-400/20 bg-[#140D31]/60 hover:border-purple-300/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">{block.plainLabel}</span>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        active ? 'text-emerald-300' : 'text-purple-300/70'
                      }`}
                    >
                      {active ? `EQUIPPED (+${block.xpValue} XP) ✓` : 'Tap to Equip'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-purple-200/80">{block.whatItMeans}</p>
                  <code className="mt-2 block rounded-lg bg-[#080515] px-3 py-1.5 font-mono text-xs text-[#00D4FF]">
                    {block.codeLine}
                  </code>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Live Game Screen Output */}
        <div className="rounded-2xl border border-[#00D4FF]/35 bg-[#080515] p-6 lg:col-span-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-purple-200/80 border-b border-purple-400/15 pb-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <Zap className="h-3.5 w-3.5 text-[#00D4FF]" />
                Live App Viewport
              </span>
              <span className="font-mono text-xs text-[#00D4FF] tabular-nums">
                {activeBlocks.length === 4 ? 'FULL-STACK MODE UNLOCKED ★' : `${activeBlocks.length}/4 Layers Running`}
              </span>
            </div>

            {/* Customize Live Text Input */}
            {hasHeading && (
              <div className="flex items-center gap-2 rounded-xl border border-purple-300/20 bg-[#120C29] px-3 py-2">
                <span className="text-xs font-mono text-[#00D4FF] shrink-0">&lt;h1&gt;</span>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  aria-label="Edit live HTML heading text"
                  className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none"
                  placeholder="Type your custom headline..."
                />
                <span className="text-xs font-mono text-[#00D4FF] shrink-0">&lt;/h1&gt;</span>
              </div>
            )}

            {/* Rendered App Card */}
            <div
              className={`rounded-2xl p-6 transition-all duration-200 ${
                hasStyle
                  ? 'border border-[#00D4FF]/60 bg-gradient-to-br from-[#271761] via-[#17123E] to-[#0D2C4D] shadow-xl shadow-cyan-500/15'
                  : 'border border-purple-400/20 bg-[#120C28]'
              }`}
            >
              {activeBlocks.length === 0 ? (
                <p className="text-sm text-purple-300/60">
                  The screen is empty because 0 code blocks are active. Tap a power-up block on the left to build the app!
                </p>
              ) : (
                <div className="space-y-4">
                  {hasHeading && (
                    <h4
                      className={`font-display font-bold transition-colors ${
                        hasStyle ? 'text-2xl text-[#00D4FF]' : 'text-xl text-white'
                      }`}
                    >
                      {heroTitle || 'Player 1: Ready to Code!'}
                    </h4>
                  )}

                  <p className="text-xs leading-relaxed text-purple-100/85">
                    {hasStyle
                      ? 'CSS Armor Active: Cosmic Lavender & Cyber Blue gradient applied!'
                      : 'Raw unstyled HTML mode. Equip Block #2 on the left to add CSS styling.'}
                  </p>

                  {hasAction && (
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSparkCount((c) => c + 1)}
                        className="arcade-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        <Wand2 className="h-3.5 w-3.5" />
                        Test JS Click Event (+100 Combo)
                      </button>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 tabular-nums">
                        <Sparkles className="h-3.5 w-3.5 text-[#00D4FF]" />
                        Score: {sparkCount * 100} pts
                      </span>
                    </div>
                  )}

                  {hasApi && (
                    <div className="mt-3 rounded-xl border border-emerald-400/35 bg-[#090618]/90 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-emerald-300">
                        <span>GET /api/remote-dev-jobs · 200 OK</span>
                        <span>Live JSON</span>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs">
                        <div className="rounded-lg bg-[#150E32] px-2.5 py-1.5 text-purple-100">
                          Frontend React Dev · <strong className="text-[#00D4FF]">$95k</strong>
                        </div>
                        <div className="rounded-lg bg-[#150E32] px-2.5 py-1.5 text-purple-100">
                          Full-Stack Engineer · <strong className="text-emerald-300">$120k</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-purple-400/15 pt-4">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              {activeBlocks.length === 4 ? (
                <>
                  <Trophy className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>Full-Stack Combo Complete! Ready for Stage 0 Mission 1.</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Equip all 4 blocks to unlock Full-Stack Combo!</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate('/lesson/intro-001')}
              className="arcade-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Play Stage 0 Quest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
