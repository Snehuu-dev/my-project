import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  Gamepad2,
  Layers,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

interface CareerClass {
  id: 'frontend' | 'fullstack' | 'python';
  className: string;
  roleTitle: string;
  salaryBand: string;
  tagline: string;
  skills: string[];
  capstoneProject: string;
  recommendedRoute: string;
  practiceRoute: string;
  interviewRounds: Array<{
    roundNumber: number;
    ticketTitle: string;
    companyContext: string;
    brokenCode: string;
    question: string;
    choices: Array<{
      label: string;
      codePatch: string;
      isCorrect: boolean;
      feedback: string;
    }>;
    liveOutcome: string;
    xpBonus: number;
  }>;
}

const CAREER_CLASSES: CareerClass[] = [
  {
    id: 'frontend',
    className: 'Class 01 · Frontend UI Artisan',
    roleTitle: 'Junior Frontend & React Developer',
    salaryBand: '$75,000 – $110,000 / yr',
    tagline:
      'Master semantic HTML5, responsive CSS Grid/Flexbox, interactive JavaScript DOM events, and modern component design.',
    skills: ['HTML5 Architecture', 'CSS Grid & Flexbox', 'JavaScript ES6+', 'DOM Events', 'Responsive UI'],
    capstoneProject: 'Deployable Interactive SaaS Dashboard & Personal Portfolio',
    recommendedRoute: '/lesson/html-101',
    practiceRoute: '/practice/javascript',
    interviewRounds: [
      {
        roundNumber: 1,
        ticketTitle: 'Ticket #104: Mobile Checkout Button Is Unclickable',
        companyContext: 'Your team is launching a product drop in 10 minutes, but clicking "Buy Now" does nothing!',
        brokenCode: `const buyBtn = document.querySelector('#buy-btn');\n// BUG: How do we listen for a user click?`,
        question: 'Pick the correct JavaScript line to trigger checkout when the user clicks:',
        choices: [
          {
            label: 'Attach a click event listener',
            codePatch: `buyBtn.addEventListener('click', () => startCheckout());`,
            isCorrect: true,
            feedback: 'Spot on! addEventListener("click", ...) is the industry-standard way to wire interactive buttons.',
          },
          {
            label: 'Change CSS display property',
            codePatch: `buyBtn.style.display = 'none';`,
            isCorrect: false,
            feedback: 'That hides the button completely! We need an event listener to respond to clicks.',
          },
          {
            label: 'Use an HTML comment tag',
            codePatch: `<!-- click buyBtn -->`,
            isCorrect: false,
            feedback: 'Comments are ignored by the browser. Pick addEventListener!',
          },
        ],
        liveOutcome: 'Checkout button restored! 1,420 orders processed without errors.',
        xpBonus: 75,
      },
      {
        roundNumber: 2,
        ticketTitle: 'Ticket #209: Pricing Cards Are Stacked Instead of Side-by-Side',
        companyContext: 'The design lead wants the 3 pricing tiers aligned cleanly in a responsive row with spacing.',
        brokenCode: `.pricing-grid {\n  /* Missing layout rule */\n  gap: 16px;\n}`,
        question: 'Which CSS rule turns .pricing-grid into a flexible row layout?',
        choices: [
          {
            label: 'Enable Flexbox layout',
            codePatch: `display: flex;`,
            isCorrect: true,
            feedback: 'Exactly! display: flex (or display: grid) activates modern responsive alignment and makes gap: 16px work.',
          },
          {
            label: 'Set font weight to bold',
            codePatch: `font-weight: 700;`,
            isCorrect: false,
            feedback: 'font-weight only thickens letters—it does not arrange cards into a row.',
          },
          {
            label: 'Add an underline',
            codePatch: `text-decoration: underline;`,
            isCorrect: false,
            feedback: 'That underlines text. Try display: flex; to align boxes!',
          },
        ],
        liveOutcome: 'Pricing cards snapped into a responsive 3-column layout!',
        xpBonus: 90,
      },
    ],
  },
  {
    id: 'fullstack',
    className: 'Class 02 · Full-Stack Architect',
    roleTitle: 'Full-Stack Software Engineer',
    salaryBand: '$95,000 – $140,000 / yr',
    tagline:
      'Connect frontend interfaces to live REST APIs, async/await data flows, SQL databases, and secure Node.js servers.',
    skills: ['Async / Await & APIs', 'Node.js & Express', 'SQL Databases', 'TypeScript', 'Authentication'],
    capstoneProject: 'Full-Stack E-Commerce & Real-Time Job Board with API + SQL',
    recommendedRoute: '/lesson/dev-401',
    practiceRoute: '/practice/typescript',
    interviewRounds: [
      {
        roundNumber: 1,
        ticketTitle: 'Ticket #305: Live User Profile Shows [object Promise]',
        companyContext: 'During a technical interview, the dashboard prints [object Promise] instead of the JSON data from /api/user.',
        brokenCode: `async function loadUser() {\n  const res = fetch('/api/user'); // Missing await!\n  return res.json();\n}`,
        question: 'How do you pause execution until fetch() finishes downloading the API response?',
        choices: [
          {
            label: 'Use await before fetch and res.json()',
            codePatch: `const res = await fetch('/api/user');\nreturn await res.json();`,
            isCorrect: true,
            feedback: 'Nailed it! In async functions, await unwraps the Promise so you get the real API data.',
          },
          {
            label: 'Wrap fetch inside <p> tags',
            codePatch: `<p>fetch('/api/user')</p>`,
            isCorrect: false,
            feedback: 'HTML tags cannot unwrap a JavaScript Promise. Use the await keyword!',
          },
          {
            label: 'Multiply fetch by 100',
            codePatch: `const res = fetch('/api/user') * 100;`,
            isCorrect: false,
            feedback: 'Multiplying a Promise produces NaN. Use await before fetch()!',
          },
        ],
        liveOutcome: 'API payload resolved cleanly in 42ms: { "name": "Alex", "role": "Engineer" }',
        xpBonus: 100,
      },
      {
        roundNumber: 2,
        ticketTitle: 'Ticket #412: Filter Top-Scoring Candidates in SQL',
        companyContext: 'The hiring manager needs a query returning students who scored at least 90, sorted highest first.',
        brokenCode: `SELECT name, score FROM students\n-- Add filter and sort order`,
        question: 'Which SQL clause filters for score >= 90 and orders from highest to lowest?',
        choices: [
          {
            label: 'WHERE score >= 90 ORDER BY score DESC;',
            codePatch: `WHERE score >= 90 ORDER BY score DESC;`,
            isCorrect: true,
            feedback: 'Clean SQL! WHERE filters rows before returning, and ORDER BY score DESC sorts highest first.',
          },
          {
            label: 'LOOP score > 90;',
            codePatch: `LOOP score > 90;`,
            isCorrect: false,
            feedback: 'SQL uses declarative WHERE and ORDER BY clauses rather than LOOP.',
          },
          {
            label: 'DELETE FROM students;',
            codePatch: `DELETE FROM students;`,
            isCorrect: false,
            feedback: 'Careful—that would wipe the table! Use WHERE score >= 90 ORDER BY score DESC;.',
          },
        ],
        liveOutcome: 'Database returned 2 top candidates (Diya: 96, Aarav: 92) in 3ms.',
        xpBonus: 110,
      },
    ],
  },
  {
    id: 'python',
    className: 'Class 03 · Python & Backend Specialist',
    roleTitle: 'Python Backend & Automation Engineer',
    salaryBand: '$90,000 – $135,000 / yr',
    tagline:
      'Build clean algorithms, data pipelines, backend automation scripts, and interview-ready problem-solving logic.',
    skills: ['Python 3 Syntax', 'Lists & Dictionaries', 'Algorithms & DSA', 'SQL Queries', 'Clean Functions'],
    capstoneProject: 'Automated Data Pipeline & Algorithmic Problem-Solving Portfolio',
    recommendedRoute: '/practice/python',
    practiceRoute: '/practice/python',
    interviewRounds: [
      {
        roundNumber: 1,
        ticketTitle: 'Ticket #501: Calculate Total Cart Revenue in Python',
        companyContext: 'Your backend service receives a list of item prices [25, 40, 35] and must return the total.',
        brokenCode: `def cart_total(prices):\n    # Return the sum of all numbers in prices`,
        question: 'Which Python line cleanly returns the sum of the prices list?',
        choices: [
          {
            label: 'Use Python built-in sum(prices)',
            codePatch: `    return sum(prices)`,
            isCorrect: true,
            feedback: 'Clean and Pythonic! return sum(prices) adds every element in the list and returns 100.',
          },
          {
            label: 'Print the list without summing',
            codePatch: `    return "prices"`,
            isCorrect: false,
            feedback: 'Returning the string "prices" does not calculate the total. Use return sum(prices)!',
          },
          {
            label: 'Use HTML <h1> tags',
            codePatch: `    <h1>sum</h1>`,
            isCorrect: false,
            feedback: 'HTML tags are not valid Python syntax. Use return sum(prices)!',
          },
        ],
        liveOutcome: 'Unit tests 4/4 passed! Cart revenue service deployed to production.',
        xpBonus: 95,
      },
      {
        roundNumber: 2,
        ticketTitle: 'Ticket #518: Filter Even Transaction IDs',
        companyContext: 'In a live coding interview, you are asked to filter only even numbers from nums = [1, 2, 3, 4, 6].',
        brokenCode: `evens = [n for n in nums if ___]`,
        question: 'Which condition checks if a number n is divisible by 2 with zero remainder?',
        choices: [
          {
            label: 'n % 2 == 0',
            codePatch: `n % 2 == 0`,
            isCorrect: true,
            feedback: 'Awesome! The modulo operator (%) gives the remainder, so n % 2 == 0 selects even numbers.',
          },
          {
            label: 'n * 2 == 0',
            codePatch: `n * 2 == 0`,
            isCorrect: false,
            feedback: 'n * 2 == 0 is only true when n is 0. Use the modulo operator n % 2 == 0!',
          },
          {
            label: 'n == "even"',
            codePatch: `n == "even"`,
            isCorrect: false,
            feedback: 'Integers never equal the text string "even". Use n % 2 == 0!',
          },
        ],
        liveOutcome: 'List comprehension output: [2, 4, 6] — Interviewer marked "Strong Hire"!',
        xpBonus: 110,
      },
    ],
  },
];

