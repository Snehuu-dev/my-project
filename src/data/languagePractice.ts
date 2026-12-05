import type { LessonCheck } from '../types/index.ts';

export type PracticeLanguageId =
  | 'html'
  | 'css'
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'c'
  | 'cpp'
  | 'sql';

export type PracticeExecutionMode = 'preview' | 'terminal';

export interface PracticeTestCase {
  label: string;
  stdin: string;
  expectedOutput: string;
}

export interface LanguagePracticeProblem {
  id: string;
  language: PracticeLanguageId;
  title: string;
  difficulty: 'Beginner' | 'Intermediate';
  xpReward: number;
  coinReward: number;
  prompt: string;
  exampleInput?: string;
  exampleOutput?: string;
  inputLabel?: string;
  previewHtmlStage?: string;
  starterCode: string;
  hint: string;
  testCases?: PracticeTestCase[];
  previewChecks?: LessonCheck[];
}

export interface LanguageTrack {
  id: PracticeLanguageId;
  name: string;
  fileName: string;
  mode: PracticeExecutionMode;
  tagline: string;
  bestFor: string;
  topics: string[];
  inputLabel: string;
  sandboxStarterCode: string;
  sandboxStarterInput: string;
  sandboxPreviewHtml?: string;
  problems: LanguagePracticeProblem[];
}

export const PRACTICE_LANGUAGE_ORDER: PracticeLanguageId[] = [
  'html',
  'css',
  'javascript',
  'typescript',
  'python',
  'java',
  'c',
  'cpp',
  'sql',
];

