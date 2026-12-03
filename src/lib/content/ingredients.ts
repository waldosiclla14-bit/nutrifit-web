/**
 * Datos iniciales de enciclopedia (piloto).
 *
 * ESTADO: borrador estructural. Estos datos son placeholders para validar
 * rutas, componentes y SEO antes de publicar fichas verificadas.
 *
 * REGLAS:
 * - No hacer claims médicos ni de eficacia.
 * - Nivel de evidencia: solo "insufficient" hasta que un revisor humano
 *   confirme con fuentes reales.
 * - `relatedProductIds`: dejar vacío hasta que exista mapeo web↔ERP verificado
 *   (ver docs/CATALOGO-WEB-VS-ERP.md). No inventar relacionamientos.
 * - Todas las fuentes deben ser URLs reales y verificables antes de publicar.
 */

import type { IngredientProfile } from '@/types/content';

export const INGREDIENT_DRAFTS: IngredientProfile[] = [
  {
    id: 'draft-creatina-monohidratada',
    slug: 'creatina-monohidratada',
    commonName: 'Creatina monohidratada',
    scientificName: undefined,
    synonyms: ['creatina'],
    botanicalFamily: undefined,
    description:
      'Borrar/reemplazar: ficha piloto sin contenido verificado. La creatina es un compuesto que se encuentra naturalmente en el cuerpo y en algunos alimentos. Esta ficha está en borrador y no debe usarse como referencia.',
    origin: undefined,
    plantPart: undefined,
    mainCompounds: [],
    traditionalUses: [],
    evidenceLevel: 'insufficient',
    benefitsInvestigated: [],
    evidenceLimitations: [
      'Ficha en borrador: sin revisión científica ni fuentes verificadas.',
    ],
    safety: {
      contraindications: [],
      interactions: [],
      adverseEffects: [],
      precautions: [
        'Ficha en borrador: no contiene información de seguridad verificada.',
      ],
      regulatoryStatusChile: undefined,
    },
    sourceIds: [],
    relatedProductIds: [],
    status: 'draft',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'draft-whey-protein',
    slug: 'whey-protein',
    commonName: 'Whey protein (proteína de suero de leche)',
    scientificName: undefined,
    synonyms: ['proteína de suero', 'whey'],
    botanicalFamily: undefined,
    description:
      'Borrar/reemplazar: ficha piloto sin contenido verificado. La whey protein es una proteína derivada del suero de la leche. Esta ficha está en borrador y no debe usarse como referencia.',
    origin: undefined,
    plantPart: undefined,
    mainCompounds: [],
    traditionalUses: [],
    evidenceLevel: 'insufficient',
    benefitsInvestigated: [],
    evidenceLimitations: [
      'Ficha en borrador: sin revisión científica ni fuentes verificadas.',
    ],
    safety: {
      contraindications: [],
      interactions: [],
      adverseEffects: [],
      precautions: [
        'Ficha en borrador: no contiene información de seguridad verificada.',
      ],
      regulatoryStatusChile: undefined,
    },
    sourceIds: [],
    relatedProductIds: [],
    status: 'draft',
    updatedAt: new Date().toISOString(),
  },
];

export function getIngredientBySlug(slug: string): IngredientProfile | undefined {
  return INGREDIENT_DRAFTS.find((i) => i.slug === slug);
}

export function getPublishedIngredients(): IngredientProfile[] {
  return INGREDIENT_DRAFTS.filter((i) => i.status === 'published');
}
