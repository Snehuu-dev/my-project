import { ArrowUpRight, Code2, Play, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

interface ShowcaseWorld {
  id: string;
  tabLabel: string;
  stageLabel: string;
  title: string;
  summary: string;
  image: string;
  alt: string;
  snippet: string;
  runResult: string;
  route: string;
  actionLabel: string;
}

const SHOWCASE_WORLDS: ShowcaseWorld[] = [
  {
    id: 'observatory',
    tabLabel: 'Stage 0 · Spark',
    stageLabel: 'Zero Experience · Pip’s Observatory',
    title: 'Discover How Code Commands Come Alive',
    summary: 'Start with zero coding background. Tap blocks, talk with Pip, and watch plain instructions transform the screen.',
    image: '/src/assets/images/hero_codeverse_portal_1795794602357.jpg',
    alt: 'Pip the cosmic lavender and cyber blue fox overlooking floating coding islands and a glowing observatory portal',
    snippet: 'say("Hello, Future Coder!")',
    runResult: 'Portal lit up! +50 Spark XP ready in Stage 0.',
    route: '/lesson/intro-001',
    actionLabel: 'Play Stage 0',
  },
  {
    id: 'html',
    tabLabel: 'HTML Citadel',
    stageLabel: 'Stage 1 · Structure & Tags',
    title: 'Forge Web Foundations in HTML Citadel',
    summary: 'Stack headings, paragraphs, links, and images like crystalline architecture to restore the first world.',
    image: '/src/assets/images/world_html_citadel_1795450346207.jpg',
    alt: 'HTML Citadel floating structure world in dark lavender and cyber blue',
    snippet: '<h1>Welcome to Citadel</h1>',
    runResult: 'Citadel beacon rendered with an <h1> headline!',
    route: '/lesson/html-101',
    actionLabel: 'Enter HTML Citadel',
  },
  {
    id: 'css',
    tabLabel: 'CSS Prism',
    stageLabel: 'Stage 2 · Color & Layout',
    title: 'Bend Light & Grids Inside CSS Prism',
    summary: 'Master dark lavender gradients, Flexbox alignment, and responsive Cyber Blue animations.',
    image: '/src/assets/images/world_css_prism_1795450345703.jpg',
    alt: 'CSS Prism glowing crystalline geometric world',
    snippet: 'box.style = "linear-gradient(#7C3AED, #00D4FF)"',
    runResult: 'Prism refraction active! Gradient shield calibrated.',
    route: '/lesson/css-201',
    actionLabel: 'Enter CSS Prism',
  },
  {
    id: 'js',
    tabLabel: 'JS Reactor',
    stageLabel: 'Stage 3 · Logic & Bosses',
    title: 'Power Up Live Logic in JS Reactor',
    summary: 'Write functions, loops, and interactive event handlers to outsmart Entropy Bosses.',
    image: '/src/assets/images/world_js_reactor_1795450345774.jpg',
    alt: 'JavaScript Reactor illuminated energy core world',
    snippet: 'reactorPower = boostEnergy(100);',
    runResult: 'Reactor charged to 100%! Ready for boss battle.',
    route: '/story',
    actionLabel: 'Enter Story Mode',
  },
];

export function HeroAttractionShowcase() {
  const { navigate } = useApp();
  const [activeId, setActiveId] = useState<string>(SHOWCASE_WORLDS[0].id);
  const [testedIds, setTestedIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeWorld =
    SHOWCASE_WORLDS.find((w) => w.id === activeId) || SHOWCASE_WORLDS[0];
  const isTested = Boolean(testedIds[activeWorld.id]);
  const hasImageError = Boolean(failedImages[activeWorld.id]);

  const handleRunSample = () => {
    setTestedIds((prev) => ({ ...prev, [activeWorld.id]: !prev[activeWorld.id] }));
  };

  return (
    <div className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-3xl border border-purple-300/30 bg-[#171036] shadow-2xl shadow-purple-950/60">
      {/* Top Interactive Realm Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-300/20 bg-[#120C2B]/90 px-4 py-3">
        <div
          role="tablist"
          aria-label="Interactive coding realms preview"
          className="flex flex-wrap items-center gap-1"
        >
          {SHOWCASE_WORLDS.map((world) => {
            const active = world.id === activeWorld.id;
            return (
              <button
                key={world.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveId(world.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white shadow-sm'
                    : 'text-purple-200/75 hover:bg-purple-400/10 hover:text-white'
                }`}
              >
                {world.tabLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => navigate('/story')}
          className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-xs font-semibold text-[#00D4FF] hover:text-cyan-200 cursor-pointer"
        >
          Story Map
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main Focal Visual Canvas */}
      <div className="relative flex-1 min-h-[270px] overflow-hidden bg-[#120C2B]">
        {!hasImageError ? (
          <img
            key={activeWorld.image}
            src={activeWorld.image}
            alt={activeWorld.alt}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedImages((prev) => ({ ...prev, [activeWorld.id]: true }))
            }
            className="h-full w-full object-cover transition-transform duration-300 ease-out"
          />
        ) : (
          <div className="flex h-full min-h-[270px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#2B1B5E] via-[#18113B] to-[#0E2B4E] p-8 text-center">
            <Code2 className="h-10 w-10 text-[#00D4FF]" />
            <p className="mt-3 font-display text-lg font-bold text-white">
              {activeWorld.title}
            </p>
          </div>
        )}

        {/* Measured Scrim for Guaranteed WCAG Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#120B2B] via-[#120B2B]/45 to-transparent" />

        {/* Live Interactive Snippet & Action Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#00D4FF]">
              {activeWorld.stageLabel}
            </p>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              {activeWorld.title}
            </h2>
            <p className="max-w-lg text-xs leading-relaxed text-purple-100/85 sm:text-sm">
              {activeWorld.summary}
            </p>
          </div>

          {/* Interactive 1-Click Code Spark Strip */}
          <div className="flex flex-col gap-3 rounded-2xl border border-purple-300/25 bg-[#110A29]/90 p-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <code className="truncate font-mono text-xs text-[#00D4FF]">
                  {activeWorld.snippet}
                </code>
              </div>
              {isTested ? (
                <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>{activeWorld.runResult}</span>
                </p>
              ) : (
                <p className="text-xs text-purple-200/75">
                  Click &ldquo;Test Code&rdquo; to preview this stage command live.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRunSample}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isTested
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                    : 'border-[#00D4FF]/50 bg-[#00D4FF]/15 text-[#DDD6FE] hover:bg-[#00D4FF]/25'
                }`}
              >
                <Play className="h-3.5 w-3.5" />
                {isTested ? 'Sparked!' : 'Test Code'}
              </button>

              <button
                type="button"
                onClick={() => navigate(activeWorld.route)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
              >
                {activeWorld.actionLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