export const LANGUAGE_TRACKS: Record<PracticeLanguageId, LanguageTrack> = {
  html: {
    id: 'html',
    name: 'HTML',
    fileName: 'index.html',
    mode: 'preview',
    tagline: 'Build webpage structure with headings, links, lists, forms, and semantic tags.',
    bestFor: 'Web Structure · Accessibility · Semantics',
    topics: ['Headings & Paragraphs', 'Links & Images', 'Lists & Tables', 'Forms & Landmarks'],
    inputLabel: 'Live Preview',
    sandboxStarterCode: `<section class="card">
  <h1>Welcome to HTML Lab</h1>
  <p>Edit these tags and click Run Code to see your page update live.</p>
  <ul>
    <li>Semantic tags make pages clear</li>
    <li>Lists organize key points</li>
  </ul>
  <a href="#explore">Start Exploring</a>
</section>
`,
    sandboxStarterInput: '',
    problems: [
      {
        id: 'html-prac-hero',
        language: 'html',
        title: 'Personal Intro Card',
        difficulty: 'Beginner',
        xpReward: 100,
        coinReward: 30,
        prompt:
          'Create an intro card containing an <h1> heading, a <p> bio sentence, and an <a href="..."> link.',
        starterCode: `<div class="intro-card">
  <!-- Add an <h1>, a <p>, and an <a href="..."> link below -->
  
</div>
`,
        hint: 'Write <h1>Your Name</h1>, <p>Learning web development.</p>, and <a href="#projects">My Projects</a>.',
        previewChecks: [
          { label: 'Includes <h1> heading', type: 'html-includes', pattern: '<h1>' },
          { label: 'Includes <p> paragraph', type: 'html-includes', pattern: '<p>' },
          { label: 'Includes <a href="..."> link', type: 'regex', pattern: '<a\\s+[^>]*href=' },
        ],
      },
      {
        id: 'html-prac-list',
        language: 'html',
        title: 'Structured Study Checklist',
        difficulty: 'Beginner',
        xpReward: 120,
        coinReward: 35,
        prompt:
          'Build a checklist section with an <h2> title and an unordered list <ul> containing at least 3 <li> items.',
        starterCode: `<section class="checklist">
  <h2>Today's Coding Goals</h2>
  <!-- Add a <ul> with at least three <li> items -->
  
</section>
`,
        hint: 'Wrap three <li>...</li> items inside <ul>...</ul>.',
        previewChecks: [
          { label: 'Includes <h2> title', type: 'html-includes', pattern: '<h2>' },
          { label: 'Includes <ul> list', type: 'html-includes', pattern: '<ul>' },
          { label: 'Has at least 3 <li> items', type: 'regex', pattern: '(<li>[\\s\\S]*?){3,}' },
        ],
      },
      {
        id: 'html-prac-form',
        language: 'html',
        title: 'Accessible Signup Form',
        difficulty: 'Beginner',
        xpReward: 150,
        coinReward: 45,
        prompt:
          'Create a <form> containing a <label>, an <input type="email">, and a <button>Submit</button>.',
        starterCode: `<form class="signup-box">
  <h2>Join Newsletter</h2>
  <!-- Add <label>, <input type="email">, and <button> -->
  
</form>
`,
        hint: 'Add <label for="email">Email</label>, <input id="email" type="email" placeholder="you@example.com" />, and <button type="submit">Join</button>.',
        previewChecks: [
          { label: 'Uses <form> element', type: 'html-includes', pattern: '<form' },
          { label: 'Includes <label> tag', type: 'html-includes', pattern: '<label' },
          { label: 'Includes <input> field', type: 'html-includes', pattern: '<input' },
          { label: 'Includes <button>', type: 'html-includes', pattern: '<button' },
        ],
      },
      {
        id: 'html-prac-nav',
        language: 'html',
        title: 'Semantic Page Layout',
        difficulty: 'Intermediate',
        xpReward: 180,
        coinReward: 55,
        prompt:
          'Structure a clean semantic webpage using <header>, <nav> with 2 links, <main>, and <footer>.',
        starterCode: `<!-- Build <header> with <nav>, <main>, and <footer> below -->
`,
        hint: 'Use <header><nav><a href="#home">Home</a><a href="#docs">Docs</a></nav></header><main><h1>Portal</h1></main><footer>CodeVerse</footer>.',
        previewChecks: [
          { label: 'Uses <header> landmark', type: 'html-includes', pattern: '<header' },
          { label: 'Uses <nav> landmark', type: 'html-includes', pattern: '<nav' },
          { label: 'Uses <main> landmark', type: 'html-includes', pattern: '<main' },
          { label: 'Uses <footer> landmark', type: 'html-includes', pattern: '<footer' },
        ],
      },
    ],
  },

  css: {
    id: 'css',
    name: 'CSS',
    fileName: 'styles.css',
    mode: 'preview',
    tagline: 'Design responsive layouts, gradients, Flexbox rows, CSS Grid, and smooth hover states.',
    bestFor: 'Visual Design · Responsive Layouts · Motion',
    topics: ['Colors & Spacing', 'Flexbox Alignment', 'CSS Grid', 'Hover & Media Queries'],
    inputLabel: 'HTML Stage',
    sandboxPreviewHtml: `<div class="stage">
  <div class="card">
    <h1>CSS Style Lab</h1>
    <p>Edit styles.css and press Run Code to repaint this card.</p>
    <button class="cta">Preview Action</button>
  </div>
</div>`,
    sandboxStarterCode: `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0b071a;
  color: #f5f3ff;
}

.card {
  max-width: 420px;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid #00d4ff;
  background: linear-gradient(145deg, #1e1645, #120d2c);
}

.cta {
  margin-top: 12px;
  padding: 10px 18px;
  border: 0;
  border-radius: 10px;
  background: #00d4ff;
  color: #090517;
  font-weight: 700;
  cursor: pointer;
}
`,
    sandboxStarterInput: '',
    problems: [
      {
        id: 'css-prac-card',
        language: 'css',
        title: 'Gradient Glass Card',
        difficulty: 'Beginner',
        xpReward: 110,
        coinReward: 35,
        prompt:
          'Style .profile-card with a linear-gradient background, 24px padding, and 16px border-radius.',
        previewHtmlStage: `<div class="profile-card">
  <h2>Explorer Badge</h2>
  <p>Level 04 · Web Designer</p>
</div>`,
        starterCode: `body {
  background: #0b071a;
  color: #f5f3ff;
  font-family: system-ui, sans-serif;
  padding: 24px;
}

.profile-card {
  border: 1px solid rgba(0, 212, 255, 0.5);
  /* Add background linear-gradient, padding, and border-radius below */
  
}
`,
        hint: 'Inside .profile-card add: background: linear-gradient(135deg, #2e1d63, #0f3460); padding: 24px; border-radius: 16px;',
        previewChecks: [
          { label: 'Uses linear-gradient()', type: 'css-includes', pattern: 'linear-gradient' },
          { label: 'Adds padding', type: 'css-includes', pattern: 'padding' },
          { label: 'Sets border-radius', type: 'css-includes', pattern: 'border-radius' },
        ],
      },
      {
        id: 'css-prac-flex',
        language: 'css',
        title: 'Flexbox Navigation Bar',
        difficulty: 'Beginner',
        xpReward: 140,
        coinReward: 40,
        prompt:
          'Turn .navbar into a horizontal Flexbox row with justify-content: space-between, align-items: center, and a 12px gap.',
        previewHtmlStage: `<header class="navbar">
  <span class="logo">CodeVerse</span>
  <nav class="links">
    <a href="#home">Home</a>
    <a href="#labs">Labs</a>
  </nav>
</header>`,
        starterCode: `body { background: #0b071a; color: #f5f3ff; font-family: system-ui, sans-serif; padding: 20px; }
.navbar {
  background: #171036;
  padding: 14px 20px;
  border-radius: 12px;
  border: 1px solid #4c3b8a;
  /* Add display: flex, justify-content, align-items, and gap */
  
}
.links { display: flex; gap: 14px; }
a { color: #00d4ff; text-decoration: none; font-weight: 600; }
`,
        hint: 'Add display: flex; justify-content: space-between; align-items: center; gap: 12px; inside .navbar.',
        previewChecks: [
          { label: 'Uses display: flex', type: 'css-includes', pattern: 'display: flex' },
          { label: 'Uses justify-content', type: 'css-includes', pattern: 'justify-content' },
          { label: 'Uses align-items', type: 'css-includes', pattern: 'align-items' },
        ],
      },
      {
        id: 'css-prac-grid',
        language: 'css',
        title: 'Responsive Feature Grid',
        difficulty: 'Intermediate',
        xpReward: 170,
        coinReward: 50,
        prompt:
          'Arrange .feature-grid as a 2-column CSS Grid using grid-template-columns: repeat(2, 1fr) and gap: 16px.',
        previewHtmlStage: `<section class="feature-grid">
  <div class="tile">Module 01</div>
  <div class="tile">Module 02</div>
  <div class="tile">Module 03</div>
  <div class="tile">Module 04</div>
</section>`,
        starterCode: `body { background: #0b071a; color: #f5f3ff; font-family: system-ui, sans-serif; padding: 24px; }
.feature-grid {
  /* Add display: grid, grid-template-columns, and gap */
  
}
.tile {
  background: #18113a;
  border: 1px solid #00d4ff;
  border-radius: 12px;
  padding: 18px;
}
`,
        hint: 'Add display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; inside .feature-grid.',
        previewChecks: [
          { label: 'Uses display: grid', type: 'css-includes', pattern: 'display: grid' },
          { label: 'Defines grid-template-columns', type: 'css-includes', pattern: 'grid-template-columns' },
          { label: 'Adds grid gap', type: 'css-includes', pattern: 'gap' },
        ],
      },
      {
        id: 'css-prac-hover',
        language: 'css',
        title: 'Smooth Hover Lift & Responsive Rule',
        difficulty: 'Intermediate',
        xpReward: 200,
        coinReward: 60,
        prompt:
          'Add a :hover transform lift (translateY) with transition on .action-btn and include an @media (max-width: 600px) rule.',
        previewHtmlStage: `<div class="wrap">
  <button class="action-btn">Hover Over Me</button>
</div>`,
        starterCode: `body { background: #0b071a; color: #f5f3ff; font-family: system-ui, sans-serif; padding: 24px; }
.action-btn {
  padding: 12px 22px;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(135deg, #7c3aed, #00d4ff);
  color: white;
  font-weight: 700;
  cursor: pointer;
  transition: transform 180ms ease;
}
/* Add .action-btn:hover with transform: translateY(-3px) and an @media rule */
`,
        hint: 'Add `.action-btn:hover { transform: translateY(-3px); }` and `@media (max-width: 600px) { .action-btn { width: 100%; } }`.',
        previewChecks: [
          { label: 'Includes :hover selector', type: 'css-includes', pattern: ':hover' },
          { label: 'Uses translateY transform', type: 'css-includes', pattern: 'translateY' },
          { label: 'Includes @media query', type: 'css-includes', pattern: '@media' },
        ],
      },
    ],
  },

  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    fileName: 'main.js',
    mode: 'terminal',
    tagline: 'Practice core JavaScript logic, arrays, objects, functions, and input processing.',
    bestFor: 'Web Logic · Full-Stack · Algorithms',
    topics: ['const / let', 'Arrays & .map/.filter', 'Functions & Closures', 'Objects & JSON'],
    inputLabel: 'Custom Input (stdin) — read via readInput() / readLines()',
    sandboxStarterCode: `// Welcome to the JavaScript Practice Lab!
const lines = readLines();
const name = lines[0] || "Explorer";
const scores = [72, 88, 95, 64, 91];

const passed = scores.filter((s) => s >= 75);
console.log("Hello, " + name + "!");
console.log("Scores >= 75:", passed.join(", "));
`,
    sandboxStarterInput: 'Alex',
    problems: [
      {
        id: 'js-prac-sum',
        language: 'javascript',
        title: 'Sum Two Numbers From Input',
        difficulty: 'Beginner',
        xpReward: 120,
        coinReward: 35,
        prompt:
          'Read two space-separated integers using readInput() and print their sum with console.log().',
        exampleInput: '18 24',
        exampleOutput: '42',
        starterCode: `const [a, b] = readInput().trim().split(/\\s+/).map(Number);

// Print the sum of a and b using console.log()
`,
        hint: 'Write console.log(a + b);',
        testCases: [
          { label: 'Positive numbers (18 + 24)', stdin: '18 24\n', expectedOutput: '42' },
          { label: 'Mixed numbers (-10 + 35)', stdin: '-10 35\n', expectedOutput: '25' },
        ],
      },
      {
        id: 'js-prac-filter',
        language: 'javascript',
        title: 'Filter Even Numbers',
        difficulty: 'Beginner',
        xpReward: 150,
        coinReward: 45,
        prompt:
          'Read space-separated integers and print only the even numbers joined by a single space.',
        exampleInput: '3 8 11 14 20 7',
        exampleOutput: '8 14 20',
        starterCode: `const nums = readInput().trim().split(/\\s+/).map(Number);

// Filter even numbers and print them joined with a space
`,
        hint: 'Use nums.filter((n) => n % 2 === 0).join(" ") inside console.log().',
        testCases: [
          { label: 'Mixed integers', stdin: '3 8 11 14 20 7\n', expectedOutput: '8 14 20' },
          { label: 'All even', stdin: '2 4 6\n', expectedOutput: '2 4 6' },
        ],
      },
      {
        id: 'js-prac-palindrome',
        language: 'javascript',
        title: 'Palindrome Word Checker',
        difficulty: 'Beginner',
        xpReward: 170,
        coinReward: 50,
        prompt:
          'Read a single word from input. Print "Palindrome" if it reads the same forwards and backwards (case-insensitive), otherwise print "Not Palindrome".',
        exampleInput: 'Level',
        exampleOutput: 'Palindrome',
        starterCode: `const word = readInput().trim().toLowerCase();

// Reverse word and compare with original
`,
        hint: 'Compare word === word.split("").reverse().join("").',
        testCases: [
          { label: 'Word "Level"', stdin: 'Level\n', expectedOutput: 'Palindrome' },
          { label: 'Word "CodeVerse"', stdin: 'CodeVerse\n', expectedOutput: 'Not Palindrome' },
        ],
      },
      {
        id: 'js-prac-freq',
        language: 'javascript',
        title: 'Find Most Frequent Word',
        difficulty: 'Intermediate',
        xpReward: 210,
        coinReward: 65,
        prompt:
          'Read a space-separated list of words and print the word that appears the most times.',
        exampleInput: 'code play code build code play',
        exampleOutput: 'code',
        starterCode: `const words = readInput().trim().split(/\\s+/);

// Count frequencies with a Map or object and print the top word
`,
        hint: 'Loop through words to count occurrences in an object `{}` and track the key with the largest count.',
        testCases: [
          { label: 'Sample word list', stdin: 'code play code build code play\n', expectedOutput: 'code' },
          { label: 'Tech stack list', stdin: 'react node react ts react\n', expectedOutput: 'react' },
        ],
      },
    ],
  },

  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    fileName: 'main.ts',
    mode: 'terminal',
    tagline: 'Write strongly typed JavaScript with interfaces, type annotations, and generics.',
    bestFor: 'Type-Safe Apps · React & Node · Large Teams',
    topics: ['Types & Interfaces', 'Typed Functions', 'Generics', 'Union Types'],
    inputLabel: 'Custom Input (stdin) — read via readInput() / readLines()',
    sandboxStarterCode: `// Welcome to the TypeScript Practice Lab!
interface Learner {
  name: string;
  xp: number;
  track: "Frontend" | "Backend" | "Full-Stack";
}

function formatProfile(user: Learner): string {
  return \`\${user.name} [\${user.track}] - \${user.xp} XP\`;
}

const inputName: string = readInput().trim() || "Explorer";
const explorer: Learner = { name: inputName, xp: 450, track: "Full-Stack" };
console.log(formatProfile(explorer));
`,
    sandboxStarterInput: 'Alex',
    problems: [
      {
        id: 'ts-prac-typed-fn',
        language: 'typescript',
        title: 'Typed Rectangle Area',
        difficulty: 'Beginner',
        xpReward: 130,
        coinReward: 35,
        prompt:
          'Complete the typed function `area(width: number, height: number): number` and print the area for two integers from input.',
        exampleInput: '12 5',
        exampleOutput: '60',
        starterCode: `function area(width: number, height: number): number {
  // Return width * height
  return 0;
}

const [w, h] = readInput().trim().split(/\\s+/).map(Number);
console.log(area(w, h));
`,
        hint: 'Replace `return 0;` with `return width * height;`.',
        testCases: [
          { label: 'Dimensions 12 x 5', stdin: '12 5\n', expectedOutput: '60' },
          { label: 'Dimensions 9 x 9', stdin: '9 9\n', expectedOutput: '81' },
        ],
      },
      {
        id: 'ts-prac-interface',
        language: 'typescript',
        title: 'Interface Total Price Calculator',
        difficulty: 'Beginner',
        xpReward: 160,
        coinReward: 45,
        prompt:
          'Define an `Item` interface with `price: number` and `qty: number`. Read two numbers (price and qty) and print the total cost.',
        exampleInput: '25 4',
        exampleOutput: '100',
        starterCode: `interface Item {
  price: number;
  qty: number;
}

const [p, q] = readInput().trim().split(/\\s+/).map(Number);
const order: Item = { price: p, qty: q };

// Print order.price * order.qty
`,
        hint: 'Write `console.log(order.price * order.qty);`.',
        testCases: [
          { label: 'Price 25 x Qty 4', stdin: '25 4\n', expectedOutput: '100' },
          { label: 'Price 15 x Qty 3', stdin: '15 3\n', expectedOutput: '45' },
        ],
      },
      {
        id: 'ts-prac-generic',
        language: 'typescript',
        title: 'Generic Last Element Helper',
        difficulty: 'Intermediate',
        xpReward: 190,
        coinReward: 55,
        prompt:
          'Implement a generic function `lastItem<T>(items: T[]): T` and print the last item from the space-separated input list.',
        exampleInput: 'html css js ts',
        exampleOutput: 'ts',
        starterCode: `function lastItem<T>(items: T[]): T {
  // Return the last element of items
  return items[0];
}

const tokens: string[] = readInput().trim().split(/\\s+/);
console.log(lastItem<string>(tokens));
`,
        hint: 'Return `items[items.length - 1]`.',
        testCases: [
          { label: 'Four language tokens', stdin: 'html css js ts\n', expectedOutput: 'ts' },
          { label: 'Single token', stdin: 'python\n', expectedOutput: 'python' },
        ],
      },
      {
        id: 'ts-prac-union',
        language: 'typescript',
        title: 'Discriminated Union Formatter',
        difficulty: 'Intermediate',
        xpReward: 220,
        coinReward: 70,
        prompt:
          'Read an integer score. Using a typed `Status` union (`"Passed" | "Needs Practice"`), print `"Passed"` if score >= 60 else `"Needs Practice"`.',
        exampleInput: '72',
        exampleOutput: 'Passed',
        starterCode: `type Status = "Passed" | "Needs Practice";

function evaluateScore(score: number): Status {
  // Return "Passed" when score >= 60, else "Needs Practice"
  return "Needs Practice";
}

const score: number = Number(readInput().trim());
console.log(evaluateScore(score));
`,
        hint: 'Use `return score >= 60 ? "Passed" : "Needs Practice";`.',
        testCases: [
          { label: 'Score 72', stdin: '72\n', expectedOutput: 'Passed' },
          { label: 'Score 48', stdin: '48\n', expectedOutput: 'Needs Practice' },
        ],
      },
    ],
  },

  python: {
    id: 'python',
    name: 'Python',
    fileName: 'main.py',
    mode: 'terminal',
    tagline: 'Clean, English-like syntax built for beginners, AI, data science, and automation.',
    bestFor: 'Beginners · AI & Data · Scripting',
    topics: ['print() & input()', 'Variables & Loops', 'Lists & Dictionaries', 'Functions'],
    inputLabel: 'Custom Input (stdin)',
    sandboxStarterCode: `# Welcome to the Python Practice Lab!
name = input().strip() or "Explorer"
scores = [85, 92, 78, 96]

average = sum(scores) / len(scores)
print(f"Hello, {name}!")
print(f"Top score: {max(scores)}")
print(f"Average score: {average:.1f}")
`,
    sandboxStarterInput: 'Alex',
    problems: [
      {
        id: 'py-prac-sum',
        language: 'python',
        title: 'Two-Number Sum Calculator',
        difficulty: 'Beginner',
        xpReward: 120,
        coinReward: 35,
        prompt:
          'Read two integers from input (one per line) and print their sum as a single number.',
        exampleInput: '14\n28',
        exampleOutput: '42',
        starterCode: `a = int(input().strip())
b = int(input().strip())

# Write your code below to print the sum of a and b
`,
        hint: 'Use int(input().strip()) to convert both lines into integers, then print(a + b).',
        testCases: [
          { label: 'Positive numbers (14 + 28)', stdin: '14\n28\n', expectedOutput: '42' },
          { label: 'Mixed signs (-5 + 19)', stdin: '-5\n19\n', expectedOutput: '14' },
        ],
      },
      {
        id: 'py-prac-even',
        language: 'python',
        title: 'Even or Odd Detector',
        difficulty: 'Beginner',
        xpReward: 140,
        coinReward: 40,
        prompt:
          'Read an integer n from input. Print "Even" if n is divisible by 2, otherwise print "Odd".',
        exampleInput: '17',
        exampleOutput: 'Odd',
        starterCode: `n = int(input().strip())

# Check if n is divisible by 2 and print "Even" or "Odd"
`,
        hint: 'Use the modulo operator % — if n % 2 == 0, the number is Even; otherwise Odd.',
        testCases: [
          { label: 'Odd number (17)', stdin: '17\n', expectedOutput: 'Odd' },
          { label: 'Even number (24)', stdin: '24\n', expectedOutput: 'Even' },
        ],
      },
      {
        id: 'py-prac-vowels',
        language: 'python',
        title: 'Vowel Counter in a Word',
        difficulty: 'Beginner',
        xpReward: 170,
        coinReward: 50,
        prompt:
          'Read a single line of text and print how many vowels (a, e, i, o, u — uppercase or lowercase) appear in it.',
        exampleInput: 'CodeVerse',
        exampleOutput: '4',
        starterCode: `text = input().strip().lower()
vowels = "aeiou"
count = 0

# Loop over text and increment count for each vowel, then print(count)
`,
        hint: 'Convert text to lowercase with .lower(), then loop with `for ch in text:` and check `if ch in "aeiou":`.',
        testCases: [
          { label: 'Word "CodeVerse"', stdin: 'CodeVerse\n', expectedOutput: '4' },
          { label: 'Phrase "Python AI"', stdin: 'Python AI\n', expectedOutput: '3' },
        ],
      },
      {
        id: 'py-prac-max-list',
        language: 'python',
        title: 'Filter High Scores From List',
        difficulty: 'Intermediate',
        xpReward: 210,
        coinReward: 65,
        prompt:
          'Read a space-separated line of integer scores and print the count of scores that are 75 or higher.',
        exampleInput: '60 82 75 49 91',
        exampleOutput: '3',
        starterCode: `nums = [int(x) for x in input().split()]

# Count how many values in nums are >= 75 and print the count
`,
        hint: 'Split the input line with input().split(), convert each item to int(), and keep values >= 75.',
        testCases: [
          { label: 'Sample scores', stdin: '60 82 75 49 91\n', expectedOutput: '3' },
          { label: 'All below threshold', stdin: '10 45 74 30\n', expectedOutput: '0' },
        ],
      },
    ],
  },

  java: {
    id: 'java',
    name: 'Java',
    fileName: 'Main.java',
    mode: 'terminal',
    tagline: 'Strongly typed, object-oriented powerhouse for Android, enterprise backends, and DSA.',
    bestFor: 'Backend · Android · DSA Interviews',
    topics: ['System.out & Scanner', 'Data Types & Loops', 'Arrays & Methods', 'ArrayList & Maps'],
    inputLabel: 'Custom Input (stdin)',
    sandboxStarterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.hasNextLine() ? sc.nextLine().trim() : "Explorer";
        if (name.isEmpty()) name = "Explorer";

        int[] xpHistory = {120, 150, 200, 180};
        int totalXp = 0;
        for (int xp : xpHistory) {
            totalXp += xp;
        }

        System.out.println("Welcome to Java Lab, " + name + "!");
        System.out.println("Missions cleared: " + xpHistory.length);
        System.out.println("Total XP earned: " + totalXp);
    }
}
`,
    sandboxStarterInput: 'Alex',
    problems: [
      {
        id: 'java-prac-sum',
        language: 'java',
        title: 'Add Two Integers With Scanner',
        difficulty: 'Beginner',
        xpReward: 130,
        coinReward: 35,
        prompt:
          'Read two integers using Scanner and print their sum using System.out.println().',
        exampleInput: '15 27',
        exampleOutput: '42',
        starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();

        // Print the sum of a and b below
    }
}
`,
        hint: 'Call sc.nextInt() twice to read both integers, then print a + b.',
        testCases: [
          { label: 'Two integers (15 + 27)', stdin: '15 27\n', expectedOutput: '42' },
          { label: 'Negative and positive (-8 + 20)', stdin: '-8 20\n', expectedOutput: '12' },
        ],
      },
      {
        id: 'java-prac-fact',
        language: 'java',
        title: 'Loop Sum From 1 to N',
        difficulty: 'Beginner',
        xpReward: 150,
        coinReward: 45,
        prompt:
          'Read an integer n (n >= 1) and use a for loop to print the sum of all numbers from 1 to n.',
        exampleInput: '5',
        exampleOutput: '15',
        starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int total = 0;

        // Loop from 1 to n, add to total, and print total
    }
}
`,
        hint: 'Initialize int total = 0; and loop from i = 1 to i <= n adding i each step.',
        testCases: [
          { label: 'n = 5 (1+2+3+4+5)', stdin: '5\n', expectedOutput: '15' },
          { label: 'n = 10', stdin: '10\n', expectedOutput: '55' },
        ],
      },
      {
        id: 'java-prac-max',
        language: 'java',
        title: 'Find Maximum in Array',
        difficulty: 'Beginner',
        xpReward: 180,
        coinReward: 55,
        prompt:
          'First read array size n, then read n integers into an int[] array and print the largest integer.',
        exampleInput: '4\n12 89 34 67',
        exampleOutput: '89',
        starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }

        // Find and print the largest element in nums
    }
}
`,
        hint: 'Start with best = nums[0] and update best whenever nums[i] > best.',
        testCases: [
          { label: 'Positive integers', stdin: '4\n12 89 34 67\n', expectedOutput: '89' },
          { label: 'Negative integers', stdin: '3\n-15 -4 -22\n', expectedOutput: '-4' },
        ],
      },
      {
        id: 'java-prac-reverse',
        language: 'java',
        title: 'Reverse a Word With Method',
        difficulty: 'Intermediate',
        xpReward: 220,
        coinReward: 70,
        prompt:
          'Read a single word from input and print its reversed string using a helper static method.',
        exampleInput: 'Sriper',
        exampleOutput: 'repirS',
        starterCode: `import java.util.*;

public class Main {
    public static String reverseWord(String word) {
        // Return the reversed string here
        return word;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String input = sc.next();
        System.out.println(reverseWord(input));
    }
}
`,
        hint: 'You can reverse characters with new StringBuilder(word).reverse().toString() or a loop from the end.',
        testCases: [
          { label: 'Reverse "Sriper"', stdin: 'Sriper\n', expectedOutput: 'repirS' },
          { label: 'Reverse "coding"', stdin: 'coding\n', expectedOutput: 'gnidoc' },
        ],
      },
    ],
  },

  c: {
    id: 'c',
    name: 'C',
    fileName: 'main.c',
    mode: 'terminal',
    tagline: 'Master foundational systems programming, pointers, arrays, and memory control.',
    bestFor: 'Foundations · Embedded · Operating Systems',
    topics: ['printf & scanf', 'Loops & Conditionals', 'Arrays & Pointers', 'Functions'],
    inputLabel: 'Custom Input (stdin)',
    sandboxStarterCode: `#include <stdio.h>

int main(void) {
    char name[64] = "Explorer";
    if (scanf("%63s", name) != 1) {
        /* keep default name */
    }

    int scores[] = {80, 90, 85};
    int sum = 0;
    for (int i = 0; i < 3; i++) {
        sum += scores[i];
    }

    printf("Welcome to C Lab, %s!\\n", name);
    printf("Total score: %d\\n", sum);
    return 0;
}
`,
    sandboxStarterInput: 'Alex',
    problems: [
      {
        id: 'c-prac-sum',
        language: 'c',
        title: 'Read & Add Two Integers',
        difficulty: 'Beginner',
        xpReward: 120,
        coinReward: 35,
        prompt: 'Read two integers using scanf and print their sum with printf("%d\\n", sum).',
        exampleInput: '19 23',
        exampleOutput: '42',
        starterCode: `#include <stdio.h>

int main(void) {
    int a = 0, b = 0;
    scanf("%d %d", &a, &b);

    // Print a + b using printf
    return 0;
}
`,
        hint: 'Write `printf("%d\\n", a + b);`.',
        testCases: [
          { label: 'Positive numbers (19 + 23)', stdin: '19 23\n', expectedOutput: '42' },
          { label: 'Mixed signs (-7 + 15)', stdin: '-7 15\n', expectedOutput: '8' },
        ],
      },
      {
        id: 'c-prac-fact',
        language: 'c',
        title: 'Factorial Calculator Loop',
        difficulty: 'Beginner',
        xpReward: 150,
        coinReward: 45,
        prompt: 'Read a positive integer n (1 <= n <= 12) and print n! (factorial of n).',
        exampleInput: '5',
        exampleOutput: '120',
        starterCode: `#include <stdio.h>

int main(void) {
    int n = 1;
    scanf("%d", &n);
    long long fact = 1;

    // Multiply fact by i from 1 to n, then print fact
    return 0;
}
`,
        hint: 'Use `for (int i = 1; i <= n; i++) { fact *= i; }` and `printf("%lld\\n", fact);`.',
        testCases: [
          { label: '5 factorial', stdin: '5\n', expectedOutput: '120' },
          { label: '7 factorial', stdin: '7\n', expectedOutput: '5040' },
        ],
      },
      {
        id: 'c-prac-arr-min',
        language: 'c',
        title: 'Find Minimum in C Array',
        difficulty: 'Beginner',
        xpReward: 180,
        coinReward: 55,
        prompt:
          'Read integer n (1 <= n <= 100), then read n integers into an array, and print the smallest value.',
        exampleInput: '5\n42 17 89 9 31',
        exampleOutput: '9',
        starterCode: `#include <stdio.h>

int main(void) {
    int n = 0;
    int arr[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }

    // Find and print the smallest integer in arr
    return 0;
}
`,
        hint: 'Initialize `int minVal = arr[0];` and update whenever `arr[i] < minVal`.',
        testCases: [
          { label: 'Five numbers', stdin: '5\n42 17 89 9 31\n', expectedOutput: '9' },
          { label: 'Includes negatives', stdin: '4\n5 -12 0 3\n', expectedOutput: '-12' },
        ],
      },
      {
        id: 'c-prac-swap',
        language: 'c',
        title: 'Swap Using Pointers',
        difficulty: 'Intermediate',
        xpReward: 210,
        coinReward: 65,
        prompt:
          'Complete `void swapValues(int *x, int *y)` using pointers so that after swapping, a and b print in reversed order.',
        exampleInput: '10 99',
        exampleOutput: '99 10',
        starterCode: `#include <stdio.h>

void swapValues(int *x, int *y) {
    // Swap the integers pointed to by x and y
}

int main(void) {
    int a = 0, b = 0;
    scanf("%d %d", &a, &b);
    swapValues(&a, &b);
    printf("%d %d\\n", a, b);
    return 0;
}
`,
        hint: 'Use a temporary variable: `int temp = *x; *x = *y; *y = temp;`.',
        testCases: [
          { label: 'Swap 10 and 99', stdin: '10 99\n', expectedOutput: '99 10' },
          { label: 'Swap -4 and 25', stdin: '-4 25\n', expectedOutput: '25 -4' },
        ],
      },
    ],
  },

  cpp: {
    id: 'cpp',
    name: 'C++',
    fileName: 'main.cpp',
    mode: 'terminal',
    tagline: 'Ultra-fast compiled language for competitive programming, game engines, and systems.',
    bestFor: 'Competitive Coding · Games · Performance',
    topics: ['cin & cout', 'Loops & Conditionals', 'std::vector', 'Functions & Algorithms'],
    inputLabel: 'Custom Input (stdin)',
    sandboxStarterCode: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

int main() {
    string name;
    getline(cin, name);
    if (name.empty()) name = "Explorer";

    vector<int> levels = {10, 25, 40, 55};
    int total = 0;
    for (int val : levels) {
        total += val;
    }

    cout << "Welcome to C++ Lab, " << name << "!" << endl;
    cout << "Vector size: " << levels.size() << endl;
    cout << "Sum of levels: " << total << endl;
    return 0;
}
`,
    sandboxStarterInput: 'Alex',
    problems: [
      {
        id: 'cpp-prac-sum',
        language: 'cpp',
        title: 'Fast Input & Multiplication',
        difficulty: 'Beginner',
        xpReward: 130,
        coinReward: 35,
        prompt:
          'Read two integers a and b using cin and print their product (a * b) using cout.',
        exampleInput: '6 7',
        exampleOutput: '42',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;

    // Print the product (a * b) below
    return 0;
}
`,
        hint: 'Use cin >> a >> b; and print (a * b) with cout.',
        testCases: [
          { label: 'Product (6 * 7)', stdin: '6 7\n', expectedOutput: '42' },
          { label: 'Larger numbers (1200 * 50)', stdin: '1200 50\n', expectedOutput: '60000' },
        ],
      },
      {
        id: 'cpp-prac-grade',
        language: 'cpp',
        title: 'Score Tier Evaluator',
        difficulty: 'Beginner',
        xpReward: 150,
        coinReward: 45,
        prompt:
          'Read an integer score (0 to 100). Print "Pass" if score >= 50, otherwise print "Retry".',
        exampleInput: '78',
        exampleOutput: 'Pass',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    int score;
    cin >> score;

    // Print "Pass" if score >= 50, else "Retry"
    return 0;
}
`,
        hint: 'Write an if (score >= 50) condition and output either "Pass" or "Retry".',
        testCases: [
          { label: 'Passing score (78)', stdin: '78\n', expectedOutput: 'Pass' },
          { label: 'Below threshold (42)', stdin: '42\n', expectedOutput: 'Retry' },
        ],
      },
      {
        id: 'cpp-prac-vec',
        language: 'cpp',
        title: 'Sum Elements in std::vector',
        difficulty: 'Beginner',
        xpReward: 180,
        coinReward: 55,
        prompt:
          'Read integer n, then read n integers into a vector<int>, and print their total sum.',
        exampleInput: '4\n10 20 30 40',
        exampleOutput: '100',
        starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }

    // Calculate and print the sum of all elements in nums
    return 0;
}
`,
        hint: 'Allocate a long long sum = 0, loop over nums adding each value, and print sum.',
        testCases: [
          { label: 'Four values (10+20+30+40)', stdin: '4\n10 20 30 40\n', expectedOutput: '100' },
          { label: 'Three values (5+12+3)', stdin: '3\n5 12 3\n', expectedOutput: '20' },
        ],
      },
      {
        id: 'cpp-prac-prime',
        language: 'cpp',
        title: 'Prime Number Checker Function',
        difficulty: 'Intermediate',
        xpReward: 220,
        coinReward: 70,
        prompt:
          'Read an integer n (n >= 1). Complete `bool isPrime(int n)` and print "Prime" or "Not Prime".',
        exampleInput: '29',
        exampleOutput: 'Prime',
        starterCode: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    // Return true if n is prime, false otherwise
    return false;
}

