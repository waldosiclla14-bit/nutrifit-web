'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { registerCustomer, validateReferralCode } from '@/lib/customer-auth';

export default function RegisterClient() {
  const params = useSearchParams();
  const refParam = params.get('ref') || '';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState(refParam.toUpperCase());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [devToken, setDevToken] = useState('');
  const [referralHint, setReferralHint] = useState('');
  const [referralInvalid, setReferralInvalid] = useState(false);

  useEffect(() => {
    const initial = refParam.toUpperCase();
    if (!initial) return;
    validateReferralCode(initial)
      .then(() => {
        setReferralHint('¡Invitación aplicada! Ambos reciben $1.000 cuando recibas tu pedido.');
        setReferralInvalid(false);
      })
      .catch(() => {
        setReferralHint('Ese código de referido no es válido. Puedes continuar sin él.');
        setReferralInvalid(true);
      });
  }, [refParam]);

  const checkReferral = async () => {
    const code = referralCode.trim();
    setReferralHint('');
    setReferralInvalid(false);
    if (!code) return;
    try {
      const res = await validateReferralCode(code);
      setReferralHint(`¡Invitación de ${res.referrerName} aplicada! Ambos reciben $1.000 al recibir tu pedido.`);
    } catch {
      setReferralHint('Ese código de referido no es válido. Puedes continuar sin él.');
      setReferralInvalid(true);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setLoading(true);
    try {
      const res = await registerCustomer({ name, email, password, phone, referralCode });
      setDone(true);
      setDevToken(res.devVerificationToken || '');
    } catch (err: any) {
      setError(err?.message || 'No pudimos crear tu cuenta. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-px flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border border-line bg-paper p-8 shadow-soft">
        <p className="section-label">NUTRIFIT</p>
        <h1 className="mt-2 font-display text-2xl uppercase tracking-wide">Crea tu cuenta</h1>
        <p className="mt-2 text-sm text-sport-textMuted">
          Gana $1.000 de saldo NutriFit por cada compra pagada y entregada. Revisa las{' '}
          <Link href="/programa" className="font-bold text-sport-greenText underline">
            condiciones del programa
          </Link>
          .
        </p>

        {done ? (
          <div role="status" className="mt-6 rounded-2xl border border-sport-border bg-sport-surface p-4 text-sm">
            <p className="font-bold text-sport-greenText">¡Cuenta creada!</p>
            <p className="mt-2">
              Revisa tu correo para confirmarlo. Los beneficios y los referidos se activan después
              de la verificación.
            </p>
            {devToken && (
              <p className="mt-3 break-all text-xs text-sport-textMuted">
                Desarrollo: {devToken}
              </p>
            )}
            <Link href="/verificar-correo" className="btn-outline mt-4 inline-block">
              Ya verifiqué mi correo
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            <div>
              <label htmlFor="name" className="ds-label">Nombre completo</label>
              <input id="name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="email" className="ds-label">Correo electrónico</label>
              <input id="email" type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="phone" className="ds-label">Teléfono (opcional)</label>
              <input id="phone" type="tel" className="input" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label htmlFor="password" className="ds-label">Contraseña (mínimo 8 caracteres)</label>
              <input id="password" type="password" className="input" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
            </div>
            <div>
              <label htmlFor="referralCode" className="ds-label">Código de referido (opcional)</label>
              <input id="referralCode" className="input uppercase" placeholder="NF-XXXXXXXXXXXXXXXX" value={referralCode} onChange={(e) => setReferralCode(e.target.value.toUpperCase())} onBlur={checkReferral} aria-describedby="referral-help" />
              {referralHint && (
                <p id="referral-help" role={referralInvalid ? 'alert' : 'status'} className={`mt-2 text-xs font-semibold ${referralInvalid ? 'text-red-500' : 'text-sport-greenText'}`}>
                  {referralHint}
                </p>
              )}
            </div>
            {error && <p role="alert" className="text-xs font-semibold text-red-500">{error}</p>}
            <button type="submit" disabled={loading} className="btn-accent w-full">
              {loading ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
            <p className="text-center text-xs text-sport-textMuted">
              ¿Ya tienes cuenta? <Link href="/iniciar-sesion" className="font-bold text-sport-greenText underline">Inicia sesión</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
