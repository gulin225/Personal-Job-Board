'use client';

import { FormEvent, Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LockKeyhole } from 'lucide-react';

function LoginForm() {
  const searchParams = useSearchParams();
  const [secret, setSecret] = useState('');
  const [error, setError] = useState(searchParams.get('configuration') === 'missing'
    ? 'ADMIN_SECRET must be configured before this production deployment can be used.'
    : '');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to sign in');
      const destination = searchParams.get('from');
      window.location.assign(destination?.startsWith('/') && !destination.startsWith('//') ? destination : '/');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl border border-border bg-card p-8 shadow-xl">
      <LockKeyhole className="mb-4 h-8 w-8 text-blue-500" aria-hidden="true" />
      <h1 className="text-2xl font-bold">Personal board sign-in</h1>
      <p className="mt-2 text-sm text-muted-foreground">Enter the private dashboard passphrase configured as ADMIN_SECRET.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="admin-secret" className="mb-1 block text-sm font-medium">Passphrase</label>
          <input
            id="admin-secret"
            type="password"
            autoComplete="current-password"
            required
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        {error && <p role="alert" className="text-sm text-rose-500">{error}</p>}
        <button disabled={submitting} className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-16 max-w-md p-8 text-sm text-muted-foreground">Loading sign-in…</div>}>
      <LoginForm />
    </Suspense>
  );
}
