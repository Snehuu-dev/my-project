export type TileType = 'floor' | 'wall' | 'grass' | 'water' | 'spikes' | 'goal' | 'bridge';

export interface EnemyUnit {
  id: string;
  name: string;
  kind: 'goblin' | 'skeleton' | 'ogre' | 'dragon';
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  attackDamage: number;
  defeated?: boolean;
}

export interface MapItem {
  id: string;
  kind: 'gem' | 'potion' | 'chest';
  x: number;
  y: number;
  collected?: boolean;
}

export interface SpellbookMethod {
  signatureJs: string;
  signaturePy: string;
  insertJs: string;
  insertPy: string;
  description: string;
  category: 'Movement' | 'Combat' | 'Sensing' | 'Logic';
}

export interface CodeCombatMission {
  id: string;
  levelNumber: number;
  lessonId: string;
  title: string;
  worldBiome: 'meadow' | 'dungeon' | 'crystal' | 'cyber';
  conceptBadge: string;
  briefing: string;
  proTip: string;
  parLines: number;
  xpReward: number;
  gridWidth: number;
  gridHeight: number;
  tiles: string[]; // Row strings: '.' floor/grass, '#' wall/tree, '~' water, '^' spikes, 'G' goal portal
  heroStart: { x: number; y: number; hp: number; maxHp: number };
  enemies: EnemyUnit[];
  items: MapItem[];
  goals: {
    reachGoal: boolean;
    collectAllGems: boolean;
    defeatAllEnemies: boolean;
  };
  starterCodeJs: string;
  starterCodePy: string;
  solutionCodeJs: string;
  solutionCodePy: string;
  spellbook: SpellbookMethod[];
}

export interface BattleFrame {
  stepIndex: number;
  activeLine: number;
  heroX: number;
  heroY: number;
  heroHp: number;
  heroMaxHp: number;
  heroFacing: 'left' | 'right' | 'up' | 'down';
  actionType: 'idle' | 'move' | 'attack' | 'cast' | 'collect' | 'potion' | 'hurt' | 'victory' | 'defeat';
  targetPos?: { x: number; y: number };
  speechBubble?: string;
  floatingText?: { x: number; y: number; text: string; color: string };
  enemies: EnemyUnit[];
  items: MapItem[];
  logMessage: string;
}

export interface SimulationResult {
  frames: BattleFrame[];
  success: boolean;
  starsEarned: 0 | 1 | 2 | 3;
  goalsStatus: {
    reachedGoal: boolean;
    collectedGems: boolean;
    defeatedEnemies: boolean;
    underParLines: boolean;
  };
  codeLineCount: number;
  errorMessage?: string;
  summaryMessage: string;
}

