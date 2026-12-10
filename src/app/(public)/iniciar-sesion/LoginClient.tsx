'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

function Form() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useCustomerAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const next = params.get('next');
  // `/\evil.com` también empieza con "/" pero el navegador lo normaliza a
  // "https://evil.com". Validar con URL y exigir el mismo origen.
  const destination = (() => {
    if (!next || !next.startsWith('/')) return '/mi-cuenta';
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://nutrifitsuplementos.cl';
    try {
      const url = new URL(next, origin);
      if (url.origin !== origin) return '/mi-cuenta';
      return `${url.pathname}${url.search}${url.hash}`;
    } catch {
      return '/mi-cuenta';
    }
  })();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      router.push(destination);
    } catch (err: any) {
      setError(err?.message || 'No pudimos iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-px flex min-h-[70vh] items-center justify-center py-16">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-line bg-paper p-8 shadow-soft">
        <p className="section-label">NUTRIFIT</p>
        <h1 className="mt-2 font-display text-2xl uppercase tracking-wide">Mi cuenta</h1>
        <p className="mt-2 text-sm text-sport-textMuted">Ingresa con tu correo y contraseña.</p>
        <div className="mt-6 space-y-3">
          <div>
            <label htmlFor="email" className="ds-label">Correo electrónico</label>
            <input id="email" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="password" className="ds-label">Contraseña</label>
            <input id="password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="btn-accent mt-6 w-full">
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
        <div className="mt-4 flex flex-col gap-1 text-center text-xs text-sport-textMuted">
          <Link href="/recuperar-acceso" className="font-bold text-sport-greenText underline">Olvidé mi contraseña</Link>
          <Link href="/registro" className="font-bold text-sport-greenText underline">Crear una cuenta</Link>
        </div>
      </form>
    </div>
  );
}

export default function LoginClient() {
  return (
    <Suspense fallback={null}>
      <Form />
    </Suspense>
  );
}
