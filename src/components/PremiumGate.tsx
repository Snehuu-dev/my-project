import { Lock } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

export function PremiumGate({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  const { user, trialInfo, navigate, loginDemo } = useApp();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await loginDemo();
    } catch {
      navigate('/login');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="glass-panel mx-auto max-w-2xl rounded-2xl p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#C4B5FD]/40 bg-[#C4B5FD]/15 text-[#DDD6FE]">
        <Lock className="h-6 w-6" />
      </div>
      <h2 className="mt-5 font-display text-2xl font-bold text-white">
        {trialInfo.isExpired ? 'Your 3-Day Free Trial Has Ended' : title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-purple-100/80">
        {description ||
          (trialInfo.isExpired
            ? 'Subscribe to a Monthly ($19/mo) or Yearly ($149/yr) plan to unlock all Chapters, Story Bosses, and unlimited Sriper AI Mentor reviews. Your free lessons and saved progress remain accessible.'
            : 'Start your 3-day free trial to unlock all coding stages, Story Mode boss battles, advanced challenges, and adaptive Sriper AI Mentor feedback.')}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {!user ? (
          <>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="rounded-lg bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#00D4FF] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Start 3-Day Free Trial
            </button>
            <button
              type="button"
              disabled={demoLoading}
              onClick={handleDemo}
              className="rounded-lg border border-purple-300/30 bg-[#1B143B] px-5 py-2.5 text-sm font-medium text-purple-100 hover:border-[#00D4FF]/60 disabled:opacity-50 cursor-pointer"
            >
              {demoLoading ? 'Launching...' : 'Explore Demo Account'}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/pricing')}
            className="rounded-lg bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#00D4FF] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            View Plans & Subscribe
          </button>
        )}
      </div>

      <p className="mt-5 text-xs text-purple-200/70">
        Monthly $19/mo or Yearly $149/yr · Clear renewal terms before billing · Cancel anytime
      </p>
    </div>
  );
}
