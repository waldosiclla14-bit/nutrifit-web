import type { Metadata } from 'next';
import { BRAND } from '@/data/seed';
import HeroSection from '@/components/home/HeroSection';
import NutritionalTransparency from '@/components/home/NutritionalTransparency';
import UGCProof from '@/components/home/UGCProof';
import StickyBottomBar from '@/components/home/StickyBottomBar';
import FirstOrderOffer from '@/components/home/FirstOrderOffer';
import Categories from '@/components/home/Categories';
import Packs from '@/components/home/Packs';
import FeaturedCarousel from '@/components/home/FeaturedCarousel';
import CrossSell from '@/components/home/CrossSell';
import Benefits from '@/components/home/Benefits';
import HowTo from '@/components/home/HowTo';
import Guarantee from '@/components/home/Guarantee';
import MetroCoverage from '@/components/home/MetroCoverage';
import FAQ from '@/components/home/FAQ';

export const metadata: Metadata = {
  title: 'Proteínas, Creatina y Suplementos Deportivos en Chile',
  description:
    'Compra whey protein, creatina y vitaminas originales en Chile. Packs desde $27.500 con entrega coordinada por WhatsApp en estaciones de Metro de Santiago o a domicilio.',
  alternates: { canonical: '/' },
};

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${BRAND.url}/#website`,
      url: BRAND.url,
      name: BRAND.name,
      publisher: { '@id': `${BRAND.url}/#organization` },
      inLanguage: 'es-CL',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${BRAND.url}/productos?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'OnlineStore',
      '@id': `${BRAND.url}/#store`,
      name: 'NUTRIFIT Suplementos',
      url: BRAND.url,
      logo: `${BRAND.url}/img/logo-fallback.png`,
      image: `${BRAND.url}/img/logo-fallback.png`,
      description:
        'Tienda de suplementos deportivos y vitaminas en Santiago de Chile. Entrega en estaciones de Metro en todas las líneas.',
      telephone: `+${BRAND.whatsappDigits}`,
      priceRange: '$$',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Santiago',
        addressCountry: 'CL',
      },
      areaServed: {
        '@type': 'City',
        name: 'Santiago de Chile',
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '10:00',
          closes: '20:00',
        },
      ],
      sameAs: [BRAND.instagramUrl, BRAND.mapsUrl, 'https://share.google/9QJjdmhKNR05MTyCM'],
      currenciesAccepted: 'CLP',
      paymentAccepted: 'Efectivo, Transferencia bancaria',
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <HeroSection />
      <NutritionalTransparency />
      <UGCProof />
      <FeaturedCarousel />
      <CrossSell />
      <Categories />
      <Packs />
      <Benefits />
      <HowTo />
      <Guarantee />
      <MetroCoverage />
      <FAQ />
      <FirstOrderOffer />
      <StickyBottomBar />
    </>
  );
}
