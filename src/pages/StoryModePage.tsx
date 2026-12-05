import { CheckCircle2, MessageSquare, ShieldAlert, Swords } from 'lucide-react';
import { useState } from 'react';
import { CodeSandbox } from '../components/CodeSandbox.tsx';
import { STORY_MISSIONS } from '../data/curriculum.ts';
import { useApp } from '../context/AppContext.tsx';
import { playPopSound, playVictoryFanfare } from '../utils/gameSound.ts';

export function StoryModePage() {
  const { user, completeChallenge } = useApp();
  const [selectedId, setSelectedId] = useState(STORY_MISSIONS[0].id);
  const [dialogueStep, setDialogueStep] = useState(0);
  const [victoryMsg, setVictoryMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const mission = STORY_MISSIONS.find((m) => m.id === selectedId) || STORY_MISSIONS[0];
  const isBossDefeated = user?.defeatedBosses.includes(mission.id);
  const visibleDialogues = mission.dialogues.slice(0, dialogueStep + 1);
  const hasMoreDialogue = dialogueStep < mission.dialogues.length - 1;
  const enemyRemainingHp = isBossDefeated || victoryMsg ? 0 : mission.enemyHp;

  const handleSelectMission = (id: string) => {
    playPopSound();
    setSelectedId(id);
    setDialogueStep(0);
    setVictoryMsg(null);
    setSaveError(null);
  };

  const handleBossVictory = async () => {
    playVictoryFanfare();
    setSaveError(null);
    setVictoryMsg(mission.victoryLine);
    if (user) {
      try {
        await completeChallenge({
          challengeId: mission.id,
          xpReward: mission.rewardXp,
          coinReward: mission.rewardCoins,
          badgeId: mission.badgeId,
          isBoss: true,
        });
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : 'Could not save boss victory.');
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Boss Arena: Restore All 5 Coding Realms
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-purple-100/85">
          All 5 Boss Battles are unlocked! Converse with Sriper and Kael, solve corrupted code puzzles, and drain each Entropy Boss&apos;s HP to zero.
        </p>
      </div>

      {/* World / Mission Selector */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {STORY_MISSIONS.map((m) => {
          const active = m.id === mission.id;
          const defeated = user?.defeatedBosses.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMission(m.id)}
              className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#00D4FF] bg-[#00D4FF]/15'
                  : 'border-purple-400/20 bg-[#120B2B]/70 hover:border-purple-300/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-purple-300/80">
                <span className="tabular-nums">Boss 0{m.missionNumber}</span>
                {defeated ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Swords className="h-3.5 w-3.5 text-[#C084FC]" />
                )}
              </div>
              <div className="mt-1.5 font-display text-sm font-semibold text-white">
                {m.worldTitle}
              </div>
              <div className="mt-1 text-xs text-[#00D4FF] tabular-nums">
                +{m.rewardXp} XP · {m.enemyName}
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Narrative Dialogue & Boss Status */}
        <div className="space-y-5 xl:col-span-5">
          <div className="glass-panel rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#00D4FF]">{mission.worldTitle}</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  {mission.title}
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#DDD6FE] tabular-nums shrink-0">
                +{mission.rewardXp} XP
              </span>
            </div>

            {/* Boss Encounter Health Bar */}
            <div className="rounded-xl border border-[#C084FC]/35 bg-[#C084FC]/10 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#DDD6FE]">
                  <ShieldAlert className="h-4 w-4 text-[#C084FC]" />
                  {mission.enemyName}
                </span>
                <span className="font-mono text-[#DDD6FE] tabular-nums">
                  {enemyRemainingHp} / {mission.enemyHp} HP
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#160D35]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C084FC] to-[#00D4FF] transition-all duration-300"
                  style={{ width: `${(enemyRemainingHp / mission.enemyHp) * 100}%` }}
                />
              </div>
            </div>

            {/* Dialogue Thread */}
            <div className="space-y-3">
              {visibleDialogues.map((line, i) => (
                <div
                  key={`${mission.id}-${i}`}
                  className="rounded-xl border border-purple-400/20 bg-[#0D0821]/85 p-3.5"
                >
                  <div className="flex items-center gap-2 text-xs">
                    <MessageSquare className="h-3.5 w-3.5 text-[#00D4FF]" />
                    <span className="font-semibold text-white">{line.speaker}</span>
                    <span className="text-purple-300/60">· {line.role}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-purple-100/85">
                    {line.text}
                  </p>
                </div>
              ))}

              {hasMoreDialogue && (
                <button
                  type="button"
                  onClick={() => {
                    playPopSound();
                    setDialogueStep((s) => s + 1);
                  }}
                  className="rounded-lg border border-[#00D4FF]/45 bg-[#00D4FF]/10 px-4 py-2 text-xs font-semibold text-[#00D4FF] hover:bg-[#00D4FF]/20 cursor-pointer"
                >
                  Continue Dialogue →
                </button>
              )}
            </div>

            {/* Puzzle Briefing */}
            <div className="rounded-xl border border-[#C084FC]/35 bg-[#1B1142]/80 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#DDD6FE]">
                <Swords className="h-4 w-4 text-[#C084FC]" />
                <span>Boss Counter-Spell</span>
              </div>
              <p className="mt-1.5 text-sm text-purple-100">{mission.puzzlePrompt}</p>
            </div>

            {(victoryMsg || isBossDefeated) && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                <p className="font-semibold">Boss Defeated!</p>
                <p className="mt-1 text-xs leading-relaxed">
                  {victoryMsg || mission.victoryLine}
                </p>
              </div>
            )}

            {saveError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                {saveError}
              </div>
            )}
          </div>
        </div>

        {/* Battle Coding Arena */}
        <div className="xl:col-span-7">
          <CodeSandbox
            key={mission.id}
            initialHtml={mission.starterHtml}
            initialCss={mission.starterCss}
            initialJs={mission.starterJs}
            checks={mission.checks}
            contextTitle={`${mission.worldTitle}: ${mission.title}`}
            onVerifySuccess={handleBossVictory}
            verifyButtonLabel="Strike Boss With Code"
            heightClass="min-h-[480px]"
          />
        </div>
      </div>
    </div>
  );
}
