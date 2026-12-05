import { Check, Code2, Copy, Loader2, RotateCcw, Send, Square, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { MentorLanguage, MentorMessage, MentorMode, MentorVoice, SkillLevel } from '../types/index.ts';

const MODES: Array<{ id: MentorMode; label: string; placeholder: string }> = [
  { id: 'chat', label: 'Ask Anything', placeholder: 'Ask Sriper in English or Hinglish—e.g. "Coding kya hoti hai?" or any code question...' },
  { id: 'explain', label: 'Explain Code', placeholder: 'Paste code or ask in English/Hinglish what any line means...' },
  { id: 'debug', label: 'Debug Error', placeholder: 'Paste broken code or describe the error ("yeh error kyun aa rha hai?")...' },
  { id: 'hint', label: 'Give Hint', placeholder: 'Ask for a step-by-step clue without spoiling the answer...' },
  { id: 'review', label: 'Review Code', placeholder: 'Ask Sriper to review your HTML, CSS, JavaScript, Python, or React code...' },
  { id: 'challenge', label: 'Mini-Game Puzzle', placeholder: 'Ask Sriper for a fun practice puzzle at your level...' },
];

const LEVELS: SkillLevel[] = [
  'Absolute Beginner',
  'Web Designer',
  'JavaScript Explorer',
  'Developer',
  'Advanced Developer',
];

const LANGUAGES: Array<{ id: MentorLanguage; label: string }> = [
  { id: 'auto', label: 'Auto (EN / Hinglish)' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'english', label: 'English' },
];

const VOICE_STORAGE_KEY = 'codeverse_sriper_voice';

function createWelcomeMessage(voice: MentorVoice = 'female'): MentorMessage {
  const actionVerb = voice === 'male' ? 'samjhaunga' : 'samjhaungi';
  return {
    id: 'welcome',
    role: 'assistant',
    mode: 'chat',
    timestamp: new Date().toLocaleTimeString(),
    content: `Hey! Main **Sriper** hoon — your CodeVerse AI Coding Helper! Chahe aap **HTML, CSS, JavaScript, Python, React, APIs** ya bilkul zero se **Coding Basics** seekh rahe ho, aap **English** ya casual **Hinglish** mein kuch bhi pooch sakte ho. Main har topic ko English terms + fresh real-life examples ke saath easy Hinglish ya English mein ${actionVerb}—and you can click **Listen** anytime!`,
  };
}

function renderInlineFormatting(text: string): ReactNode[] {
  const safeText = typeof text === 'string' ? text : '';
  const parts = safeText.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[#261B52] px-1.5 py-0.5 font-mono text-[12px] text-[#7CEBFF]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function FormattedMessage({ content }: { content?: string }) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const safeContent = typeof content === 'string' ? content : '';
  const segments = safeContent.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const lang =
            firstNewline > 0 ? inner.slice(0, firstNewline).trim() || 'code' : 'code';
          const codeBody =
            firstNewline > 0 ? inner.slice(firstNewline + 1).trimEnd() : inner.trim();

          return (
            <div
              key={segIdx}
              className="overflow-hidden rounded-xl border border-purple-300/25 bg-[#0D0920]"
            >
              <div className="flex items-center justify-between border-b border-purple-300/15 bg-[#171133] px-3 py-1.5 text-[11px] text-purple-200/80">
                <span className="font-mono uppercase tracking-wide">{lang}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(codeBody);
                    setCopiedIdx(segIdx);
                    window.setTimeout(() => setCopiedIdx(null), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-purple-200/80 hover:text-[#00D4FF] cursor-pointer"
                >
                  {copiedIdx === segIdx ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-[#E0F7FF]">
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }

        const lines = segment.split('\n');
        return (
          <div key={segIdx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lineIdx} className="h-1" />;

              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lineIdx} className="font-display text-sm font-bold text-[#00D4FF] pt-1">
                    {renderInlineFormatting(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lineIdx} className="font-display text-base font-bold text-white pt-1">
                    {renderInlineFormatting(trimmed.slice(3))}
                  </h3>
                );
              }
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={lineIdx} className="flex gap-2 pl-1">
                    <span className="text-[#00D4FF] shrink-0">•</span>
                    <span>{renderInlineFormatting(trimmed.slice(2))}</span>
                  </div>
                );
              }
              const orderedMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
              if (orderedMatch) {
                return (
                  <div key={lineIdx} className="flex gap-2 pl-1">
                    <span className="font-mono text-xs font-semibold text-[#C4B5FD] shrink-0 pt-0.5 tabular-nums">
                      {orderedMatch[1]}
                    </span>
                    <span>{renderInlineFormatting(orderedMatch[2])}</span>
                  </div>
                );
              }
              return <p key={lineIdx}>{renderInlineFormatting(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export function MentorPage() {
  const { user, mentorSeed, setMentorSeed, askMentor, speakMentorReply } = useApp();

  const [mode, setMode] = useState<MentorMode>('chat');
  const [language, setLanguage] = useState<MentorLanguage>('auto');
  const [voice, setVoice] = useState<MentorVoice>(() =>
    localStorage.getItem(VOICE_STORAGE_KEY) === 'male' ? 'male' : 'female'
  );
  const [autoVoice, setAutoVoice] = useState<boolean>(true);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(
    user?.skillLevel || 'Absolute Beginner'
  );
  const [codeSnippet, setCodeSnippet] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingVoiceMsgId, setLoadingVoiceMsgId] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [messages, setMessages] = useState<MentorMessage[]>(() => [
    createWelcomeMessage(localStorage.getItem(VOICE_STORAGE_KEY) === 'male' ? 'male' : 'female'),
  ]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Record<string, string>>({});
  const activeVoiceRequestRef = useRef<number>(0);

  useEffect(() => {
    if (user?.skillLevel) {
      setSkillLevel(user.skillLevel);
    }
  }, [user?.skillLevel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, error]);

  useEffect(() => {
    return () => {
      activeVoiceRequestRef.current += 1;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      Object.values(audioCacheRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const stopVoice = () => {
    activeVoiceRequestRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setSpeakingMsgId(null);
    setLoadingVoiceMsgId(null);
  };

  const handleSelectVoice = (nextVoice: MentorVoice) => {
    if (nextVoice === voice) return;
    stopVoice();
    setVoice(nextVoice);
    localStorage.setItem(VOICE_STORAGE_KEY, nextVoice);
    setVoiceError(null);
    setMessages((prev) =>
      prev.map((m) => (m.id === 'welcome' ? createWelcomeMessage(nextVoice) : m))
    );
  };

  const playMessageVoice = async (
    msgId: string,
    text: string,
    targetVoice: MentorVoice = voice,
    isAuto = false
  ) => {
    if (speakingMsgId === msgId) {
      stopVoice();
      return;
    }
    stopVoice();
    const requestId = activeVoiceRequestRef.current;
    setVoiceError(null);
    setLoadingVoiceMsgId(msgId);

    try {
      const cacheKey = `${targetVoice}:${msgId}`;
      let audioUrl = audioCacheRef.current[cacheKey];
      if (!audioUrl) {
        const { audioBase64, mimeType } = await speakMentorReply(text, targetVoice);
        if (activeVoiceRequestRef.current !== requestId) {
          return;
        }
        const binary = atob(audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
        audioUrl = URL.createObjectURL(blob);
        audioCacheRef.current[cacheKey] = audioUrl;
      }

      if (activeVoiceRequestRef.current !== requestId) {
        return;
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => {
        if (activeVoiceRequestRef.current === requestId) {
          setSpeakingMsgId(null);
          audioRef.current = null;
        }
      };
      audio.onerror = () => {
        if (activeVoiceRequestRef.current === requestId) {
          setSpeakingMsgId(null);
          audioRef.current = null;
        }
      };
      setSpeakingMsgId(msgId);
      await audio.play();
    } catch (err) {
      if (activeVoiceRequestRef.current !== requestId) {
        return;
      }
      setSpeakingMsgId(null);
      const isAutoplayBlocked =
        isAuto && err instanceof DOMException && err.name === 'NotAllowedError';
      if (!isAutoplayBlocked) {
        setVoiceError(
          err instanceof Error ? err.message : 'Could not play Sriper voice right now.'
        );
      }
    } finally {
      if (activeVoiceRequestRef.current === requestId) {
        setLoadingVoiceMsgId(null);
      }
    }
  };

  useEffect(() => {
    if (mentorSeed) {
      setCodeSnippet(mentorSeed.code || '');
      setLessonTitle(mentorSeed.lessonTitle || '');
      if (mentorSeed.mode) setMode(mentorSeed.mode);
      if (mentorSeed.prompt) setInput(mentorSeed.prompt);
      setMentorSeed(null);
    }
  }, [mentorSeed, setMentorSeed]);

  const submitPrompt = async (promptText: string, appendUserTurn = true) => {
    const cleanPrompt = promptText.trim();
    if (!cleanPrompt || loading) return;
    stopVoice();

    let conversationForApi = messages;
    if (appendUserTurn) {
      const userMsg: MentorMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        mode,
        content: cleanPrompt,
        timestamp: new Date().toLocaleTimeString(),
      };
      conversationForApi = [...messages, userMsg];
      setMessages(conversationForApi);
      setInput('');
    }

    setError(null);
    setLastFailedPrompt(null);
    setLoading(true);

    try {
      const reply = await askMentor({
        prompt: cleanPrompt,
        code: codeSnippet,
        mode,
        skillLevel,
        language,
        voice,
        lessonTitle: lessonTitle || undefined,
        history: conversationForApi
          .filter((m) => m.id !== 'welcome')
          .map((m) => ({ role: m.role, content: m.content })),
      });
      if (typeof reply !== 'string' || !reply.trim()) {
        throw new Error('Sriper could not generate a reply right now. Please try again.');
      }
      const replyId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'assistant',
          mode,
          content: reply,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      if (autoVoice) {
        void playMessageVoice(replyId, reply, voice, true);
      }
    } catch (err) {
      setLastFailedPrompt(cleanPrompt);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach Sriper right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await submitPrompt(input, true);
  };

  const quickPrompts = [
    'Coding kya hoti hai? Bilkul zero se ek simple example ke saath samjhao',
    'HTML, CSS aur JavaScript mein kya farq hai? Easy analogy do',
    'What is a variable and loop? Explain with a beginner real-life example',
    'Mera JavaScript ya Flexbox code samajh nahi aa raha—step by step guide karo',
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/mentor_nova_avatar_1795507648158.jpg"
            alt="Sriper AI Coding Helper"
            referrerPolicy="no-referrer"
            className="h-14 w-14 rounded-2xl object-cover border border-[#00D4FF]/50"
          />
          <div>
            <h1 className="font-display text-3xl font-bold text-white">
              Sriper — AI Coding Helper
            </h1>
            <p className="mt-1 text-sm text-purple-100/80">
              Ask any coding question in English or Hinglish—clear analogies, debugging, code reviews, and beginner-friendly help.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="mentor-lang" className="text-xs text-purple-200/80 whitespace-nowrap">
              Language:
            </label>
            <select
              id="mentor-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as MentorLanguage)}
              className="rounded-xl border border-purple-300/30 bg-[#1B143B] px-3 py-2 text-xs font-medium text-white focus:border-[#00D4FF] focus:outline-none"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="mentor-level" className="text-xs text-purple-200/80 whitespace-nowrap">
              Level:
            </label>
            <select
              id="mentor-level"
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
              className="rounded-xl border border-purple-300/30 bg-[#1B143B] px-3 py-2 text-xs font-medium text-white focus:border-[#00D4FF] focus:outline-none"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
          <div
            role="group"
            aria-label="Sriper voice selection"
            className="inline-flex items-center rounded-xl border border-purple-300/25 bg-[#1B143B] p-1"
          >
            {(['female', 'male'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => handleSelectVoice(option)}
                aria-pressed={voice === option}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  voice === option
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                    : 'text-purple-200/80 hover:text-white'
                }`}
              >
                {option === 'female' ? 'Female Voice' : 'Male Voice'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (autoVoice) stopVoice();
              setAutoVoice((prev) => !prev);
            }}
            aria-pressed={autoVoice}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              autoVoice
                ? 'border-[#00D4FF]/60 bg-[#00D4FF]/15 text-[#E0F7FF]'
                : 'border-purple-300/25 bg-[#1B143B] text-purple-200/80 hover:border-[#00D4FF]/60'
            }`}
          >
            {autoVoice ? (
              <Volume2 className="h-3.5 w-3.5 text-[#00D4FF]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            {autoVoice ? 'Voice: Auto' : 'Voice: Off'}
          </button>

          <button
            type="button"
            onClick={() => {
              stopVoice();
              setMessages([createWelcomeMessage(voice)]);
              setError(null);
              setVoiceError(null);
              setLastFailedPrompt(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/25 bg-[#1B143B] px-3 py-2 text-xs font-medium text-purple-100 hover:border-[#00D4FF]/60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Chat
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-purple-300/20 bg-[#1B143B]/80 p-1.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === m.id
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] text-white'
                : 'text-purple-100/80 hover:bg-purple-900/40 hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Code Context Panel */}
        <div className="glass-panel rounded-2xl p-5 lg:col-span-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Code2 className="h-4 w-4 text-[#00D4FF]" />
              <span>Code Attachment (Optional)</span>
            </div>
            {codeSnippet && (
              <button
                type="button"
                onClick={() => setCodeSnippet('')}
                className="text-xs text-purple-200/70 hover:text-white cursor-pointer"
              >
                Clear Code
              </button>
            )}
          </div>

          {lessonTitle && (
            <div className="text-xs text-[#00D4FF]">Context: {lessonTitle}</div>
          )}

          <textarea
            aria-label="Code snippet for AI review"
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="Paste HTML, CSS, JavaScript, React, or any code snippet here for Sriper to explain, debug, hint, or review..."
            spellCheck={false}
            className="code-editor flex-1 min-h-[260px] w-full rounded-xl border border-purple-300/20 bg-[#120D29] p-4 text-xs leading-relaxed text-[#E0F7FF] placeholder-purple-300/45 focus:border-[#00D4FF] focus:outline-none"
          />

          <div className="space-y-2">
            <p className="text-xs font-medium text-purple-200/80">
              Click a starter question to ask Sriper right away:
            </p>
            <div className="flex flex-col gap-1.5">
              {quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  disabled={loading}
                  onClick={() => submitPrompt(qp, true)}
                  className="rounded-lg border border-purple-300/20 bg-[#161032] px-3 py-2 text-left text-xs text-purple-100/85 hover:border-[#00D4FF]/55 hover:text-white disabled:opacity-50 cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Conversation Panel */}
        <div className="glass-panel rounded-2xl lg:col-span-7 flex flex-col min-h-[540px] overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-6 max-h-[520px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-[#7C3AED] to-[#0284C7] text-white text-sm leading-relaxed whitespace-pre-wrap'
                      : 'border border-purple-300/25 bg-[#150F33]/95 text-purple-50'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-4 text-[11px] opacity-85">
                    <span className="font-medium">{msg.role === 'user' ? 'You' : 'Sriper'}</span>
                    <div className="flex items-center gap-3">
                      {msg.role === 'assistant' && (
                        <button
                          type="button"
                          onClick={() => playMessageVoice(msg.id, msg.content)}
                          disabled={loadingVoiceMsgId === msg.id}
                          className="inline-flex items-center gap-1 rounded-md border border-purple-300/25 bg-[#1D1542] px-2 py-0.5 text-[11px] font-medium text-[#7CEBFF] hover:border-[#00D4FF]/60 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                        >
                          {loadingVoiceMsgId === msg.id ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Loading Voice
                            </>
                          ) : speakingMsgId === msg.id ? (
                            <>
                              <Square className="h-2.5 w-2.5 fill-current" />
                              Stop
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3 w-3" />
                              Listen
                            </>
                          )}
                        </button>
                      )}
                      <span className="tabular-nums opacity-75">{msg.timestamp}</span>
                    </div>
                  </div>
                  {msg.role === 'assistant' ? (
                    <FormattedMessage content={msg.content} />
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-purple-300/25 bg-[#150F33]/95 px-4 py-3 text-xs text-[#00D4FF]">
                  Sriper is thinking and preparing a clear explanation...
                </div>
              </div>
            )}

            {voiceError && (
              <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 p-3 text-xs text-amber-200">
                {voiceError}
              </div>
            )}

            {error && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
                <span>{error}</span>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitPrompt(lastFailedPrompt, false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/40 bg-rose-500/20 px-3 py-1.5 font-semibold text-white hover:bg-rose-500/30 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retry
                  </button>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="border-t border-purple-300/20 bg-[#120D29]/90 p-4 flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={MODES.find((m) => m.id === mode)?.placeholder}
              className="flex-1 rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white placeholder-purple-300/50 focus:border-[#00D4FF] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#00D4FF] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
