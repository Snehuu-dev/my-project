export type SkillLevel =
  | 'Absolute Beginner'
  | 'Web Designer'
  | 'JavaScript Explorer'
  | 'Developer'
  | 'Advanced Developer';

export type SubscriptionPlan = 'free_trial' | 'monthly' | 'yearly' | 'none';
export type SubscriptionStatus = 'trialing' | 'active' | 'canceled' | 'expired' | 'free';

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  xpReward: number;
  coinReward: number;
  claimed: boolean;
  type: 'lessons' | 'challenges' | 'mentor' | 'playground';
}

export interface UserPreferences {
  editorFontSize: number;
  tabSize: 2 | 4;
  autoRunPreview: boolean;
  adaptiveHints: boolean;
  soundEffects: boolean;
}

export interface BillingSummary {
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  billingEmail: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  skillLevel: SkillLevel;
  xp: number;
  coins: number;
  streakDays: number;
  lastActiveDate: string;
  completedLessons: string[];
  completedQuizzes: string[];
  completedChallenges: string[];
  defeatedBosses: string[];
  unlockedBadges: string[];
  dailyQuests: DailyQuest[];
  createdAt: string;
  trialStartedAt: string | null;
  trialEndsAt: string | null;
  subscriptionPlan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  nextBillingDate: string | null;
  cancelAtPeriodEnd: boolean;
  billing: BillingSummary | null;
  preferences: UserPreferences;
}

export interface LessonCheck {
  label: string;
  type: 'html-includes' | 'css-includes' | 'js-includes' | 'regex' | 'dom-eval';
  pattern: string;
}

export interface LessonQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonPuzzle {
  prompt: string;
  tokens: string[];
  correctSequence: string[];
  targetLanguage: 'html' | 'css' | 'js';
}

export interface Lesson {
  id: string;
  chapterSlug: string;
  order: number;
  title: string;
  durationMinutes: number;
  xpReward: number;
  coinReward: number;
  isFree: boolean;
  type: 'lesson' | 'mini-project' | 'boss';
  storyIntro?: string;
  summary: string;
  analogy: string;
  concepts: string[];
  instructions: string[];
  puzzle?: LessonPuzzle;
  starterHtml: string;
  starterCss: string;
  starterJs: string;
  solutionHint: string;
  checks: LessonCheck[];
  quiz: LessonQuiz;
}

export interface ChapterCourse {
  id: string;
  slug: string;
  chapterNumber: number;
  title: string;
  worldName: string;
  levelLabel: SkillLevel;
  accentColor: 'cyan' | 'violet' | 'blue' | 'pink' | 'emerald';
  heroImage: string;
  tagline: string;
  description: string;
  estimatedHours: number;
  totalXp: number;
  bossName: string;
  bossTitle: string;
  prerequisites: string[];
  outcomes: string[];
  lessons: Lesson[];
}

export interface StoryDialogueLine {
  speaker: 'Sriper' | 'Kael' | 'Vex' | 'You';
  role: string;
  text: string;
}

export interface StoryMission {
  id: string;
  chapterSlug: string;
  worldTitle: string;
  missionNumber: number;
  title: string;
  isFree: boolean;
  enemyName: string;
  enemyHp: number;
  rewardXp: number;
  rewardCoins: number;
  badgeId: string;
  dialogues: StoryDialogueLine[];
  puzzlePrompt: string;
  starterHtml: string;
  starterCss: string;
  starterJs: string;
  checks: LessonCheck[];
  victoryLine: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  category: 'HTML' | 'CSS' | 'JavaScript' | 'Full-Stack';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  xpReward: number;
  coinReward: number;
  isFree: boolean;
  description: string;
  requirements: string[];
  starterHtml: string;
  starterCss: string;
  starterJs: string;
  checks: LessonCheck[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  category: 'Mastery' | 'Story' | 'Streak' | 'Exploration';
  xpBonus: number;
  requirementLabel: string;
  iconName: 'shield' | 'flame' | 'zap' | 'crown' | 'compass' | 'code' | 'sparkles' | 'trophy';
}

export type MentorMode = 'explain' | 'debug' | 'hint' | 'review' | 'challenge' | 'chat';
export type MentorLanguage = 'auto' | 'hinglish' | 'english';
export type MentorVoice = 'female' | 'male';

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode: MentorMode;
  timestamp: string;
}