export function JobReadinessGame() {
  const { navigate } = useApp();
  const [selectedClassId, setSelectedClassId] = useState<CareerClass['id']>('frontend');
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedChoiceIdx, setPickedChoiceIdx] = useState<number | null>(null);
  const [clearedTickets, setClearedTickets] = useState<Record<string, boolean>>({});

  const activeClass =
    CAREER_CLASSES.find((c) => c.id === selectedClassId) || CAREER_CLASSES[0];
  const activeRound = activeClass.interviewRounds[roundIdx] || activeClass.interviewRounds[0];
  const ticketKey = `${activeClass.id}-${activeRound.roundNumber}`;
  const activeChoice =
    pickedChoiceIdx !== null ? activeRound.choices[pickedChoiceIdx] : null;
  const totalClearedCount = Object.values(clearedTickets).filter(Boolean).length;

  const handleSelectClass = (id: CareerClass['id']) => {
    setSelectedClassId(id);
    setRoundIdx(0);
    setPickedChoiceIdx(null);
  };

  const handlePickChoice = (idx: number) => {
    setPickedChoiceIdx(idx);
    if (activeRound.choices[idx]?.isCorrect) {
      setClearedTickets((prev) => ({ ...prev, [ticketKey]: true }));
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-9 space-y-8 border-[#00D4FF]/30">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D4FF]">
            <Gamepad2 className="h-4 w-4" />
            <span>Playable Career Simulator · From First Line of Code to Job-Ready</span>
          </div>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Pick Your RPG Developer Class &amp; Solve Real Job Tickets
          </h2>
          <p className="text-sm leading-relaxed text-purple-100/85">
            Don&apos;t just memorize syntax—practice the exact bugs, layout missions, API fixes, and technical interview challenges companies actually hire for.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs tabular-nums">
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-emerald-200">
            <span className="font-semibold">Tickets Shipped:</span>{' '}
            <strong className="text-white">{totalClearedCount} / 6</strong>
          </div>
          <button
            type="button"
            onClick={() => navigate(activeClass.practiceRoute)}
            className="rounded-xl border border-[#00D4FF]/45 bg-[#00D4FF]/15 px-4 py-2.5 font-semibold text-white hover:bg-[#00D4FF]/25 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open {activeClass.id === 'python' ? 'Python' : activeClass.id === 'fullstack' ? 'TypeScript' : 'JavaScript'} Lab →
          </button>
        </div>
      </div>

      {/* Step 1: 3 RPG Career Class Selector Cards */}
      <div
        role="tablist"
        aria-label="Developer career classes"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        {CAREER_CLASSES.map((item) => {
          const isSelected = item.id === activeClass.id;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={isSelected}
              type="button"
              onClick={() => handleSelectClass(item.id)}
              className={`rounded-2xl p-5 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'arcade-card-active'
                  : 'border border-purple-300/20 bg-[#150E34]/85 hover:border-purple-300/45'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#00D4FF]">{item.className}</span>
                <span className="font-mono text-emerald-300 tabular-nums">{item.salaryBand}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-white">
                {item.roleTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-purple-100/80">
                {item.tagline}
              </p>
              <div className="mt-3 pt-3 border-t border-purple-300/15 text-[11px] text-[#C4B5FD]">
                {item.skills.join(' · ')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Step 2: Interactive 2-Zone Job Ticket & Interview Battle Simulator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: Live Production Ticket Challenge */}
        <div className="rounded-2xl border border-purple-300/25 bg-[#0F0A26]/95 p-6 lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-300/15 pb-3">
              <div className="flex items-center gap-2">
                {activeClass.interviewRounds.map((r, idx) => {
                  const done = clearedTickets[`${activeClass.id}-${r.roundNumber}`];
                  return (
                    <button
                      key={r.roundNumber}
                      type="button"
                      onClick={() => {
                        setRoundIdx(idx);
                        setPickedChoiceIdx(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        roundIdx === idx
                          ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                          : 'bg-[#1B1340] text-purple-200/80 hover:text-white'
                      }`}
                    >
                      {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                      <span>Job Mission 0{r.roundNumber}</span>
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-xs font-semibold text-[#00D4FF] tabular-nums">
                +{activeRound.xpBonus} Career XP
              </span>
            </div>

            <div>
              <div className="text-xs font-medium text-[#C4B5FD]">
                Real-World Scenario · {activeClass.roleTitle}
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-white">
                {activeRound.ticketTitle}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-purple-100/85">
                {activeRound.companyContext}
              </p>
            </div>

            {/* Code Inspection Box */}
            <div className="rounded-xl border border-purple-400/25 bg-[#070414] p-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-purple-300/75 font-mono">
                <span>production_ticket.code</span>
                <span>{activeChoice?.isCorrect ? 'STATUS: PATCHED ✓' : 'STATUS: NEEDS FIX'}</span>
              </div>
              <pre className="font-mono text-xs leading-relaxed text-[#E0F7FF] overflow-x-auto">
                {activeRound.brokenCode}
              </pre>
              {activeChoice && (
                <div
                  className={`rounded-lg border px-3 py-2 font-mono text-xs ${
                    activeChoice.isCorrect
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  + {activeChoice.codePatch}
                </div>
              )}
            </div>

            {/* Interactive Choice Buttons */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-white">{activeRound.question}</div>
              <div className="grid grid-cols-1 gap-2.5">
                {activeRound.choices.map((choice, idx) => {
                  const isPicked = pickedChoiceIdx === idx;
                  return (
                    <button
                      key={choice.label}
                      type="button"
                      onClick={() => handlePickChoice(idx)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        isPicked && choice.isCorrect
                          ? 'border-emerald-400 bg-emerald-500/15 text-white'
                          : isPicked && !choice.isCorrect
                            ? 'border-rose-400 bg-rose-500/15 text-white'
                            : 'border-purple-300/20 bg-[#171038] text-purple-100 hover:border-[#00D4FF]/55'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">{choice.label}</span>
                        <span className="font-mono text-[11px] text-[#00D4FF]">
                          {isPicked ? (choice.isCorrect ? 'Shipped ✓' : 'Try Again') : 'Deploy Patch →'}
                        </span>
                      </div>
                      <code className="mt-1.5 block font-mono text-xs text-cyan-200/90">
                        {choice.codePatch}
                      </code>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {activeChoice && (
            <div
              className={`rounded-xl border p-4 text-xs leading-relaxed ${
                activeChoice.isCorrect
                  ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                  : 'border-amber-400/45 bg-amber-500/15 text-amber-100'
              }`}
            >
              <div className="font-bold text-sm">
                {activeChoice.isCorrect
                  ? `Production Fix Verified! (+${activeRound.xpBonus} Career XP)`
                  : 'Build Check Failed — Try Another Patch'}
              </div>
              <p className="mt-1">{activeChoice.feedback}</p>
              {activeChoice.isCorrect && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-400/25 pt-2.5">
                  <span className="font-mono text-emerald-300">{activeRound.liveOutcome}</span>
                  {roundIdx < activeClass.interviewRounds.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setRoundIdx((r) => r + 1);
                        setPickedChoiceIdx(null);
                      }}
                      className="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-[#090517] hover:bg-emerald-300 cursor-pointer"
                    >
                      Next Job Ticket →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate(activeClass.recommendedRoute)}
                      className="rounded-lg bg-[#00D4FF] px-3 py-1.5 text-xs font-bold text-[#090517] hover:bg-cyan-300 cursor-pointer"
                    >
                      Launch Full Career Path →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Job-Readiness Blueprint & Portfolio Deliverables */}
        <div className="rounded-2xl border border-purple-300/25 bg-[#120B2E]/95 p-6 lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D4FF]">
                <Briefcase className="h-4 w-4" />
                Career Skill Blueprint
              </span>
              <button
                type="button"
                onClick={() => setPickedChoiceIdx(null)}
                className="inline-flex items-center gap-1 text-xs text-purple-200/75 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Ticket
              </button>
            </div>

            <div>
              <h4 className="font-display text-lg font-bold text-white">
                {activeClass.roleTitle}
              </h4>
              <p className="mt-1 text-xs text-purple-200/80">
                Completing this path builds verifiable skills and portfolio projects you can show to recruiters:
              </p>
            </div>

            {/* Verified Skills Checklist */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-purple-100">
                Resume-Ready Technical Skills You Master:
              </div>
              <div className="grid grid-cols-1 gap-2">
                {activeClass.skills.map((skill, idx) => (
                  <div
                    key={skill}
                    className="flex items-center justify-between rounded-xl border border-purple-300/20 bg-[#19113D] px-3.5 py-2.5 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-white">
                      <ShieldCheck className="h-4 w-4 text-[#00D4FF]" />
                      {skill}
                    </span>
                    <span className="font-mono text-[11px] text-[#C4B5FD] tabular-nums">
                      Stage 0{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Capstone Portfolio Deliverable */}
            <div className="rounded-2xl border border-[#00D4FF]/35 bg-gradient-to-br from-[#231654] to-[#11264D] p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#00D4FF]">
                <Trophy className="h-3.5 w-3.5" />
                <span>Portfolio Capstone You Build</span>
              </div>
              <div className="font-display text-base font-bold text-white">
                {activeClass.capstoneProject}
              </div>
              <p className="text-xs leading-relaxed text-purple-100/85">
                Built step by step inside our live browser IDE with automated unit checks and AI code reviews from Sriper.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate(activeClass.recommendedRoute)}
              className="arcade-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold text-white cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Start {activeClass.roleTitle} Quest
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate(activeClass.practiceRoute)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300/25 bg-[#1B1340] px-3 py-2.5 text-xs font-semibold text-purple-100 hover:border-[#00D4FF]/60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Terminal className="h-3.5 w-3.5 text-[#00D4FF]" />
                Code Lab
              </button>
              <button
                type="button"
                onClick={() => navigate('/challenges')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300/25 bg-[#1B1340] px-3 py-2.5 text-xs font-semibold text-purple-100 hover:border-[#00D4FF]/60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Cpu className="h-3.5 w-3.5 text-[#C4B5FD]" />
                Interview Drills
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
