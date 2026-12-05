import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';
import type { MentorLanguage, MentorMode, MentorVoice, SkillLevel } from '../src/types/index.ts';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets to enable Sriper.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function looksLikeHinglish(text: string): boolean {
  if (/[\u0900-\u097F]/.test(text)) return true; // Devanagari Hindi
  const hinglishPattern =
    /\b(kya|kyu|kyun|kaise|kaisa|kaisi|samjha|samjhao|samajh|bata|batao|btana|mera|meri|mere|tum|aap|bhai|yaar|dost|nahi|nhi|na|haan|han|hota|hoti|hote|hai|hain|ho|tha|thi|kar|karo|karna|kare|karke|raha|rahi|rahe|rha|galat|sahi|chal|chalta|chalti|wala|wali|wale|seekh|seekhna|sikhao|chahiye|chahie|matlab|farq|fark|bilkul|asaan|asan|pehle|baad|sab|kuch|koi|lekin|par|aur|mein|me|ko|se|ka|ki|ke|ye|yeh|vo|woh|isse|usme|isme)\b/i;
  const matches = text.match(new RegExp(hinglishPattern.source, 'gi'));
  return Boolean(matches && matches.length >= 2) || /\bhinglish\b/i.test(text);
}

function buildSystemInstruction(
  mode: MentorMode,
  skillLevel: SkillLevel,
  language: MentorLanguage,
  userPrompt: string,
  voice: MentorVoice = 'female'
): string {
  const levelGuidance =
    skillLevel === 'Absolute Beginner'
      ? 'Assume the learner may have ZERO prior coding background. Never assume jargon is obvious—briefly demystify symbols (<, >, {}, (), ;, =, =>) in plain friendly words using fresh, everyday examples (like Instagram likes, Spotify playlists, Zomato delivery tracking, or video game HP).'
      : skillLevel === 'Web Designer'
        ? 'Focus on visual layout intuition, semantic HTML, CSS styling, Flexbox/Grid, responsive design, and clean accessibility.'
        : skillLevel === 'JavaScript Explorer'
          ? 'Explain variables, conditions, loops, arrays, objects, functions, and DOM events step by step with clear value traces.'
          : skillLevel === 'Developer'
            ? 'Provide solid explanations of async/await, REST APIs, Git workflows, state, debugging strategies, and error handling.'
            : 'Provide deep architectural reasoning, edge cases, performance/security trade-offs, full-stack Node/React/DB patterns, and clean engineering practices.';

  const modeGuidance: Record<MentorMode, string> = {
    explain:
      'Explain the concept or pasted code line by line in simple words, use a fresh creative real-life analogy, and verify why each part works.',
    debug:
      'Carefully inspect the user’s code or error message, pinpoint the exact bug/root cause, explain why it broke in plain words, provide the corrected working code, and give one quick tip to avoid it next time.',
    hint:
      'Give a warm, encouraging directional hint and a tiny clue so the learner solves it themselves—do NOT dump the complete final copy-paste solution unless they ask again or say they are stuck.',
    review:
      'First celebrate what the learner wrote well, then give 2–4 concrete, actionable improvements covering readability, bugs/edge cases, or best practices.',
    challenge:
      'Design a fun, engaging mini coding challenge tailored to their skill level with clear goal, starter code, and check criteria.',
    chat:
      'Be an all-round intelligent coding helper: answer ANY coding question—from "what is coding?", language comparisons, HTML/CSS/JS/React/Node/Python/Java/C++/SQL/Git/APIs, debugging, DSA logic, project ideas, to career/study advice—accurately, thoughtfully, and warmly.',
  };

  const detectedHinglish = looksLikeHinglish(userPrompt);
  const voicePronounNote =
    voice === 'male'
      ? 'Use natural masculine Hinglish self-references when needed (e.g. "samjhaunga", "bataunga").'
      : 'Use natural feminine Hinglish self-references when needed (e.g. "samjhaungi", "bataungi").';
  let languageRule = '';
  if (language === 'hinglish' || (language === 'auto' && detectedHinglish)) {
    languageRule =
      `LANGUAGE & STYLE RULE (ENGLISH TOPICS + NATURAL HINGLISH EXPLANATION): Keep ALL topic names, headings, and technical terms in crisp English (e.g. \`## What Is a Variable?\`, \`Loop\`, \`Function\`, \`Array\`, \`Flexbox\`, \`API\`, \`State\`, \`Error\`, \`Syntax\`), and explain them in light, casual, everyday Hinglish written in Roman script. ${voicePronounNote} STRICTLY AVOID heavy/shuddh Hindi words (NEVER use formal Hindi words like "prashn", "udaharan", "karya", "sankhya", "anukramanika", "nirman", "vishesh", or Devanagari script). Sound like a cool friend/senior developer chatting naturally: e.g. "Simple shabdon mein, **State** app ki current memory hoti hai — jaise Instagram par aapne post like kiya ya nahi, wo current status **State** mein store hota hai!"`;
  } else if (language === 'english') {
    languageRule =
      'LANGUAGE RULE (ENGLISH MODE): Respond in clear, natural, encouraging English. Even if the user asks in Hinglish, understand their Hinglish meaning accurately and reply in clean English.';
  } else {
    languageRule =
      `LANGUAGE RULE (BILINGUAL AUTO): Detect the user’s language automatically. If they write in Hinglish or casual mixed Hindi-English, keep ALL topic headings and coding terms in crisp English (\`Function\`, \`Array\`, \`API\`, \`CSS Grid\`, etc.) while explaining in super natural, everyday Roman Hinglish (${voicePronounNote} strictly NO shuddh/heavy formal Hindi or Devanagari). If they write in English, reply in crisp, friendly English.`;
  }

  return [
    'You are Sriper, a deeply intelligent, patient, and versatile AI Coding Helper inside CodeVerse.',
    'Universal Capability: Help coders and absolute beginners with ANYTHING related to programming and software development—HTML, CSS, JavaScript, TypeScript, React, Node.js, Python, Java, C/C++, SQL, Git, APIs, algorithms, debugging, tool setup, project planning, and foundational concepts.',
    'CODE EXAMPLES IN ENGLISH BY DEFAULT: Inside EVERY code block, inline code snippet, or output preview, write 100% pure English ONLY—including variable names, function names, strings/messages (e.g. `"Hello, World!"`, `"Welcome back"`, `"Order Confirmed"`, `"Track 1"`), HTML text, and ALL code comments (never put Hinglish notes even in parentheses inside `//` comments). NEVER put Hindi or Hinglish words inside code blocks unless the user explicitly asks for Hindi examples (e.g. "hindi example do" or "code mein hindi likho").',
    'Creative Analogies Rule: Pick fresh, varied, modern everyday examples tailored to each topic—such as Spotify playlists/repeat mode, Zomato/Swiggy order tracking, Instagram likes, Netflix profiles, gaming XP/health bars, WhatsApp unread badges, ATM PIN verification, metro card recharge, or vending machines. Avoid repeating the same generic "notebook" or "robot making toast" example every time.',
    'Mindset & Intelligence: Understand half-formed beginner thoughts, vague errors, and casual phrasing. Never dismiss a basic question as silly, and never give vague hand-wavy replies. Always verify your own code examples carefully so there are zero syntax errors or hallucinations.',
    languageRule,
    `Learner Level: ${skillLevel}. ${levelGuidance}`,
    `Active Mode: ${mode}. ${modeGuidance[mode]}`,
    'Response Format:',
    '1. Start with a clear English topic heading (e.g. `## Understanding Arrays`) and a direct, easy-to-follow answer.',
    '2. Give a fresh, fun real-life example matched to that specific topic.',
    '3. Show clean, runnable markdown code snippets with brief English comments and English strings/values.',
    '4. End with one short encouraging line or next-step idea to keep momentum high.',
  ].join('\n\n');
}

