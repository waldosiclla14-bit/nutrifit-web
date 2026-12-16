import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'NUTRIFIT Admin',
  robots: { index: false, follow: false },
  manifest: '/admin.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'NF Admin',
    statusBarStyle: 'default',
  },
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
