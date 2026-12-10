import type { Metadata } from 'next';
import { BRAND } from '@/data/seed';
import { CartProvider } from '@/context/CartContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { CustomerAuthProvider } from '@/context/CustomerAuthContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import TopBar from '@/components/layout/TopBar';
import TrustStrip from '@/components/home/TrustStrip';
import CartDrawer from '@/components/layout/CartDrawer';
import WhatsAppFloat from '@/components/layout/WhatsAppFloat';
import MetaPixel from '@/components/analytics/MetaPixel';
import GA4 from '@/components/analytics/GA4';

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  description:
    'Suplementos originales en Chile. Compra por WhatsApp y recibe en Metro de Santiago o en tu domicilio.',
  robots: { index: true, follow: true },
};

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${BRAND.url}/#organization`,
    name: 'NutriFit',
    url: BRAND.url,
      logo: `${BRAND.url}/img/logo-fallback.png`,
      image: `${BRAND.url}/img/logo-fallback.png`,
    description:
      'Suplementos originales en Chile. Whey protein, creatina, vitaminas y bienestar. Compra por WhatsApp y entrega en estaciones de metro.',
    slogan: BRAND.tagline,
    sameAs: [
      BRAND.instagramUrl,
      BRAND.mapsUrl,
      'https://share.google/9QJjdmhKNR05MTyCM',
    ],
    knowsAbout: [
      'suplementos deportivos',
      'whey protein',
      'creatina monohidratada',
      'proteína vegana',
      'vitaminas y minerales',
      'entrega en Metro de Santiago',
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Santiago',
      addressCountry: 'CL',
    },
    areaServed: [
      { '@type': 'City', name: 'Santiago de Chile' },
      { '@type': 'AdministrativeArea', name: 'Región Metropolitana' },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: `+${BRAND.whatsappDigits}`,
      availableLanguage: 'es',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '10:00',
        closes: '20:00',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <FavoritesProvider>
        <CustomerAuthProvider>
          <CartProvider>
            <a
              href="#contenido"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-paper"
            >
              Saltar al contenido
            </a>
            <TopBar />
            <Header />
            <TrustStrip />
            <main id="contenido">{children}</main>
            <Footer />
            <WhatsAppFloat />
            <CartDrawer />
            <MetaPixel />
            <GA4 />
          </CartProvider>
        </CustomerAuthProvider>
      </FavoritesProvider>
    </>
  );
}
