import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

export function LoginPage() {
  const { login, loginDemo, navigate } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log in.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    setError(null);
    try {
      await loginDemo();
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="glass-panel rounded-3xl p-8 space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Welcome Back</h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Log in to resume your coding worlds, XP streak, and saved projects.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-purple-100/85">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="explorer@codeverse.dev"
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-pass" className="block text-xs font-medium text-purple-100/85">
              Password
            </label>
            <input
              id="login-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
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
            {loading ? 'Signing In...' : 'Log In'}
          </button>
        </form>

        <div className="border-t border-purple-300/20 pt-5 space-y-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleDemo}
            className="w-full rounded-xl border border-[#00D4FF]/45 bg-[#00D4FF]/10 py-2.5 text-xs font-semibold text-[#7CEBFF] hover:bg-[#00D4FF]/20 cursor-pointer"
          >
            Instant Demo Explorer (Alex Rivera)
          </button>
          <p className="text-center text-xs text-purple-200/75">
            New to CodeVerse?{' '}
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="font-semibold text-[#00D4FF] hover:underline cursor-pointer"
            >
              Start 3-day free trial
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
