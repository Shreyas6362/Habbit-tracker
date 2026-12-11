import React, { useState } from 'react';
import {
  CheckCircle2,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { BlackGrid3DBackground } from './three/BlackGrid3DBackground';
import { ReactBitsButton } from './reactbits/ReactBitsButton';
import { ShinyText } from './reactbits/ShinyText';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => { ok: boolean; error?: string };
  onSignup: (
    name: string,
    email: string,
    password: string,
  ) => { ok: boolean; error?: string };
  onDemoLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  onSignup,
  onDemoLogin,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result =
      mode === 'login'
        ? onLogin(email, password)
        : onSignup(name, email, password);

    if (!result.ok && result.error) {
      setError(result.error);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#05060a] px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-white">
      {/* Black 3D Grid WebGL Background */}
      <BlackGrid3DBackground />

      <div className="relative z-10 w-full max-w-md">
        {/* Brand Badge */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-lg backdrop-blur-md">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            <ShinyText
              text="Cadence"
              variant="light"
              className="font-display"
            />
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Daily checkpoints, weekly consistency analytics &amp; monthly PDF reflection.
          </p>
        </div>

        {/* Glassmorphic Login Card over Black 3D Grid */}
        <div className="rounded-3xl border border-white/12 bg-slate-950/75 p-6 shadow-2xl backdrop-blur-xl sm:p-7">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-black/50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                mode === 'login'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                mode === 'signup'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full rounded-xl border border-white/12 bg-white/5 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-indigo-400 focus:bg-white/10 focus:ring-2 focus:ring-indigo-500/25"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-white/12 bg-white/5 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-indigo-400 focus:bg-white/10 focus:ring-2 focus:ring-indigo-500/25"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full rounded-xl border border-white/12 bg-white/5 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-indigo-400 focus:bg-white/10 focus:ring-2 focus:ring-indigo-500/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300">
                {error}
              </div>
            )}

            <ReactBitsButton
              type="submit"
              variant="star"
              fullWidth
              size="lg"
              sparkColor="#818cf8"
            >
              <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Habit Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </ReactBitsButton>
          </form>

          {/* Divider + Quick Demo Access */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              or instant preview
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <ReactBitsButton
            variant="secondary"
            fullWidth
            onClick={onDemoLogin}
            sparkColor="#10b981"
            className="!border-white/15 !bg-white/10 !text-white hover:!bg-white/15"
          >
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span>Continue with Demo Account</span>
          </ReactBitsButton>

          <p className="mt-3 text-center font-mono text-[11px] text-slate-500">
            Demo credentials: alex@cadence.app / demo1234
          </p>
        </div>
      </div>
    </div>
  );
};
