import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Train,
} from 'lucide-react';
import { BRAND } from '@/data/seed';
import { siteConfig } from '@/lib/site-config';
import { formatPrice } from '@/lib/utils';
import Reveal from '@/components/ui/Reveal';

/**
 * Landing de entrega. Responde una búsqueda local con intención real
 * ("suplementos con entrega en Metro Santiago", "dónde comprar whey en
 * Santiago") que antes solo vivía como sección de la home y no tenía URL
 * propia ni contenido citable.
 */

export const metadata: Metadata = {
  title: 'Entrega en Metro Santiago y a domicilio',
  description:
    'Compra suplementos originales y recíbelos en cualquier estación de Metro de Santiago o a domicilio por Blue Express. Entrega coordinada por WhatsApp en 24 a 48 horas.',
  alternates: { canonical: '/entrega-metro' },
  keywords: [
    'suplementos con entrega en Metro Santiago',
    'comprar whey protein Santiago',
    'entrega de suplementos Santiago',
    'suplementos a domicilio Santiago',
    'dónde comprar creatina en Santiago',
  ],
  openGraph: {
    title: `Entrega en Metro Santiago y a domicilio | ${BRAND.name}`,
    description:
      'Recibe tu pedido en cualquier estación de Metro de Santiago o a domicilio en la Región Metropolitana. Productos originales con sello de garantía.',
    url: `${BRAND.url}/entrega-metro`,
    siteName: BRAND.name,
    locale: 'es_CL',
    type: 'website',
  },
  twitter: {
    title: `Entrega en Metro Santiago y a domicilio | ${BRAND.name}`,
    description:
      'Recibe tu pedido en cualquier estación de Metro de Santiago o a domicilio en la Región Metropolitana.',
  },
};

const STEPS = [
  {
    icon: Package,
    title: 'Elige tus productos',
    text: 'Agrega al carrito lo que necesitas y completa tus datos. No hay monto mínimo de compra.',
  },
  {
    icon: Train,
    title: 'Elige estación y horario',
    text: 'Selecciona la línea y estación de Metro que te acomoden, o la dirección si prefieres domicilio.',
  },
  {
    icon: MessageCircle,
    title: 'Confirma por WhatsApp',
    text: 'Coordinamos el punto exacto, el día y la hora. Normalmente entregamos en 24 a 48 horas.',
  },
  {
    icon: Banknote,
    title: 'Revisa y paga',
    text: 'Verifica sello y lote antes de pagar. Aceptamos efectivo contra entrega o transferencia.',
  },
];

const COVERAGE = [
  {
    zone: 'Metro de Santiago',
    detail: 'Líneas 1, 2, 3, 4, 4A, 5 y 6 · más de 140 estaciones',
    price: formatPrice(siteConfig.delivery.metroFee),
    time: '24–48 h',
  },
  {
    zone: 'Domicilio en Santiago',
    detail: 'Región Metropolitana por Blue Express, según tamaño del paquete',
    price: `Desde ${formatPrice(siteConfig.delivery.domicilioFeeFrom)}`,
    time: '1–2 días hábiles',
  },
  {
    zone: 'Regiones',
    detail: 'Disponibilidad y costo se confirman por WhatsApp',
    price: 'A confirmar',
    time: '3–4 días hábiles',
  },
];

const FAQ = [
  {
    q: '¿En qué estaciones de Metro entregan?',
    a: 'En todas las estaciones de las líneas 1, 2, 3, 4, 4A, 5 y 6 de Metro de Santiago. Al confirmar el pedido eliges la estación y coordinamos el acceso exacto.',
  },
  {
    q: '¿Cuánto cuesta la entrega en Metro?',
    a: `La entrega en Metro tiene una tarifa fija de ${formatPrice(siteConfig.delivery.metroFee)}. El envío a domicilio parte en ${formatPrice(siteConfig.delivery.domicilioFeeFrom)} y se calcula según el tamaño del paquete; el valor se muestra en el carrito antes de confirmar.`,
  },
  {
    q: '¿Hay monto mínimo de compra?',
    a: 'No. Puedes comprar desde un solo producto y coordinar la entrega en la estación que te acomode.',
  },
  {
    q: '¿Cuánto demora la entrega?',
    a: `${siteConfig.delivery.promise} Los envíos a domicilio se coordinan según la disponibilidad de Blue Express.`,
  },
  {
    q: '¿Puedo pagar contra entrega?',
    a: 'Sí. Aceptamos efectivo en el punto de entrega y transferencia bancaria. Así puedes revisar el sello y el lote antes de pagar. Si tienes cuenta NutriFit, también puedes aplicar saldo disponible en el checkout.',
  },
  {
    q: '¿Qué pasa si el producto llega dañado?',
    a: `Contáctanos por WhatsApp dentro de las 24 horas siguientes a la recepción. Además tienes ${siteConfig.warranty.text.toLowerCase()} Escríbenos y coordinamos el cambio.`,
  },
];

const serviceJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: BRAND.url },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Entrega en Metro',
          item: `${BRAND.url}/entrega-metro`,
        },
      ],
    },
    {
      '@type': 'Service',
      '@id': `${BRAND.url}/entrega-metro#service`,
      name: 'Entrega de suplementos en Metro de Santiago y a domicilio',
      description:
        'Entrega coordinada de suplementos deportivos en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana, con pago contra entrega o transferencia.',
      serviceType: 'Entrega de suplementos deportivos',
      provider: { '@id': `${BRAND.url}/#organization` },
      areaServed: [
        { '@type': 'City', name: 'Santiago de Chile' },
        { '@type': 'AdministrativeArea', name: 'Región Metropolitana' },
      ],
      availableChannel: {
        '@type': 'ServiceChannel',
        serviceUrl: `${BRAND.url}/productos`,
        servicePhone: BRAND.whatsapp,
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'CLP',
        price: siteConfig.delivery.metroFee,
        description: 'Entrega en estación de Metro de Santiago',
      },
    },
  ],
};

export default function EntregaMetroPage() {
  return (
    <div className="bg-sport-bg text-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      <section className="container-px py-12 sm:py-16">
        <nav
          aria-label="Migas de pan"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-gray-500"
        >
          <Link href="/" className="transition-colors hover:text-sport-orangeText">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-gray-900">Entrega en Metro</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <Reveal>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sport-green/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-sport-greenText">
              <Train size={13} /> Entrega en Metro
            </span>
            <h1 className="mt-4 font-display text-4xl uppercase leading-tight tracking-wide sm:text-5xl">
              Recibe tus suplementos en el Metro de Santiago
            </h1>
            <div className="mt-5 rounded-2xl border border-sport-green/30 bg-sport-green/10 p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-sport-greenText">
                Respuesta rápida
              </p>
              <p className="mt-2 text-sm leading-relaxed text-gray-700">
                Entregamos en las 7 líneas del Metro de Santiago (más de 140 estaciones) y a
                domicilio en la Región Metropolitana por Blue Express. Coordinamos por WhatsApp en
                24 a 48 horas, sin monto mínimo, y puedes pagar contra entrega para revisar el
                sello antes de pagar.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="/productos"
                className="inline-flex items-center gap-1.5 rounded-full bg-sport-green px-5 py-2.5 text-sm font-extrabold text-ink transition-colors hover:bg-sport-greenLight"
              >
                Ver catálogo <ArrowRight size={15} />
              </Link>
              <a
                href={`https://wa.me/${BRAND.whatsappDigits}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-sport-border bg-sport-card px-5 py-2.5 text-sm font-extrabold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
              >
                <MessageCircle size={15} /> Coordinar por WhatsApp
              </a>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: Train, title: '7 líneas', text: '+140 estaciones de Metro' },
                { icon: Clock, title: '24–48 h', text: 'Entrega coordinada' },
                { icon: ShieldCheck, title: 'Sello de garantía', text: 'Revisa antes de pagar' },
                { icon: MapPin, title: 'Santiago', text: 'Metro o domicilio en la RM' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-sport-border/60 bg-sport-card p-5"
                >
                  <item.icon size={20} className="text-sport-greenText" />
                  <p className="mt-2 font-display text-lg uppercase tracking-wide">{item.title}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{item.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-sport-surface py-12 sm:py-16">
        <div className="container-px">
          <Reveal className="max-w-2xl">
            <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
              Cómo funciona la entrega
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              El proceso completo toma menos de un minuto y no necesitas crear una cuenta.
            </p>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <Reveal key={step.title} delay={i * 70}>
                <div className="h-full rounded-2xl border border-sport-border/60 bg-sport-card p-5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sport-green/15 text-xs font-extrabold text-sport-greenText">
                      {i + 1}
                    </span>
                    <step.icon size={18} className="text-sport-greenText" />
                  </div>
                  <p className="mt-3 text-sm font-extrabold text-gray-900">{step.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-500">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-px py-12 sm:py-16">
        <Reveal className="max-w-2xl">
          <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
            Cobertura y tarifas
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            Tarifas informadas antes de confirmar. El precio de los productos incluye IVA.
          </p>
        </Reveal>
        <Reveal delay={100} className="mt-6 overflow-x-auto rounded-2xl border border-sport-border">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-sport-surface">
              <tr>
                {['Zona', 'Cobertura', 'Tarifa', 'Plazo'].map((cell) => (
                  <th
                    key={cell}
                    className="px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-gray-500"
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COVERAGE.map((row) => (
                <tr key={row.zone} className="border-t border-sport-border/60">
                  <td className="px-4 py-3 font-bold text-gray-900">{row.zone}</td>
                  <td className="px-4 py-3 text-gray-600">{row.detail}</td>
                  <td className="px-4 py-3 text-gray-600">{row.price}</td>
                  <td className="px-4 py-3 text-gray-600">{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      <section className="bg-sport-surface py-12 sm:py-16">
        <div className="container-px grid gap-8 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
              Qué revisar al recibir
            </h2>
            <ul className="mt-5 space-y-3">
              {[
                'Que el precinto y el sello de seguridad estén intactos.',
                'Que el lote y la fecha de vencimiento sean legibles.',
                'Que el producto coincida con lo que pediste y su sabor o formato.',
                'Que recibas boleta por tu compra.',
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-gray-600">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-sport-greenText" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-gray-500">
              Si algo no cuadra, no recibas el pedido: escríbenos por WhatsApp y coordinamos el
              cambio. Puedes leer más en nuestra{' '}
              <Link
                href="/blog/como-saber-si-un-suplemento-es-original"
                className="font-bold text-sport-orangeText underline underline-offset-4"
              >
                guía para verificar si un suplemento es original
              </Link>
              .
            </p>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-3xl border border-sport-border/60 bg-sport-card p-6">
              <BadgeCheck size={26} className="text-sport-greenText" />
              <h2 className="mt-3 font-display text-xl uppercase tracking-wide">
                Compra según tu objetivo
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Si no sabes qué elegir, parte por tu objetivo y te mostramos los productos que
                calzan.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  ['Ganancia muscular', 'ganancia-muscular'],
                  ['Fuerza', 'fuerza'],
                  ['Rendimiento', 'rendimiento'],
                  ['Vegano', 'vegano'],
                ].map(([label, key]) => (
                  <Link
                    key={key}
                    href={`/productos/objetivo/${key}`}
                    className="inline-flex items-center gap-1 rounded-full border border-sport-border bg-sport-bg px-3 py-1.5 text-xs font-bold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
                  >
                    {label} <ArrowRight size={12} />
                  </Link>
                ))}
              </div>
              <Link
                href="/productos"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-sport-orangeText underline underline-offset-4"
              >
                Ver todos los productos <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-px py-12 sm:py-16">
        <Reveal className="max-w-2xl">
          <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
            Preguntas frecuentes sobre la entrega
          </h2>
        </Reveal>
        <div className="mt-6 max-w-3xl space-y-3">
          {FAQ.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-sport-border/60 bg-sport-card p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-gray-900 [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sport-bg text-gray-500 transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-gray-500">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="container-px pb-16">
        <div className="rounded-3xl bg-ink p-8 text-center text-paper">
          <Train size={28} className="mx-auto text-sport-green" />
          <h2 className="mt-3 font-display text-2xl uppercase tracking-wide sm:text-3xl">
            Pide hoy y recibe en tu estación
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-paper/70">
            Productos originales, boleta y sello de garantía. Coordinamos por WhatsApp en 24 a 48
            horas.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link
              href="/productos"
              className="rounded-full bg-sport-green px-5 py-2.5 text-sm font-extrabold text-ink"
            >
              Ver catálogo
            </Link>
            <a
              href={`https://wa.me/${BRAND.whatsappDigits}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-paper/30 px-5 py-2.5 text-sm font-extrabold text-paper"
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
