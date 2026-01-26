'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (data.success) {
        const redirect = searchParams.get('redirect') || '/';
        router.push(redirect);
        router.refresh();
      } else {
        setError('Invalid password');
      }
    } catch (err) {
      setError('Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-navy-deep mb-2">
          Access Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg focus:border-crimson focus:ring-2 focus:ring-crimson/20 outline-none transition-colors font-mono text-lg"
          placeholder="Enter password"
          required
          disabled={isLoading}
        />
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-crimson text-crimson px-4 py-3 rounded-lg text-sm font-semibold">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-crimson hover:bg-crimson-dark text-white font-bold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed btn-primary text-lg"
      >
        {isLoading ? 'Authenticating...' : 'Access Dashboard'}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, var(--navy-deep) 0%, var(--navy-medium) 100%)' }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-2xl p-8 border-2 border-slate-200">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-crimson rounded-full mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-3xl font-display font-bold text-navy-deep mb-2">
              Operations Center
            </h1>
            <p className="text-slate-600 font-medium">
              ClassActionNews.com
            </p>
          </div>

          {/* Login Form */}
          <Suspense fallback={
            <div className="text-center py-12">
              <div className="inline-block animate-pulse-subtle">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
            </div>
          }>
            <LoginForm />
          </Suspense>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-slate-200 text-center">
            <p className="text-xs text-slate-500 font-mono">
              Internal Use Only • Authorized Access Required
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