int main() {
    int n;
    cin >> n;
    cout << (isPrime(n) ? "Prime" : "Not Prime") << endl;
    return 0;
}
`,
        hint: 'Numbers <= 1 are not prime. Test divisors i from 2 while i * i <= n.',
        testCases: [
          { label: 'Prime number (29)', stdin: '29\n', expectedOutput: 'Prime' },
          { label: 'Composite number (18)', stdin: '18\n', expectedOutput: 'Not Prime' },
        ],
      },
    ],
  },

  sql: {
    id: 'sql',
    name: 'SQL',
    fileName: 'query.sql',
    mode: 'terminal',
    tagline: 'Query relational tables using SELECT, WHERE, ORDER BY, aggregations, and JOINs.',
    bestFor: 'Databases · Analytics · Backend APIs',
    topics: ['SELECT & WHERE', 'ORDER BY & LIMIT', 'COUNT / AVG / GROUP BY', 'INNER JOIN'],
    inputLabel: 'Optional Setup SQL (leave blank to use default students & orders tables)',
    sandboxStarterCode: `-- Sample tables pre-loaded:
-- students(id, name, track, score)
-- orders(order_id, student_id, item, amount)

SELECT name, track, score
FROM students
WHERE score >= 85
ORDER BY score DESC;
`,
    sandboxStarterInput: '',
    problems: [
      {
        id: 'sql-prac-select',
        language: 'sql',
        title: 'Filter Python Track Students',
        difficulty: 'Beginner',
        xpReward: 120,
        coinReward: 35,
        prompt:
          'Query the `students(id, name, track, score)` table to select only `name` for students whose `track` is `\'Python\'`, ordered by `name` ascending.',
        exampleInput: 'Pre-loaded students table',
        exampleOutput: 'name\n-----\nAarav\nDiya',
        inputLabel: 'Optional Setup SQL',
        starterCode: `-- Select name from students where track = 'Python' ordered by name ASC
`,
        hint: "Write: SELECT name FROM students WHERE track = 'Python' ORDER BY name ASC;",
        testCases: [
          {
            label: 'Python students ordered by name',
            stdin: '',
            expectedOutput: 'name\n-----\nAarav\nDiya',
          },
        ],
      },
      {
        id: 'sql-prac-top',
        language: 'sql',
        title: 'Top Scorers Above 85',
        difficulty: 'Beginner',
        xpReward: 140,
        coinReward: 40,
        prompt:
          'Select `name, score` from `students` where `score > 85`, sorted by `score` descending.',
        exampleInput: 'Pre-loaded students table',
        exampleOutput: 'name  | score\n------+------\nDiya  | 96\nAarav | 92\nMaya  | 88',
        inputLabel: 'Optional Setup SQL',
        starterCode: `-- Select name, score from students with score > 85 ordered by score DESC
`,
        hint: 'Write: SELECT name, score FROM students WHERE score > 85 ORDER BY score DESC;',
        testCases: [
          {
            label: 'Scores > 85 descending',
            stdin: '',
            expectedOutput: 'name  | score\n------+------\nDiya  | 96\nAarav | 92\nMaya  | 88',
          },
        ],
      },
      {
        id: 'sql-prac-group',
        language: 'sql',
        title: 'Count Students Per Track',
        difficulty: 'Intermediate',
        xpReward: 180,
        coinReward: 55,
        prompt:
          'Select `track, COUNT(*) AS total` from `students`, grouped by `track` and ordered by `track` ascending.',
        exampleInput: 'Pre-loaded students table',
        exampleOutput: 'track      | total\n-----------+------\nC++        | 1\nJava       | 1\nJavaScript | 1\nPython     | 2',
        inputLabel: 'Optional Setup SQL',
        starterCode: `-- Group students by track and count them
`,
        hint: 'Write: SELECT track, COUNT(*) AS total FROM students GROUP BY track ORDER BY track ASC;',
        testCases: [
          {
            label: 'Grouped counts by track',
            stdin: '',
            expectedOutput:
              'track      | total\n-----------+------\nC++        | 1\nJava       | 1\nJavaScript | 1\nPython     | 2',
          },
        ],
      },
      {
        id: 'sql-prac-join',
        language: 'sql',
        title: 'Join Students With Orders',
        difficulty: 'Intermediate',
        xpReward: 210,
        coinReward: 65,
        prompt:
          'Join `students` and `orders` on `students.id = orders.student_id` to select `students.name, orders.item, orders.amount` ordered by `orders.order_id` ascending.',
        exampleInput: 'Pre-loaded students & orders tables',
        exampleOutput: 'name  | item         | amount\n------+--------------+-------\nAarav | Pro Monthly  | 19\n...',
        inputLabel: 'Optional Setup SQL',
        starterCode: `-- INNER JOIN students and orders on students.id = orders.student_id
`,
        hint: 'SELECT students.name, orders.item, orders.amount FROM students INNER JOIN orders ON students.id = orders.student_id ORDER BY orders.order_id ASC;',
        testCases: [
          {
            label: 'Joined student order rows',
            stdin: '',
            expectedOutput:
              'name  | item         | amount\n------+--------------+-------\nAarav | Pro Monthly  | 19\nMaya  | DSA Pack     | 29\nDiya  | Pro Yearly   | 149\nAarav | Practice Kit | 15',
          },
        ],
      },
    ],
  },
};
