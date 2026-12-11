import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Programa de saldo y referidos',
  description:
    'Gana $1.000 de saldo NutriFit por cada compra pagada y entregada e invita a un amigo para recibir beneficios.',
};

export default function ProgramaPage() {
  return (
    <div className="container-px py-12">
      <p className="section-label">BENEFICIOS NUTRIFIT</p>
      <h1 className="section-title mt-2">Saldo NutriFit y referidos</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-sport-textMuted">
        Conoce cómo se gana, se usa y se revierte el saldo. Estas condiciones también están
        disponibles en <Link href="/legal#programa-referidos" className="font-bold text-sport-greenText underline">Políticas y términos</Link>.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
          <h2 className="font-display text-xl uppercase tracking-wide">1. Compra y gana</h2>
          <p className="mt-3 text-sm leading-relaxed text-sport-text">
            Gana $1.000 de saldo NutriFit por cada compra pagada y entregada.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-sport-textMuted">
            El bono se acredita solo cuando un administrador confirma el pago y la entrega. No se
            acumula por abrir WhatsApp, crear el pedido ni por pedidos pendientes, impagos,
            cancelados o reembolsados. Cada pedido genera como máximo un bono.
          </p>
        </section>

        <section className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
          <h2 className="font-display text-xl uppercase tracking-wide">2. Invita a un amigo</h2>
          <p className="mt-3 text-sm leading-relaxed text-sport-text">
            Invita a un amigo. Cuando complete su primera compra pagada y entregada, ambos reciben
            $1.000 de saldo NutriFit.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-sport-textMuted">
            La atribución se congela al crear la cuenta o el pedido y no se puede cambiar. No se
            permiten autorreferidos ni cuentas duplicadas. Quien refiere ve solo el estado de la
            invitación: Registrado, Compra pendiente o Recompensa acreditada.
          </p>
        </section>
      </div>

      <section className="mt-5 rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
        <h2 className="font-display text-xl uppercase tracking-wide">3. Condiciones del saldo</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-sport-textMuted">
          <li>El saldo es un crédito solo para compras futuras en esta tienda.</li>
          <li>No es dinero en efectivo: no se puede retirar, transferir por banco, enviar a otra cuenta ni canjear por dinero.</li>
          <li>Puedes aplicar el monto que elijas hasta el saldo disponible en el momento del pago. El total nunca es negativo.</li>
          <li>El saldo se descuenta de forma atómica al crear el pedido y se devuelve con un movimiento si el pedido falla, se cancela o se reembolsa.</li>
          <li>Todos los montos son enteros en pesos chilenos (CLP).</li>
          <li>La participación es gratuita. No se requiere monto mínimo de compra salvo que se informe expresamente antes de la compra y en estas condiciones.</li>
          <li>No garantizamos ausencia de fraude; revisamos las operaciones y podemos revertir beneficios obtenidos de forma indebida.</li>
          <li>Si se cancela o reembolsa una compra que generó bono, la recompensa se revierte con un movimiento compensatorio. El historial de movimientos no se elimina.</li>
        </ul>
      </section>

      <section className="mt-5 rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
        <h2 className="font-display text-xl uppercase tracking-wide">4. Datos y privacidad</h2>
        <p className="mt-3 text-sm leading-relaxed text-sport-textMuted">
          Para operar tu cuenta guardamos nombre, correo, contraseña cifrada, historial de saldo y
          el estado de tus invitaciones. No guardamos tarjetas ni credenciales de pago. No mostramos
          datos personales de tus referidos. Puedes solicitar la eliminación de tus datos por
          WhatsApp, respetando la Ley 19.628. Revisa la{' '}
          <Link href="/legal#privacidad" className="font-bold text-sport-greenText underline">
            política de privacidad
          </Link>
          .
        </p>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/registro" className="btn-accent">Crear mi cuenta</Link>
        <Link href="/mi-cuenta" className="btn-outline">Ir a Mi cuenta</Link>
      </div>
    </div>
  );
}
