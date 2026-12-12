import { ServiceUnavailableException } from '@nestjs/common';
import { CustomerEmailService } from './email.service';

const input = {
  email: 'cliente@example.cl',
  name: 'Cliente',
  token: 'raw-token',
  link: 'https://nutrifitsuplementos.cl/verificar-correo?token=raw-token',
};

describe('CustomerEmailService', () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
  });

  it('falla cerrado sin EMAIL_API_KEY cuando NODE_ENV no está definido (Render)', async () => {
    delete process.env.EMAIL_API_KEY;
    delete process.env.NODE_ENV;
    delete process.env.ALLOW_DEV_EMAIL_TOKENS;

    await expect(new CustomerEmailService().sendVerificationEmail(input)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('devuelve el token solo en modo desarrollo explícito', async () => {
    delete process.env.EMAIL_API_KEY;
    delete process.env.ALLOW_DEV_EMAIL_TOKENS;
    process.env.NODE_ENV = 'development';

    await expect(new CustomerEmailService().sendVerificationEmail(input)).resolves.toEqual({
      delivered: false,
      devToken: 'raw-token',
    });
  });

  it('permite el opt-in explícito para QA sin NODE_ENV', async () => {
    delete process.env.EMAIL_API_KEY;
    delete process.env.NODE_ENV;
    process.env.ALLOW_DEV_EMAIL_TOKENS = 'true';

    await expect(new CustomerEmailService().sendPasswordResetEmail(input)).resolves.toEqual({
      delivered: false,
      devToken: 'raw-token',
    });
  });

  it('envía por el proveedor y nunca devuelve el token cuando hay key', async () => {
    process.env.NODE_ENV = 'production';
    process.env.EMAIL_API_KEY = 'test-key';
    delete process.env.ALLOW_DEV_EMAIL_TOKENS;
    global.fetch = jest.fn().mockResolvedValue({ ok: true }) as unknown as typeof fetch;

    await expect(new CustomerEmailService().sendVerificationEmail(input)).resolves.toEqual({
      delivered: true,
    });
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
    expect(body).not.toHaveProperty('token');
    expect(body.html).toContain('verificar-correo?token=raw-token');
  });
});
