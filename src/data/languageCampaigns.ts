import type { ChapterCourse, Lesson } from '../types/index.ts';

export type CampaignLanguageId =
  | 'python'
  | 'javascript'
  | 'cpp'
  | 'java'
  | 'typescript'
  | 'html_css';

export type MapBiomeId = 'meadow' | 'crystal' | 'cyber';
export type HeroClassId = 'knight' | 'mage' | 'ranger';

export interface LanguageChapterOverride {
  worldName: string;
  title: string;
  description: string;
  levelTitles: string[];
}

export interface CampaignLanguageProfile {
  id: CampaignLanguageId;
  name: string;
  shortLabel: string;
  fileExt: string;
  tagline: string;
  jobRole: string;
  difficultyLabel: string;
  sampleHeroCode: string;
  defaultBiome: MapBiomeId;
  defaultHero: HeroClassId;
  practiceTrackId: 'python' | 'javascript' | 'cpp' | 'java' | 'typescript' | 'html';
  chapterOverrides: Record<number, LanguageChapterOverride>;
}

export const CAMPAIGN_LANGUAGE_ORDER: CampaignLanguageId[] = [
  'python',
  'javascript',
  'cpp',
  'java',
  'typescript',
  'html_css',
];

export const CAMPAIGN_LANGUAGES: Record<
  CampaignLanguageId,
  CampaignLanguageProfile
