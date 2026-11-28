import { buildLlmsFull } from '@/lib/llms';

/**
 * `/llms-full.txt` — contenido completo de las guías en texto plano para que
 * los motores generativos puedan citarlo. Ver docs/SEO-GEO-AEO.md.
 */
export const dynamic = 'force-static';

export function GET() {
  return new Response(buildLlmsFull(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
