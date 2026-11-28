import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/**
 * Solo se bloquea lo que no aporta nada al índice y no necesita rastreo:
 * paneles internos y API. Las páginas transaccionales (/login, /favoritos,
 * /reset-password) NO se bloquean aquí: llevan `noindex` en su metadata y
 * Google necesita poder rastrearlas para leer esa directiva.
 *
 * Los filtros del catálogo tampoco se bloquean: /productos responde con
 * canonical a /productos y las búsquedas internas (?q=) llevan noindex.
 *
 * Los buscadores con IA se declaran explícitamente además de `*`: es una señal
 * de intención de aparecer en respuestas generativas (ChatGPT, Perplexity,
 * Gemini, Copilot). Ver docs/SEO-GEO-AEO.md y /llms.txt.
 */

const DISALLOW = ['/admin', '/pos', '/api', '/erp'];

/** Crawlers que alimentan buscadores y asistentes de IA. */
const AI_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'CCBot',
  'meta-externalagent',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: DISALLOW,
      },
      ...AI_AGENTS.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: DISALLOW,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