> = {
  python: {
    id: 'python',
    name: 'Python',
    shortLabel: 'Python 3',
    fileExt: 'hero_script.py',
    tagline: 'Clean, readable syntax for AI, Backend Engineering, Data & Automation.',
    jobRole: 'Python Backend & AI Engineer',
    difficultyLabel: 'Best for Beginners',
    sampleHeroCode: `while True:\n    hero.move_right(2)\n    enemy = hero.find_nearest_enemy()\n    if enemy:\n        hero.attack(enemy)`,
    defaultBiome: 'meadow',
    defaultHero: 'mage',
    practiceTrackId: 'python',
    chapterOverrides: {
      0: {
        worldName: 'Python Meadow',
        title: 'Python First Steps & Commands',
        description:
          'Master Python indentation, function calls, and sequential hero commands from scratch.',
        levelTitles: [
          'First Python Command: hero.move_right()',
          'Passing Arguments & Strings in Python',
          'Boss: Glitched Python Sprout',
        ],
      },
      1: {
        worldName: 'Variables & Strings Keep',
        title: 'Python Variables, Types & Strings',
        description:
          'Store dungeon loot, format f-strings, and inspect dynamic variables in Python.',
        levelTitles: [
          'Python Variables & Loot Counters',
          'String Formatting & Hero Speech',
          'Input Parsing & Type Conversion',
          'Boss: Stone Golem of Types',
        ],
      },
      2: {
        worldName: 'Control Flow Valley',
        title: 'Python Conditionals & While Loops',
        description:
          'Use if/elif/else branches and while True loops to navigate traps and ambush guards.',
        levelTitles: [
          'If / Else Hazard Dodging',
          'While Loops & Staircase Trails',
          'Boss: Shadow Specter of Logic',
        ],
      },
      3: {
        worldName: 'List & Function Reactor',
        title: 'Python Lists, For-In Loops & Def Functions',
        description:
          'Write reusable def functions and iterate over enemy lists with Pythonic loops.',
        levelTitles: [
          'Defining Custom def Spells',
          'Python Lists & Enemy Arrays',
          'For-In Loops & Range Scans',
          'Boss: Mech-Viper Automaton',
        ],
      },
      4: {
        worldName: 'Dicts & API Nexus',
        title: 'Python Dictionaries, JSON & Modules',
        description:
          'Map key-value dictionaries, parse JSON payloads, and structure modular Python scripts.',
        levelTitles: [
          'Python Dicts & Treasure Maps',
          'JSON Payloads & API Quests',
          'Boss: Chrono Wraith of Data',
        ],
      },
      5: {
        worldName: 'Python Mastery Summit',
        title: 'Algorithms, Classes & Final Boss',
        description:
          'Combine OOP classes, algorithmic pathfinding, and tactical spells to defeat Malakor.',
        levelTitles: [
          'Python Classes & Hero Blueprints',
          'Algorithmic Search & Optimization',
          'Final Boss: Void Dragon Malakor',
        ],
      },
    },
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    shortLabel: 'JavaScript ES6+',
    fileExt: 'hero_script.js',
    tagline: 'The language of interactive web apps, games, frontend & Node.js servers.',
    jobRole: 'Full-Stack JavaScript Developer',
    difficultyLabel: 'Most Popular for Web & Games',
    sampleHeroCode: `while (true) {\n  hero.moveRight(2);\n  const enemy = hero.findNearestEnemy();\n  if (enemy) hero.attack(enemy);\n}`,
    defaultBiome: 'meadow',
    defaultHero: 'knight',
    practiceTrackId: 'javascript',
    chapterOverrides: {
      0: {
        worldName: 'JS Origin Meadow',
        title: 'JavaScript Commands & Syntax',
        description:
          'Learn JavaScript statements, camelCase methods, and function arguments by guiding your hero.',
        levelTitles: [
          'First JS Command: hero.moveRight()',
          'Method Arguments & Strings',
          'Boss: Glitched Syntax Sprout',
        ],
      },
      1: {
        worldName: 'Variables & DOM Citadel',
        title: 'const, let & Dynamic Web Elements',
        description:
          'Declare const and let variables, track hero HP, and connect JavaScript to live UI elements.',
        levelTitles: [
          'const & let Hero Variables',
          'Template Literals & UI Updates',
          'Event Listeners & Interactive Buttons',
          'Boss: Citadel Stone Golem',
        ],
      },
      2: {
        worldName: 'Logic & Loop Prism',
        title: 'JS Conditionals & While/For Loops',
        description:
          'Automate repetitive dungeon movement with while (true) loops and if/else radar checks.',
        levelTitles: [
          'If / Else Enemy Radar',
          'While Loops & Automated Trails',
          'Boss: Shadow Logic Specter',
        ],
      },
      3: {
        worldName: 'JS Reactor Core',
        title: 'Arrow Functions, Arrays & Objects',
        description:
          'Build modular arrow functions, filter enemy arrays, and manage inventory objects.',
        levelTitles: [
          'Functions & Reusable Spells',
          'Arrays & .map() / .filter() Loot',
          'Objects & Hero Equipment Stats',
          'Boss: Reactor Mech-Viper',
        ],
      },
      4: {
        worldName: 'Async & Fetch Nexus',
        title: 'Promises, Async/Await & REST APIs',
        description:
          'Fetch live data with async/await, handle JSON responses, and power real-time dashboards.',
        levelTitles: [
          'JSON Objects & Data Parsing',
          'Async / Await & Fetch Quests',
          'Boss: Chrono Async Wraith',
        ],
      },
      5: {
        worldName: 'Full-Stack JS Summit',
        title: 'State Architecture & Final Boss',
        description:
          'Master full-stack JavaScript state, algorithmic combat, and defeat Void Dragon Malakor.',
        levelTitles: [
          'Reactive State & Components',
          'Full-Stack API Integration',
          'Final Boss: Void Dragon Malakor',
        ],
      },
    },
  },
  cpp: {
    id: 'cpp',
    name: 'C++',
    shortLabel: 'C++ 20',
    fileExt: 'hero_script.cpp',
    tagline: 'High-performance game engines, competitive programming, and systems engineering.',
    jobRole: 'Game Engine & Systems Engineer',
    difficultyLabel: 'High Performance',
    sampleHeroCode: `while (true) {\n  hero.moveRight(2);\n  auto enemy = hero.findNearestEnemy();\n  if (enemy) hero.attack(enemy);\n}`,
    defaultBiome: 'cyber',
    defaultHero: 'knight',
    practiceTrackId: 'cpp',
    chapterOverrides: {
      0: {
        worldName: 'C++ Vanguard Outpost',
        title: 'C++ Statements, Semicolons & Calls',
        description:
          'Write fast, compiled-style C++ hero commands with clean semicolons and typed arguments.',
        levelTitles: [
          'C++ Command Execution: hero.moveRight();',
          'Integer & String Arguments in C++',
          'Boss: Core Memory Guardian',
        ],
      },
      1: {
        worldName: 'Types & Memory Citadel',
        title: 'C++ Primitives, int, double & std::string',
        description:
          'Master static types, variable initialization, and fast memory state tracking.',
        levelTitles: [
          'Static Types: int, bool & auto',
          'Strings & Stream Formatting',
          'References & Fast State Updates',
          'Boss: Iron Type Golem',
        ],
      },
      2: {
        worldName: 'Control & Loop Arena',
        title: 'C++ Branching, Switch & While Loops',
        description:
          'Write zero-overhead C++ loops and conditional checks to outmaneuver dungeon traps.',
        levelTitles: [
          'Branching & Spike Trap Avoidance',
          'High-Speed While & For Loops',
          'Boss: Specter of Complexity',
        ],
      },
      3: {
        worldName: 'STL Vector Reactor',
        title: 'C++ Functions & std::vector Arrays',
        description:
          'Use std::vector containers and modular functions to manage multi-target combat.',
        levelTitles: [
          'Typed Functions & Return Values',
          'std::vector & Enemy Waves',
          'Range-Based For Loops',
          'Boss: Cyber Mech-Viper',
        ],
      },
      4: {
        worldName: 'Algorithms & Maps Nexus',
        title: 'std::map, Sorting & Search Algorithms',
        description:
          'Apply hash maps, binary search, and greedy strategies to solve tactical puzzles.',
        levelTitles: [
          'Key-Value Lookups with std::map',
          'Pathfinding & Priority Queues',
          'Boss: Chrono Algorithm Wraith',
        ],
      },
      5: {
        worldName: 'C++ Engine Summit',
        title: 'Classes, OOP & Final Boss Malakor',
        description:
          'Command your hero with C++ object-oriented patterns and defeat Void Dragon Malakor.',
        levelTitles: [
          'C++ Classes & Combat Systems',
          'Memory-Safe Optimization',
          'Final Boss: Void Dragon Malakor',
        ],
      },
    },
  },
  java: {
    id: 'java',
    name: 'Java',
    shortLabel: 'Java 21',
    fileExt: 'HeroScript.java',
    tagline: 'Enterprise backend architecture, Android apps, and object-oriented mastery.',
    jobRole: 'Enterprise Java Backend Engineer',
    difficultyLabel: 'Industry Standard OOP',
    sampleHeroCode: `while (true) {\n  hero.moveRight(2);\n  var enemy = hero.findNearestEnemy();\n  if (enemy != null) hero.attack(enemy);\n}`,
    defaultBiome: 'crystal',
    defaultHero: 'knight',
    practiceTrackId: 'java',
    chapterOverrides: {
      0: {
        worldName: 'Java Guild Meadow',
        title: 'Java Methods & Object Commands',
        description:
          'Invoke methods on your hero object and learn Java syntax fundamentals step-by-step.',
        levelTitles: [
          'Invoking Hero Methods: hero.moveRight()',
          'Method Parameters & Strings',
          'Boss: Guild Trial Guardian',
        ],
      },
      1: {
        worldName: 'Strong Types Citadel',
        title: 'Java Variables, Primitives & Strings',
        description:
          'Work with int, boolean, String, and var to track battle telemetry and loot.',
        levelTitles: [
          'Java Primitives & var Declarations',
          'String Methods & Combat Logs',
          'State Validation & Conditionals',
          'Boss: Citadel Golem',
        ],
      },
      2: {
        worldName: 'Loop & Logic Bastion',
        title: 'Java Control Flow & Loops',
        description:
          'Combine while loops and null-safe if checks to patrol dungeons and clear ambushes.',
        levelTitles: [
          'Null-Safe Enemy Scanning',
          'While Loops & Dungeon Patrols',
          'Boss: Bastion Shadow Boss',
        ],
      },
      3: {
        worldName: 'Collections Reactor',
        title: 'Java ArrayList, Loops & Methods',
        description:
          'Organize enemy waves with ArrayLists and write clean helper methods.',
        levelTitles: [
          'Helper Methods & Clean Code',
          'ArrayList & Multi-Foe Combat',
          'Enhanced For-Each Loops',
          'Boss: Reactor Mech-Viper',
        ],
      },
      4: {
        worldName: 'HashMap & Service Nexus',
        title: 'Java HashMaps, Streams & APIs',
        description:
          'Use HashMap lookups and structured data models to power enterprise-grade logic.',
        levelTitles: [
          'HashMap Inventory Systems',
          'Data Streams & Filtering',
          'Boss: Chrono Service Wraith',
        ],
      },
      5: {
        worldName: 'Java Architect Summit',
        title: 'OOP Classes, Interfaces & Final Boss',
        description:
          'Apply Java object-oriented design and tactical algorithms to defeat Malakor.',
        levelTitles: [
          'Classes, Constructors & Heroes',
          'Interface Contracts & Strategy',
          'Final Boss: Void Dragon Malakor',
        ],
      },
    },
  },
  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    shortLabel: 'TypeScript 5',
    fileExt: 'hero_script.ts',
    tagline: 'Type-safe modern web apps, React frontends, and scalable cloud backends.',
    jobRole: 'Senior Full-Stack TypeScript Engineer',
    difficultyLabel: 'Modern Tech Stack',
    sampleHeroCode: `while (true) {\n  hero.moveRight(2);\n  const enemy = hero.findNearestEnemy();\n  if (enemy) hero.attack(enemy);\n}`,
    defaultBiome: 'cyber',
    defaultHero: 'ranger',
    practiceTrackId: 'typescript',
    chapterOverrides: {
      0: {
        worldName: 'TypeScript Outpost',
        title: 'Type-Safe Commands & Actions',
        description:
          'Execute autocomplete-friendly, type-checked hero commands across the 2D arena.',
        levelTitles: [
          'Typed Hero Commands: hero.moveRight()',
          'Number & String Parameters',
          'Boss: Type-Check Guardian',
        ],
      },
      1: {
        worldName: 'Interfaces Citadel',
        title: 'Type Annotations, Interfaces & DOM',
        description:
          'Define explicit types for hero stats, loot counters, and interactive web components.',
        levelTitles: [
          'Explicit Types: number, string, boolean',
          'Interfaces & Hero Stat Models',
          'Typed Event Handlers & UI',
          'Boss: Citadel Stone Golem',
        ],
      },
      2: {
        worldName: 'Type Guard Valley',
        title: 'Type Narrowing, Conditionals & Loops',
        description:
          'Use truthiness narrowing and while loops to safely target enemies and dodge hazards.',
        levelTitles: [
          'Type Narrowing & Enemy Radar',
          'Automated Loops & Pathing',
          'Boss: Shadow Type Specter',
        ],
      },
      3: {
        worldName: 'Generics & Array Reactor',
        title: 'Typed Functions, Arrays & Tuples',
        description:
          'Write typed helper functions and transform enemy arrays with full type safety.',
        levelTitles: [
          'Typed Function Signatures',
          'Typed Arrays & Filter Pipelines',
          'Union Types & Spell Casting',
          'Boss: Reactor Mech-Viper',
        ],
      },
      4: {
        worldName: 'Async Types Nexus',
        title: 'Promise<T>, Async Fetch & API Schemas',
        description:
          'Model strongly-typed API responses and asynchronous mission workflows.',
        levelTitles: [
          'Typed JSON & Record<K, V>',
          'Async / Await with Promise<T>',
          'Boss: Chrono Async Wraith',
        ],
      },
      5: {
        worldName: 'Full-Stack TS Summit',
        title: 'End-to-End Type Safety & Final Boss',
        description:
          'Architect production TypeScript apps and conquer Void Dragon Malakor.',
        levelTitles: [
          'Component Props & State Types',
          'End-to-End API Contracts',
          'Final Boss: Void Dragon Malakor',
        ],
      },
    },
  },
  html_css: {
    id: 'html_css',
    name: 'HTML, CSS & Web',
    shortLabel: 'Web Builder',
    fileExt: 'index.html + hero.js',
    tagline: 'Visual web design, glowing UI layouts, animations, and interactive websites.',
    jobRole: 'Frontend UI & Web Developer',
    difficultyLabel: 'Visual & Creative',
    sampleHeroCode: `// Move hero & build glowing web UI!\nhero.moveDown(2);\nhero.moveRight(4);\nhero.moveUp(1);`,
    defaultBiome: 'meadow',
    defaultHero: 'ranger',
    practiceTrackId: 'html',
    chapterOverrides: {
      0: {
        worldName: 'Origin Meadow',
        title: 'What Is Coding & Web Commands?',
        description:
          'Discover how instructions control both game heroes and live visual web pages.',
        levelTitles: [
          'What Is Coding? First Commands',
          'Talking to Computers Step-by-Step',
          'Boss: Glitched Meadow Sprout',
        ],
      },
      1: {
        worldName: 'HTML Citadel',
        title: 'HTML Tags, Headings, Buttons & Forms',
        description:
          'Build the structural skeleton of websites with semantic HTML5 tags and interactive controls.',
        levelTitles: [
          'Headings & Paragraphs in Citadel',
          'Interactive Buttons & Links',
          'Forms & Explorer Inputs',
          'Boss: Citadel Stone Golem',
        ],
      },
      2: {
        worldName: 'CSS Prism Valley',
        title: 'CSS Colors, Gradients & Flexbox Layouts',
        description:
          'Transform plain HTML into glowing dark-futuristic cards using CSS and Flexbox.',
        levelTitles: [
          'Colors, Gradients & Neon Borders',
          'Flexbox Alignment & Card Grids',
          'Boss: Prism Shadow Specter',
        ],
      },
      3: {
        worldName: 'JS Reactor Core',
        title: 'Interactive DOM & Click Events',
        description:
          'Connect JavaScript logic to your HTML and CSS so buttons, counters, and games respond live.',
        levelTitles: [
          'Variables & Live Score Counters',
          'Click Events & DOM Manipulation',
          'Loops & Dynamic Element Lists',
          'Boss: Reactor Mech-Viper',
        ],
      },
      4: {
        worldName: 'API & Data Nexus',
        title: 'Fetching Live Data Into Web UIs',
        description:
          'Load live JSON data and render dynamic cards inside your web applications.',
        levelTitles: [
          'JSON Cards & Data Rendering',
          'Async Fetch & Loading States',
          'Boss: Chrono API Wraith',
        ],
      },
      5: {
        worldName: 'Full-Stack Web Summit',
        title: 'Complete Web Apps & Final Boss',
        description:
          'Combine HTML, CSS, JavaScript, and backend routes to ship complete portfolio apps.',
        levelTitles: [
          'Interactive Component State',
          'Full-Stack Form & API Flow',
          'Final Boss: Void Dragon Malakor',
        ],
      },
    },
  },
};

export function getLocalizedCourse(
  course: ChapterCourse,
  langId: CampaignLanguageId
): ChapterCourse {
  const profile = CAMPAIGN_LANGUAGES[langId] || CAMPAIGN_LANGUAGES.python;
  const override = profile.chapterOverrides[course.chapterNumber];
  if (!override) return course;

  return {
    ...course,
    worldName: override.worldName,
    title: override.title,
    description: override.description,
    lessons: course.lessons.map((lesson, idx) => ({
      ...lesson,
      title: override.levelTitles[idx] || lesson.title,
    })),
  };
}

export function getLocalizedLesson(
  lesson: Lesson,
  chapterNumber: number,
  langId: CampaignLanguageId
): Lesson {
  const profile = CAMPAIGN_LANGUAGES[langId] || CAMPAIGN_LANGUAGES.python;
  const override = profile.chapterOverrides[chapterNumber];
  if (!override) return lesson;
  const newTitle = override.levelTitles[lesson.order - 1] || lesson.title;
  return {
    ...lesson,
    title: newTitle,
  };
}
