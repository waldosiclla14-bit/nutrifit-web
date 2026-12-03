'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { BRAND } from '@/data/seed';
import { formatPrice } from '@/lib/utils';

export default function Footer() {
  return (
    <footer className="bg-sport-bg text-gray-900" id="contacto">
      <div className="container-px grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-display text-lg uppercase tracking-wide">
              Nutri<span className="text-sport-greenText">Fit</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Suplementos originales para quienes entrenan en serio. Compra por WhatsApp y recibe en
            Metro o a domicilio.
          </p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-sport-greenText">
            {BRAND.tagline}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-800">Contacto</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
            <li>
              WhatsApp:{' '}
              <a href={`https://wa.me/${BRAND.whatsappDigits}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-900 transition-colors hover:text-sport-greenText">
                {BRAND.whatsapp}
              </a>
            </li>
            <li>
              Instagram:{' '}
              <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-900 transition-colors hover:text-sport-greenText">
                {BRAND.instagram}
              </a>
            </li>
            <li>Santiago, Chile</li>
            <li>Horario: {BRAND.hours}</li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-800">Enlaces</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
            <li><Link href="/sobre-nosotros" className="transition-colors hover:text-sport-greenText">Sobre nosotros</Link></li>
            <li><Link href="/productos" className="transition-colors hover:text-sport-greenText">Catálogo</Link></li>
            <li><Link href="/#combos" className="transition-colors hover:text-sport-greenText">Combos</Link></li>
            <li><Link href="/#beneficios" className="transition-colors hover:text-sport-greenText">Beneficios</Link></li>
            <li><Link href="/opiniones" className="transition-colors hover:text-sport-greenText">Opiniones</Link></li>
            <li><Link href="/blog" className="transition-colors hover:text-sport-greenText">Blog y guías</Link></li>
            <li><Link href="/enciclopedia" className="transition-colors hover:text-sport-greenText">Enciclopedia</Link></li>
            <li><Link href="/guias" className="transition-colors hover:text-sport-greenText">Guías</Link></li>
            <li><Link href="/comparativas" className="transition-colors hover:text-sport-greenText">Comparativas</Link></li>
            <li><Link href="/seguridad" className="transition-colors hover:text-sport-greenText">Seguridad</Link></li>
            <li><Link href="/autores" className="transition-colors hover:text-sport-greenText">Autores</Link></li>
            <li><Link href="/recetas" className="transition-colors hover:text-sport-greenText">Recetas</Link></li>
            <li><Link href="/planificacion" className="transition-colors hover:text-sport-greenText">Planificación</Link></li>
            <li><Link href="/nutricion-deportiva" className="transition-colors hover:text-sport-greenText">Nutrición Deportiva</Link></li>
            <li><Link href="/entrega-metro" className="transition-colors hover:text-sport-greenText">Entrega en Metro</Link></li>
            <li><Link href="/favoritos" className="transition-colors hover:text-sport-greenText">Mis favoritos</Link></li>
            <li><Link href="/mi-cuenta" className="transition-colors hover:text-sport-greenText">Mi cuenta</Link></li>
            <li><Link href="/programa" className="transition-colors hover:text-sport-greenText">Saldo y referidos</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-800">Información</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
            <li><Link href="/legal#politicas-envio" className="transition-colors hover:text-sport-greenText">Políticas de Entrega</Link></li>
            <li><Link href="/legal#terminos" className="transition-colors hover:text-sport-greenText">Términos y Condiciones</Link></li>
            <li><Link href="/legal#privacidad" className="transition-colors hover:text-sport-greenText">Política de Privacidad</Link></li>
            <li><Link href="/legal#programa-referidos" className="transition-colors hover:text-sport-greenText">Condiciones del programa</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-200">
        <div className="container-px flex flex-col items-center justify-between gap-3 py-6 text-xs text-gray-500 sm:flex-row">
          <p className="text-center sm:text-left">
            NutriFit SpA - Productos 100% originales con sello - Emitimos boleta - Entregas en 140+
            estaciones de Metro Santiago
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} NutriFit. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
