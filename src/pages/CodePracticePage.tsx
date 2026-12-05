import {
  Bot,
  CheckCircle2,
  Circle,
  Code2,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import {
  LANGUAGE_TRACKS,
  PRACTICE_LANGUAGE_ORDER,
  type LanguagePracticeProblem,
  type PracticeLanguageId,
} from '../data/languagePractice.ts';
import { buildPreviewDocument, evaluateCodeChecks } from '../utils/codeRunner.ts';

interface TestRunReport {
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
}

function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

export function CodePracticePage({ initialLanguage }: { initialLanguage?: PracticeLanguageId }) {
  const { user, navigate, runPracticeCode, completeChallenge, openMentorWithCode } = useApp();
  const previewChannelId = useId();

  const [activeLang, setActiveLang] = useState<PracticeLanguageId>(initialLanguage || 'python');
  const [selectedProblemByLang, setSelectedProblemByLang] = useState<
    Record<PracticeLanguageId, string>
  >({
    html: 'sandbox',
    css: 'sandbox',
    javascript: 'sandbox',
    typescript: 'sandbox',
    python: 'sandbox',
    java: 'sandbox',
    c: 'sandbox',
    cpp: 'sandbox',
    sql: 'sandbox',
  });

  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [stdinDrafts, setStdinDrafts] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);

  const [running, setRunning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [previewDoc, setPreviewDoc] = useState('');
  const [lastRunMeta, setLastRunMeta] = useState<{
    exitCode: number;
    durationMs: number;
    runtimeLabel: string;
  } | null>(null);
  const [testReports, setTestReports] = useState<TestRunReport[] | null>(null);
  const [completionNotice, setCompletionNotice] = useState<string | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLanguage && PRACTICE_LANGUAGE_ORDER.includes(initialLanguage)) {
      setActiveLang(initialLanguage);
    }
  }, [initialLanguage]);

  const track = LANGUAGE_TRACKS[activeLang];
  const activeSelection = selectedProblemByLang[activeLang];
  const activeProblem: LanguagePracticeProblem | null =
    activeSelection === 'sandbox'
      ? null
      : track.problems.find((p) => p.id === activeSelection) || null;

  const draftKey = activeProblem ? activeProblem.id : `sandbox-${activeLang}`;
  const defaultCode = activeProblem ? activeProblem.starterCode : track.sandboxStarterCode;
  const defaultStdin = activeProblem
    ? activeProblem.exampleInput || ''
    : track.sandboxStarterInput;

  const currentCode = codeDrafts[draftKey] ?? defaultCode;
  const currentStdin = stdinDrafts[draftKey] ?? defaultStdin;
  const activeCssHtmlStage =
    activeLang === 'css'
      ? activeProblem?.previewHtmlStage || track.sandboxPreviewHtml || ''
      : '';

  const fontSize = user?.preferences.editorFontSize || 14;
  const tabSpaces = ' '.repeat(user?.preferences.tabSize || 2);

  useEffect(() => {
    if (activeLang !== 'html' && activeLang !== 'css') return;
    const htmlPart = activeLang === 'html' ? currentCode : activeCssHtmlStage;
    const cssPart =
      activeLang === 'css'
        ? currentCode
        : 'body { background: #0b071a; color: #f5f3ff; font-family: system-ui, sans-serif; padding: 24px; } a { color: #00d4ff; }';
    const timer = window.setTimeout(() => {
      setPreviewDoc(buildPreviewDocument(htmlPart, cssPart, '', previewChannelId));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [activeLang, currentCode, activeCssHtmlStage, previewChannelId]);

  const resetOutputPanels = () => {
    setStdout('');
    setStderr('');
    setLastRunMeta(null);
    setTestReports(null);
    setCompletionNotice(null);
    setRunError(null);
  };

  const handleSelectLanguage = (lang: PracticeLanguageId) => {
    setActiveLang(lang);
    setShowHint(false);
    resetOutputPanels();
    navigate(`/practice/${lang}`);
  };

  const handleSelectMode = (selectionId: string) => {
    setSelectedProblemByLang((prev) => ({
      ...prev,
      [activeLang]: selectionId,
    }));
    setShowHint(false);
    resetOutputPanels();
  };

  const handleReset = () => {
    setCodeDrafts((prev) => ({ ...prev, [draftKey]: defaultCode }));
    setStdinDrafts((prev) => ({ ...prev, [draftKey]: defaultStdin }));
    resetOutputPanels();
    if (track.mode === 'preview') {
      const htmlPart = activeLang === 'html' ? defaultCode : activeCssHtmlStage;
      const cssPart =
        activeLang === 'css'
          ? defaultCode
          : 'body { background: #0b071a; color: #f5f3ff; font-family: system-ui, sans-serif; padding: 24px; } a { color: #00d4ff; }';
      setPreviewDoc(buildPreviewDocument(htmlPart, cssPart, '', previewChannelId));
    }
  };

  const handleRun = async () => {
    if (running || checking) return;
    setRunError(null);
    setCompletionNotice(null);
    setTestReports(null);

    if (activeLang === 'html' || activeLang === 'css') {
      const htmlPart = activeLang === 'html' ? currentCode : activeCssHtmlStage;
      const cssPart =
        activeLang === 'css'
          ? currentCode
          : 'body { background: #0b071a; color: #f5f3ff; font-family: system-ui, sans-serif; padding: 24px; } a { color: #00d4ff; }';
      setPreviewDoc(buildPreviewDocument(htmlPart, cssPart, '', previewChannelId));
      return;
    }

    setRunning(true);
    try {
      const res = await runPracticeCode({
        language: activeLang,
        code: currentCode,
        stdin: currentStdin,
      });
      setStdout(res.stdout);
      setStderr(res.stderr);
      setLastRunMeta({
        exitCode: res.exitCode,
        durationMs: res.durationMs,
        runtimeLabel: res.runtimeLabel,
      });
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Could not run your code.');
    } finally {
      setRunning(false);
    }
  };

  const handleCheckSolution = async () => {
    if (!activeProblem || running || checking) return;
    setRunError(null);
    setCompletionNotice(null);
    setTestReports(null);

    if (activeLang === 'html' || activeLang === 'css') {
      if (!activeProblem.previewChecks) return;
      const htmlPart = activeLang === 'html' ? currentCode : activeCssHtmlStage;
      const cssPart =
        activeLang === 'css'
          ? currentCode
          : 'body { background: #0b071a; color: #f5f3ff; font-family: system-ui, sans-serif; padding: 24px; } a { color: #00d4ff; }';
      setPreviewDoc(buildPreviewDocument(htmlPart, cssPart, '', previewChannelId));

      const evalResult = evaluateCodeChecks(activeProblem.previewChecks, htmlPart, cssPart, '');
      const reports: TestRunReport[] = evalResult.results.map((r) => ({
        label: r.label,
        passed: r.passed,
        expected: 'Requirement matched',
        actual: r.passed ? 'Matched' : 'Missing in code',
      }));
      setTestReports(reports);

      if (evalResult.allPassed) {
        if (user) {
          const alreadySolved = user.completedChallenges.includes(activeProblem.id);
          await completeChallenge({
            challengeId: activeProblem.id,
            xpReward: activeProblem.xpReward,
            coinReward: activeProblem.coinReward,
          });
          setCompletionNotice(
            alreadySolved
              ? 'All checks passed! Practice verified.'
              : `Awesome work! All checks passed — earned +${activeProblem.xpReward} XP and +${activeProblem.coinReward} Coins.`
          );
        } else {
          setCompletionNotice(
            'All checks passed! Sign in or try the Demo Account to save your XP.'
          );
        }
      }
      return;
    }

    if (!activeProblem.testCases) return;
    setChecking(true);

    try {
      const reports: TestRunReport[] = [];
      let allPassed = true;

      for (const tc of activeProblem.testCases) {
        const res = await runPracticeCode({
          language: activeLang,
          code: currentCode,
          stdin: tc.stdin,
        });
        const actualNorm = normalizeOutput(res.stdout);
        const expectedNorm = normalizeOutput(tc.expectedOutput);
        const passed = res.exitCode === 0 && actualNorm === expectedNorm;
        if (!passed) allPassed = false;
        reports.push({
          label: tc.label,
          passed,
          expected: expectedNorm,
          actual: actualNorm,
          error: res.stderr.trim() || undefined,
        });
      }

      setTestReports(reports);
      if (reports.length > 0) {
        setStdout(reports[0].actual);
        setStderr(reports.find((r) => r.error)?.error || '');
      }

      if (allPassed) {
        if (user) {
          const alreadySolved = user.completedChallenges.includes(activeProblem.id);
          await completeChallenge({
            challengeId: activeProblem.id,
            xpReward: activeProblem.xpReward,
            coinReward: activeProblem.coinReward,
          });
          setCompletionNotice(
            alreadySolved
              ? 'All test cases passed! Practice verified.'
              : `Awesome work! All test cases passed — earned +${activeProblem.xpReward} XP and +${activeProblem.coinReward} Coins.`
          );
        } else {
          setCompletionNotice(
            'All test cases passed! Sign in or try the Demo Account to save your XP.'
          );
        }
      }
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Could not verify solution.');
    } finally {
      setChecking(false);
    }
  };

  const handleAskSriper = () => {
    openMentorWithCode({
      code: currentCode,
      lessonTitle: activeProblem
        ? `${track.name} Practice: ${activeProblem.title}`
        : `${track.name} Coding Sandbox`,
      mode: stderr ? 'debug' : 'hint',
      prompt: activeProblem
        ? `Help me with this ${track.name} practice problem ("${activeProblem.title}").${
            stderr ? ` I got this error:\n${stderr}` : ' Give me a clear step-by-step hint!'
          }`
        : `Review or help me improve my ${track.name} code.${
            stderr ? ` Here is the error:\n${stderr}` : ''
          }`,
    });
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue = currentCode.slice(0, start) + tabSpaces + currentCode.slice(end);
      setCodeDrafts((prev) => ({ ...prev, [draftKey]: nextValue }));
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + tabSpaces.length;
      });
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-8">
      {/* Header + Dedicated All-Language Directory Switcher */}
      <div className="space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#00D4FF]">
            Separate Language Practice Labs
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
            Dedicated Practice Sections for Every Language
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-purple-100/80">
            Pick any language below to open its own workspace—write free code or solve 4 guided practice problems with real execution and instant checks.
          </p>
        </div>

        {/* All 9 Separate Language Section Cards */}
        <div
          role="tablist"
          aria-label="Programming language sections"
          className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9"
        >
          {PRACTICE_LANGUAGE_ORDER.map((langId) => {
            const langInfo = LANGUAGE_TRACKS[langId];
            const isActive = activeLang === langId;
            const solvedCount = user
              ? langInfo.problems.filter((p) => user.completedChallenges.includes(p.id)).length
              : 0;
            return (
              <button
                key={langId}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => handleSelectLanguage(langId)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#00D4FF] bg-gradient-to-br from-[#2B1E5C] to-[#163059] text-white shadow-lg shadow-cyan-500/15'
                    : 'border-purple-300/20 bg-[#1B1340]/80 text-purple-100/85 hover:border-purple-300/45 hover:text-white'
                }`}
              >
                <div className="font-display text-sm font-bold whitespace-nowrap">
                  {langInfo.name}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-purple-200/70 truncate tabular-nums">
                  {solvedCount > 0 ? `${solvedCount}/${langInfo.problems.length} done` : langInfo.fileName}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Workspace Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Left Zone: Language Track, Practice Problem Picker & Problem Details */}
        <div className="space-y-5 xl:col-span-5">
          {/* Language Section Overview */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-[#00D4FF]">
                  {track.fileName} · {track.bestFor}
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  {track.name} Practice Section
                </h2>
              </div>
              <Code2 className="h-5 w-5 text-[#C4B5FD] shrink-0" />
            </div>

            <p className="text-sm leading-relaxed text-purple-100/85">
              {track.tagline}
            </p>

            <div className="text-xs text-purple-200/75">
              {track.topics.join(' · ')}
            </div>
          </div>

          {/* Mode & Practice Problem Selector */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                Choose Practice Mode
              </h3>
              <span className="text-xs text-purple-200/70 tabular-nums">
                {track.problems.length} problems
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleSelectMode('sandbox')}
              className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                activeSelection === 'sandbox'
                  ? 'border-[#00D4FF] bg-[#00D4FF]/15'
                  : 'border-purple-300/20 bg-[#150E33]/85 hover:border-purple-300/45'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[#00D4FF]">
                <span className="font-semibold">Free {track.name} Sandbox</span>
                <span className="font-mono">{track.fileName}</span>
              </div>
              <p className="mt-1 text-xs text-purple-100/80">
                Open blank-slate workspace to write and run any {track.name} code freely.
              </p>
            </button>

            <div className="space-y-2 pt-1">
              {track.problems.map((prob, index) => {
                const isSelected = activeSelection === prob.id;
                const solved = user?.completedChallenges.includes(prob.id);
                return (
                  <button
                    key={prob.id}
                    type="button"
                    onClick={() => handleSelectMode(prob.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#00D4FF] bg-[#00D4FF]/15'
                        : 'border-purple-300/20 bg-[#150E33]/85 hover:border-purple-300/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-purple-200/75">
                      <span className="tabular-nums">
                        Problem 0{index + 1} · {prob.difficulty} · +{prob.xpReward} XP
                      </span>
                      {solved ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-purple-300/40 shrink-0" />
                      )}
                    </div>
                    <div className="mt-1 font-display text-sm font-semibold text-white">
                      {prob.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Problem Instructions & Examples */}
          {activeProblem && (
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="text-xs text-[#00D4FF] tabular-nums">
                {track.name} · {activeProblem.difficulty} · +{activeProblem.xpReward} XP · +{activeProblem.coinReward} Coins
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                {activeProblem.title}
              </h3>
              <p className="text-sm leading-relaxed text-purple-100/85">
                {activeProblem.prompt}
              </p>

              {(activeProblem.exampleInput !== undefined ||
                activeProblem.exampleOutput !== undefined) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeProblem.exampleInput !== undefined && (
                    <div className="rounded-xl border border-purple-300/20 bg-[#0D0821]/85 p-3">
                      <div className="text-[11px] font-semibold text-purple-200/80">
                        Sample Input
                      </div>
                      <pre className="mt-1.5 font-mono text-xs text-[#E0F7FF] whitespace-pre-wrap">
                        {activeProblem.exampleInput}
                      </pre>
                    </div>
                  )}
                  {activeProblem.exampleOutput !== undefined && (
                    <div className="rounded-xl border border-purple-300/20 bg-[#0D0821]/85 p-3">
                      <div className="text-[11px] font-semibold text-purple-200/80">
                        Expected Output
                      </div>
                      <pre className="mt-1.5 font-mono text-xs text-emerald-300 whitespace-pre-wrap">
                        {activeProblem.exampleOutput}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-400/20 cursor-pointer"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
                <button
                  type="button"
                  onClick={handleAskSriper}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C4B5FD]/40 bg-[#C4B5FD]/10 px-3.5 py-2 text-xs font-medium text-[#DDD6FE] hover:bg-[#C4B5FD]/20 cursor-pointer"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Ask Sriper
                </button>
              </div>

              {showHint && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-100">
                  {activeProblem.hint}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Zone: Code Editor, Custom Stdin/HTML Stage & Live Output/Preview */}
        <div className="space-y-5 xl:col-span-7">
          <div className="glass-panel rounded-2xl overflow-hidden">
            {/* Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-400/20 bg-[#0D0821]/85 px-4 py-3">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-mono font-semibold text-[#00D4FF]">
                  {track.fileName}
                </span>
                <span aria-hidden="true" className="text-purple-400/40">·</span>
                <span className="text-purple-200/75">
                  {activeProblem ? activeProblem.title : `${track.name} Scratchpad`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAskSriper}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C084FC]/40 bg-[#C084FC]/10 px-3 py-1.5 text-xs font-medium text-[#DDD6FE] transition-colors hover:bg-[#C084FC]/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Ask Sriper
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/30 bg-[#140D2E] px-3 py-1.5 text-xs font-medium text-purple-200 transition-colors hover:border-purple-300/60 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  disabled={running || checking}
                  onClick={handleRun}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#00D4FF] px-4 py-1.5 text-xs font-bold text-[#0B071A] transition-colors hover:bg-cyan-300 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  {running ? 'Running...' : 'Run Code'}
                </button>
                {activeProblem && (
                  <button
                    type="button"
                    disabled={running || checking}
                    onClick={handleCheckSolution}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#0284C7] px-4 py-1.5 text-xs font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {checking ? 'Checking...' : 'Check Solution'}
                  </button>
                )}
              </div>
            </div>

            {/* Monospace Code Editor */}
            <textarea
              aria-label={`${track.name} code editor`}
              value={currentCode}
              onChange={(e) =>
                setCodeDrafts((prev) => ({ ...prev, [draftKey]: e.target.value }))
              }
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              style={{ fontSize: `${fontSize}px` }}
              className="code-editor min-h-[320px] w-full resize-y border-b border-purple-400/20 bg-[#090517] p-4 leading-relaxed text-[#E0F7FF] focus:outline-none"
            />

            {track.mode === 'preview' ? (
              <div className="grid grid-cols-1 md:grid-cols-12 bg-[#0B071A]">
                {activeLang === 'css' && (
                  <div className="border-b border-purple-400/20 md:col-span-5 md:border-b-0 md:border-r p-4 space-y-2">
                    <div className="text-xs font-semibold text-purple-100">
                      HTML Stage (Reference)
                    </div>
                    <pre className="max-h-[240px] overflow-auto rounded-lg border border-purple-400/20 bg-[#120C28] p-3 font-mono text-[11px] leading-relaxed text-purple-100/90">
                      {activeCssHtmlStage}
                    </pre>
                  </div>
                )}
                <div className={`${activeLang === 'css' ? 'md:col-span-7' : 'md:col-span-12'} p-4 space-y-2`}>
                  <div className="text-xs font-semibold text-purple-100">
                    Live Rendered Preview
                  </div>
                  <iframe
                    title={`${track.name} live preview`}
                    sandbox="allow-scripts"
                    srcDoc={previewDoc}
                    className="h-[240px] w-full rounded-lg border border-purple-400/20 bg-[#0B071A]"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 bg-[#0B071A]">
                <div className="border-b border-purple-400/20 md:col-span-4 md:border-b-0 md:border-r p-4 space-y-2">
                  <label
                    htmlFor="practice-stdin"
                    className="block text-xs font-semibold text-purple-100"
                  >
                    {activeProblem?.inputLabel || track.inputLabel}
                  </label>
                  <textarea
                    id="practice-stdin"
                    value={currentStdin}
                    onChange={(e) =>
                      setStdinDrafts((prev) => ({ ...prev, [draftKey]: e.target.value }))
                    }
                    placeholder={
                      activeLang === 'sql'
                        ? 'Optional custom CREATE TABLE / INSERT statements...'
                        : 'Enter program input lines here...'
                    }
                    spellCheck={false}
                    rows={6}
                    className="code-editor w-full resize-none rounded-lg border border-purple-400/20 bg-[#120C28] p-2.5 text-xs leading-relaxed text-[#E0F7FF] placeholder-purple-300/40 focus:border-[#00D4FF] focus:outline-none"
                  />
                </div>

                <div className="md:col-span-8 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-100">
                      <Terminal className="h-3.5 w-3.5 text-[#00D4FF]" />
                      Output Terminal
                    </span>
                    {lastRunMeta && (
                      <span className="text-xs text-purple-200/75 tabular-nums">
                        {lastRunMeta.runtimeLabel} ·{' '}
                        {lastRunMeta.exitCode === 0 ? 'Finished' : `Exit ${lastRunMeta.exitCode}`} ·{' '}
                        {lastRunMeta.durationMs}ms
                      </span>
                    )}
                  </div>

                  <div className="min-h-[140px] max-h-[260px] overflow-y-auto rounded-lg border border-purple-400/20 bg-[#090517] p-3 font-mono text-xs leading-relaxed">
                    {!stdout && !stderr && !runError ? (
                      <span className="text-purple-300/55">
                        Press Run Code (or Ctrl+Enter) to execute your {track.name} code.
                      </span>
                    ) : (
                      <div className="space-y-2">
                        {stdout && (
                          <pre className="whitespace-pre-wrap text-emerald-300">{stdout}</pre>
                        )}
                        {stderr && (
                          <pre className="whitespace-pre-wrap text-rose-300">{stderr}</pre>
                        )}
                        {runError && (
                          <pre className="whitespace-pre-wrap text-rose-300">{runError}</pre>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {completionNotice && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {completionNotice}
            </div>
          )}

          {testReports && (
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="text-xs font-semibold text-white">
                Verification Results
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {testReports.map((tc) => (
                  <div
                    key={tc.label}
                    className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                      tc.passed
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {tc.passed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-amber-400 shrink-0" />
                        )}
                        {tc.label}
                      </span>
                      <span>{tc.passed ? 'Passed' : 'Needs Fix'}</span>
                    </div>
                    {!tc.passed && (
                      <div className="font-mono text-[11px] opacity-90 space-y-0.5 pt-1">
                        <div>Expected: {tc.expected || '(empty)'}</div>
                        <div>Your Output: {tc.actual || '(empty)'}</div>
                        {tc.error && <div className="text-rose-200">Error: {tc.error}</div>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
