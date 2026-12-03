/**
 * Contratos de dominio para contenido educativo/científico.
 *
 * ESTADO: propuesta estructural (Fase 0/1). No implica tablas Prisma ni endpoints.
 * No duplicar Product/ProductVariant/Order: referenciar por IDs del ERP.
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

export type SourceType =
  | 'minsal'
  | 'isp'
  | 'pubmed'
  | 'cochrane'
  | 'nih'
  | 'nccih'
  | 'who'
  | 'fao'
  | 'ema'
  | 'codex'
  | 'crossref'
  | 'clinicaltrials'
  | 'fooddata_central'
  | 'manufacturer'
  | 'other';

export interface SourceRef {
  id: string;
  title: string;
  institution?: string;
  url: string;
  doi?: string;
  pmid?: string;
  publishedAt?: string;
  sourceType: SourceType | string;
  studyType?: string;
  population?: string;
  keyFindings?: string;
  limitations?: string;
  consultedAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface IngredientSafety {
  contraindications: string[];
  interactions: string[];
  adverseEffects: string[];
  precautions: string[];
  regulatoryStatusChile?: string;
  reviewedAt?: string;
}

export interface IngredientProfile {
  id: string;
  slug: string;
  commonName: string;
  scientificName?: string;
  synonyms: string[];
  botanicalFamily?: string;
  description: string;
  origin?: string;
  plantPart?: string;
  mainCompounds: string[];
  traditionalUses: string[];
  evidenceLevel: EvidenceLevel;
  benefitsInvestigated: string[];
  evidenceLimitations: string[];
  safety: IngredientSafety;
  sourceIds: string[];
  relatedProductIds: string[]; // FK lógica a Product.id del ERP; no duplicar catálogo
  status: ContentStatus;
  publishedAt?: string;
  updatedAt: string;
}

export interface KnowledgeArticle {
  id: string;
  slug: string;
  kind: 'guide' | 'nutrition' | 'sports_nutrition' | 'comparison' | 'safety';
  title: string;
  summary: string;
  body: string; // MDX/HTML sanitizado en implementación real
  categorySlug: string;
  authorId?: string;
  reviewerId?: string;
  sourceIds: string[];
  relatedIngredientIds: string[];
  relatedProductIds: string[];
  seoTitle?: string;
  seoDescription?: string;
  status: ContentStatus;
  publishedAt?: string;
  updatedAt: string;
}

export interface FoodIngredient {
  id: string;
  name: string;
  sourceId: string; // obligatorio: USDA FDC u otra fuente verificable
  unit: 'g' | 'ml' | 'unit';
  caloriesPer100g?: number;
  proteinPer100g?: number;
  carbsPer100g?: number;
  fatPer100g?: number;
  fiberPer100g?: number;
}

export interface RecipeIngredient {
  foodIngredientId: string;
  quantity: number;
  unit: string;
  note?: string;
}

export interface RecipeStep {
  order: number;
  instruction: string;
}

export interface RecipeNutritionEstimate {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  estimated: true;
  sourceIds: string[];
  calculatedAt: string;
}

export interface Recipe {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  servings: number;
  prepMinutes?: number;
  cookMinutes?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  nutritionPerServing: RecipeNutritionEstimate;
  allergens: string[];
  substitutions: string[];
  storage?: string;
  safetyNotes?: string;
  estimatedCostClp?: number;
  costSource?: string;
  costUpdatedAt?: string;
  relatedProductIds: string[];
  sourceIds: string[];
  status: ContentStatus;
  publishedAt?: string;
  updatedAt: string;
}
