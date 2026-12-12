import { Injectable, ServiceUnavailableException } from '@nestjs/common';

export type CustomerEmailResult = { delivered: boolean; devToken?: string };

/**
 * Envío de correos sin nueva dependencia: cualquier proveedor HTTP compatible
 * con la forma `{ to, from, subject, html }` (Resend, etc.). Se configura con
 * EMAIL_API_URL + EMAIL_API_KEY + EMAIL_FROM. En desarrollo, si no hay key,
 * el token se devuelve SOLO en la respuesta para poder probar el flujo; nunca
 * se escribe en logs.
 */
@Injectable()
export class CustomerEmailService {
  private baseUrl(): string {
    return (process.env.EMAIL_API_URL || 'https://api.resend.com/emails').replace(/\/$/, '');
  }

  private isDevelopment(): boolean {
    // Render no define NODE_ENV históricamente: cualquier valor distinto de
    // development/test se trata como producción para no filtrar tokens de
    // verificación en la respuesta de la API.
    return (
      process.env.NODE_ENV === 'development' ||
      process.env.NODE_ENV === 'test' ||
      process.env.ALLOW_DEV_EMAIL_TOKENS === 'true'
    );
  }

  async sendVerificationEmail(input: {
    email: string;
    name: string;
    token: string;
    link: string;
  }): Promise<CustomerEmailResult> {
    return this.send({
      to: input.email,
      subject: 'Confirma tu correo para activar tus beneficios NutriFit',
      html: `<p>Hola ${escapeHtml(input.name)},</p>
<p>Confirma tu correo para activar tu cuenta, tu saldo NutriFit y tus referidos.</p>
<p><a href="${escapeHtml(input.link)}">Confirmar mi correo</a></p>
<p>Si no fuiste tú, ignora este mensaje. El enlace vence en 72 horas y solo se puede usar una vez.</p>`,
      token: input.token,
    });
  }

  async sendPasswordResetEmail(input: {
    email: string;
    name: string;
    token: string;
    link: string;
  }): Promise<CustomerEmailResult> {
    return this.send({
      to: input.email,
      subject: 'Restablece tu contraseña de NutriFit',
      html: `<p>Hola ${escapeHtml(input.name)},</p>
<p>Recibimos una solicitud para restablecer tu contraseña.</p>
<p><a href="${escapeHtml(input.link)}">Crear una nueva contraseña</a></p>
<p>Si no fuiste tú, ignora este mensaje. El enlace vence en 60 minutos y solo se puede usar una vez.</p>`,
      token: input.token,
    });
  }

  private async send(input: {
    to: string;
    subject: string;
    html: string;
    token: string;
  }): Promise<CustomerEmailResult> {
    const apiKey = process.env.EMAIL_API_KEY;
    if (!apiKey) {
      if (!this.isDevelopment()) {
        throw new ServiceUnavailableException(
          'El envío de correos no está configurado. Contacta a NutriFit.',
        );
      }
      return { delivered: false, devToken: input.token };
    }

    const from = process.env.EMAIL_FROM || 'NutriFit <no-reply@nutrifit.cl>';
    const res = await fetch(this.baseUrl(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
      }),
    }).catch(() => null);

    if (!res || !res.ok) {
      throw new ServiceUnavailableException('No se pudo enviar el correo. Intenta nuevamente.');
    }
    return { delivered: true };
  }
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
