'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { resendVerification, verifyCustomerEmail } from '@/lib/customer-auth';

function Form() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get('token') || '';
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!token) {
      setState('error');
      setMessage('Falta el token de verificación. Revisa el enlace que enviamos a tu correo.');
      return;
    }
    verifyCustomerEmail(token)
      .then((res) => {
        setState('ok');
        setMessage(res.message);
      })
      .catch((err: any) => {
        setState('error');
        setMessage(err?.message || 'El enlace es inválido o venció.');
      });
  }, [token]);

  const resend = async () => {
    try {
      const res = await resendVerification(email);
      setMessage(res.message || 'Si la cuenta existe, enviamos un nuevo enlace.');
    } catch (err: any) {
      setMessage(err?.message || 'No se pudo reenviar el enlace.');
    }
  };

  return (
    <div className="container-px flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border border-line bg-paper p-8 shadow-soft">
        <p className="section-label">NUTRIFIT</p>
        <h1 className="mt-2 font-display text-2xl uppercase tracking-wide">Verificar correo</h1>
        <p role={state === 'error' ? 'alert' : 'status'} aria-live="polite" className="mt-4 text-sm text-sport-textMuted">{message || 'Verificando tu correo…'}</p>
        {state === 'ok' && (
          <button type="button" onClick={() => router.push('/iniciar-sesion')} className="btn-accent mt-6 w-full">
            Ir a iniciar sesión
          </button>
        )}
        {state === 'error' && (
          <div className="mt-6 space-y-3">
            <label htmlFor="email" className="ds-label">Reenviar enlace a tu correo</label>
            <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.cl" />
            <button type="button" onClick={resend} disabled={!email} className="btn-outline w-full">Reenviar enlace</button>
            <p className="text-center text-xs text-sport-textMuted">
              <Link href="/registro" className="font-bold text-sport-greenText underline">Crear cuenta</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyClient() {
  return (
    <Suspense fallback={null}>
      <Form />
    </Suspense>
  );
}
