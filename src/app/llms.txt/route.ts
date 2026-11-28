import { buildLlmsIndex } from '@/lib/llms';

/**
 * `/llms.txt` — índice para modelos de lenguaje (https://llmstxt.org).
 * Se genera en build a partir del catálogo y las guías, así que nunca queda
 * desactualizado respecto de los datos reales de la tienda.
 */
export const dynamic = 'force-static';

export function GET() {
  return new Response(buildLlmsIndex(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
