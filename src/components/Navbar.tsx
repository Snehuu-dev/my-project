import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { playPopSound } from '../utils/gameSound.ts';

export function Navbar() {
  const { route, navigate, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryLinks = [
    { label: 'Adventure', path: '/paths' },
    { label: 'Worlds', path: '/courses' },
    { label: 'Code Lab', path: '/practice' },
    { label: 'Challenges', path: '/challenges' },
  ];

  const drawerLinks = [
    { label: 'Campaign Hub', path: '/' },
    { label: 'Explore Worlds', path: '/courses' },
    { label: 'Adventure Map', path: '/paths' },
    { label: '9-Language Code Lab', path: '/practice' },
    { label: 'Boss Arena (Story Mode)', path: '/story' },
    { label: 'Live Web Playground', path: '/playground' },
    { label: 'Coding Challenges', path: '/challenges' },
    { label: 'Badge Vault', path: '/achievements' },
    { label: 'Sriper AI Mentor', path: '/mentor' },
    ...(user
      ? [
          { label: 'Player Command Center', path: '/dashboard' },
          { label: 'Explorer Profile', path: '/profile' },
          { label: 'Game Settings', path: '/settings' },
        ]
      : [
          { label: 'Log In', path: '/login' },
          { label: 'Create Explorer', path: '/signup' },
        ]),
  ];

  const handleNav = (path: string) => {
    playPopSound();
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-purple-300/20 bg-[#0D0920]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="font-display text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
        >
          Code<span className="bg-gradient-to-r from-[#00D4FF] via-[#C4B5FD] to-[#DDD6FE] bg-clip-text text-transparent">Verse</span>
        </button>

        {/* Zone 2: 5 concise single-line primary navigation links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
          {primaryLinks.map((item) => {
            const isActive =
              route === item.path ||
              (item.path === '/courses' && route.startsWith('/courses')) ||
              (item.path === '/practice' && route.startsWith('/practice'));
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 border-b-2 ${
                  isActive
                    ? 'border-[#00D4FF] text-white'
                    : 'border-transparent text-purple-100/80 hover:text-white hover:border-purple-300/45'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(user ? '/dashboard' : '/lesson/intro-001')}
            className="arcade-btn-primary inline-flex items-center justify-center rounded-xl px-5 py-2 text-sm font-bold text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {user ? `Lv.${Math.floor(user.xp / 250) + 1} · Continue` : 'Play now'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-purple-300/30 bg-[#1D1542]/90 p-2 text-purple-100 hover:border-[#00D4FF]/60 hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-purple-300/20 bg-[#140E30]/95 backdrop-blur-xl px-6 py-4">
          <div className="grid grid-cols-2 gap-2">
            {drawerLinks.map((item) => {
              const active =
                route === item.path ||
                (item.path === '/courses' && route.startsWith('/courses')) ||
                (item.path === '/practice' && route.startsWith('/practice'));
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/35'
                      : 'text-purple-100/80 hover:bg-purple-900/50 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
