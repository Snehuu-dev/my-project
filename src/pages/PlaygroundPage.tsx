import { useState } from 'react';
import { CodeSandbox } from '../components/CodeSandbox.tsx';
import { PremiumGate } from '../components/PremiumGate.tsx';
import { CODING_CHALLENGES, PLAYGROUND_TEMPLATES } from '../data/curriculum.ts';
import { LANGUAGE_TRACKS, PRACTICE_LANGUAGE_ORDER } from '../data/languagePractice.ts';
import { useApp } from '../context/AppContext.tsx';

export function PlaygroundPage() {
  const { completeChallenge, trialInfo, user, navigate } = useApp();
  const [mode, setMode] = useState<'sandbox' | 'challenge'>('sandbox');
  const [selectedTemplateId, setSelectedTemplateId] = useState(PLAYGROUND_TEMPLATES[0].id);
  const [selectedChallengeId, setSelectedChallengeId] = useState(CODING_CHALLENGES[0].id);
  const [notice, setNotice] = useState<string | null>(null);

  const activeTemplate =
    PLAYGROUND_TEMPLATES.find((t) => t.id === selectedTemplateId) || PLAYGROUND_TEMPLATES[0];
  const activeChallenge =
    CODING_CHALLENGES.find((c) => c.id === selectedChallengeId) || CODING_CHALLENGES[0];
  const canAccessChallenge = activeChallenge.isFree || trialInfo.hasFullAccess;

  const handleChallengePass = async () => {
    if (!user) {
      setNotice('All challenge checks passed! Sign in to earn XP and coins.');
      return;
    }
    await completeChallenge({
      challengeId: activeChallenge.id,
      xpReward: activeChallenge.xpReward,
      coinReward: activeChallenge.coinReward,
    });
    setNotice(
      `Challenge verified! +${activeChallenge.xpReward} XP and +${activeChallenge.coinReward} Coins awarded.`
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            Web Coding Playground (HTML, CSS &amp; JS)
          </h1>
          <p className="mt-1.5 text-sm text-purple-100/80">
            Experiment freely with HTML, CSS, and JavaScript—or open separate practice sections for all 9 languages below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-purple-300/20 bg-[#1B143B]/80 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('sandbox');
                setNotice(null);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'sandbox'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                  : 'text-purple-100/80 hover:text-white'
              }`}
            >
              Free Sandbox
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('challenge');
                setNotice(null);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'challenge'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                  : 'text-purple-100/80 hover:text-white'
              }`}
            >
              Challenge Mode
            </button>
          </div>

          {mode === 'sandbox' ? (
            <select
              aria-label="Starter template"
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
              className="rounded-xl border border-purple-300/30 bg-[#1B143B] px-3.5 py-2 text-xs font-medium text-purple-100 focus:border-[#00D4FF] focus:outline-none"
            >
              {PLAYGROUND_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  Template: {tpl.name}
                </option>
              ))}
            </select>
          ) : (
            <select
              aria-label="Playground challenge"
              value={selectedChallengeId}
              onChange={(e) => {
                setSelectedChallengeId(e.target.value);
                setNotice(null);
              }}
              className="rounded-xl border border-purple-300/30 bg-[#1B143B] px-3.5 py-2 text-xs font-medium text-purple-100 focus:border-[#00D4FF] focus:outline-none"
            >
              {CODING_CHALLENGES.map((c) => (
                <option key={c.id} value={c.id}>
                  Challenge: {c.title}{!c.isFree && !trialInfo.hasFullAccess ? ' (Pro)' : ''}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Dedicated All-Language Practice Section Switcher */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="text-xs sm:text-sm text-purple-100/85">
          Looking for single-language practice? Open a dedicated <strong className="text-white">Practice Section</strong>:
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PRACTICE_LANGUAGE_ORDER.map((langId) => {
            const track = LANGUAGE_TRACKS[langId];
            return (
              <button
                key={langId}
                type="button"
                onClick={() => navigate(`/practice/${langId}`)}
                className="rounded-lg border border-purple-300/30 bg-[#1B143B] px-3 py-1.5 text-xs font-semibold text-purple-100 hover:border-[#00D4FF] hover:text-[#00D4FF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {track.name}
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'challenge' && (
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#00D4FF]">
                {activeChallenge.category} · {activeChallenge.difficulty} · +{activeChallenge.xpReward} XP
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-white">
                {activeChallenge.title}
              </h2>
              <p className="mt-1 text-sm text-purple-100/85">{activeChallenge.description}</p>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}

      {mode === 'sandbox' ? (
        <CodeSandbox
          key={activeTemplate.id}
          initialHtml={activeTemplate.html}
          initialCss={activeTemplate.css}
          initialJs={activeTemplate.js}
          contextTitle={activeTemplate.name}
          heightClass="min-h-[520px]"
        />
      ) : !canAccessChallenge ? (
        <PremiumGate
          title={`Unlock "${activeChallenge.title}"`}
          description="Unlock intermediate and advanced coding drills in Challenge Mode with your 3-day free trial or active subscription."
        />
      ) : (
        <CodeSandbox
          key={activeChallenge.id}
          initialHtml={activeChallenge.starterHtml}
          initialCss={activeChallenge.starterCss}
          initialJs={activeChallenge.starterJs}
          checks={activeChallenge.checks}
          contextTitle={activeChallenge.title}
          onVerifySuccess={handleChallengePass}
          verifyButtonLabel="Verify Challenge"
          heightClass="min-h-[480px]"
        />
      )}
    </div>
  );
}
