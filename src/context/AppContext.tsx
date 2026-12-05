import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CAMPAIGN_LANGUAGES,
  type CampaignLanguageId,
  type HeroClassId,
  type MapBiomeId,
} from '../data/languageCampaigns.ts';
import type {
  MentorLanguage,
  MentorMode,
  MentorVoice,
  SkillLevel,
  SubscriptionPlan,
  UserPreferences,
  UserProfile,
} from '../types/index.ts';

interface MentorSeed {
  code: string;
  lessonTitle?: string;
  mode?: MentorMode;
  prompt?: string;
}

interface TrialCountdown {
  isTrialing: boolean;
  isExpired: boolean;
  hasFullAccess: boolean;
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  label: string;
}

interface AppContextValue {
  route: string;
  navigate: (to: string) => void;
  user: UserProfile | null;
  token: string | null;
  authLoading: boolean;
  trialInfo: TrialCountdown;
  selectedLanguage: CampaignLanguageId;
  setSelectedLanguage: (lang: CampaignLanguageId) => void;
  selectedBiome: MapBiomeId;
  setSelectedBiome: (biome: MapBiomeId) => void;
  selectedHeroClass: HeroClassId;
  setSelectedHeroClass: (hero: HeroClassId) => void;
  hasCompletedSetup: boolean;
  isSetupModalOpen: boolean;
  setSetupModalOpen: (open: boolean) => void;
  completeCampaignSetup: (config: {
    language: CampaignLanguageId;
    biome: MapBiomeId;
    hero: HeroClassId;
  }) => void;
  mentorSeed: MentorSeed | null;
  setMentorSeed: (seed: MentorSeed | null) => void;
  openMentorWithCode: (seed: MentorSeed) => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (input: {
    name: string;
    email: string;
    password: string;
    skillLevel: SkillLevel;
  }) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => void;
  completeLesson: (payload: {
    lessonId: string;
    xpReward: number;
    coinReward: number;
    isBoss?: boolean;
    badgeId?: string;
    quizPassed?: boolean;
  }) => Promise<UserProfile | null>;
  completeQuiz: (lessonId: string) => Promise<UserProfile | null>;
  completeChallenge: (payload: {
    challengeId: string;
    xpReward: number;
    coinReward: number;
    badgeId?: string;
    isBoss?: boolean;
  }) => Promise<UserProfile | null>;
  claimQuest: (questId: string) => Promise<void>;
  updateProfile: (updates: {
    name?: string;
    bio?: string;
    skillLevel?: SkillLevel;
    avatar?: string;
    preferences?: Partial<UserPreferences>;
  }) => Promise<void>;
  subscribePlan: (payload: {
    plan: Exclude<SubscriptionPlan, 'free_trial' | 'none'>;
    cardNumber: string;
    expMonth: number;
    expYear: number;
    billingEmail: string;
  }) => Promise<void>;
  cancelSubscription: () => Promise<void>;
  reactivateSubscription: () => Promise<void>;
  startTrial: () => Promise<void>;
  askMentor: (payload: {
    prompt: string;
    code?: string;
    mode: MentorMode;
    skillLevel: SkillLevel;
    language?: MentorLanguage;
    voice?: MentorVoice;
    lessonTitle?: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) => Promise<string>;
  speakMentorReply: (text: string, voice?: MentorVoice) => Promise<{ audioBase64: string; mimeType: string }>;
  runPracticeCode: (payload: {
    language: 'python' | 'java' | 'c' | 'cpp' | 'javascript' | 'typescript' | 'sql';
    code: string;
    stdin?: string;
  }) => Promise<{
    stdout: string;
    stderr: string;
    exitCode: number;
    durationMs: number;
    runtimeLabel: string;
  }>;
}

const TOKEN_STORAGE_KEY = 'codeverse_session_token';
const LANG_STORAGE_KEY = 'codeverse_campaign_language';
const BIOME_STORAGE_KEY = 'codeverse_campaign_biome';
const HERO_STORAGE_KEY = 'codeverse_campaign_hero';
const SETUP_DONE_KEY = 'codeverse_campaign_setup_done';

const AppContext = createContext<AppContextValue | null>(null);

export function computeTrialInfo(_user: UserProfile | null): TrialCountdown {
  return {
    isTrialing: false,
    isExpired: false,
    hasFullAccess: true,
    daysLeft: 999,
    hoursLeft: 0,
    minutesLeft: 0,
    label: 'All 20 Levels Unlocked · Free Play',
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [mentorSeed, setMentorSeed] = useState<MentorSeed | null>(null);
  const [, setTick] = useState<number>(0);

  const [selectedLanguage, setSelectedLanguageState] =
    useState<CampaignLanguageId>(() => {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as CampaignLanguageId | null;
      return saved && CAMPAIGN_LANGUAGES[saved] ? saved : 'python';
    });

  const [selectedBiome, setSelectedBiomeState] = useState<MapBiomeId>(() => {
    const saved = localStorage.getItem(BIOME_STORAGE_KEY) as MapBiomeId | null;
    return saved === 'meadow' || saved === 'crystal' || saved === 'cyber'
      ? saved
      : 'meadow';
  });

  const [selectedHeroClass, setSelectedHeroClassState] =
    useState<HeroClassId>(() => {
      const saved = localStorage.getItem(HERO_STORAGE_KEY) as HeroClassId | null;
      return saved === 'knight' || saved === 'mage' || saved === 'ranger'
        ? saved
        : 'knight';
    });

  const [hasCompletedSetup, setHasCompletedSetup] = useState<boolean>(() =>
    Boolean(localStorage.getItem(SETUP_DONE_KEY))
  );
  const [isSetupModalOpen, setSetupModalOpen] = useState<boolean>(false);

  const setSelectedLanguage = useCallback((lang: CampaignLanguageId) => {
    setSelectedLanguageState(lang);
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  }, []);

  const setSelectedBiome = useCallback((biome: MapBiomeId) => {
    setSelectedBiomeState(biome);
    localStorage.setItem(BIOME_STORAGE_KEY, biome);
  }, []);

  const setSelectedHeroClass = useCallback((hero: HeroClassId) => {
    setSelectedHeroClassState(hero);
    localStorage.setItem(HERO_STORAGE_KEY, hero);
  }, []);

  const completeCampaignSetup = useCallback(
    (config: {
      language: CampaignLanguageId;
      biome: MapBiomeId;
      hero: HeroClassId;
    }) => {
      setSelectedLanguageState(config.language);
      setSelectedBiomeState(config.biome);
      setSelectedHeroClassState(config.hero);
      setHasCompletedSetup(true);
      setSetupModalOpen(false);
      localStorage.setItem(LANG_STORAGE_KEY, config.language);
      localStorage.setItem(BIOME_STORAGE_KEY, config.biome);
      localStorage.setItem(HERO_STORAGE_KEY, config.hero);
      localStorage.setItem(SETUP_DONE_KEY, '1');
    },
    []
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname || '/');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update trial countdown clock every minute
  useEffect(() => {
    const timer = window.setInterval(() => setTick((n) => n + 1), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openMentorWithCode = useCallback(
    (seed: MentorSeed) => {
      setMentorSeed(seed);
      navigate('/mentor');
    },
    [navigate]
  );

  const authFetch = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (url: string, options: RequestInit = {}, overrideToken?: string): Promise<any> => {
      const activeToken = overrideToken ?? token;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> | undefined),
      };
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }
      const res = await fetch(url, { ...options, headers });
      const rawText = await res.text();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let data: any = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          if (!res.ok) {
            throw new Error(`Server error (${res.status}). Please try again.`);
          }
        }
      }
      if (!res.ok) {
        throw new Error(
          typeof data?.error === 'string' && data.error ? data.error : 'Request failed.'
        );
      }
      return data;
    },
    [token]
  );

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      if (!token) {
        if (active) setAuthLoading(false);
        return;
      }
      try {
        const data = await authFetch('/api/auth/me', {}, token);
        if (active) setUser(data.user);
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, [token, authFetch]);

  const login = async (email: string, password: string) => {
    const data = await authFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const signup = async (input: {
    name: string;
    email: string;
    password: string;
    skillLevel: SkillLevel;
  }) => {
    const data = await authFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const loginDemo = async () => {
    const data = await authFetch('/api/auth/demo', { method: 'POST' });
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    navigate('/');
  };

  const completeLesson = async (payload: {
    lessonId: string;
    xpReward: number;
    coinReward: number;
    isBoss?: boolean;
    badgeId?: string;
    quizPassed?: boolean;
  }) => {
    if (!token) return null;
    const data = await authFetch('/api/progress/lesson', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    return data.user as UserProfile;
  };

  const completeQuiz = async (lessonId: string) => {
    if (!token) return null;
    const data = await authFetch('/api/progress/quiz', {
      method: 'POST',
      body: JSON.stringify({ lessonId }),
    });
    setUser(data.user);
    return data.user as UserProfile;
  };

  const completeChallenge = async (payload: {
    challengeId: string;
    xpReward: number;
    coinReward: number;
    badgeId?: string;
    isBoss?: boolean;
  }) => {
    if (!token) return null;
    const data = await authFetch('/api/progress/challenge', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    return data.user as UserProfile;
  };

  const claimQuest = async (questId: string) => {
    if (!token) return;
    const data = await authFetch('/api/progress/quest-claim', {
      method: 'POST',
      body: JSON.stringify({ questId }),
    });
    setUser(data.user);
  };

  const updateProfile = async (updates: {
    name?: string;
    bio?: string;
    skillLevel?: SkillLevel;
    avatar?: string;
    preferences?: Partial<UserPreferences>;
  }) => {
    const data = await authFetch('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setUser(data.user);
  };

  const subscribePlan = async (payload: {
    plan: Exclude<SubscriptionPlan, 'free_trial' | 'none'>;
    cardNumber: string;
    expMonth: number;
    expYear: number;
    billingEmail: string;
  }) => {
    const data = await authFetch('/api/subscription/subscribe', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setUser(data.user);
  };

  const cancelSubscription = async () => {
    const data = await authFetch('/api/subscription/cancel', { method: 'POST' });
    setUser(data.user);
  };

  const reactivateSubscription = async () => {
    const data = await authFetch('/api/subscription/reactivate', { method: 'POST' });
    setUser(data.user);
  };

  const startTrial = async () => {
    const data = await authFetch('/api/subscription/start-trial', { method: 'POST' });
    setUser(data.user);
  };

  const askMentor = async (payload: {
    prompt: string;
    code?: string;
    mode: MentorMode;
    skillLevel: SkillLevel;
    language?: MentorLanguage;
    voice?: MentorVoice;
    lessonTitle?: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) => {
    const data = await authFetch('/api/mentor', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (data.user) {
      setUser(data.user);
    }
    if (typeof data?.reply !== 'string' || !data.reply.trim()) {
      throw new Error('Sriper could not generate a reply right now. Please try again.');
    }
    return data.reply;
  };

  const speakMentorReply = async (text: string, voice: MentorVoice = 'female') => {
    const data = await authFetch('/api/mentor/speak', {
      method: 'POST',
      body: JSON.stringify({ text, voice }),
    });
    if (typeof data?.audioBase64 !== 'string' || !data.audioBase64) {
      throw new Error('Voice audio could not be generated right now.');
    }
    return {
      audioBase64: data.audioBase64 as string,
      mimeType: typeof data.mimeType === 'string' ? data.mimeType : 'audio/wav',
    };
  };

  const runPracticeCode = async (payload: {
    language: 'python' | 'java' | 'c' | 'cpp' | 'javascript' | 'typescript' | 'sql';
    code: string;
    stdin?: string;
  }) => {
    const data = await authFetch('/api/code/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return {
      stdout: typeof data?.stdout === 'string' ? data.stdout : '',
      stderr: typeof data?.stderr === 'string' ? data.stderr : '',
      exitCode: typeof data?.exitCode === 'number' ? data.exitCode : 0,
      durationMs: typeof data?.durationMs === 'number' ? data.durationMs : 0,
      runtimeLabel: typeof data?.runtimeLabel === 'string' ? data.runtimeLabel : payload.language,
    };
  };

  const trialInfo = computeTrialInfo(user);

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        user,
        token,
        authLoading,
        trialInfo,
        selectedLanguage,
        setSelectedLanguage,
        selectedBiome,
        setSelectedBiome,
        selectedHeroClass,
        setSelectedHeroClass,
        hasCompletedSetup,
        isSetupModalOpen,
        setSetupModalOpen,
        completeCampaignSetup,
        mentorSeed,
        setMentorSeed,
        openMentorWithCode,
        login,
        signup,
        loginDemo,
        logout,
        completeLesson,
        completeQuiz,
        completeChallenge,
        claimQuest,
        updateProfile,
        subscribePlan,
        cancelSubscription,
        reactivateSubscription,
        startTrial,
        askMentor,
        speakMentorReply,
        runPracticeCode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
