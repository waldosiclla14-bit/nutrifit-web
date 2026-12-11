import type { Metadata } from 'next';
import LoginClient from './LoginClient';

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  description: 'Ingresa a tu cuenta NutriFit para ver tu saldo, pedidos y referidos.',
  robots: { index: false, follow: false },
};

export default function IniciarSesionPage() {
  return <LoginClient />;
}
