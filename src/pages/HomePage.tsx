import { ArrowRight, BookOpen, Code2, Compass, Crown, Flame, Map, Play, Settings2, Shield, Sparkles, Star, Swords, Trophy, Zap } from 'lucide-react';
import { useMemo } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { CHAPTER_COURSES, computeLevelFromXp } from '../data/curriculum.ts';
import { CAMPAIGN_LANGUAGES } from '../data/languageCampaigns.ts';
import { playPopSound } from '../utils/gameSound.ts';

const worlds = [
  { name: 'Origin Launchpad', subtitle: 'Learn the language of computers', image: '/assets/aistudio/image_173c645f.png', color: 'from-violet-500 to-fuchsia-500' },
  { name: 'HTML Citadel', subtitle: 'Build the structure of the web', image: '/assets/aistudio/image_420bd1cf.png', color: 'from-cyan-400 to-blue-500' },
  { name: 'CSS Prism', subtitle: 'Bring your creations to life', image: '/assets/aistudio/image_4bc837bc.png', color: 'from-pink-400 to-violet-500' },
  { name: 'JavaScript Reactor', subtitle: 'Make the world interactive', image: '/assets/aistudio/image_672c2a72.png', color: 'from-amber-400 to-orange-500' },
];

export function HomePage() {
  const { navigate, user, selectedLanguage, setSelectedLanguage, setSetupModalOpen } = useApp();
  const lang = CAMPAIGN_LANGUAGES[selectedLanguage];
  const allLessons = useMemo(() => CHAPTER_COURSES.flatMap((chapter) => chapter.lessons), []);
  const completed = user?.completedLessons.length ?? 0;
  const nextLesson = allLessons.find((lesson) => !user?.completedLessons.includes(lesson.id)) ?? allLessons[0];
  const level = computeLevelFromXp(user?.xp ?? 0);
  const progress = Math.round((completed / Math.max(1, allLessons.length)) * 100);

  return (
    <div className="cv-home pb-20">
      <section className="cv-world-hero relative isolate overflow-hidden">
        <div className="cv-stars" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[.2em] text-cyan-200"><Sparkles size={14}/> Your coding adventure begins</div>
            <h1 className="font-display text-4xl font-black leading-[1.04] text-white sm:text-6xl">Learn to code.<br/><span className="cv-gradient-text">Become the hero.</span></h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">Explore strange worlds, solve puzzles, write real code and defeat challenges. Every mission teaches you a skill you can use outside the game.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => { playPopSound(); navigate(user ? '/paths' : `/lesson/${nextLesson.id}`); }} className="cv-cta"><Play size={17} fill="currentColor"/> {user ? 'Continue adventure' : 'Start playing'} <ArrowRight size={17}/></button>
              <button onClick={() => { playPopSound(); navigate('/courses'); }} className="cv-secondary"><BookOpen size={16}/> Explore curriculum</button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-slate-400">
              <span className="inline-flex items-center gap-2"><Shield size={15} className="text-emerald-300"/> Beginner friendly</span>
              <span className="inline-flex items-center gap-2"><Code2 size={15} className="text-cyan-300"/> Real programming</span>
              <span className="inline-flex items-center gap-2"><Trophy size={15} className="text-amber-300"/> XP & achievements</span>
            </div>
          </div>
          <div className="cv-hero-scene" aria-label="Fantasy coding adventure world">
            <div className="cv-orbit cv-orbit-one"/><div className="cv-orbit cv-orbit-two"/>
            <div className="cv-floating cv-crystal">✦</div><div className="cv-floating cv-rune">⌘</div>
            <div className="cv-mountain cv-mountain-back"/><div className="cv-mountain cv-mountain-front"/>
            <div className="cv-island"><div className="cv-island-top"><span className="cv-tree tree-a"/><span className="cv-tree tree-b"/><span className="cv-gate">⌘</span><span className="cv-path"/></div><div className="cv-island-rock"/></div>
            <div className="cv-player"><div className="cv-player-glow"/><div className="cv-player-head">◉</div><div className="cv-player-body"/><div className="cv-player-cape"/></div>
            <div className="cv-scene-label"><span className="h-2 w-2 rounded-full bg-emerald-400"/> WORLD 01 · ORIGIN LAUNCHPAD</div>
            <div className="cv-scene-card"><span className="text-amber-300"><Star size={15} fill="currentColor"/></span><div><b>Quest discovered</b><small>The first command</small></div><span className="ml-auto text-xs font-black text-cyan-200">+120 XP</span></div>
          </div>
        </div>
        <div className="cv-hero-fade"/>
      </section>

      <section className="mx-auto -mt-5 max-w-7xl px-5 sm:px-8">
        <div className="cv-stats-panel grid grid-cols-2 gap-3 rounded-2xl p-4 sm:grid-cols-4 sm:p-5">
          <div className="cv-stat"><span className="cv-stat-icon text-amber-300"><Zap size={18}/></span><div><small>PLAYER LEVEL</small><b>{level.level}</b></div></div>
          <div className="cv-stat"><span className="cv-stat-icon text-cyan-300"><Star size={18}/></span><div><small>TOTAL XP</small><b>{user?.xp ?? 0}</b></div></div>
          <div className="cv-stat"><span className="cv-stat-icon text-emerald-300"><Map size={18}/></span><div><small>MISSIONS CLEARED</small><b>{completed}/{allLessons.length}</b></div></div>
          <div className="cv-stat"><span className="cv-stat-icon text-orange-300"><Flame size={18}/></span><div><small>DAY STREAK</small><b>{user?.streakDays ?? 0}</b></div></div>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-7xl px-5 sm:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="cv-eyebrow">PICK UP WHERE YOU LEFT OFF</p><h2 className="cv-section-title">Your next mission</h2></div><button className="cv-text-link" onClick={() => navigate('/paths')}>Open world map <ArrowRight size={15}/></button></div>
        <div className="cv-next-card">
          <div className="cv-next-art"><div className="cv-portal-ring"/><div className="cv-portal-core">⌘</div><span className="cv-art-tag">MAIN QUEST</span></div>
          <div className="flex flex-1 flex-col justify-center p-6 sm:p-8"><div className="flex flex-wrap items-center gap-2"><span className="cv-pill cv-pill-cyan">{lang.name} campaign</span><span className="cv-pill">{nextLesson?.durationMinutes ?? 10} min</span></div><h3 className="mt-3 text-2xl font-extrabold text-white">{nextLesson?.title ?? 'Begin your journey'}</h3><p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{nextLesson?.summary ?? 'Choose a mission and start learning through play.'}</p><div className="mt-5 flex flex-wrap items-center gap-4"><button className="cv-cta cv-cta-small" onClick={() => navigate(`/lesson/${nextLesson.id}`)}><Play size={15} fill="currentColor"/> Enter mission</button><span className="text-xs font-bold text-amber-300">+{nextLesson?.xpReward ?? 120} XP reward</span></div></div>
          <div className="hidden min-w-44 flex-col justify-center border-l border-white/10 px-6 lg:flex"><div className="text-xs font-bold text-slate-400">CAMPAIGN PROGRESS</div><div className="mt-2 text-3xl font-black text-white">{progress}%</div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" style={{width:`${progress}%`}}/></div><small className="mt-2 text-slate-500">{completed} of {allLessons.length} missions</small></div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-5 sm:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="cv-eyebrow">EXPLORE THE REALMS</p><h2 className="cv-section-title">Six worlds. One adventure.</h2><p className="mt-2 text-sm text-slate-400">Each world unlocks new concepts, tools and tougher missions.</p></div><button className="cv-text-link" onClick={() => navigate('/courses')}>All worlds <ArrowRight size={15}/></button></div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {CHAPTER_COURSES.map((chapter, index) => {
            const done = chapter.lessons.filter((lesson) => user?.completedLessons.includes(lesson.id)).length;
            const image = worlds[index % worlds.length];
            return <button key={chapter.id} onClick={() => navigate(`/courses/${chapter.slug}`)} className="cv-world-card group text-left"><div className={`cv-world-image bg-gradient-to-br ${image.color}`} style={{backgroundImage:`linear-gradient(135deg,rgba(10,12,32,.08),rgba(10,12,32,.75)),url('${image.image}')`}}><span className="cv-world-number">WORLD {String(index+1).padStart(2,'0')}</span><span className="cv-world-emblem">{index===5?<Crown size={27}/>:index===0?<Compass size={27}/>:<Swords size={27}/>}</span><span className="cv-world-level">{chapter.levelLabel}</span></div><div className="p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-lg font-extrabold text-white group-hover:text-cyan-200">{chapter.worldName}</h3><p className="mt-1 text-xs leading-5 text-slate-400">{chapter.tagline}</p></div><ArrowRight className="mt-1 shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-cyan-300" size={18}/></div><div className="mt-4 flex items-center justify-between text-[11px] font-bold text-slate-500"><span>{done}/{chapter.lessons.length} MISSIONS</span><span>{Math.round(done/Math.max(1,chapter.lessons.length)*100)}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{width:`${done/Math.max(1,chapter.lessons.length)*100}%`}}/></div></div></button>;
          })}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-5 sm:px-8"><div className="cv-language-panel"><div><p className="cv-eyebrow">YOUR TOOLKIT</p><h2 className="cv-section-title">Choose your coding language</h2><p className="mt-2 text-sm text-slate-400">Your selected language powers the campaign missions and coding arena.</p></div><div className="flex flex-wrap gap-2">{Object.values(CAMPAIGN_LANGUAGES).map((item) => <button key={item.id} onClick={() => {playPopSound();setSelectedLanguage(item.id);}} className={`cv-language-chip ${selectedLanguage===item.id?'active':''}`}>{item.name}</button>)}<button onClick={() => setSetupModalOpen(true)} className="cv-language-chip"><Settings2 size={14}/> More settings</button></div></div></section>
    </div>
  );
}
