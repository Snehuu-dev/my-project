import {
  Bot,
  CheckCircle2,
  Circle,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Swords,
  Terminal,
  Wand2,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { LessonCheck } from '../types/index.ts';
import {
  buildPreviewDocument,
  evaluateCodeChecks,
  type CheckEvaluation,
} from '../utils/codeRunner.ts';
import { playGentleRetry, playPopSound, playVictoryFanfare } from '../utils/gameSound.ts';

interface ConsoleEntry {
  id: string;
  level: 'log' | 'warn' | 'error';
  message: string;
}

interface CodeSandboxProps {
  initialHtml: string;
  initialCss: string;
  initialJs: string;
  checks?: LessonCheck[];
  contextTitle?: string;
  onVerifySuccess?: () => void | Promise<void>;
  verifyButtonLabel?: string;
  heightClass?: string;
}

const QUICK_SNIPPETS: Record<'html' | 'css' | 'js', Array<{ label: string; snippet: string }>> = {
  html: [
    { label: '<h1>Heading</h1>', snippet: '\n<h1>Hello World</h1>' },
    { label: '<p>Text</p>', snippet: '\n<p>Mission paragraph text.</p>' },
    { label: '<button>', snippet: '\n<button id="action-btn">Click Me</button>' },
    { label: '<a href>', snippet: '\n<a href="https://example.com">Explore Link</a>' },
    { label: '<img alt>', snippet: '\n<img src="/src/assets/images/creature_stage_guide_1795507649201.jpg" alt="Pip" />' },
  ],
  css: [
    { label: 'color: #00D4FF;', snippet: '\n  color: #00D4FF;' },
    { label: 'display: flex;', snippet: '\n  display: flex;\n  gap: 16px;' },
    { label: 'display: grid;', snippet: '\n  display: grid;\n  gap: 16px;' },
    { label: 'border-radius', snippet: '\n  border-radius: 14px;' },
    { label: 'gradient', snippet: '\n  background: linear-gradient(135deg, #7C3AED, #00D4FF);' },
  ],
  js: [
    { label: 'console.log()', snippet: "\nconsole.log('Mission online!');" },
    {
      label: 'addEventListener',
      snippet: "\ndocument.querySelector('button')?.addEventListener('click', () => {\n  console.log('Clicked!');\n});",
    },
    { label: 'function', snippet: '\nfunction solveMission(val) {\n  return val;\n}' },
    { label: 'async fetch()', snippet: "\nconst res = await fetch('/api/data');" },
  ],
};

// Synthesizes missing required patterns so a player can click "Auto-Fill Solution" if they get stuck
function applyHelpfulSolutionFill(
  checks: LessonCheck[] | undefined,
  currentHtml: string,
  currentCss: string,
  currentJs: string
): { html: string; css: string; js: string } {
  let nextHtml = currentHtml;
  let nextCss = currentCss;
  let nextJs = currentJs;

  if (!checks) return { html: nextHtml, css: nextCss, js: nextJs };

  for (const check of checks) {
    const p = check.pattern;
    if (check.type === 'html-includes' && !nextHtml.toLowerCase().includes(p.toLowerCase())) {
      if (p === '<p>' || p === '</p>') {
        nextHtml += '\n<p>Explorer mission log online and ready!</p>';
      } else if (p === '<h2>') {
        nextHtml += '\n<h2>Mission Sub-Heading</h2>';
      } else if (p === '<ul>' || p === '<li>') {
        nextHtml += '\n<ul>\n  <li>Core Skill 1</li>\n  <li>Core Skill 2</li>\n</ul>';
      } else if (p === '<a' || p === 'href=') {
        nextHtml += '\n<a href="https://codeverse.dev">Launch Portal</a>';
      } else if (p === '<img' || p === 'alt=') {
        nextHtml +=
          '\n<img src="/src/assets/images/creature_stage_guide_1795507649201.jpg" alt="Pip Guide" width="120" />';
      } else if (p === '<button') {
        nextHtml += '\n<button id="go-btn">Activate</button>';
      } else {
        nextHtml += `\n${p}`;
      }
    } else if (check.type === 'css-includes' && !nextCss.toLowerCase().includes(p.toLowerCase())) {
      if (p.includes('flex')) {
        nextCss += '\n.flex-helper { display: flex; justify-content: space-between; gap: 16px; }';
      } else if (p.includes('grid')) {
        nextCss += '\n.grid-helper { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }';
      } else if (p.includes('color')) {
        nextCss += '\nh1 { color: #00D4FF; }';
      } else {
        nextCss += `\n/* Auto-added rule */\nbody { ${p} }`;
      }
    } else if (check.type === 'js-includes' && !nextJs.toLowerCase().includes(p.toLowerCase())) {
      if (p.includes('addEventListener')) {
        nextJs +=
          "\ndocument.querySelector('button')?.addEventListener('click', () => { console.log('Activated!'); });";
      } else if (p.includes('fetch')) {
        nextJs += "\nasync function syncData() { const res = await fetch('/api/health'); return res; }";
      } else {
        nextJs += `\n// Auto-added helper\n${p}`;
      }
    }
  }

  return { html: nextHtml, css: nextCss, js: nextJs };
}

export function CodeSandbox({
  initialHtml,
  initialCss,
  initialJs,
  checks,
  contextTitle,
  onVerifySuccess,
  verifyButtonLabel = 'Verify & Win Star ★',
  heightClass = 'min-h-[420px]',
}: CodeSandboxProps) {
  const { user, openMentorWithCode } = useApp();
  const channelId = useId();

  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [rightTab, setRightTab] = useState<'preview' | 'console'>('preview');
  const [html, setHtml] = useState(initialHtml);
  const [css, setCss] = useState(initialCss);
  const [js, setJs] = useState(initialJs);
  const [srcDoc, setSrcDoc] = useState(() =>
    buildPreviewDocument(initialHtml, initialCss, initialJs, channelId)
  );
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([]);
  const [checkResults, setCheckResults] = useState<CheckEvaluation[] | null>(null);
  const [allPassed, setAllPassed] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Sync when switching lessons/missions
  useEffect(() => {
    setHtml(initialHtml);
    setCss(initialCss);
    setJs(initialJs);
    setConsoleLogs([]);
    setCheckResults(null);
    setAllPassed(false);
    setVerifyError(null);
    setSrcDoc(buildPreviewDocument(initialHtml, initialCss, initialJs, channelId));
  }, [initialHtml, initialCss, initialJs, channelId]);

  // Evaluate live checklist preview as the user edits
  const liveEvaluation =
    checks && checks.length > 0 ? evaluateCodeChecks(checks, html, css, js) : null;
  const displayedChecks = checkResults || liveEvaluation?.results || null;
  const passedCount = displayedChecks ? displayedChecks.filter((r) => r.passed).length : 0;
  const totalChecks = displayedChecks ? displayedChecks.length : 0;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as {
        source?: string;
        channel?: string;
        level?: 'log' | 'warn' | 'error';
        message?: string;
      };
      if (data && data.source === 'codeverse-preview' && data.channel === channelId) {
        setConsoleLogs((prev) => [
          ...prev.slice(-39),
          {
            id: `${Date.now()}-${Math.random()}`,
            level: data.level || 'log',
            message: data.message || '',
          },
        ]);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [channelId]);

  const handleRun = () => {
    playPopSound();
    setConsoleLogs([]);
    setSrcDoc(buildPreviewDocument(html, css, js, channelId));
  };

  const handleReset = () => {
    playPopSound();
    setHtml(initialHtml);
    setCss(initialCss);
    setJs(initialJs);
    setConsoleLogs([]);
    setCheckResults(null);
    setAllPassed(false);
    setVerifyError(null);
    setSrcDoc(buildPreviewDocument(initialHtml, initialCss, initialJs, channelId));
  };

  const handleAutoFillHelp = () => {
    playPopSound();
    const filled = applyHelpfulSolutionFill(checks, html, css, js);
    setHtml(filled.html);
    setCss(filled.css);
    setJs(filled.js);
    setSrcDoc(buildPreviewDocument(filled.html, filled.css, filled.js, channelId));
  };

  const handleVerify = async () => {
    setVerifyError(null);
    setConsoleLogs([]);
    setSrcDoc(buildPreviewDocument(html, css, js, channelId));
    if (!checks || checks.length === 0) {
      playVictoryFanfare();
      try {
        await onVerifySuccess?.();
      } catch (err) {
        setVerifyError(err instanceof Error ? err.message : 'Could not save progress.');
      }
      return;
    }
    const evaluation = evaluateCodeChecks(checks, html, css, js);
    setCheckResults(evaluation.results);
    setAllPassed(evaluation.allPassed);
    if (evaluation.allPassed) {
      playVictoryFanfare();
      if (onVerifySuccess) {
        try {
          await onVerifySuccess();
        } catch (err) {
          setVerifyError(err instanceof Error ? err.message : 'Could not save progress.');
        }
      }
    } else {
      playGentleRetry();
    }
  };

  const handleAskMentor = () => {
    playPopSound();
    const combined = `<!-- HTML -->\n${html}\n\n/* CSS */\n${css}\n\n// JS\n${js}`;
    openMentorWithCode({
      code: combined,
      lessonTitle: contextTitle || 'Coding Sandbox',
      mode: 'hint',
      prompt: `Can you review or give me a hint on my code for ${contextTitle || 'this exercise'}?`,
    });
  };

  const editorValue = activeTab === 'html' ? html : activeTab === 'css' ? css : js;
  const setEditorValue = (val: string) => {
    if (activeTab === 'html') setHtml(val);
    else if (activeTab === 'css') setCss(val);
    else setJs(val);
  };

  const handleInsertSnippet = (snippet: string) => {
    playPopSound();
    const nextVal = editorValue + snippet;
    setEditorValue(nextVal);
    const nextHtml = activeTab === 'html' ? nextVal : html;
    const nextCss = activeTab === 'css' ? nextVal : css;
    const nextJs = activeTab === 'js' ? nextVal : js;
    setSrcDoc(buildPreviewDocument(nextHtml, nextCss, nextJs, channelId));
  };

  const fontSize = user?.preferences.editorFontSize || 14;
  const tabSpaces = ' '.repeat(user?.preferences.tabSize || 2);

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue = editorValue.slice(0, start) + tabSpaces + editorValue.slice(end);
      setEditorValue(nextValue);
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + tabSpaces.length;
      });
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
    }
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden border-[#00D4FF]/35">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-400/20 bg-[#0D0821]/90 px-4 py-3">
        <div className="flex items-center gap-1 rounded-xl bg-[#160E35] p-1">
          {(['html', 'css', 'js'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                playPopSound();
                setActiveTab(tab);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white shadow-sm'
                  : 'text-purple-200/70 hover:text-white'
              }`}
            >
              {tab === 'html' ? 'index.html' : tab === 'css' ? 'styles.css' : 'script.js'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {checks && checks.length > 0 && passedCount < totalChecks && (
            <button
              type="button"
              onClick={handleAutoFillHelp}
              title="Stuck? Click to auto-insert the missing code blocks!"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-400/25 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Auto-Fill Help
            </button>
          )}
          <button
            type="button"
            onClick={handleAskMentor}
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
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00D4FF] px-3.5 py-1.5 text-xs font-bold text-[#0B071A] transition-colors hover:bg-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Run Preview
          </button>
          {checks && checks.length > 0 && (
            <button
              type="button"
              onClick={handleVerify}
              className="arcade-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {verifyButtonLabel}
            </button>
          )}
        </div>
      </div>

      {/* 1-Click Quick-Insert Syntax Bar for Beginners */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-purple-400/15 bg-[#120B2B] px-4 py-2">
        <span className="text-[11px] font-medium text-purple-300/80 mr-1">
          Tap to Insert {activeTab.toUpperCase()} Block:
        </span>
        {QUICK_SNIPPETS[activeTab].map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => handleInsertSnippet(chip.snippet)}
            className="inline-flex items-center gap-1 rounded-md border border-purple-400/30 bg-[#1B1240] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#00D4FF] hover:border-[#00D4FF] hover:text-white cursor-pointer"
          >
            <Plus className="h-2.5 w-2.5" />
            {chip.label}
          </button>
        ))}
      </div>

      {/* Split Editor & Preview */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 ${heightClass}`}>
        <div className="border-b border-purple-400/20 lg:border-b-0 lg:border-r flex flex-col">
          <textarea
            aria-label={`${activeTab.toUpperCase()} code editor`}
            value={editorValue}
            onChange={(e) => setEditorValue(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            style={{ fontSize: `${fontSize}px` }}
            className="code-editor flex-1 min-h-[300px] w-full resize-none bg-[#090517] p-4 leading-relaxed text-[#E0F7FF] focus:outline-none"
          />
        </div>

        <div className="flex flex-col bg-[#0B071A]">
          <div className="flex items-center justify-between border-b border-purple-400/20 px-4 py-2">
            <div className="flex items-center gap-1 rounded-lg bg-[#160E35] p-1">
              <button
                type="button"
                onClick={() => setRightTab('preview')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  rightTab === 'preview'
                    ? 'bg-[#251952] text-white'
                    : 'text-purple-200/70 hover:text-white'
                }`}
              >
                Live Game Output
              </button>
              <button
                type="button"
                onClick={() => setRightTab('console')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  rightTab === 'console'
                    ? 'bg-[#251952] text-white'
                    : 'text-purple-200/70 hover:text-white'
                }`}
              >
                <Terminal className="h-3 w-3" />
                Console ({consoleLogs.length})
              </button>
            </div>
            {rightTab === 'console' && consoleLogs.length > 0 && (
              <button
                type="button"
                onClick={() => setConsoleLogs([])}
                className="text-xs text-purple-200/70 hover:text-white cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex-1 min-h-[280px]">
            {rightTab === 'preview' ? (
              <iframe
                title="Live code preview"
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                className="h-full min-h-[280px] w-full border-0 bg-[#0B071A]"
              />
            ) : (
              <div className="h-full max-h-[340px] overflow-y-auto p-4 font-mono text-xs space-y-2">
                {consoleLogs.length === 0 ? (
                  <p className="text-purple-300/60">
                    No console output yet. Use console.log(...) in script.js and press Run Preview.
                  </p>
                ) : (
                  consoleLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className={`rounded-md border px-3 py-2 ${
                        entry.level === 'error'
                          ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                          : entry.level === 'warn'
                            ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                            : 'border-purple-400/20 bg-[#140D2E] text-cyan-200'
                      }`}
                    >
                      <span className="mr-2 uppercase text-[10px] font-semibold opacity-70">
                        {entry.level}
                      </span>
                      {entry.message}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {verifyError && (
        <div className="border-t border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {verifyError}
        </div>
      )}

      {/* Always-Visible Live Quest Objectives Radar */}
      {displayedChecks && displayedChecks.length > 0 && (
        <div className="border-t border-purple-400/20 bg-[#0D0821]/95 px-4 py-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
              {allPassed || passedCount === totalChecks ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span>All {totalChecks} Level Goals Matched! Click &ldquo;{verifyButtonLabel}&rdquo; to claim Star ★ 2!</span>
                </>
              ) : (
                <>
                  <Swords className="h-3.5 w-3.5 text-[#00D4FF]" />
                  <span>Level Goals Radar ({passedCount}/{totalChecks} matched) — Need help? Click &ldquo;Auto-Fill Help&rdquo; above!</span>
                </>
              )}
            </span>
            <span className="font-mono text-xs text-[#00D4FF] tabular-nums">
              {Math.round((passedCount / Math.max(1, totalChecks)) * 100)}% Ready
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {displayedChecks.map((res) => (
              <div
                key={res.label}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                  res.passed
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-purple-300/20 bg-[#150E33] text-purple-200/85'
                }`}
              >
                {res.passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-purple-300/50" />
                )}
                <span>{res.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