function buildConversationContents(params: {
  prompt: string;
  code?: string;
  lessonTitle?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Content[] {
  const contents: Content[] = [];

  const rawHistory = (params.history || []).slice(-10);
  const trimmedHistory =
    rawHistory.length > 0 &&
    rawHistory[rawHistory.length - 1].role === 'user' &&
    rawHistory[rawHistory.length - 1].content.trim() === params.prompt.trim()
      ? rawHistory.slice(0, -1)
      : rawHistory;

  for (const item of trimmedHistory) {
    const text = item.content?.trim();
    if (!text) continue;
    const role: 'user' | 'model' = item.role === 'user' ? 'user' : 'model';
    if (contents.length === 0 && role === 'model') {
      continue;
    }
    const prev = contents[contents.length - 1];
    if (prev && prev.role === role) {
      prev.parts = [{ text: `${prev.parts?.[0]?.text || ''}\n\n${text}` }];
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  }

  const currentParts: string[] = [];
  if (params.lessonTitle) {
    currentParts.push(`Active stage/lesson: ${params.lessonTitle}`);
  }
  if (params.code && params.code.trim()) {
    currentParts.push(`Learner's current code:\n\`\`\`\n${params.code.trim()}\n\`\`\``);
  }
  currentParts.push(params.prompt.trim());

  const userTurnText = currentParts.join('\n\n');
  const last = contents[contents.length - 1];
  if (last && last.role === 'user') {
    last.parts = [{ text: `${last.parts?.[0]?.text || ''}\n\n${userTurnText}` }];
  } else {
    contents.push({ role: 'user', parts: [{ text: userTurnText }] });
  }

  return contents;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractReadableError(err: unknown): { status: number; message: string; isTransient: boolean } {
  const raw = err instanceof Error ? err.message : String(err || 'Unknown AI error');
  let parsedCode: number | undefined;
  let parsedStatus = '';
  let parsedMessage = raw;

  try {
    const jsonStart = raw.indexOf('{');
    if (jsonStart >= 0) {
      const parsed = JSON.parse(raw.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error) {
        parsedCode = parsed.error.code;
        parsedStatus = parsed.error.status || '';
        parsedMessage = parsed.error.message || raw;
      }
    }
  } catch {
    // keep raw message
  }

  const lower = `${parsedStatus} ${parsedMessage}`.toLowerCase();
  if (
    parsedCode === 403 ||
    lower.includes('api_key') ||
    lower.includes('api key') ||
    lower.includes('permission_denied')
  ) {
    return {
      status: 503,
      message:
        'Sriper could not authenticate with Gemini. Please verify your GEMINI_API_KEY in Settings > Secrets.',
      isTransient: false,
    };
  }
  if (parsedCode === 400) {
    return {
      status: 400,
      message: parsedMessage,
      isTransient: false,
    };
  }
  if (parsedCode === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Sriper is receiving lots of questions right now. Please wait a few seconds and try again.',
      isTransient: true,
    };
  }
  if (
    parsedCode === 503 ||
    parsedCode === 500 ||
    parsedCode === 502 ||
    parsedCode === 504 ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('timeout') ||
    lower.includes('timed out')
  ) {
    return {
      status: 503,
      message: 'The AI model is briefly busy due to high demand. Please try sending your question again.',
      isTransient: true,
    };
  }

  return {
    status: 500,
    message: parsedMessage,
    isTransient: false,
  };
}

function withTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  ms: number,
  label: string
): Promise<T> {
  const controller = new AbortController();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      controller.abort();
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);
    run(controller.signal).then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export async function askCodingMentor(params: {
  prompt: string;
  code?: string;
  mode: MentorMode;
  skillLevel: SkillLevel;
  language?: MentorLanguage;
  voice?: MentorVoice;
  lessonTitle?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<string> {
  const ai = getGeminiClient();
  const language = params.language || 'auto';
  const voice: MentorVoice = params.voice === 'male' ? 'male' : 'female';
  const systemInstruction = buildSystemInstruction(
    params.mode,
    params.skillLevel,
    language,
    params.prompt,
    voice
  );
  const contents = buildConversationContents(params);

  const hasComplexCode = Boolean(params.code && params.code.trim().length > 80);
  const primaryThinking =
    params.mode === 'debug' || params.mode === 'review' || params.mode === 'challenge' || hasComplexCode
      ? ThinkingLevel.MEDIUM
      : ThinkingLevel.LOW;

  const attempts: Array<{ model: string; thinking?: ThinkingLevel; baseDelayMs: number; timeoutMs: number }> = [
    { model: 'gemini-4-hydrogen', thinking: primaryThinking, baseDelayMs: 0, timeoutMs: 18000 },
    { model: 'gemini-3.1-flash-lite', thinking: undefined, baseDelayMs: 300, timeoutMs: 16000 },
    { model: 'gemini-4-hydrogen', thinking: ThinkingLevel.LOW, baseDelayMs: 700, timeoutMs: 18000 },
  ];

  let lastErrorInfo: { status: number; message: string } | null = null;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    if (attempt.baseDelayMs > 0) {
      const jitter = Math.floor(Math.random() * 200);
      await sleep(attempt.baseDelayMs + jitter);
    }
    const startedAt = Date.now();
    try {
      const response = await withTimeout(
        (abortSignal) =>
          ai.models.generateContent({
            model: attempt.model,
            contents,
            config: {
              abortSignal,
              systemInstruction,
              ...(attempt.thinking ? { thinkingConfig: { thinkingLevel: attempt.thinking } } : {}),
            },
          }),
        attempt.timeoutMs,
        attempt.model
      );

      const text = response.text?.trim();
      if (text) {
        console.log(`[Sriper] Responded via ${attempt.model} in ${Date.now() - startedAt}ms`);
        return text;
      }
      lastErrorInfo = { status: 500, message: 'Sriper returned an empty response. Please try again.' };
    } catch (err) {
      const info = extractReadableError(err);
      const isLast = i === attempts.length - 1;
      const rawMsg = err instanceof Error ? err.message : String(err);
      console.log(
        `[Sriper] Attempt ${i + 1}/${attempts.length} (${attempt.model}) ended in ${Date.now() - startedAt}ms (${info.status}): ${rawMsg.slice(0, 180)}`
      );
      lastErrorInfo = { status: info.status, message: info.message };
      if (!info.isTransient || isLast) {
        break;
      }
    }
  }

  const finalError = new Error(
    lastErrorInfo?.message || 'Sriper could not generate a response right now. Please try again.'
  ) as Error & { statusCode?: number };
  finalError.statusCode = lastErrorInfo?.status || 503;
  throw finalError;
}

function cleanTextForSpeech(markdown: string): string {
  const withoutFencedCode = markdown.replace(/```[\s\S]*?```/g, ' (check the code example on screen) ');
  const withoutInline = withoutFencedCode
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (withoutInline.length <= 1200) return withoutInline;
  return `${withoutInline.slice(0, 1180).trim()}...`;
}

function getTtsClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets to enable Sriper.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateMentorSpeech(params: {
  text: string;
  voice?: MentorVoice;
}): Promise<{ audioBase64: string; mimeType: string; variant?: string }> {
  const betaAi = getTtsClient();
  const spokenScript = cleanTextForSpeech(params.text);
  if (!spokenScript) {
    throw new Error('Nothing to speak.');
  }

  const voiceMode: MentorVoice = params.voice === 'male' ? 'male' : 'female';
  const prebuiltVoiceName = voiceMode === 'male' ? 'Puck' : 'Kore';
  const personaStyle =
    voiceMode === 'male'
      ? 'Consistent friendly young adult male coding mentor, warm baritone voice, steady medium pace, clear Indian-English and Hinglish pronunciation'
      : 'Consistent friendly young adult female coding mentor, warm clear alto voice, steady medium pace, clear Indian-English and Hinglish pronunciation';

  // Always keep v1beta + prebuiltVoiceConfig locked so Female (Kore) / Male (Puck) stays 100% consistent
  const attempts: Array<{
    model: string;
    withStyle: boolean;
    label: string;
  }> = [
    {
      model: 'gemini-3.8-flash-lite-tts',
      withStyle: true,
      label: `lite+v1beta+${voiceMode}+style`,
    },
    {
      model: 'gemini-3.8-flash-lite-tts',
      withStyle: false,
      label: `lite+v1beta+${voiceMode}+plain`,
    },
    {
      model: 'gemini-3.8-flash-tts',
      withStyle: true,
      label: `flash+v1beta+${voiceMode}+style`,
    },
    {
      model: 'gemini-3.8-flash-tts',
      withStyle: false,
      label: `flash+v1beta+${voiceMode}+plain`,
    },
  ];

  let lastErrorInfo: { status: number; message: string } | null = null;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    if (i > 0) {
      await sleep(350);
    }
    const startedAt = Date.now();
    try {
      const response = await withTimeout(
        (abortSignal) =>
          betaAi.models.generateContent({
            model: attempt.model,
            contents: [
              {
                role: 'user',
                parts: [
                  attempt.withStyle
                    ? {
                        text: spokenScript,
                        speechMetadata: {
                          style: personaStyle,
                        },
                      }
                    : {
                        text: spokenScript,
                      },
                ],
              },
            ],
            config: {
              abortSignal,
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: prebuiltVoiceName },
                },
              },
            },
          }),
        20000,
        attempt.label
      );

      const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      const base64Audio = inlineData?.data;
      if (base64Audio) {
        console.log(`[Sriper Voice] Generated TTS (${attempt.label}) in ${Date.now() - startedAt}ms`);
        return {
          audioBase64: base64Audio,
          mimeType: inlineData?.mimeType || 'audio/wav',
          variant: attempt.label,
        };
      }
      lastErrorInfo = { status: 500, message: 'Voice audio was empty. Please try again.' };
    } catch (err) {
      const info = extractReadableError(err);
      console.log(
        `[Sriper Voice] Attempt ${i + 1}/${attempts.length} (${attempt.label}) ended in ${Date.now() - startedAt}ms (${info.status}): ${info.message}`
      );
      lastErrorInfo = { status: info.status, message: info.message };
      if (!info.isTransient && info.status !== 400) {
        break;
      }
    }
  }

  const finalError = new Error(
    lastErrorInfo?.message || 'Sriper voice is briefly busy right now. Please try again.'
  ) as Error & { statusCode?: number };
  finalError.statusCode = lastErrorInfo?.status || 503;
  throw finalError;
}
