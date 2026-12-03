/**
 * Contratos estructurales editoriales (sin runtime). No importar fuera de backend/src.
 */

import type { ContentStatus } from '../content/contracts';

export type EditorialRole =
  | 'superadmin'
  | 'admin'
  | 'editor'
  | 'scientific_reviewer'
  | 'compliance_reviewer'
  | 'seo_manager'
  | 'product_manager'
  | 'viewer';

export interface ReviewDecisionContract {
  entityType: 'ingredient' | 'article' | 'recipe' | 'source';
  entityId: string;
  version: number;
  reviewerId: string;
  reviewerRole: EditorialRole;
  decision: 'approved' | 'changes_requested' | 'rejected';
  notes?: string;
  targetStatus?: ContentStatus;
}
