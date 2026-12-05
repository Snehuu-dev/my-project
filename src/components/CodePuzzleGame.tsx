import { CheckCircle2, Lightbulb, Puzzle, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LessonPuzzle } from '../types/index.ts';
import { playGentleRetry, playPopSound, playStarChime } from '../utils/gameSound.ts';

interface CodePuzzleGameProps {
  puzzle: LessonPuzzle;
  onSolved?: (assembledCode: string) => void;
}

export function CodePuzzleGame({ puzzle, onSolved }: CodePuzzleGameProps) {
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'solved' | 'retry'>('idle');

  useEffect(() => {
    setPickedIndices([]);
    setStatus('idle');
  }, [puzzle]);

  const assembledTokens = pickedIndices.map((idx) => puzzle.tokens[idx]);
  const assembledText = assembledTokens.join(' ');

  const handlePick = (idx: number) => {
    if (pickedIndices.includes(idx)) return;
    playPopSound();
    const next = [...pickedIndices, idx];
    setPickedIndices(next);
    setStatus('idle');

    // Auto-check when all tokens are placed
    if (next.length === puzzle.tokens.length) {
      const candidate = next.map((i) => puzzle.tokens[i]).join(' ').trim();
      const expected = puzzle.correctSequence.join(' ').trim();
      if (candidate === expected) {
        playStarChime();
        setStatus('solved');
        onSolved?.(candidate);
      } else {
        playGentleRetry();
        setStatus('retry');
      }
    }
  };

  const handleRemove = (idx: number) => {
    playPopSound();
    setPickedIndices((prev) => prev.filter((item) => item !== idx));
    setStatus('idle');
  };

  const handleReset = () => {
    playPopSound();
    setPickedIndices([]);
    setStatus('idle');
  };

  const handleNudgeNextBlock = () => {
    const nextExpectedToken = puzzle.correctSequence[pickedIndices.length];
    if (!nextExpectedToken) return;
    const matchIdx = puzzle.tokens.findIndex(
      (tok, idx) => tok === nextExpectedToken && !pickedIndices.includes(idx)
    );
    if (matchIdx >= 0) {
      handlePick(matchIdx);
    } else {
      // If user put wrong order earlier, auto-solve the sequence cleanly so they never feel stuck
      const solvedIndices: number[] = [];
      for (const targetTok of puzzle.correctSequence) {
        const found = puzzle.tokens.findIndex(
          (t, i) => t === targetTok && !solvedIndices.includes(i)
        );
        if (found >= 0) solvedIndices.push(found);
      }
      setPickedIndices(solvedIndices);
      playStarChime();
      setStatus('solved');
      onSolved?.(puzzle.correctSequence.join(' ').trim());
    }
  };

  const handleCheck = () => {
    const expected = puzzle.correctSequence.join(' ').trim();
    const actual = assembledText.trim();
    if (actual === expected) {
      playStarChime();
      setStatus('solved');
      onSolved?.(actual);
    } else {
      playGentleRetry();
      setStatus('retry');
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4 border-[#00D4FF]/35">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Puzzle className="h-4 w-4 text-[#00D4FF]" />
          <span>Snap-Block Mini-Game ({puzzle.targetLanguage.toUpperCase()})</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNudgeNextBlock}
            disabled={status === 'solved'}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-200 hover:bg-amber-400/25 disabled:opacity-40 cursor-pointer"
          >
            <Lightbulb className="h-3 w-3" />
            Snap Next Block
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-purple-400/25 px-2.5 py-1 text-xs text-purple-200 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-purple-100/90">{puzzle.prompt}</p>

      {/* Drop / Assembled Tray */}
      <div
        className={`min-h-[62px] rounded-xl border-2 p-3.5 flex flex-wrap items-center gap-2 transition-colors ${
          status === 'solved'
            ? 'border-amber-400 bg-emerald-500/15'
            : 'border-purple-400/35 bg-[#0A0618]'
        }`}
      >
        {pickedIndices.length === 0 ? (
          <span className="text-xs text-purple-300/60">
            Tap the code blocks below in order to snap your command together...
          </span>
        ) : (
          pickedIndices.map((tokenIdx) => (
            <button
              key={`picked-${tokenIdx}`}
              type="button"
              onClick={() => handleRemove(tokenIdx)}
              title="Tap to remove block"
              className="rounded-xl border-2 border-[#00D4FF] bg-gradient-to-b from-[#29B6F6] to-[#0288D1] px-3 py-1.5 font-mono text-xs font-extrabold text-[#071526] shadow-[0_3px_0_0_#014377] hover:brightness-110 cursor-pointer"
            >
              {puzzle.tokens[tokenIdx]}
            </button>
          ))
        )}
      </div>

      {/* Available Token Bank */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium text-purple-200/75">
          Tap blocks to snap ({puzzle.tokens.length - pickedIndices.length} left):
        </div>
        <div className="flex flex-wrap gap-2">
          {puzzle.tokens.map((tok, idx) => {
            const used = pickedIndices.includes(idx);
            return (
              <button
                key={`${tok}-${idx}`}
                type="button"
                disabled={used}
                onClick={() => handlePick(idx)}
                className={`rounded-xl border-2 px-3.5 py-2 font-mono text-xs font-bold transition-all cursor-pointer ${
                  used
                    ? 'border-purple-400/10 bg-[#110B26] text-purple-300/20 cursor-default'
                    : 'border-purple-300/45 bg-[#21164E] text-white shadow-[0_3px_0_0_#110A2B] hover:-translate-y-0.5 hover:border-[#00D4FF]'
                }`}
              >
                {tok}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={pickedIndices.length === 0}
          onClick={handleCheck}
          className="arcade-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Check Block Sequence
        </button>

        {status === 'solved' && (
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Golden Star ★ 1 Earned! Great job!
          </span>
        )}
        {status === 'retry' && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
            <Wand2 className="h-3.5 w-3.5" />
            Almost! Tap a block in the tray to reorder, or click &ldquo;Snap Next Block&rdquo; for help.
          </span>
        )}
      </div>
    </div>
  );
}
