import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  BillingSummary,
  DailyQuest,
  SkillLevel,
  SubscriptionPlan,
  UserPreferences,
  UserProfile,
} from '../src/types/index.ts';

interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface DatabaseSchema {
  users: Record<string, StoredUser>;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'codeverse-db.json');
const TOKEN_SECRET = process.env.SESSION_SECRET || 'codeverse-local-signing-secret-2026';
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

function createDefaultDailyQuests(): DailyQuest[] {
  return [
    {
      id: 'quest-lesson',
      title: 'Daily Explorer',
      description: 'Complete 1 lesson in any coding world',
      target: 1,
      progress: 0,
      xpReward: 100,
      coinReward: 35,
      claimed: false,
      type: 'lessons',
    },
    {
      id: 'quest-challenge',
      title: 'Code Forger',
      description: 'Pass 1 coding challenge or story boss',
      target: 1,
      progress: 0,
      xpReward: 140,
      coinReward: 50,
      claimed: false,
      type: 'challenges',
    },
    {
      id: 'quest-mentor',
      title: 'Ask Sriper',
      description: 'Consult Sriper, your AI Coding Helper, once today',
      target: 1,
      progress: 0,
      xpReward: 80,
      coinReward: 25,
      claimed: false,
      type: 'mentor',
    },
  ];
}

function createDefaultPreferences(): UserPreferences {
  return {
    editorFontSize: 14,
    tabSize: 2,
    autoRunPreview: true,
    adaptiveHints: true,
    soundEffects: false,
  };
}

