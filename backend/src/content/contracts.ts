/**
 * Contratos estructurales (sin runtime). Mantener alineados con src/types/content.ts
 * cuando se implemente Fase 2. No importar fuera de backend/src para no romper rootDir.
 */

export type ContentStatus =
  | 'draft'
  | 'research'
  | 'ai_generated'
  | 'scientific_review'
  | 'compliance_review'
  | 'editorial_review'
  | 'approved'
  | 'published'
  | 'archived';

export type EvidenceLevel =
  | 'strong'
  | 'moderate'
  | 'limited'
  | 'preliminary'
  | 'traditional_only'
  | 'insufficient';

export interface SourceUpsertContract {
  title: string;
  url: string;
  sourceType: string;
  doi?: string;
  pmid?: string;
  consultedAt: string;
  verifiedBy?: string;
}

export interface IngredientUpsertContract {
  slug: string;
  commonName: string;
  scientificName?: string;
  description: string;
  evidenceLevel: EvidenceLevel;
  sourceIds: string[];
  relatedProductIds?: string[]; // IDs ERP existentes
  status: ContentStatus;
}

export interface RecipeUpsertContract {
  slug: string;
  name: string;
  servings: number;
  ingredients: Array<{ foodIngredientId: string; quantity: number; unit: string }>;
  steps: Array<{ order: number; instruction: string }>;
  sourceIds: string[];
  relatedProductIds?: string[];
  status: ContentStatus;
}
