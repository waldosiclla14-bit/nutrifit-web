import type { Metadata } from 'next';
import { Suspense } from 'react';
import RegisterClient from './RegisterClient';

export const metadata: Metadata = {
  title: 'Crear mi cuenta',
  description: 'Crea tu cuenta NutriFit para acumular saldo y compartir tus referidos.',
  robots: { index: false, follow: false },
};

export default function RegistroPage() {
  return (
    <Suspense fallback={null}>
      <RegisterClient />
    </Suspense>
  );
}
