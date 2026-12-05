import { useApp } from '../context/AppContext.tsx';

export function Footer() {
  const { navigate, user } = useApp();

  const columns = [
    {
      heading: 'Adventure Modes',
      links: [
        { label: '2D Winding Level Map', path: '/paths' },
        { label: 'Coding Worlds', path: '/courses' },
        { label: 'Boss Arena (Story Mode)', path: '/story' },
        { label: 'Challenges Arena', path: '/challenges' },
      ],
    },
    {
      heading: 'Code Labs & AI',
      links: [
        { label: '9-Language Code Labs', path: '/practice' },
        { label: 'Live Web Playground', path: '/playground' },
        { label: 'Sriper AI Mentor', path: '/mentor' },
        { label: 'Badge Vault', path: '/achievements' },
      ],
    },
    {
      heading: 'Explorer Account',
      links: [
        { label: 'Player Command Center', path: '/dashboard' },
        ...(user
          ? [
              { label: 'Explorer Profile', path: '/profile' },
              { label: 'Game Settings', path: '/settings' },
            ]
          : [
              { label: 'Log In', path: '/login' },
              { label: 'Create Explorer', path: '/signup' },
            ]),
      ],
    },
  ];

  return (
    <footer className="border-t border-purple-300/20 bg-[#100B24]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-display text-xl font-bold tracking-tight text-white cursor-pointer"
            >
              Code<span className="bg-gradient-to-r from-[#00D4FF] to-[#C084FC] bg-clip-text text-transparent">Verse</span>
            </button>
            <p className="mt-3 text-sm leading-relaxed text-purple-200/70">
              Play through 20+ coding levels, collect golden stars, battle syntax bosses, and build job-ready developer skills with Sriper AI.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.heading}>
              <h3 className="text-sm font-semibold text-purple-100">{col.heading}</h3>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.path}>
                    <button
                      type="button"
                      onClick={() => navigate(link.path)}
                      className="text-sm text-purple-200/70 transition-colors hover:text-[#00D4FF] cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-purple-400/15 pt-6 text-xs text-purple-300/60 sm:flex-row sm:items-center">
          <p>CodeVerse Interactive Coding Adventure</p>
          <p>All levels, language labs, and boss battles unlocked for free play</p>
        </div>
      </div>
    </footer>
  );
}
