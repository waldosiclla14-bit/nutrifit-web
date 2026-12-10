import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import AccountShell from '@/components/account/AccountShell';

export const metadata: Metadata = {
  title: 'Mi cuenta',
  robots: { index: false, follow: false },
};

export default function MiCuentaLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container-px py-10">
      <AccountShell>{children}</AccountShell>
    </div>
  );
}
