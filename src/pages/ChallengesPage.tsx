import { CheckCircle2, Swords } from 'lucide-react';
import { useState } from 'react';
import { CodeSandbox } from '../components/CodeSandbox.tsx';
import { CODING_CHALLENGES } from '../data/curriculum.ts';
import { useApp } from '../context/AppContext.tsx';
import { playPopSound, playVictoryFanfare } from '../utils/gameSound.ts';

export function ChallengesPage() {
  const { user, completeChallenge } = useApp();
  const [category, setCategory] = useState<string>('All');
  const [activeId, setActiveId] = useState<string>(CODING_CHALLENGES[0].id);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const categories = ['All', 'HTML', 'CSS', 'JavaScript', 'Full-Stack'];
  const filtered = CODING_CHALLENGES.filter(
    (c) => category === 'All' || c.category === category
  );
  const selected =
    filtered.find((c) => c.id === activeId) || filtered[0] || CODING_CHALLENGES[0];

  const handleCategoryChange = (cat: string) => {
    playPopSound();
    setCategory(cat);
    setStatusMessage(null);
    const nextFiltered = CODING_CHALLENGES.filter(
      (c) => cat === 'All' || c.category === cat
    );
    if (nextFiltered.length > 0 && !nextFiltered.some((c) => c.id === activeId)) {
      setActiveId(nextFiltered[0].id);
    }
  };

  const handleSuccess = async () => {
    playVictoryFanfare();
    if (!user) {
      setStatusMessage(
        'Challenge solved! Click "1-Click Save Progress" in the top HUD bar to bank your XP & coins.'
      );
      return;
    }
    await completeChallenge({
      challengeId: selected.id,
      xpReward: selected.xpReward,
      coinReward: selected.coinReward,
    });
    setStatusMessage(
      `Challenge cleared! Earned +${selected.xpReward} XP and +${selected.coinReward} Coins.`
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Coding Challenges Arena
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-purple-100/80">
            All coding drills are unlocked! Sharpen practical engineering skills with focused HTML, CSS, JavaScript, and Full-Stack missions verified directly in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-purple-300/20 bg-[#1B143B]/80 p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                  : 'text-purple-100/80 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Challenge Selector List */}
        <div className="space-y-3 xl:col-span-4">
          {filtered.map((item) => {
            const done = user?.completedChallenges.includes(item.id);
            const active = item.id === selected.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playPopSound();
                  setActiveId(item.id);
                  setStatusMessage(null);
                }}
                className={`w-full rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#00D4FF] bg-[#00D4FF]/15'
                    : 'border-purple-300/20 bg-[#1B1340]/80 hover:border-purple-300/45'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-purple-200/75">
                  <span>
                    {item.category} · {item.difficulty}
                  </span>
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Swords className="h-3.5 w-3.5 text-[#00D4FF]" />
                  )}
                </div>
                <div className="mt-1.5 font-display text-base font-semibold text-white">
                  {item.title}
                </div>
                <div className="mt-1 text-xs text-[#00D4FF] tabular-nums">
                  +{item.xpReward} XP · +{item.coinReward} Coins
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Challenge Workspace */}
        <div className="space-y-5 xl:col-span-8">
          <div className="glass-panel rounded-2xl p-6">
            <div className="text-xs text-[#00D4FF]">
              {selected.category} · {selected.difficulty} · +{selected.xpReward} XP
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-white">
              {selected.title}
            </h2>
            <p className="mt-2 text-sm text-purple-100/85">{selected.description}</p>
            <ul className="mt-4 space-y-1.5 text-xs text-purple-100/80">
              {selected.requirements.map((req) => (
                <li key={req}>· {req}</li>
              ))}
            </ul>
          </div>

          {statusMessage && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {statusMessage}
            </div>
          )}

          <CodeSandbox
            key={selected.id}
            initialHtml={selected.starterHtml}
            initialCss={selected.starterCss}
            initialJs={selected.starterJs}
            checks={selected.checks}
            contextTitle={selected.title}
            onVerifySuccess={handleSuccess}
            verifyButtonLabel="Submit Challenge"
          />
        </div>
      </div>
    </div>
  );
}