function hashPassword(password: string, salt?: string): string {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return `${actualSalt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(candidate, 'hex'));
}

function ensureStore(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const now = new Date();
    const trialEnds = new Date(now.getTime() + THREE_DAYS_MS);
    const demoId = 'usr_demo_explorer';
    const seed: DatabaseSchema = {
      users: {
        [demoId]: {
          id: demoId,
          name: 'Alex Rivera',
          email: 'explorer@codeverse.dev',
          passwordHash: hashPassword('explorer123'),
          avatar: '/src/assets/images/mentor_nova_avatar_1795507648158.jpg',
          bio: 'Exploring the digital universe one commit at a time.',
          skillLevel: 'Absolute Beginner',
          xp: 260,
          coins: 95,
          streakDays: 3,
          lastActiveDate: now.toISOString().slice(0, 10),
          completedLessons: ['html-101'],
          completedQuizzes: ['html-101'],
          completedChallenges: [],
          defeatedBosses: [],
          unlockedBadges: ['badge-first-spark', 'badge-streak-keeper'],
          dailyQuests: [
            {
              id: 'quest-lesson',
              title: 'Daily Explorer',
              description: 'Complete 1 lesson in any coding world',
              target: 1,
              progress: 1,
              xpReward: 100,
              coinReward: 35,
              claimed: false,
              type: 'lessons',
            },
            ...createDefaultDailyQuests().slice(1),
          ],
          createdAt: now.toISOString(),
          trialStartedAt: now.toISOString(),
          trialEndsAt: trialEnds.toISOString(),
          subscriptionPlan: 'free_trial',
          subscriptionStatus: 'trialing',
          nextBillingDate: null,
          cancelAtPeriodEnd: false,
          billing: null,
          preferences: createDefaultPreferences(),
        },
      },
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw) as DatabaseSchema;
  } catch {
    return { users: {} };
  }
}

function saveStore(data: DatabaseSchema) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

function refreshSubscriptionState(user: StoredUser): StoredUser {
  user.preferences = { ...createDefaultPreferences(), ...(user.preferences || {}) };
  if (user.avatar === '/src/assets/images/mentor_aria_avatar_1795450344975.jpg') {
    user.avatar = '/src/assets/images/mentor_nova_avatar_1795507648158.jpg';
  }
  if (Array.isArray(user.dailyQuests)) {
    for (const quest of user.dailyQuests) {
      if (quest.id === 'quest-mentor') {
        quest.title = 'Ask Sriper';
        quest.description = 'Consult Sriper, your AI Coding Helper, once today';
      }
    }
  } else {
    user.dailyQuests = createDefaultDailyQuests();
  }
  if (user.subscriptionPlan === 'free_trial' && user.trialEndsAt) {
    const now = Date.now();
    const endsAt = new Date(user.trialEndsAt).getTime();
    if (now > endsAt && user.subscriptionStatus === 'trialing') {
      user.subscriptionStatus = 'expired';
    }
  }
  return user;
}

function syncDailyActivity(user: StoredUser): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (user.lastActiveDate === today) {
    return false;
  }
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  user.streakDays = user.lastActiveDate === yesterday ? user.streakDays + 1 : 1;
  user.lastActiveDate = today;
  user.dailyQuests = createDefaultDailyQuests();
  if (user.streakDays >= 3 && !user.unlockedBadges.includes('badge-streak-keeper')) {
    user.unlockedBadges.push('badge-streak-keeper');
  }
  return true;
}

function sanitizeUser(user: StoredUser): UserProfile {
  refreshSubscriptionState(user);
  const { passwordHash: _ignored, ...profile } = user;
  return profile;
}

export function createAuthToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() }),
    'utf-8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifyAuthToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  if (signature.length !== expectedSig.length) return null;
  const valid = crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig));
  if (!valid) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid?: string;
    };
    return parsed.uid || null;
  } catch {
    return null;
  }
}

export function getUserById(userId: string): UserProfile | null {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) return null;
  syncDailyActivity(user);
  refreshSubscriptionState(user);
  saveStore(db);
  return sanitizeUser(user);
}

export function registerUser(input: {
  name: string;
  email: string;
  password: string;
  skillLevel?: SkillLevel;
}): { user: UserProfile; token: string } {
  const db = ensureStore();
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = Object.values(db.users).find(
    (u) => u.email.toLowerCase() === normalizedEmail
  );
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const now = new Date();
  const trialEnds = new Date(now.getTime() + THREE_DAYS_MS);
  const id = `usr_${crypto.randomUUID().slice(0, 12)}`;

  const newUser: StoredUser = {
    id,
    name: input.name.trim() || 'Code Explorer',
    email: normalizedEmail,
    passwordHash: hashPassword(input.password),
    avatar: '/src/assets/images/mentor_nova_avatar_1795507648158.jpg',
    bio: 'New CodeVerse explorer ready to restore the digital universe.',
    skillLevel: input.skillLevel || 'Absolute Beginner',
    xp: 50,
    coins: 40,
    streakDays: 1,
    lastActiveDate: now.toISOString().slice(0, 10),
    completedLessons: [],
    completedQuizzes: [],
    completedChallenges: [],
    defeatedBosses: [],
    unlockedBadges: [],
    dailyQuests: createDefaultDailyQuests(),
    createdAt: now.toISOString(),
    trialStartedAt: now.toISOString(),
    trialEndsAt: trialEnds.toISOString(),
    subscriptionPlan: 'free_trial',
    subscriptionStatus: 'trialing',
    nextBillingDate: null,
    cancelAtPeriodEnd: false,
    billing: null,
    preferences: createDefaultPreferences(),
  };

  db.users[id] = newUser;
  saveStore(db);

  return {
    user: sanitizeUser(newUser),
    token: createAuthToken(id),
  };
}

export function loginUser(email: string, password: string): { user: UserProfile; token: string } {
  const db = ensureStore();
  const normalizedEmail = email.trim().toLowerCase();
  const user = Object.values(db.users).find(
    (u) => u.email.toLowerCase() === normalizedEmail
  );
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error('Invalid email or password.');
  }

  syncDailyActivity(user);
  refreshSubscriptionState(user);
  saveStore(db);

  return {
    user: sanitizeUser(user),
    token: createAuthToken(user.id),
  };
}

export function loginDemoUser(): { user: UserProfile; token: string } {
  const db = ensureStore();
  const demo = db.users['usr_demo_explorer'];
  if (!demo) {
    return registerUser({
      name: 'Alex Rivera',
      email: 'explorer@codeverse.dev',
      password: 'explorer123',
      skillLevel: 'Absolute Beginner',
    });
  }
  syncDailyActivity(demo);
  refreshSubscriptionState(demo);
  saveStore(db);
  return {
    user: sanitizeUser(demo),
    token: createAuthToken(demo.id),
  };
}

function advanceQuest(user: StoredUser, type: DailyQuest['type']) {
  for (const q of user.dailyQuests) {
    if (q.type === type && q.progress < q.target) {
      q.progress += 1;
    }
  }
}

function clampReward(value: unknown, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(max, Math.round(num));
}

export function recordLessonProgress(
  userId: string,
  payload: {
    lessonId: string;
    xpReward: number;
    coinReward: number;
    isBoss?: boolean;
    badgeId?: string;
    quizPassed?: boolean;
  }
): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');
  if (!payload || typeof payload !== 'object' || !payload.lessonId || typeof payload.lessonId !== 'string') {
    throw new Error('Valid lessonId is required.');
  }

  syncDailyActivity(user);
  const safeXp = clampReward(payload.xpReward, 1000);
  const safeCoins = clampReward(payload.coinReward, 500);

  const firstTimeLesson = !user.completedLessons.includes(payload.lessonId);
  if (firstTimeLesson) {
    user.completedLessons.push(payload.lessonId);
    user.xp += safeXp;
    user.coins += safeCoins;
    advanceQuest(user, 'lessons');
  }

  if (payload.quizPassed && !user.completedQuizzes.includes(payload.lessonId)) {
    user.completedQuizzes.push(payload.lessonId);
    user.xp += 40;
  }

  if (payload.isBoss && !user.defeatedBosses.includes(payload.lessonId)) {
    user.defeatedBosses.push(payload.lessonId);
    advanceQuest(user, 'challenges');
  }

  if (payload.badgeId && !user.unlockedBadges.includes(payload.badgeId)) {
    user.unlockedBadges.push(payload.badgeId);
  }

  if (
    user.completedLessons.length >= 1 &&
    !user.unlockedBadges.includes('badge-first-spark')
  ) {
    user.unlockedBadges.push('badge-first-spark');
  }

  saveStore(db);
  return sanitizeUser(user);
}

export function recordQuizProgress(userId: string, lessonId: string): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');
  if (!lessonId || typeof lessonId !== 'string') {
    throw new Error('Valid lessonId is required.');
  }

  syncDailyActivity(user);
  if (!user.completedQuizzes.includes(lessonId)) {
    user.completedQuizzes.push(lessonId);
    user.xp += 40;
  }

  saveStore(db);
  return sanitizeUser(user);
}

export function recordChallengeProgress(
  userId: string,
  payload: {
    challengeId: string;
    xpReward: number;
    coinReward: number;
    badgeId?: string;
    isBoss?: boolean;
  }
): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');
  if (!payload || typeof payload !== 'object' || !payload.challengeId || typeof payload.challengeId !== 'string') {
    throw new Error('Valid challengeId is required.');
  }

  syncDailyActivity(user);
  const safeXp = clampReward(payload.xpReward, 1000);
  const safeCoins = clampReward(payload.coinReward, 500);

  if (!user.completedChallenges.includes(payload.challengeId)) {
    user.completedChallenges.push(payload.challengeId);
    user.xp += safeXp;
    user.coins += safeCoins;
    advanceQuest(user, 'challenges');
  }

  if (payload.isBoss && !user.defeatedBosses.includes(payload.challengeId)) {
    user.defeatedBosses.push(payload.challengeId);
  }

  if (payload.badgeId && !user.unlockedBadges.includes(payload.badgeId)) {
    user.unlockedBadges.push(payload.badgeId);
  }

  if (
    user.completedChallenges.length >= 3 &&
    !user.unlockedBadges.includes('badge-challenge-hunter')
  ) {
    user.unlockedBadges.push('badge-challenge-hunter');
  }

  saveStore(db);
  return sanitizeUser(user);
}

export function recordMentorUsage(userId: string) {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) return;
  syncDailyActivity(user);
  advanceQuest(user, 'mentor');
  saveStore(db);
}

export function claimDailyQuest(userId: string, questId: string): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');

  const quest = user.dailyQuests.find((q) => q.id === questId);
  if (!quest) throw new Error('Quest not found.');
  if (quest.progress < quest.target) throw new Error('Quest requirements not yet met.');
  if (!quest.claimed) {
    quest.claimed = true;
    user.xp += quest.xpReward;
    user.coins += quest.coinReward;
  }

  saveStore(db);
  return sanitizeUser(user);
}

export function updateUserProfile(
  userId: string,
  updates: {
    name?: string;
    bio?: string;
    skillLevel?: SkillLevel;
    avatar?: string;
    preferences?: Partial<UserPreferences>;
  }
): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');
  if (!updates || typeof updates !== 'object') {
    throw new Error('Valid profile update payload is required.');
  }

  if (typeof updates.name === 'string' && updates.name.trim()) {
    user.name = updates.name.trim().slice(0, 80);
  }
  if (typeof updates.bio === 'string') {
    user.bio = updates.bio.trim().slice(0, 300);
  }
  const validLevels: SkillLevel[] = [
    'Absolute Beginner',
    'Web Designer',
    'JavaScript Explorer',
    'Developer',
    'Advanced Developer',
  ];
  if (updates.skillLevel && validLevels.includes(updates.skillLevel)) {
    user.skillLevel = updates.skillLevel;
  }
  if (typeof updates.avatar === 'string' && updates.avatar.trim()) {
    user.avatar = updates.avatar.trim();
  }
  if (updates.preferences) {
    const nextPrefs = { ...createDefaultPreferences(), ...user.preferences };
    if (updates.preferences.editorFontSize !== undefined) {
      const fsVal = Number(updates.preferences.editorFontSize);
      if (Number.isFinite(fsVal)) {
        nextPrefs.editorFontSize = Math.min(24, Math.max(12, Math.round(fsVal)));
      }
    }
    if (updates.preferences.tabSize === 2 || updates.preferences.tabSize === 4) {
      nextPrefs.tabSize = updates.preferences.tabSize;
    }
    if (typeof updates.preferences.autoRunPreview === 'boolean') {
      nextPrefs.autoRunPreview = updates.preferences.autoRunPreview;
    }
    if (typeof updates.preferences.adaptiveHints === 'boolean') {
      nextPrefs.adaptiveHints = updates.preferences.adaptiveHints;
    }
    if (typeof updates.preferences.soundEffects === 'boolean') {
      nextPrefs.soundEffects = updates.preferences.soundEffects;
    }
    user.preferences = nextPrefs;
  }

  saveStore(db);
  return sanitizeUser(user);
}

export function subscribeUser(
  userId: string,
  payload: {
    plan: Exclude<SubscriptionPlan, 'free_trial' | 'none'>;
    billing: BillingSummary;
  }
): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');

  const now = new Date();
  const renewalMs =
    payload.plan === 'yearly' ? 365 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000;

  user.subscriptionPlan = payload.plan;
  user.subscriptionStatus = 'active';
  user.cancelAtPeriodEnd = false;
  user.nextBillingDate = new Date(now.getTime() + renewalMs).toISOString();
  user.billing = payload.billing;

  saveStore(db);
  return sanitizeUser(user);
}

export function cancelUserSubscription(userId: string): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');

  if (user.subscriptionStatus === 'active') {
    user.cancelAtPeriodEnd = true;
    user.subscriptionStatus = 'canceled';
  } else if (user.subscriptionStatus === 'trialing') {
    user.cancelAtPeriodEnd = true;
    user.subscriptionStatus = 'canceled';
  }

  saveStore(db);
  return sanitizeUser(user);
}

export function reactivateUserSubscription(userId: string): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');

  if (user.subscriptionPlan === 'monthly' || user.subscriptionPlan === 'yearly') {
    user.cancelAtPeriodEnd = false;
    user.subscriptionStatus = 'active';
  } else if (user.trialEndsAt && new Date(user.trialEndsAt).getTime() > Date.now()) {
    user.cancelAtPeriodEnd = false;
    user.subscriptionStatus = 'trialing';
  }

  saveStore(db);
  return sanitizeUser(user);
}

export function startFreeTrial(userId: string): UserProfile {
  const db = ensureStore();
  const user = db.users[userId];
  if (!user) throw new Error('User not found.');

  if (!user.trialStartedAt) {
    const now = new Date();
    user.trialStartedAt = now.toISOString();
    user.trialEndsAt = new Date(now.getTime() + THREE_DAYS_MS).toISOString();
    user.subscriptionPlan = 'free_trial';
    user.subscriptionStatus = 'trialing';
    user.cancelAtPeriodEnd = false;
  }

  saveStore(db);
  return sanitizeUser(user);
}
