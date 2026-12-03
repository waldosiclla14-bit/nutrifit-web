/**
 * Contratos editoriales/CMS. Propuesta estructural, sin runtime activo.
 * Regla: editor != aprobador; IA no aprueba ni publica.
 */

import type { ContentStatus } from './content';

export type EditorialRole =
  | 'superadmin'
  | 'admin'
  | 'editor'
  | 'scientific_reviewer'
  | 'compliance_reviewer'
  | 'seo_manager'
  | 'product_manager'
  | 'viewer';

export interface Author {
  id: string;
  slug: string;
  name: string;
  roleLabel?: string;
  bio?: string;
  credentials?: string;
  isActive: boolean;
}

export interface ContentVersion {
  id: string;
  entityType: 'ingredient' | 'article' | 'recipe' | 'source';
  entityId: string;
  version: number;
  status: ContentStatus;
  snapshot: unknown; // JSON serializable; tipar por entityType en implementación
  createdBy: string;
  createdAt: string;
  changeNote?: string;
}

export interface ContentReview {
  id: string;
  entityType: ContentVersion['entityType'];
  entityId: string;
  version: number;
  reviewerId: string;
  reviewerRole: EditorialRole;
  decision: 'approved' | 'changes_requested' | 'rejected';
  notes?: string;
  createdAt: string;
}

export interface SeoRedirect {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 308;
  isActive: boolean;
  reason?: string;
  createdAt: string;
}

export interface AiGenerationRecord {
  id: string;
  provider: string;
  model: string;
  promptTemplateId?: string;
  prompt: string;
  output: unknown;
  sourcesUsed: string[];
  costEstimateUsd?: number;
  userId: string;
  entityType?: ContentVersion['entityType'];
  entityId?: string;
  status: 'generated' | 'reviewed' | 'accepted' | 'discarded' | 'failed';
  createdAt: string;
}
