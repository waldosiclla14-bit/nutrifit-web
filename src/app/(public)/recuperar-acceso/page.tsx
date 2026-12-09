import type { Metadata } from 'next';
import RecoveryClient from './RecoveryClient';

export const metadata: Metadata = {
  title: 'Recuperar acceso',
  robots: { index: false, follow: false },
};

export default function RecuperarAccesoPage() {
  return <RecoveryClient />;
}