export const CODECOMBAT_MISSIONS: CodeCombatMission[] = [
  {
    id: 'cc-level-1',
    levelNumber: 1,
    lessonId: 'coding-0-1',
    title: 'Emerald Meadow: First Steps',
    worldBiome: 'meadow',
    conceptBadge: 'Basic Commands & Sequences',
    briefing:
      'Guide your hero across the meadow trail! Write commands in order to collect the glowing Gems and step onto the Golden Exit Portal.',
    proTip:
      'Each command runs top-to-bottom. Call hero.moveRight() or click a spell in the Spellbook on the right to insert it!',
    parLines: 5,
    xpReward: 150,
    gridWidth: 7,
    gridHeight: 5,
    tiles: [
      '#######',
      '#...###',
      '#.###G#',
      '#.....#',
      '#######',
    ],
    heroStart: { x: 1, y: 1, hp: 100, maxHp: 100 },
    enemies: [],
    items: [
      { id: 'gem-1', kind: 'gem', x: 1, y: 3 },
      { id: 'gem-2', kind: 'gem', x: 4, y: 3 },
    ],
    goals: {
      reachGoal: true,
      collectAllGems: true,
      defeatAllEnemies: false,
    },
    starterCodeJs: `// Guide your hero to grab both gems and reach the portal!
hero.moveDown(2);
hero.moveRight(4);
// Add one last move up to the portal:
`,
    starterCodePy: `# Guide your hero to grab both gems and reach the portal!
hero.move_down(2)
hero.move_right(4)
# Add one last move up to the portal:
`,
    solutionCodeJs: `hero.moveDown(2);
hero.moveRight(4);
hero.moveUp(1);`,
    solutionCodePy: `hero.move_down(2)
hero.move_right(4)
hero.move_up(1)`,
    spellbook: [
      {
        signatureJs: 'hero.moveRight(steps)',
        signaturePy: 'hero.move_right(steps)',
        insertJs: 'hero.moveRight(1);',
        insertPy: 'hero.move_right(1)',
        description: 'Walk right by 1 or more tiles.',
        category: 'Movement',
      },
      {
        signatureJs: 'hero.moveLeft(steps)',
        signaturePy: 'hero.move_left(steps)',
        insertJs: 'hero.moveLeft(1);',
        insertPy: 'hero.move_left(1)',
        description: 'Walk left by 1 or more tiles.',
        category: 'Movement',
      },
      {
        signatureJs: 'hero.moveUp(steps)',
        signaturePy: 'hero.move_up(steps)',
        insertJs: 'hero.moveUp(1);',
        insertPy: 'hero.move_up(1)',
        description: 'Walk up by 1 or more tiles.',
        category: 'Movement',
      },
      {
        signatureJs: 'hero.moveDown(steps)',
        signaturePy: 'hero.move_down(steps)',
        insertJs: 'hero.moveDown(1);',
        insertPy: 'hero.move_down(1)',
        description: 'Walk down by 1 or more tiles.',
        category: 'Movement',
      },
    ],
  },
  {
    id: 'cc-level-2',
    levelNumber: 2,
    lessonId: 'coding-0-2',
    title: 'Winding River Crossing',
    worldBiome: 'meadow',
    conceptBadge: 'Method Arguments',
    briefing:
      'Pass numbers inside parentheses like hero.moveRight(3) to walk multiple tiles in a single line of code and collect all 3 gems!',
    proTip:
      'Using numbers inside hero.moveRight(3) keeps your code short and earns you the 3rd Bonus Star!',
    parLines: 5,
    xpReward: 180,
    gridWidth: 7,
    gridHeight: 5,
    tiles: [
      '#######',
      '#....##',
      '###.~.#',
      '##..~G#',
      '#######',
    ],
    heroStart: { x: 1, y: 1, hp: 100, maxHp: 100 },
    enemies: [],
    items: [
      { id: 'gem-1', kind: 'gem', x: 3, y: 1 },
      { id: 'gem-2', kind: 'gem', x: 3, y: 3 },
      { id: 'gem-3', kind: 'gem', x: 5, y: 1 },
    ],
    goals: {
      reachGoal: true,
      collectAllGems: true,
      defeatAllEnemies: false,
    },
    starterCodeJs: `// Collect all 3 gems and reach the portal in under 5 lines!
hero.moveRight(2);
hero.moveDown(2);
hero.moveUp(2);
// Move right to the last gem, then down to the portal:
`,
    starterCodePy: `# Collect all 3 gems and reach the portal in under 5 lines!
hero.move_right(2)
hero.move_down(2)
hero.move_up(2)
# Move right to the last gem, then down to the portal:
`,
    solutionCodeJs: `hero.moveRight(2);
hero.moveDown(2);
hero.moveUp(2);
hero.moveRight(2);
hero.moveDown(2);`,
    solutionCodePy: `hero.move_right(2)
hero.move_down(2)
hero.move_up(2)
hero.move_right(2)
hero.move_down(2)`,
    spellbook: [
      {
        signatureJs: 'hero.moveRight(2)',
        signaturePy: 'hero.move_right(2)',
        insertJs: 'hero.moveRight(2);',
        insertPy: 'hero.move_right(2)',
        description: 'Move 2 tiles right in one command.',
        category: 'Movement',
      },
      {
        signatureJs: 'hero.moveDown(2)',
        signaturePy: 'hero.move_down(2)',
        insertJs: 'hero.moveDown(2);',
        insertPy: 'hero.move_down(2)',
        description: 'Move 2 tiles down in one command.',
        category: 'Movement',
      },
      {
        signatureJs: 'hero.moveUp(2)',
        signaturePy: 'hero.move_up(2)',
        insertJs: 'hero.moveUp(2);',
        insertPy: 'hero.move_up(2)',
        description: 'Move 2 tiles up in one command.',
        category: 'Movement',
      },
    ],
  },
  {
    id: 'cc-level-3',
    levelNumber: 3,
    lessonId: 'coding-0-3',
    title: 'Blade of Kithgard',
    worldBiome: 'dungeon',
    conceptBadge: 'String Arguments & Combat',
    briefing:
      'Krug the Goblin is guarding the dungeon bridge! Move next to Krug, call hero.attack("Krug") to defeat him, grab the gem, and escape through the portal.',
    proTip:
      'String names must be inside quotes like "Krug". Your hero automatically moves within sword range when attacking an adjacent enemy!',
    parLines: 5,
    xpReward: 220,
    gridWidth: 7,
    gridHeight: 5,
    tiles: [
      '#######',
      '#######',
      '#.....G',
      '#######',
      '#######',
    ],
    heroStart: { x: 1, y: 2, hp: 100, maxHp: 100 },
    enemies: [
      {
        id: 'enemy-krug',
        name: 'Krug',
        kind: 'goblin',
        x: 3,
        y: 2,
        hp: 40,
        maxHp: 40,
        attackDamage: 15,
      },
    ],
    items: [{ id: 'gem-1', kind: 'gem', x: 4, y: 2 }],
    goals: {
      reachGoal: true,
      collectAllGems: true,
      defeatAllEnemies: true,
    },
    starterCodeJs: `// Approach Krug, defeat him with hero.attack("Krug"), and reach the portal!
hero.moveRight(1);
hero.attack("Krug");
// Now move right to collect the gem and enter the portal:
`,
    starterCodePy: `# Approach Krug, defeat him with hero.attack("Krug"), and reach the portal!
hero.move_right(1)
hero.attack("Krug")
# Now move right to collect the gem and enter the portal:
`,
    solutionCodeJs: `hero.moveRight(1);
hero.attack("Krug");
hero.moveRight(4);`,
    solutionCodePy: `hero.move_right(1)
hero.attack("Krug")
hero.move_right(4)`,
    spellbook: [
      {
        signatureJs: 'hero.attack("Krug")',
        signaturePy: 'hero.attack("Krug")',
        insertJs: 'hero.attack("Krug");',
        insertPy: 'hero.attack("Krug")',
        description: 'Swing your sword at a named enemy.',
        category: 'Combat',
      },
      {
        signatureJs: 'hero.moveRight(4)',
        signaturePy: 'hero.move_right(4)',
        insertJs: 'hero.moveRight(4);',
        insertPy: 'hero.move_right(4)',
        description: 'Dash 4 tiles to the right.',
        category: 'Movement',
      },
    ],
  },
  {
    id: 'cc-level-4',
    levelNumber: 4,
    lessonId: 'html-1-1',
    title: 'The Staircase Loop',
    worldBiome: 'dungeon',
    conceptBadge: 'While Loops',
    briefing:
      'The staircase pattern repeats 3 times: right, down, right, up! Use a while (true) loop so your hero repeats the pattern automatically without writing 12 lines of code.',
    proTip:
      'A while (true) loop repeats the commands inside { ... } until your hero reaches the exit portal!',
    parLines: 5,
    xpReward: 250,
    gridWidth: 7,
    gridHeight: 5,
    tiles: [
      '#######',
      '#.#.#G#',
      '#...#.#',
      '###...#',
      '#######',
    ],
    heroStart: { x: 1, y: 1, hp: 100, maxHp: 100 },
    enemies: [],
    items: [
      { id: 'gem-1', kind: 'gem', x: 2, y: 2 },
      { id: 'gem-2', kind: 'gem', x: 4, y: 3 },
    ],
    goals: {
      reachGoal: true,
      collectAllGems: true,
      defeatAllEnemies: false,
    },
    starterCodeJs: `// Use a while (true) loop to climb the dungeon steps!
while (true) {
  hero.moveDown(1);
  hero.moveRight(1);
}
`,
    starterCodePy: `# Use a while True loop to climb the dungeon steps!
while True:
    hero.move_down(1)
    hero.move_right(1)
`,
    solutionCodeJs: `hero.moveDown(1);
hero.moveRight(2);
hero.moveDown(1);
hero.moveRight(2);
hero.moveUp(2);`,
    solutionCodePy: `hero.move_down(1)
hero.move_right(2)
hero.move_down(1)
hero.move_right(2)
hero.move_up(2)`,
    spellbook: [
      {
        signatureJs: 'while (true) { ... }',
        signaturePy: 'while True:',
        insertJs: 'while (true) {\n  hero.moveRight(1);\n  hero.moveUp(1);\n}',
        insertPy: 'while True:\n    hero.move_right(1)\n    hero.move_up(1)',
        description: 'Repeat commands inside the loop automatically.',
        category: 'Logic',
      },
      {
        signatureJs: 'hero.moveRight(2)',
        signaturePy: 'hero.move_right(2)',
        insertJs: 'hero.moveRight(2);',
        insertPy: 'hero.move_right(2)',
        description: 'Move 2 tiles right.',
        category: 'Movement',
      },
      {
        signatureJs: 'hero.moveUp(2)',
        signaturePy: 'hero.move_up(2)',
        insertJs: 'hero.moveUp(2);',
        insertPy: 'hero.move_up(2)',
        description: 'Move 2 tiles up.',
        category: 'Movement',
      },
    ],
  },
  {
    id: 'cc-level-5',
    levelNumber: 5,
    lessonId: 'html-1-2',
    title: 'Shadow Guard Ambush',
    worldBiome: 'dungeon',
    conceptBadge: 'Variables & Target Sensing',
    briefing:
      'Two goblins block the corridor, and you do not know their names! Use const enemy = hero.findNearestEnemy() to scan for the closest foe and attack it.',
    proTip:
      'Store the result of hero.findNearestEnemy() in a variable called enemy, then pass enemy into hero.attack(enemy).',
    parLines: 7,
    xpReward: 280,
    gridWidth: 7,
    gridHeight: 5,
    tiles: [
      '#######',
      '#.....#',
      '#.....G',
      '#.....#',
      '#######',
    ],
    heroStart: { x: 1, y: 2, hp: 100, maxHp: 100 },
    enemies: [
      {
        id: 'gob-1',
        name: 'Snarl',
        kind: 'goblin',
        x: 3,
        y: 2,
        hp: 40,
        maxHp: 40,
        attackDamage: 12,
      },
      {
        id: 'gob-2',
        name: 'Vex',
        kind: 'skeleton',
        x: 5,
        y: 2,
        hp: 40,
        maxHp: 40,
        attackDamage: 15,
      },
    ],
    items: [{ id: 'gem-1', kind: 'gem', x: 4, y: 2 }],
    goals: {
      reachGoal: true,
      collectAllGems: true,
      defeatAllEnemies: true,
    },
    starterCodeJs: `// Scan for the nearest enemy and defeat both guards!
while (true) {
  hero.moveRight(1);
  const enemy = hero.findNearestEnemy();
  // If an enemy is nearby, attack it!
  
}
`,
    starterCodePy: `# Scan for the nearest enemy and defeat both guards!
while True:
    hero.move_right(1)
    enemy = hero.find_nearest_enemy()
    # If an enemy is nearby, attack it!
`,
    solutionCodeJs: `while (true) {
  hero.moveRight(1);
  const enemy = hero.findNearestEnemy();
  if (enemy) {
    hero.attack(enemy);
  }
}`,
    solutionCodePy: `while True:
    hero.move_right(1)
    enemy = hero.find_nearest_enemy()
    if enemy:
        hero.attack(enemy)`,
    spellbook: [
      {
        signatureJs: 'const enemy = hero.findNearestEnemy()',
        signaturePy: 'enemy = hero.find_nearest_enemy()',
        insertJs: 'const enemy = hero.findNearestEnemy();',
        insertPy: 'enemy = hero.find_nearest_enemy()',
        description: 'Returns the closest living enemy on the map.',
        category: 'Sensing',
      },
      {
        signatureJs: 'if (enemy) { hero.attack(enemy); }',
        signaturePy: 'if enemy: hero.attack(enemy)',
        insertJs: 'if (enemy) {\n    hero.attack(enemy);\n  }',
        insertPy: '    if enemy:\n        hero.attack(enemy)',
        description: 'Attack only when an enemy exists.',
        category: 'Logic',
      },
    ],
  },
  {
    id: 'cc-level-6',
    levelNumber: 6,
    lessonId: 'html-1-3',
    title: 'Spike Trap Gauntlet',
    worldBiome: 'dungeon',
    conceptBadge: 'Conditionals & Hazard Dodging',
    briefing:
      'Deadly floor spikes (^) litter the chamber! Navigate around the spike traps, drink the health potion, collect the treasure chest, and reach the portal.',
    proTip:
      'Stepping on spikes deals 35 damage! Weave around the ^ tiles to keep your HP high.',
    parLines: 6,
    xpReward: 300,
    gridWidth: 7,
    gridHeight: 5,
    tiles: [
      '#######',
      '#...^.#',
      '#.^...#',
      '#...^G#',
      '#######',
    ],
    heroStart: { x: 1, y: 2, hp: 100, maxHp: 100 },
    enemies: [],
    items: [
      { id: 'gem-1', kind: 'gem', x: 2, y: 1 },
      { id: 'chest-1', kind: 'chest', x: 4, y: 2 },
    ],
    goals: {
      reachGoal: true,
      collectAllGems: true,
      defeatAllEnemies: false,
    },
    starterCodeJs: `// Dodge the spike traps (^) and collect the gem & treasure chest!
hero.moveUp(1);
hero.moveRight(2);
hero.moveDown(1);
// Finish the path to the chest and down-right to the portal:
`,
    starterCodePy: `# Dodge the spike traps (^) and collect the gem & treasure chest!
hero.move_up(1)
hero.move_right(2)
hero.move_down(1)
# Finish the path to the chest and down-right to the portal:
`,
    solutionCodeJs: `hero.moveUp(1);
hero.moveRight(2);
hero.moveDown(1);
hero.moveRight(2);
hero.moveDown(1);`,
    solutionCodePy: `hero.move_up(1)
hero.move_right(2)
hero.move_down(1)
hero.move_right(2)
hero.move_down(1)`,
    spellbook: [
      {
        signatureJs: 'hero.moveRight(2)',
        signaturePy: 'hero.move_right(2)',
        insertJs: 'hero.moveRight(2);',
        insertPy: 'hero.move_right(2)',
        description: 'Move right 2 tiles.',
        category: 'Movement',
      },
      {
        signatureJs: 'hero.moveDown(1)',
        signaturePy: 'hero.move_down(1)',
        insertJs: 'hero.moveDown(1);',
        insertPy: 'hero.move_down(1)',
        description: 'Move down 1 tile.',
        category: 'Movement',
      },
    ],
  },
  {
    id: 'cc-level-7',
    levelNumber: 7,
    lessonId: 'css-2-1',
    title: 'Crystal Cavern Ogre Bridge',
    worldBiome: 'crystal',
    conceptBadge: 'Special Abilities & Cleave',
    briefing:
      'An armored Ogre Brute (80 HP) and Goblin Scout guard the Crystal Bridge! Use hero.cleave() or hero.cast("fireball", enemy) for heavy area damage.',
    proTip:
      'Regular attacks deal 40 damage, while hero.cleave() and hero.cast("fireball") deal 80 damage in a single strike!',
    parLines: 6,
    xpReward: 340,
    gridWidth: 7,
    gridHeight: 5,
    tiles: [
      '#######',
      '#~~.~~#',
      '#.....G',
      '#~~.~~#',
      '#######',
    ],
    heroStart: { x: 1, y: 2, hp: 120, maxHp: 120 },
    enemies: [
      {
        id: 'ogre-1',
        name: 'Gorgor',
        kind: 'ogre',
        x: 3,
        y: 2,
        hp: 80,
        maxHp: 80,
        attackDamage: 25,
      },
      {
        id: 'gob-3',
        name: 'Zik',
        kind: 'goblin',
        x: 4,
        y: 2,
        hp: 40,
        maxHp: 40,
        attackDamage: 12,
      },
    ],
    items: [{ id: 'gem-1', kind: 'gem', x: 3, y: 1 }],
    goals: {
      reachGoal: true,
      collectAllGems: true,
      defeatAllEnemies: true,
    },
    starterCodeJs: `// Move to the bridge center, grab the side gem, and cleave the Ogre pack!
hero.moveRight(2);
hero.cleave();
hero.moveUp(1);
// Return to the bridge, defeat any remaining foe, and reach the portal:
`,
    starterCodePy: `# Move to the bridge center, grab the side gem, and cleave the Ogre pack!
hero.move_right(2)
hero.cleave()
hero.move_up(1)
# Return to the bridge, defeat any remaining foe, and reach the portal:
`,
    solutionCodeJs: `hero.moveRight(2);
hero.cleave();
hero.moveUp(1);
hero.moveDown(1);
hero.moveRight(3);`,
    solutionCodePy: `hero.move_right(2)
hero.cleave()
hero.move_up(1)
hero.move_down(1)
hero.move_right(3)`,
    spellbook: [
      {
        signatureJs: 'hero.cleave()',
        signaturePy: 'hero.cleave()',
        insertJs: 'hero.cleave();',
        insertPy: 'hero.cleave()',
        description: 'Whirlwind spin that deals 80 damage to all nearby enemies.',
        category: 'Combat',
      },
      {
        signatureJs: 'hero.cast("fireball")',
        signaturePy: 'hero.cast("fireball")',
        insertJs: 'hero.cast("fireball");',
        insertPy: 'hero.cast("fireball")',
        description: 'Launch an arcane fireball at the nearest enemy for 80 damage.',
        category: 'Combat',
      },
      {
        signatureJs: 'hero.moveDown(1)',
        signaturePy: 'hero.move_down(1)',
        insertJs: 'hero.moveDown(1);',
        insertPy: 'hero.move_down(1)',
        description: 'Step 1 tile down.',
        category: 'Movement',
      },
      {
        signatureJs: 'hero.moveRight(3)',
        signaturePy: 'hero.move_right(3)',
        insertJs: 'hero.moveRight(3);',
        insertPy: 'hero.move_right(3)',
        description: 'Dash 3 tiles right to the portal.',
        category: 'Movement',
      },
    ],
  },
  {
    id: 'cc-level-8',
    levelNumber: 8,
    lessonId: 'js-3-1',
    title: 'Boss Arena: Void Dragon Malakor',
    worldBiome: 'cyber',
    conceptBadge: 'Boss Battle · Loops + Spells + Potions',
    briefing:
      'FINAL ARENA: Void Dragon Malakor (160 HP) guards the Core Portal! Drink the Elixir Potion, unleash Fireballs & Cleave attacks inside a loop, collect the Cyber Gems, and claim victory!',
    proTip:
      'Combine hero.cast("fireball"), hero.cleave(), and hero.usePotion() to overpower Malakor’s 160 HP shield!',
    parLines: 8,
    xpReward: 500,
    gridWidth: 7,
    gridHeight: 5,
    tiles: [
      '#######',
      '#.....#',
      '#.....G',
      '#.....#',
      '#######',
    ],
    heroStart: { x: 1, y: 2, hp: 120, maxHp: 120 },
    enemies: [
      {
        id: 'boss-malakor',
        name: 'Malakor',
        kind: 'dragon',
        x: 4,
        y: 2,
        hp: 160,
        maxHp: 160,
        attackDamage: 30,
      },
    ],
    items: [
      { id: 'potion-1', kind: 'potion', x: 2, y: 2 },
      { id: 'gem-1', kind: 'gem', x: 3, y: 2 },
      { id: 'chest-1', kind: 'chest', x: 5, y: 2 },
    ],
    goals: {
      reachGoal: true,
      collectAllGems: true,
      defeatAllEnemies: true,
    },
    starterCodeJs: `// BOSS FIGHT: Defeat Void Dragon Malakor (160 HP) and claim the portal!
hero.moveRight(2);
hero.cast("fireball");
// Cast another fireball or cleave, then advance to the portal:
`,
    starterCodePy: `# BOSS FIGHT: Defeat Void Dragon Malakor (160 HP) and claim the portal!
hero.move_right(2)
hero.cast("fireball")
# Cast another fireball or cleave, then advance to the portal:
`,
    solutionCodeJs: `hero.moveRight(2);
hero.cast("fireball");
hero.cleave();
hero.moveRight(3);`,
    solutionCodePy: `hero.move_right(2)
hero.cast("fireball")
hero.cleave()
hero.move_right(3)`,
    spellbook: [
      {
        signatureJs: 'hero.cast("fireball")',
        signaturePy: 'hero.cast("fireball")',
        insertJs: 'hero.cast("fireball");',
        insertPy: 'hero.cast("fireball")',
        description: 'Blast the nearest enemy with 80 arcane fire damage.',
        category: 'Combat',
      },
      {
        signatureJs: 'hero.cleave()',
        signaturePy: 'hero.cleave()',
        insertJs: 'hero.cleave();',
        insertPy: 'hero.cleave()',
        description: 'Strike all nearby enemies for 80 damage.',
        category: 'Combat',
      },
      {
        signatureJs: 'hero.usePotion()',
        signaturePy: 'hero.use_potion()',
        insertJs: 'hero.usePotion();',
        insertPy: 'hero.use_potion()',
        description: 'Restore +50 HP instantly.',
        category: 'Combat',
      },
      {
        signatureJs: 'hero.moveRight(3)',
        signaturePy: 'hero.move_right(3)',
        insertJs: 'hero.moveRight(3);',
        insertPy: 'hero.move_right(3)',
        description: 'Advance 3 tiles right to the Core Portal.',
        category: 'Movement',
      },
    ],
  },
];

