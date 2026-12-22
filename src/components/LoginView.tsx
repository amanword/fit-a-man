import React, { useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Eye,
  EyeOff,
  Flame,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { GoalType } from '../types';
import { GOAL_META } from '../utils/storage';

export interface AuthUser {
  name: string;
  email: string;
  goal?: GoalType;
}

interface StoredAccount {
  name: string;
  email: string;
  password: string;
}

const ACCOUNTS_KEY = 'fitaman_accounts_v1';

const DEMO_ACCOUNT: StoredAccount = {
  name: 'Alex',
  email: 'alex@fitaman.app',
  password: 'fitaman123',
};

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [DEMO_ACCOUNT];
    const parsed = JSON.parse(raw) as StoredAccount[];
    return parsed.length > 0 ? parsed : [DEMO_ACCOUNT];
  } catch {
    return [DEMO_ACCOUNT];
  }
}

function saveAccounts(accounts: StoredAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

interface LoginViewProps {
  onAuthenticated: (user: AuthUser) => void;
}

const HIGHLIGHTS = [
  { icon: Flame, label: 'Daily calorie & macro targets' },
  { icon: Droplets, label: 'Water intake tracking' },
  { icon: UtensilsCrossed, label: 'Goal-based meals & prep recipes' },
  { icon: Dumbbell, label: 'Guided gym workout splits' },
  { icon: Camera, label: 'Gym machine photo identifier' },
];

export const LoginView: React.FC<LoginViewProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [goal, setGoal] = useState<GoalType>('maintain');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError(null);
  };

  const handleUseDemo = () => {
    setMode('login');
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const accounts = loadAccounts();

    if (mode === 'login') {
      const existing = accounts.find(
        (acc) => acc.email.toLowerCase() === normalizedEmail
      );
      if (!existing) {
        setError('No account found with that email. Try signing up or using the demo account.');
        return;
      }
      if (existing.password !== password) {
        setError('Incorrect password. Please try again.');
        return;
      }
      if (!rememberMe) {
        // Still sign in for current session
        sessionStorage.setItem('fitaman_session_only', '1');
      } else {
        sessionStorage.removeItem('fitaman_session_only');
      }
      onAuthenticated({ name: existing.name, email: existing.email });
      return;
    }

    // Sign up mode
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
      setError('An account with this email already exists. Please sign in.');
      return;
    }

    const newAccount: StoredAccount = {
      name: name.trim(),
      email: normalizedEmail,
      password,
    };
    saveAccounts([...accounts, newAccount]);
    sessionStorage.removeItem('fitaman_session_only');
    onAuthenticated({ name: newAccount.name, email: newAccount.email, goal });
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-stone-200/80 shadow-xl shadow-stone-900/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-fade-in-up">
        {/* Left Branded Panel */}
        <div className="lg:col-span-6 bg-gradient-to-br from-stone-950 via-stone-900 to-emerald-950 text-white p-8 sm:p-10 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-stone-950 font-display font-bold text-lg shadow-lg shadow-emerald-500/20">
                FA
              </div>
              <div>
                <div className="font-display font-bold text-xl tracking-tight leading-none">
                  Fit-A-Man
                </div>
                <div className="text-xs text-emerald-300/90 mt-1">
                  Your Daily Fitness Companion
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
                Train smarter. Eat better. Track everything.
              </h1>
              <p className="text-sm text-stone-300 leading-relaxed max-w-md">
                Sign in to unlock your personalized calorie and water tracker, goal-based meal prep recipes, gym workout splits, and machine photo identifier.
              </p>
            </div>

            <ul className="space-y-3 pt-2">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 text-sm text-stone-200">
                  <span className="w-8 h-8 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-emerald-300 shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-stone-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Demo login & local storage only — no external account required.</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-stone-100">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Create Account
              </button>
            </div>

            <div>
              <h2 className="font-display font-bold text-2xl text-stone-900">
                {mode === 'login' ? 'Welcome back' : 'Start your journey'}
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                {mode === 'login'
                  ? 'Enter your credentials to access your dashboard.'
                  : 'Create your free local profile to get personalized targets.'}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Jordan Rivera"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                      Primary Fitness Goal
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['loss', 'maintain', 'gain'] as GoalType[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGoal(g)}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            goal === g
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          {GOAL_META[g].label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {mode === 'login' && (
                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 text-stone-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    Keep me signed in
                  </label>
                  <button
                    type="button"
                    onClick={handleUseDemo}
                    className="font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    Use demo account
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-stone-900 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer"
              >
                {mode === 'login' ? 'Sign In to Fit-A-Man' : 'Create Account & Continue'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Demo Account Box */}
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-4 flex items-center justify-between gap-3">
              <div className="text-xs text-emerald-950 space-y-0.5 min-w-0">
                <div className="font-semibold flex items-center gap-1.5 text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Quick Demo Credentials
                </div>
                <div className="text-[11px] text-emerald-900/80 truncate">
                  {DEMO_ACCOUNT.email} &nbsp;•&nbsp; {DEMO_ACCOUNT.password}
                </div>
              </div>
              <button
                type="button"
                onClick={handleUseDemo}
                className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                Auto-fill
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
