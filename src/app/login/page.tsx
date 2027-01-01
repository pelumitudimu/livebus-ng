'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ShieldCheck, AlertTriangle } from 'lucide-react';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase Authentication is not configured in this environment.');
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === 'signin') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) setError(err.message);
        else {
          router.push('/dashboard');
          router.refresh();
        }
      } else {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (err) setError(err.message);
        else setMessage('Account created. Check your email to confirm your address before signing in.');
      }
    } catch {
      setError('Authentication request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="space-y-2 text-center">
        <div className="w-11 h-11 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center mx-auto">
          <ShieldCheck className="w-5 h-5 text-[#EA580C]" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0B1F3A]">
          {mode === 'signin' ? 'Sign in to LiveBus NG' : 'Create a LiveBus NG Account'}
        </h1>
        <p className="text-sm text-slate-600">
          Access your Transport Wallet, saved routes, and operator or admin portals.
        </p>
      </div>

      {!configured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Supabase Auth not configured:</strong> Set <code className="font-mono bg-white px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="font-mono bg-white px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in your environment to enable live sign-in.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`py-2 rounded-md cursor-pointer ${mode === 'signin' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`py-2 rounded-md cursor-pointer ${mode === 'signup' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'}`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">{error}</div>
        )}
        {message && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">{message}</div>
        )}

        {mode === 'signup' && (
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Full Name</span>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Adebayo Ogunleye"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
        )}

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Email Address</span>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.ng"
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </label>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1">Password</span>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </label>

        <button
          type="submit"
          disabled={loading || !configured}
          className="w-full rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 text-white font-semibold text-sm py-2.5 cursor-pointer"
        >
          {loading ? 'Please wait…' : mode === 'signin' ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500">
        Commuters can browse routes, maps, and submit reports without signing in.{' '}
        <Link href="/routes" className="text-[#EA580C] font-semibold hover:underline">
          Find a Route →
        </Link>
      </p>
    </div>
  );
}
