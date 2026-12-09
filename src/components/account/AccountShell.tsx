'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

const LINKS = [
  { href: '/mi-cuenta', label: 'Mi perfil' },
  { href: '/mi-cuenta/saldo', label: 'Saldo NutriFit' },
  { href: '/mi-cuenta/referidos', label: 'Mis referidos' },
];

export default function AccountShell({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading, logout } = useCustomerAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace(`/iniciar-sesion?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, isAuthenticated, pathname, router]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      // Aunque falle la red, la cookie cosmética ya se limpió en el cliente.
      router.push('/');
    }
  };

  if (loading || !isAuthenticated) {
    return <p className="py-16 text-center text-sm text-sport-textMuted">Cargando tu cuenta…</p>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <aside className="rounded-3xl border border-sport-border bg-sport-surface p-4">
        <p className="px-3 pb-3 text-[11px] font-extrabold uppercase tracking-widest text-sport-textMuted">
          Mi cuenta
        </p>
        <nav className="flex flex-col gap-1" aria-label="Navegación de mi cuenta">
          {LINKS.map((link) => {
            const active = link.href === '/mi-cuenta' ? pathname === link.href : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active ? 'bg-ink text-paper' : 'hover:bg-sport-card'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="ds-btn-secondary mt-4 w-full"
        >
          Cerrar sesión
        </button>
      </aside>
      <div>{children}</div>
    </div>
  );
}
