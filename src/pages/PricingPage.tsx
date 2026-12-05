import { CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

export function PricingPage() {
  const { user, trialInfo, navigate, subscribePlan } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expMonth, setExpMonth] = useState('12');
  const [expYear, setExpYear] = useState('2028');
  const [billingEmail, setBillingEmail] = useState(user?.email || '');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email && !billingEmail) {
      setBillingEmail(user.email);
    }
  }, [user, billingEmail]);

  const planPriceLabel = selectedPlan === 'yearly' ? '$149.00 / year' : '$19.00 / month';
  const renewalSummary =
    selectedPlan === 'yearly'
      ? 'Renews automatically at $149.00 per year unless canceled before your renewal date.'
      : 'Renews automatically at $19.00 per month unless canceled before your next billing date.';

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/signup');
      return;
    }
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 13 || digits.length > 19) {
      setError('Please enter a valid 13–19 digit card number.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please confirm the subscription renewal terms before completing checkout.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await subscribePlan({
        plan: selectedPlan,
        cardNumber,
        expMonth: Number(expMonth),
        expYear: Number(expYear),
        billingEmail: billingEmail || user.email,
      });
      setMessage(
        `Subscription activated (${selectedPlan === 'yearly' ? 'Pro Yearly' : 'Pro Monthly'}). Full access is live!`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Subscription could not be processed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-xs font-semibold text-cyan-300">
          3-Day Free Trial · Transparent Pricing · Cancel Anytime
        </p>
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Unlock Every Coding World & AI Mentor Power
        </h1>
        <p className="text-sm text-slate-300">
          Start with a 3-day free trial and explore starter lessons free forever. Choose Monthly or Yearly when you are ready to continue full-stack training.
        </p>
        {user && (
          <div className="inline-block rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-xs font-medium text-cyan-200 tabular-nums">
            Current Status: {trialInfo.label}
          </div>
        )}
      </div>

      {/* Plans Comparison */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Free Explorer */}
        <div className="glass-panel rounded-2xl p-7 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">For curious newcomers</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">Free Explorer</h2>
            <div className="mt-4 font-display text-3xl font-bold text-white tabular-nums">
              $0
            </div>
            <p className="mt-1 text-xs text-slate-400">Free starter access + 3-day full trial on signup</p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>HTML Citadel Lessons 1 & 2 + CSS Intro</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>Live HTML/CSS/JS Playground</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>Story Mode World 1 Mission</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => navigate(user ? '/lesson/html-101' : '/signup')}
            className="mt-8 w-full rounded-xl border border-slate-700 py-2.5 text-xs font-semibold text-white hover:border-cyan-400/50 cursor-pointer"
          >
            {user ? 'Explore Free Lessons' : 'Start 3-Day Free Trial'}
          </button>
        </div>

        {/* Monthly Pro */}
        <div
          className={`glass-panel rounded-2xl p-7 flex flex-col justify-between ${
            selectedPlan === 'monthly' ? 'border-cyan-400' : ''
          }`}
        >
          <div>
            <p className="text-xs font-medium text-cyan-300">Flexible month-to-month</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">Pro Monthly</h2>
            <div className="mt-4 font-display text-3xl font-bold text-white tabular-nums">
              $19 <span className="text-sm font-normal text-slate-400">/ month</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">Billed monthly · Cancel anytime in Settings</p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>All 5 Chapters (HTML to Full-Stack)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>All 5 Story Worlds & Boss Battles</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>Unlimited AI Mentor Code Reviews</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>Badges, Quests & Full-Stack Capstones</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setSelectedPlan('monthly')}
            className={`mt-8 w-full rounded-xl py-2.5 text-xs font-semibold cursor-pointer ${
              selectedPlan === 'monthly'
                ? 'bg-cyan-500 text-slate-950'
                : 'border border-slate-700 text-white hover:border-cyan-400'
            }`}
          >
            {selectedPlan === 'monthly' ? 'Selected: Monthly ($19/mo)' : 'Select Monthly Plan'}
          </button>
        </div>

        {/* Yearly Pro */}
        <div
          className={`glass-panel rounded-2xl p-7 flex flex-col justify-between ${
            selectedPlan === 'yearly' ? 'border-violet-400' : ''
          }`}
        >
          <div>
            <p className="text-xs font-medium text-violet-300">Best value · Save 35% annually</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">Pro Yearly</h2>
            <div className="mt-4 font-display text-3xl font-bold text-white tabular-nums">
              $149 <span className="text-sm font-normal text-slate-400">/ year</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">Equivalent to $12.42/mo · Billed annually</p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <span>Everything in Pro Monthly</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <span>Priority Full-Stack Capstone Challenges</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <span>Save $79/yr compared to monthly billing</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                <span>1-click cancellation & instant reactivation</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setSelectedPlan('yearly')}
            className={`mt-8 w-full rounded-xl py-2.5 text-xs font-semibold cursor-pointer ${
              selectedPlan === 'yearly'
                ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                : 'border border-slate-700 text-white hover:border-violet-400'
            }`}
          >
            {selectedPlan === 'yearly' ? 'Selected: Yearly ($149/yr)' : 'Select Yearly Plan'}
          </button>
        </div>
      </div>

      {/* Checkout & Pre-Payment Disclosure Box */}
      <form
        onSubmit={handleSubscribe}
        className="glass-panel mx-auto max-w-3xl rounded-3xl p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Upgrade & Billing Details
              </h2>
              <p className="text-xs text-slate-400">
                Selected Plan: {selectedPlan === 'yearly' ? 'Pro Yearly' : 'Pro Monthly'} ({planPriceLabel})
              </p>
            </div>
          </div>
          {user && (
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="text-xs font-medium text-cyan-300 hover:underline cursor-pointer"
            >
              Manage Existing Subscription →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="bill-email" className="block text-xs font-medium text-purple-100/85">
              Billing Email
            </label>
            <input
              id="bill-email"
              type="email"
              required
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="card-num" className="block text-xs font-medium text-purple-100/85">
              Card Number (Test Mode)
            </label>
            <input
              id="card-num"
              type="text"
              required
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-4 py-2.5 font-mono text-sm text-white focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="exp-mo" className="block text-xs font-medium text-purple-100/85">
                Exp Month
              </label>
              <input
                id="exp-mo"
                type="number"
                min={1}
                max={12}
                required
                value={expMonth}
                onChange={(e) => setExpMonth(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-3 py-2.5 font-mono text-sm text-white focus:border-[#00D4FF] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="exp-yr" className="block text-xs font-medium text-purple-100/85">
                Exp Year
              </label>
              <input
                id="exp-yr"
                type="number"
                min={2026}
                max={2035}
                required
                value={expYear}
                onChange={(e) => setExpYear(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-purple-300/30 bg-[#1B143B] px-3 py-2.5 font-mono text-sm text-white focus:border-[#00D4FF] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Mandatory Pre-Payment Renewal Terms Disclosure */}
        <div className="rounded-xl border border-purple-300/20 bg-[#150E33]/90 p-4 space-y-3">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-purple-100/85">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4FF]" />
            <div>
              <strong className="text-white">Renewal & Cancellation Terms:</strong> By subscribing to{' '}
              <span className="text-white">{planPriceLabel}</span>, you authorize recurring charges starting immediately (or after any active trial credit). {renewalSummary} You may cancel with one click anytime in Settings; your access continues through the end of the paid period with no extra fees.
            </div>
          </div>
          <label className="flex items-center gap-2.5 text-xs text-purple-100 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="h-4 w-4 rounded border-purple-300/40 bg-[#1B143B] text-[#00D4FF]"
            />
            <span>I acknowledge the price ({planPriceLabel}) and automatic renewal terms.</span>
          </label>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 py-3 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? 'Activating Plan...'
            : user
              ? `Confirm & Subscribe (${planPriceLabel})`
              : 'Create Account to Subscribe'}
        </button>
      </form>
    </div>
  );
}
