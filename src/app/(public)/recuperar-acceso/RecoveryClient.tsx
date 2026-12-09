'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { requestPasswordReset, resetCustomerPassword } from '@/lib/customer-auth';

function Form() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (token) {
        const res = await resetCustomerPassword(token, password);
        setMessage(res.message);
      } else {
        const res = await requestPasswordReset(email);
        setMessage(res.message);
      }
    } catch (err: any) {
      setError(err?.message || 'No pudimos procesar tu solicitud.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-px flex min-h-[70vh] items-center justify-center py-16">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-line bg-paper p-8 shadow-soft">
        <p className="section-label">NUTRIFIT</p>
        <h1 className="mt-2 font-display text-2xl uppercase tracking-wide">
          {token ? 'Nueva contraseña' : 'Recuperar acceso'}
        </h1>
        <p className="mt-2 text-sm text-sport-textMuted">
          {token
            ? 'Elige una contraseña nueva de al menos 8 caracteres.'
            : 'Te enviaremos un enlace de un solo uso para recuperar tu acceso.'}
        </p>
        {!token ? (
          <div className="mt-6">
            <label htmlFor="email" className="ds-label">Correo electrónico</label>
            <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
        ) : (
          <div className="mt-6">
            <label htmlFor="password" className="ds-label">Nueva contraseña</label>
            <input id="password" type="password" autoComplete="new-password" minLength={8} className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        )}
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-red-500">{error}</p>}
        {message && <p role="status" className="mt-3 text-xs font-semibold text-sport-greenText">{message}</p>}
        <button type="submit" disabled={loading} className="btn-accent mt-6 w-full">
          {loading ? 'Enviando…' : token ? 'Guardar contraseña' : 'Enviar enlace'}
        </button>
        <p className="mt-4 text-center text-xs text-sport-textMuted">
          <Link href="/iniciar-sesion" className="font-bold text-sport-greenText underline">Volver a iniciar sesión</Link>
        </p>
      </form>
    </div>
  );
}

export default function RecoveryClient() {
  return (
    <Suspense fallback={null}>
      <Form />
    </Suspense>
  );
}
