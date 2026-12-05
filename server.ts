import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { askCodingMentor, generateMentorSpeech } from './server/gemini.ts';
import { runPracticeCode, type PracticeLanguage } from './server/codeRunner.ts';
import {
  cancelUserSubscription,
  claimDailyQuest,
  getUserById,
  loginDemoUser,
  loginUser,
  reactivateUserSubscription,
  recordChallengeProgress,
  recordLessonProgress,
  recordMentorUsage,
  recordQuizProgress,
  registerUser,
  startFreeTrial,
  subscribeUser,
  updateUserProfile,
  verifyAuthToken,
} from './server/store.ts';
import type { MentorLanguage, MentorMode, MentorVoice, SkillLevel, SubscriptionPlan } from './src/types/index.ts';

dotenv.config();

interface AuthedRequest extends Request {
  userId?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const userId = verifyAuthToken(token);
  if (!userId) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }
  req.userId = userId;
  next();
}

function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    const userId = verifyAuthToken(token);
    if (userId) req.userId = userId;
  }
  next();
}

async function bootstrap() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Auth routes
  app.post('/api/auth/signup', (req, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { name, email, password, skillLevel } = body as {
        name?: string;
        email?: string;
        password?: string;
        skillLevel?: SkillLevel;
      };
      if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        password.length < 6
      ) {
        res.status(400).json({ error: 'Valid email and password (6+ characters) required.' });
        return;
      }
      const result = registerUser({
        name: typeof name === 'string' && name.trim() ? name : 'Explorer',
        email,
        password,
        skillLevel,
      });
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Signup failed.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { email, password } = body as { email?: string; password?: string };
      if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const result = loginUser(email, password);
      res.json(result);
    } catch (error) {
      res.status(401).json({ error: error instanceof Error ? error.message : 'Login failed.' });
    }
  });

  app.post('/api/auth/demo', (_req, res) => {
    try {
      const result = loginDemoUser();
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Demo login failed.' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const user = getUserById(req.userId!);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ user });
  });

  // Progress & Gamification routes
  app.post('/api/progress/lesson', requireAuth, (req: AuthedRequest, res) => {
    try {
      const user = recordLessonProgress(req.userId!, req.body);
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Could not save lesson progress.' });
    }
  });

  app.post('/api/progress/quiz', requireAuth, (req: AuthedRequest, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { lessonId } = body as { lessonId?: string };
      if (typeof lessonId !== 'string' || !lessonId.trim()) {
        res.status(400).json({ error: 'lessonId is required.' });
        return;
      }
      const user = recordQuizProgress(req.userId!, lessonId.trim());
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Could not save quiz bonus.' });
    }
  });

  app.post('/api/progress/challenge', requireAuth, (req: AuthedRequest, res) => {
    try {
      const user = recordChallengeProgress(req.userId!, req.body);
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Could not save challenge progress.' });
    }
  });

  app.post('/api/progress/quest-claim', requireAuth, (req: AuthedRequest, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { questId } = body as { questId?: string };
      if (typeof questId !== 'string' || !questId.trim()) {
        res.status(400).json({ error: 'questId is required.' });
        return;
      }
      const user = claimDailyQuest(req.userId!, questId.trim());
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Could not claim quest.' });
    }
  });

  app.patch('/api/profile', requireAuth, (req: AuthedRequest, res) => {
    try {
      const user = updateUserProfile(req.userId!, req.body);
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Could not update profile.' });
    }
  });

  // Trial & Subscription routes
  app.post('/api/subscription/start-trial', requireAuth, (req: AuthedRequest, res) => {
    try {
      const user = startFreeTrial(req.userId!);
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Could not start trial.' });
    }
  });

  app.post('/api/subscription/subscribe', requireAuth, (req: AuthedRequest, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { plan, cardNumber, expMonth, expYear, billingEmail } = body as {
        plan?: Exclude<SubscriptionPlan, 'free_trial' | 'none'>;
        cardNumber?: string;
        expMonth?: number;
        expYear?: number;
        billingEmail?: string;
      };
      if (plan !== 'monthly' && plan !== 'yearly') {
        res.status(400).json({ error: 'Select monthly or yearly plan.' });
        return;
      }
      const digits = (typeof cardNumber === 'string' ? cardNumber : '').replace(/\D/g, '');
      if (digits.length < 13 || digits.length > 19) {
        res.status(400).json({ error: 'Enter a valid 13–19 digit card number.' });
        return;
      }
      const monthNum = Number(expMonth);
      const yearNum = Number(expYear);
      const nowDate = new Date();
      const currentYear = nowDate.getFullYear();
      const currentMonth = nowDate.getMonth() + 1;
      if (
        !Number.isInteger(monthNum) ||
        monthNum < 1 ||
        monthNum > 12 ||
        !Number.isInteger(yearNum) ||
        yearNum < currentYear ||
        (yearNum === currentYear && monthNum < currentMonth) ||
        yearNum > currentYear + 20
      ) {
        res.status(400).json({ error: 'Enter a valid non-expired month and year.' });
        return;
      }
      if (
        typeof billingEmail !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingEmail.trim())
      ) {
        res.status(400).json({ error: 'Enter a valid billing email address.' });
        return;
      }
      const brand = digits.startsWith('5')
        ? 'Mastercard'
        : digits.startsWith('3')
          ? 'Amex'
          : 'Visa';
      const user = subscribeUser(req.userId!, {
        plan,
        billing: {
          brand,
          last4: digits.slice(-4),
          expMonth: monthNum,
          expYear: yearNum,
          billingEmail: billingEmail.trim(),
        },
      });
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Subscription update failed.' });
    }
  });

  app.post('/api/subscription/cancel', requireAuth, (req: AuthedRequest, res) => {
    try {
      const user = cancelUserSubscription(req.userId!);
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Cancellation failed.' });
    }
  });

  app.post('/api/subscription/reactivate', requireAuth, (req: AuthedRequest, res) => {
    try {
      const user = reactivateUserSubscription(req.userId!);
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Reactivation failed.' });
    }
  });

  // Server-side AI Coding Mentor route
  app.post('/api/mentor', optionalAuth, async (req: AuthedRequest, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { prompt, code, mode, skillLevel, language, voice, lessonTitle, history } = body as {
        prompt?: string;
        code?: string;
        mode?: MentorMode;
        skillLevel?: SkillLevel;
        language?: MentorLanguage;
        voice?: MentorVoice;
        lessonTitle?: string;
        history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      };

      if (typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Please provide a question or code prompt for Sriper.' });
        return;
      }

      const safeLanguage: MentorLanguage =
        language === 'hinglish' || language === 'english' ? language : 'auto';
      const safeVoice: MentorVoice = voice === 'male' ? 'male' : 'female';

      const reply = await askCodingMentor({
        prompt: prompt.trim(),
        code: typeof code === 'string' ? code : undefined,
        mode: mode || 'chat',
        skillLevel: skillLevel || 'Absolute Beginner',
        language: safeLanguage,
        voice: safeVoice,
        lessonTitle: typeof lessonTitle === 'string' ? lessonTitle : undefined,
        history: Array.isArray(history) ? history : undefined,
      });

      if (req.userId) {
        recordMentorUsage(req.userId);
      }
      const updatedUser = req.userId ? getUserById(req.userId) : null;

      res.json({ reply, user: updatedUser });
    } catch (error) {
      const errWithCode = error as Error & { statusCode?: number };
      const message =
        error instanceof Error ? error.message : 'AI Mentor is currently unavailable.';
      const status =
        errWithCode.statusCode || (message.includes('GEMINI_API_KEY') ? 503 : 500);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/mentor/speak', optionalAuth, async (req: AuthedRequest, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { text, voice } = body as { text?: string; voice?: MentorVoice };
      if (typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Please provide text for Sriper to speak.' });
        return;
      }
      const safeVoice: MentorVoice = voice === 'male' ? 'male' : 'female';

      const audio = await generateMentorSpeech({ text: text.trim(), voice: safeVoice });
      res.json(audio);
    } catch (error) {
      const errWithCode = error as Error & { statusCode?: number };
      const message =
        error instanceof Error ? error.message : 'Sriper voice is currently unavailable.';
      const status =
        errWithCode.statusCode || (message.includes('GEMINI_API_KEY') ? 503 : 500);
      res.status(status).json({ error: message });
    }
  });

  // Multi-language Code Execution Route (Python, Java, C++)
  app.post('/api/code/run', optionalAuth, async (req: AuthedRequest, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const { language, code, stdin } = body as {
        language?: string;
        code?: string;
        stdin?: string;
      };

      const validLanguages: PracticeLanguage[] = [
        'python',
        'java',
        'c',
        'cpp',
        'javascript',
        'typescript',
        'sql',
      ];
      if (!validLanguages.includes(language as PracticeLanguage)) {
        res.status(400).json({
          error:
            'Select a valid language: python, java, c, cpp, javascript, typescript, or sql.',
        });
        return;
      }
      if (typeof code !== 'string' || !code.trim()) {
        res.status(400).json({ error: 'Please write some code before pressing Run.' });
        return;
      }

      const result = await runPracticeCode({
        language: language as PracticeLanguage,
        code,
        stdin: typeof stdin === 'string' ? stdin : '',
      });
      res.json(result);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Could not execute code.',
      });
    }
  });

  // Vite dev middleware or static production serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CodeVerse server listening on http://0.0.0.0:${port}`);
  });
}

bootstrap();