export function getMissionForLessonOrLevel(idOrLevel: string | number): CodeCombatMission {
  if (typeof idOrLevel === 'number') {
    const exact = CODECOMBAT_MISSIONS.find((m) => m.levelNumber === idOrLevel);
    if (exact) return exact;
    return CODECOMBAT_MISSIONS[(idOrLevel - 1) % CODECOMBAT_MISSIONS.length];
  }
  const byId = CODECOMBAT_MISSIONS.find(
    (m) => m.id === idOrLevel || m.lessonId === idOrLevel
  );
  if (byId) return byId;
  return CODECOMBAT_MISSIONS[0];
}

/**
 * Converts Python-style CodeCombat scripts into line-preserving JavaScript
 * so players can code in either Python or JavaScript seamlessly.
 */
function transpilePythonToJsWithLines(pyCode: string): string {
  const lines = pyCode.split('\n');
  const outLines: string[] = [];
  const indentStack: number[] = [0];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      outLines.push(`// ${trimmed}`);
      continue;
    }

    const leadingSpaces = raw.match(/^ */)?.[0].length ?? 0;
    while (indentStack.length > 1 && leadingSpaces < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      outLines.push('}');
    }

    let line = trimmed
      .replace(/hero\.move_right\s*\(/g, 'hero.moveRight(')
      .replace(/hero\.move_left\s*\(/g, 'hero.moveLeft(')
      .replace(/hero\.move_up\s*\(/g, 'hero.moveUp(')
      .replace(/hero\.move_down\s*\(/g, 'hero.moveDown(')
      .replace(/hero\.find_nearest_enemy\s*\(/g, 'hero.findNearestEnemy(')
      .replace(/hero\.use_potion\s*\(/g, 'hero.usePotion(')
      .replace(/\bTrue\b/g, 'true')
      .replace(/\bFalse\b/g, 'false')
      .replace(/\bNone\b/g, 'null');

    if (/^while\s+(.+):$/.test(line)) {
      const cond = line.replace(/^while\s+(.+):$/, '$1');
      outLines.push(`while (${cond}) { __guard(${i + 1});`);
      indentStack.push(leadingSpaces + 2);
    } else if (/^if\s+(.+):$/.test(line)) {
      const cond = line.replace(/^if\s+(.+):$/, '$1');
      outLines.push(`if (${cond}) {`);
      indentStack.push(leadingSpaces + 2);
    } else if (/^elif\s+(.+):$/.test(line)) {
      const cond = line.replace(/^elif\s+(.+):$/, '$1');
      outLines.push(`else if (${cond}) {`);
      indentStack.push(leadingSpaces + 2);
    } else if (/^else:$/.test(line)) {
      outLines.push(`else {`);
      indentStack.push(leadingSpaces + 2);
    } else if (/^([a-zA-Z_]\w*)\s*=\s*(.+)$/.test(line) && !line.includes('==')) {
      const m = line.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if (m) {
        outLines.push(`var ${m[1]} = (__line(${i + 1}), ${m[2]});`);
      }
    } else {
      outLines.push(`__line(${i + 1}); ${line};`);
    }
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    outLines.push('}');
  }

  return outLines.join('\n');
}

function instrumentJsWithLineTracking(jsCode: string): string {
  const lines = jsCode.split('\n');
  return lines
    .map((raw, idx) => {
      const lineNum = idx + 1;
      const trimmed = raw.trim();
      if (!trimmed || trimmed.startsWith('//')) return raw;

      // Normalize C++/Java/TS declarations (auto x =, Enemy x =, int x =, String x =, const x: Type =)
      const normalized = raw
        .replace(/\b(auto|Enemy|String|int|double|boolean|bool)\s+([a-zA-Z_]\w*)\s*=/g, 'let $2 =')
        .replace(/\b(const|let|var)\s+([a-zA-Z_]\w*)\s*:[^=]+=/g, '$1 $2 =')
        .replace(/\bnullptr\b/g, 'null');

      // Inject loop safety guard into while(...) {
      if (/while\s*\([^)]*\)\s*\{/.test(normalized)) {
        return normalized.replace(
          /while\s*\(([^)]*)\)\s*\{/,
          `while ($1) { __guard(${lineNum});`
        );
      }
      if (/hero\.[a-zA-Z]+\s*\(/.test(normalized)) {
        return `__line(${lineNum}); ${normalized}`;
      }
      return normalized;
    })
    .join('\n');
}

export function simulateCodeCombatMission(
  mission: CodeCombatMission,
  userCode: string,
  language: 'javascript' | 'python' | 'cpp' | 'java' | 'typescript' | 'html_css'
): SimulationResult {
  const cloneEnemies = (list: EnemyUnit[]): EnemyUnit[] =>
    list.map((e) => ({ ...e }));
  const cloneItems = (list: MapItem[]): MapItem[] =>
    list.map((it) => ({ ...it }));

  let heroX = mission.heroStart.x;
  let heroY = mission.heroStart.y;
  let heroHp = mission.heroStart.hp;
  const heroMaxHp = mission.heroStart.maxHp;
  let heroFacing: 'left' | 'right' | 'up' | 'down' = 'right';
  let currentLine = 1;
  const enemies = cloneEnemies(mission.enemies);
  const items = cloneItems(mission.items);

  const frames: BattleFrame[] = [];

  const pushFrame = (
    partial: Partial<BattleFrame> & {
      actionType: BattleFrame['actionType'];
      logMessage: string;
    }
  ) => {
    frames.push({
      stepIndex: frames.length,
      activeLine: currentLine,
      heroX,
      heroY,
      heroHp,
      heroMaxHp,
      heroFacing,
      enemies: cloneEnemies(enemies),
      items: cloneItems(items),
      ...partial,
    });
  };

  // Initial Frame 0
  pushFrame({
    actionType: 'idle',
    logMessage: `Mission started: ${mission.title}`,
  });

  const getTileAt = (x: number, y: number): string => {
    if (y < 0 || y >= mission.gridHeight || x < 0 || x >= mission.gridWidth) {
      return '#';
    }
    return mission.tiles[y]?.[x] ?? '#';
  };

  const isMissionComplete = (): boolean => {
    const onGoal = !mission.goals.reachGoal || getTileAt(heroX, heroY) === 'G';
    const allGems =
      !mission.goals.collectAllGems || items.every((it) => it.collected);
    const allEnemies =
      !mission.goals.defeatAllEnemies || enemies.every((e) => e.defeated);
    return onGoal && allGems && allEnemies;
  };

  const checkAutoPickupAndHazards = () => {
    // Collect any item on hero's tile
    for (const item of items) {
      if (!item.collected && item.x === heroX && item.y === heroY) {
        item.collected = true;
        if (item.kind === 'potion') {
          heroHp = Math.min(heroMaxHp, heroHp + 50);
          pushFrame({
            actionType: 'potion',
            floatingText: { x: heroX, y: heroY, text: '+50 HP!', color: '#34D399' },
            logMessage: 'Picked up Elixir Potion (+50 HP)!',
          });
        } else {
          const label = item.kind === 'chest' ? '+1 Treasure Chest!' : '+1 Gem!';
          pushFrame({
            actionType: 'collect',
            floatingText: { x: heroX, y: heroY, text: label, color: '#FBBF24' },
            logMessage: `Collected ${item.kind === 'chest' ? 'Treasure Chest' : 'Glowing Gem'}!`,
          });
        }
      }
    }

    // Check spikes
    const tile = getTileAt(heroX, heroY);
    if (tile === '^') {
      heroHp = Math.max(0, heroHp - 35);
      pushFrame({
        actionType: 'hurt',
        floatingText: { x: heroX, y: heroY, text: '-35 Spikes!', color: '#F87171' },
        logMessage: 'Ouch! Stepped on floor spikes (-35 HP)!',
      });
    }
  };

  let tickCount = 0;
  const MAX_TICKS = 45;

  class StopSimulationSignal extends Error {
    constructor(public reason: string) {
      super(reason);
    }
  }

  const checkStopConditions = () => {
    tickCount++;
    if (heroHp <= 0) {
      throw new StopSimulationSignal('HERO_DEFEATED');
    }
    if (isMissionComplete()) {
      throw new StopSimulationSignal('MISSION_COMPLETE');
    }
    if (tickCount > MAX_TICKS) {
      throw new StopSimulationSignal('MAX_TICKS');
    }
  };

  const stepMove = (
    dx: number,
    dy: number,
    facing: 'left' | 'right' | 'up' | 'down',
    steps = 1
  ) => {
    const count = Math.max(1, Math.min(10, Number(steps) || 1));
    heroFacing = facing;

    for (let s = 0; s < count; s++) {
      checkStopConditions();
      const nextX = heroX + dx;
      const nextY = heroY + dy;
      const nextTile = getTileAt(nextX, nextY);

      // Check if living enemy blocks the tile
      const blockingEnemy = enemies.find(
        (e) => !e.defeated && e.x === nextX && e.y === nextY
      );
      if (blockingEnemy) {
        heroHp = Math.max(0, heroHp - blockingEnemy.attackDamage);
        pushFrame({
          actionType: 'hurt',
          speechBubble: `Blocked by ${blockingEnemy.name}!`,
          floatingText: {
            x: heroX,
            y: heroY,
            text: `-${blockingEnemy.attackDamage} HP`,
            color: '#F87171',
          },
          logMessage: `${blockingEnemy.name} blocks the path! Use hero.attack("${blockingEnemy.name}") first.`,
        });
        break;
      }

      if (nextTile === '#' || nextTile === '~') {
        pushFrame({
          actionType: 'idle',
          speechBubble: nextTile === '~' ? 'Water!' : 'Blocked!',
          logMessage: `Path blocked at (${nextX}, ${nextY}).`,
        });
        break;
      }

      heroX = nextX;
      heroY = nextY;
      pushFrame({
        actionType: 'move',
        logMessage: `Hero moved ${facing} to (${heroX}, ${heroY}).`,
      });
      checkAutoPickupAndHazards();

      if (isMissionComplete()) {
        throw new StopSimulationSignal('MISSION_COMPLETE');
      }
    }
  };

  const resolveEnemyTarget = (target?: EnemyUnit | string | null): EnemyUnit | undefined => {
    if (!target) {
      return findNearestLivingEnemy();
    }
    if (typeof target === 'string') {
      return enemies.find(
        (e) => !e.defeated && e.name.toLowerCase() === target.toLowerCase()
      );
    }
    return enemies.find((e) => !e.defeated && e.id === target.id);
  };

  const findNearestLivingEnemy = (): EnemyUnit | undefined => {
    let best: EnemyUnit | undefined;
    let bestDist = Infinity;
    for (const e of enemies) {
      if (e.defeated) continue;
      const dist = Math.abs(e.x - heroX) + Math.abs(e.y - heroY);
      if (dist < bestDist) {
        bestDist = dist;
        best = e;
      }
    }
    return best;
  };

  const heroApi = {
    moveRight: (steps = 1) => stepMove(1, 0, 'right', steps),
    moveLeft: (steps = 1) => stepMove(-1, 0, 'left', steps),
    moveUp: (steps = 1) => stepMove(0, -1, 'up', steps),
    moveDown: (steps = 1) => stepMove(0, 1, 'down', steps),
    findNearestEnemy: () => {
      const found = findNearestLivingEnemy();
      return found ? { ...found } : null;
    },
    say: (message: string) => {
      checkStopConditions();
      pushFrame({
        actionType: 'idle',
        speechBubble: String(message),
        logMessage: `Hero says: "${message}"`,
      });
    },
    usePotion: () => {
      checkStopConditions();
      heroHp = Math.min(heroMaxHp, heroHp + 50);
      pushFrame({
        actionType: 'potion',
        floatingText: { x: heroX, y: heroY, text: '+50 HP!', color: '#34D399' },
        logMessage: 'Hero drank a Healing Potion (+50 HP)!',
      });
    },
    attack: (target?: EnemyUnit | string | null) => {
      checkStopConditions();
      const enemy = resolveEnemyTarget(target);
      if (!enemy) {
        pushFrame({
          actionType: 'idle',
          speechBubble: 'No enemy in sight!',
          logMessage: 'hero.attack() called, but no living enemy was found.',
        });
        return;
      }

      const dist = Math.abs(enemy.x - heroX) + Math.abs(enemy.y - heroY);
      if (dist > 2) {
        pushFrame({
          actionType: 'idle',
          speechBubble: `${enemy.name} is too far!`,
          logMessage: `${enemy.name} is out of sword range. Move closer first!`,
        });
        return;
      }

      if (enemy.x > heroX) heroFacing = 'right';
      else if (enemy.x < heroX) heroFacing = 'left';

      const damage = 40;
      enemy.hp = Math.max(0, enemy.hp - damage);
      if (enemy.hp <= 0) {
        enemy.defeated = true;
      }

      pushFrame({
        actionType: 'attack',
        targetPos: { x: enemy.x, y: enemy.y },
        floatingText: {
          x: enemy.x,
          y: enemy.y,
          text: enemy.defeated ? `-${damage} KO!` : `-${damage} HP`,
          color: '#38BDF8',
        },
        logMessage: enemy.defeated
          ? `Hero struck ${enemy.name} for ${damage} damage and defeated them!`
          : `Hero struck ${enemy.name} for ${damage} damage (${enemy.hp} HP remaining).`,
      });

      if (!enemy.defeated) {
        heroHp = Math.max(0, heroHp - enemy.attackDamage);
        pushFrame({
          actionType: 'hurt',
          floatingText: {
            x: heroX,
            y: heroY,
            text: `-${enemy.attackDamage} HP`,
            color: '#F87171',
          },
          logMessage: `${enemy.name} counter-attacks for ${enemy.attackDamage} damage!`,
        });
      }
    },
    cleave: () => {
      checkStopConditions();
      const nearby = enemies.filter(
        (e) => !e.defeated && Math.abs(e.x - heroX) + Math.abs(e.y - heroY) <= 2
      );
      if (nearby.length === 0) {
        pushFrame({
          actionType: 'attack',
          speechBubble: 'Whirlwind!',
          logMessage: 'Hero performed Cleave, but no enemies were in range.',
        });
        return;
      }

      for (const enemy of nearby) {
        enemy.hp = Math.max(0, enemy.hp - 80);
        if (enemy.hp <= 0) enemy.defeated = true;
      }

      pushFrame({
        actionType: 'attack',
        targetPos: { x: nearby[0].x, y: nearby[0].y },
        speechBubble: 'CLEAVE!',
        floatingText: {
          x: nearby[0].x,
          y: nearby[0].y,
          text: '-80 CLEAVE!',
          color: '#F472B6',
        },
        logMessage: `Hero unleashed Whirlwind Cleave on ${nearby.map((e) => e.name).join(', ')} for 80 damage!`,
      });
    },
    cast: (spellName = 'fireball', target?: EnemyUnit | string | null) => {
      checkStopConditions();
      const enemy = resolveEnemyTarget(target);
      if (!enemy) {
        pushFrame({
          actionType: 'cast',
          speechBubble: `Cast ${spellName}!`,
          logMessage: `Cast ${spellName}, but no living enemy remained.`,
        });
        return;
      }

      const damage = 80;
      enemy.hp = Math.max(0, enemy.hp - damage);
      if (enemy.hp <= 0) enemy.defeated = true;

      pushFrame({
        actionType: 'cast',
        targetPos: { x: enemy.x, y: enemy.y },
        speechBubble: 'FIREBALL!',
        floatingText: {
          x: enemy.x,
          y: enemy.y,
          text: enemy.defeated ? `-80 BLAST KO!` : `-80 FIREBALL!`,
          color: '#FB923C',
        },
        logMessage: enemy.defeated
          ? `Hero blasted ${enemy.name} with ${spellName} for ${damage} damage — KO!`
          : `Hero blasted ${enemy.name} with ${spellName} for ${damage} damage (${enemy.hp} HP left)!`,
      });
    },
  };

  const nonEmptyLines = userCode
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('//') && !l.startsWith('#'));
  const codeLineCount = nonEmptyLines.length;

  let errorMessage: string | undefined;

  try {
    const executableJs =
      language === 'python'
        ? transpilePythonToJsWithLines(userCode)
        : instrumentJsWithLineTracking(userCode);

    const __line = (ln: number) => {
      currentLine = ln;
    };
    const __guard = (ln: number) => {
      currentLine = ln;
      checkStopConditions();
    };

    const runner = new Function('hero', '__line', '__guard', executableJs);
    runner(heroApi, __line, __guard);
  } catch (err) {
    if (err instanceof StopSimulationSignal) {
      // Expected loop termination
    } else {
      errorMessage =
        err instanceof Error ? err.message : 'Syntax error in your hero script.';
    }
  }

  const reachedGoal = !mission.goals.reachGoal || getTileAt(heroX, heroY) === 'G';
  const collectedGems =
    !mission.goals.collectAllGems || items.every((it) => it.collected);
  const defeatedEnemies =
    !mission.goals.defeatAllEnemies || enemies.every((e) => e.defeated);
  const alive = heroHp > 0;

  const success = !errorMessage && alive && reachedGoal && collectedGems && defeatedEnemies;
  const underParLines = codeLineCount > 0 && codeLineCount <= mission.parLines;

  let starsEarned: 0 | 1 | 2 | 3 = 0;
  if (success) {
    starsEarned = underParLines ? 3 : 2;
  } else if (collectedGems || defeatedEnemies || reachedGoal) {
    starsEarned = 1;
  }

  let summaryMessage = '';
  if (errorMessage) {
    summaryMessage = `Spellbook Syntax Error: ${errorMessage}`;
  } else if (!alive) {
    summaryMessage = 'Your hero ran out of HP! Dodge spikes or attack enemies before colliding.';
  } else if (success) {
    summaryMessage =
      starsEarned === 3
        ? `VICTORY! Mission cleared in ${codeLineCount} lines (3/3 Golden Stars + ${mission.xpReward} XP)!`
        : `Mission Cleared! Optimize to ${mission.parLines} lines or fewer to earn the 3rd Golden Star.`;
  } else if (!defeatedEnemies) {
    const remaining = enemies.filter((e) => !e.defeated).map((e) => e.name);
    summaryMessage = `Enemy still standing: ${remaining.join(', ')}. Use hero.attack() or hero.cast("fireball")!`;
  } else if (!collectedGems) {
    summaryMessage = 'You missed a Gem or Treasure Chest! Walk over all treasures before exiting.';
  } else {
    summaryMessage = 'Almost there! Guide your hero onto the Golden Exit Portal (G).';
  }

  pushFrame({
    actionType: success ? 'victory' : 'defeat',
    speechBubble: success ? 'Victory!' : undefined,
    logMessage: summaryMessage,
  });

  return {
    frames,
    success,
    starsEarned,
    goalsStatus: {
      reachedGoal,
      collectedGems,
      defeatedEnemies,
      underParLines,
    },
    codeLineCount,
    errorMessage,
    summaryMessage,
  };
}
