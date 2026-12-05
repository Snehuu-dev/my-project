import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { SkillLevel } from '../types/index.ts';

const SKILL_LEVELS: SkillLevel[] = [
  'Absolute Beginner',
  'Web Designer',
  'JavaScript Explorer',
  'Developer',
  'Advanced Developer',
];

export function SignupPage() {
  const { signup, navigate } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('Absolute Beginner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signup({ name, email, password, skillLevel });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <div className="glass-panel rounded-3xl p-8 space-y-6">
        <div>
          <p className="text-xs font-medium text-cyan-300">
            3-Day Free Trial Included · No Card Required
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-white">
            Create Your Explorer Account
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Unlock all 5 coding worlds, Story Mode boss battles, and AI mentor guidance for 3 full days.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="signup-name" className="block text-xs font-medium text-purple-100/85">
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Maya Lin"
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-xs font-medium text-purple-100/85">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya@example.com"
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="signup-pass" className="block text-xs font-medium text-purple-100/85">
              Password (6+ characters)
            </label>
            <input
              id="signup-pass"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a secure password"
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="signup-level" className="block text-xs font-medium text-purple-100/85">
              Starting Experience Level
            </label>
            <select
              id="signup-level"
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            >
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#00D4FF] py-3 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Creating Account...' : 'Create Account & Start Trial'}
          </button>
        </form>

        <p className="border-t border-purple-300/20 pt-4 text-center text-xs text-purple-200/75">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="font-semibold text-[#00D4FF] hover:underline cursor-pointer"
          >
            Log In
          </button>
        </p>
      </div>
    </div>
  );
}
