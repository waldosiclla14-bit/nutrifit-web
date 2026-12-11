import { referralLink, referralWhatsAppLink } from '@/lib/customer-auth';

describe('enlaces de referido', () => {
  it('usa el origen actual para el enlace público', () => {
    expect(referralLink('NF-ABCDEF0123456789')).toBe(
      `${window.location.origin}/registro?ref=NF-ABCDEF0123456789`,
    );
  });

  it('codifica el código y el mensaje de WhatsApp sin apuntar al local', () => {
    const url = referralWhatsAppLink('NF-ABCDEF0123456789');
    expect(url).toContain('https://api.whatsapp.com/send?text=');
    expect(decodeURIComponent(url)).toContain('NF-ABCDEF0123456789');
    expect(decodeURIComponent(url)).toContain('ambos reciben $1.000 de saldo NutriFit');
    expect(decodeURIComponent(url)).toContain('/registro?ref=NF-ABCDEF0123456789');
    expect(url).not.toContain('wa.me/569');
  });
});
