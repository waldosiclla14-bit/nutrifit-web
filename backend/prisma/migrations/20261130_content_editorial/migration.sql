-- Migración aditiva: tablas de contenido editorial y enciclopedia
-- Fecha: 2026-11-30
-- Reversible: DROP TABLE en orden inverso, luego DROP TYPE de enums.
-- NO toca tablas existentes (products, orders, categories, etc.).
-- Solo agrega tablas nuevas y tipos enum nuevos.

-- ───────────────────────────────
-- 1. Tipos enum (PostgreSQL)
-- ───────────────────────────────

DO $$ BEGIN
  CREATE TYPE "ContentStatus" AS ENUM (
    'draft', 'research', 'ai_generated', 'scientific_review',
    'compliance_review', 'editorial_review', 'approved', 'published', 'archived'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "EvidenceLevel" AS ENUM (
    'strong', 'moderate', 'limited', 'preliminary',
    'traditional_only', 'insufficient'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "SourceType" AS ENUM (
    'minsal', 'isp', 'pubmed', 'cochrane', 'nih', 'nccih', 'who',
    'fao', 'ema', 'codex', 'crossref', 'clinicaltrials',
    'fooddata_central', 'manufacturer', 'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "EditorialRole" AS ENUM (
    'superadmin', 'admin', 'editor', 'scientific_reviewer',
    'compliance_reviewer', 'seo_manager', 'product_manager', 'viewer'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ───────────────────────────────
-- 2. Tablas base (sin FK a tablas existentes)
-- ───────────────────────────────

CREATE TABLE IF NOT EXISTS "sources" (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         TEXT NOT NULL,
  institution   TEXT,
  url           TEXT NOT NULL,
  doi           TEXT UNIQUE,
  pmid          TEXT UNIQUE,
  publishedAt   TIMESTAMPTZ,
  sourceType    "SourceType" NOT NULL,
  studyType     TEXT,
  population    TEXT,
  keyFindings   TEXT,
  limitations   TEXT,
  consultedAt   TIMESTAMPTZ NOT NULL DEFAULT now(),
  verifiedAt    TIMESTAMPTZ,
  verifiedBy    TEXT,
  createdAt     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sources_sourcetype ON "sources"("sourceType");
CREATE INDEX IF NOT EXISTS idx_sources_doi ON "sources"("doi");
CREATE INDEX IF NOT EXISTS idx_sources_pmid ON "sources"("pmid");

CREATE TABLE IF NOT EXISTS "authors" (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  roleLabel   TEXT,
  bio         TEXT,
  credentials TEXT,
  isActive    BOOLEAN NOT NULL DEFAULT true,
  createdAt   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "ingredients" (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug               TEXT UNIQUE NOT NULL,
  commonName         TEXT NOT NULL,
  scientificName     TEXT,
  synonyms           JSONB,
  botanicalFamily    TEXT,
  description        TEXT NOT NULL,
  origin             TEXT,
  plantPart          TEXT,
  mainCompounds      JSONB,
  traditionalUses    JSONB,
  evidenceLevel      "EvidenceLevel" NOT NULL,
  benefitsInvestigated JSONB,
  evidenceLimitations JSONB,
  contraindications  JSONB,
  interactions       JSONB,
  adverseEffects     JSONB,
  precautions        JSONB,
  regulatoryStatusChile TEXT,
  status             "ContentStatus" NOT NULL DEFAULT 'draft',
  publishedAt        TIMESTAMPTZ,
  createdAt          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ingredients_slug ON "ingredients"("slug");
CREATE INDEX IF NOT EXISTS idx_ingredients_status ON "ingredients"("status");
CREATE INDEX IF NOT EXISTS idx_ingredients_evidence ON "ingredients"("evidenceLevel");

CREATE TABLE IF NOT EXISTS "recipe_categories" (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT UNIQUE NOT NULL,
  slug        TEXT UNIQUE NOT NULL,
  description TEXT,
  sortOrder   INT NOT NULL DEFAULT 0,
  isActive    BOOLEAN NOT NULL DEFAULT true
);

-- ───────────────────────────────
-- 3. Tablas con FK a tablas existentes (products.id)
-- ───────────────────────────────

CREATE TABLE IF NOT EXISTS "ingredient_products" (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredientId  UUID NOT NULL REFERENCES "ingredients"(id) ON DELETE CASCADE,
  productId     UUID NOT NULL REFERENCES "products"(id) ON DELETE CASCADE,
  relationType  TEXT, -- contains, related, alternative
  UNIQUE (ingredientId, productId)
);

CREATE INDEX IF NOT EXISTS idx_ingredient_products_productid ON "ingredient_products"("productId");

-- ───────────────────────────────
-- 4. Tablas con FK a tablas nuevas creadas arriba
-- ───────────────────────────────

CREATE TABLE IF NOT EXISTS "ingredient_sources" (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredientId  UUID NOT NULL REFERENCES "ingredients"(id) ON DELETE CASCADE,
  sourceId      UUID NOT NULL REFERENCES "sources"(id) ON DELETE CASCADE,
  citationNote  TEXT,
  UNIQUE (ingredientId, sourceId)
);

CREATE TABLE IF NOT EXISTS "ingredient_safety" (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredientId      UUID UNIQUE NOT NULL REFERENCES "ingredients"(id) ON DELETE CASCADE,
  contraindications JSONB,
  interactions      JSONB,
  adverseEffects    JSONB,
  precautions       JSONB,
  reviewedAt        TIMESTAMPTZ,
  reviewedBy        TEXT
);

CREATE TABLE IF NOT EXISTS "knowledge_articles" (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT UNIQUE NOT NULL,
  kind         TEXT NOT NULL,
  title        TEXT NOT NULL,
  summary      TEXT NOT NULL,
  body         TEXT NOT NULL,
  categorySlug TEXT,
  authorId     UUID REFERENCES "authors"(id) ON DELETE SET NULL,
  reviewerId   UUID,
  status       "ContentStatus" NOT NULL DEFAULT 'draft',
  publishedAt  TIMESTAMPTZ,
  createdAt    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_knowledge_articles_slug ON "knowledge_articles"("slug");
CREATE INDEX IF NOT EXISTS idx_knowledge_articles_status ON "knowledge_articles"("status");
CREATE INDEX IF NOT EXISTS idx_knowledge_articles_kind ON "knowledge_articles"("kind");

CREATE TABLE IF NOT EXISTS "article_sources" (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  articleId UUID NOT NULL REFERENCES "knowledge_articles"(id) ON DELETE CASCADE,
  sourceId  UUID NOT NULL REFERENCES "sources"(id) ON DELETE CASCADE,
  UNIQUE (articleId, sourceId)
);

CREATE TABLE IF NOT EXISTS "recipes" (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             TEXT UNIQUE NOT NULL,
  name             TEXT NOT NULL,
  description      TEXT NOT NULL,
  categoryId       UUID NOT NULL REFERENCES "recipe_categories"(id),
  servings         INT NOT NULL,
  prepMinutes      INT,
  cookMinutes      INT,
  difficulty       TEXT, -- easy, medium, hard
  allergens        JSONB,
  substitutions    JSONB,
  storage          TEXT,
  safetyNotes      TEXT,
  estimatedCostClp INT,
  costSource       TEXT,
  costUpdatedAt    TIMESTAMPTZ,
  status           "ContentStatus" NOT NULL DEFAULT 'draft',
  publishedAt      TIMESTAMPTZ,
  createdAt        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recipes_slug ON "recipes"("slug");
CREATE INDEX IF NOT EXISTS idx_recipes_status ON "recipes"("status");
CREATE INDEX IF NOT EXISTS idx_recipes_category ON "recipes"("categoryId");

CREATE TABLE IF NOT EXISTS "food_ingredients" (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name      TEXT NOT NULL,
  sourceId  TEXT NOT NULL, -- USDA FDC u otra fuente verificable
  unit      TEXT NOT NULL, -- g, ml, unit
  caloriesPer100g    INT,
  proteinPer100g     INT,
  carbsPer100g       INT,
  fatPer100g         INT,
  fiberPer100g       INT
);

CREATE INDEX IF NOT EXISTS idx_food_ingredients_source ON "food_ingredients"("sourceId");

CREATE TABLE IF NOT EXISTS "recipe_ingredients" (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipeId          UUID NOT NULL REFERENCES "recipes"(id) ON DELETE CASCADE,
  foodIngredientId  UUID NOT NULL REFERENCES "food_ingredients"(id) ON DELETE CASCADE,
  quantity          DECIMAL NOT NULL,
  unit              TEXT NOT NULL,
  note              TEXT
);

CREATE TABLE IF NOT EXISTS "recipe_steps" (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipeId    UUID NOT NULL REFERENCES "recipes"(id) ON DELETE CASCADE,
  "order"     INT NOT NULL,
  instruction TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "recipe_sources" (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipeId UUID NOT NULL REFERENCES "recipes"(id) ON DELETE CASCADE,
  sourceId UUID NOT NULL REFERENCES "sources"(id) ON DELETE CASCADE,
  UNIQUE (recipeId, sourceId)
);

CREATE TABLE IF NOT EXISTS "recipe_products" (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipeId   UUID NOT NULL REFERENCES "recipes"(id) ON DELETE CASCADE,
  productId  UUID NOT NULL REFERENCES "products"(id) ON DELETE CASCADE,
  UNIQUE (recipeId, productId)
);

CREATE TABLE IF NOT EXISTS "food_nutrition" (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  foodIngredientId UUID UNIQUE NOT NULL REFERENCES "food_ingredients"(id) ON DELETE CASCADE,
  calories       INT NOT NULL,
  proteinG       INT NOT NULL,
  carbsG         INT NOT NULL,
  fatG           INT NOT NULL,
  fiberG         INT,
  estimated      BOOLEAN NOT NULL DEFAULT true,
  sourceIds      JSONB,
  calculatedAt   TIMESTAMPTZ
);

-- ───────────────────────────────
-- 5. Tablas de planificación y compras
-- ───────────────────────────────

CREATE TABLE IF NOT EXISTS "meal_plans" (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL,
  title       TEXT NOT NULL,
  description TEXT,
  status      "ContentStatus" NOT NULL DEFAULT 'draft',
  publishedAt TIMESTAMPTZ,
  createdAt   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_meal_plans_slug ON "meal_plans"("slug");
CREATE INDEX IF NOT EXISTS idx_meal_plans_status ON "meal_plans"("status");

CREATE TABLE IF NOT EXISTS "meal_plan_items" (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  planId    UUID NOT NULL REFERENCES "meal_plans"(id) ON DELETE CASCADE,
  recipeId  UUID REFERENCES "recipes"(id) ON DELETE SET NULL,
  dayOfWeek INT, -- 1-7
  mealType  TEXT, -- breakfast, lunch, dinner, snack
  servings  INT
);

CREATE TABLE IF NOT EXISTS "shopping_lists" (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug       TEXT UNIQUE NOT NULL,
  title      TEXT NOT NULL,
  totalCostClp INT,
  status     "ContentStatus" NOT NULL DEFAULT 'draft',
  createdAt  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shopping_lists_slug ON "shopping_lists"("slug");

CREATE TABLE IF NOT EXISTS "shopping_list_items" (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listId      UUID NOT NULL REFERENCES "shopping_lists"(id) ON DELETE CASCADE,
  ingredientId UUID REFERENCES "food_ingredients"(id) ON DELETE SET NULL,
  recipeId    UUID REFERENCES "recipes"(id) ON DELETE SET NULL,
  quantity    DECIMAL NOT NULL,
  unit        TEXT NOT NULL,
  note        TEXT
);

-- ───────────────────────────────
-- 6. Tablas de SEO, auditoría editorial e IA
-- ───────────────────────────────

CREATE TABLE IF NOT EXISTS "seo_redirects" (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fromPath     TEXT UNIQUE NOT NULL,
  toPath       TEXT NOT NULL,
  statusCode   INT NOT NULL DEFAULT 301,
  isActive     BOOLEAN NOT NULL DEFAULT true,
  reason       TEXT,
  createdAt    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_seo_redirects_frompath ON "seo_redirects"("fromPath");
CREATE INDEX IF NOT EXISTS idx_seo_redirects_active ON "seo_redirects"("isActive");

CREATE TABLE IF NOT EXISTS "content_versions" (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entityType   TEXT NOT NULL, -- ingredient, article, recipe, source
  entityId     UUID NOT NULL,
  version      INT NOT NULL,
  status       "ContentStatus" NOT NULL,
  snapshot     JSONB NOT NULL,
  createdBy    TEXT NOT NULL,
  changeNote   TEXT,
  createdAt    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_content_versions_entity ON "content_versions"("entityType", "entityId");
CREATE INDEX IF NOT EXISTS idx_content_versions_version ON "content_versions"("version");

CREATE TABLE IF NOT EXISTS "content_reviews" (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entityType    TEXT NOT NULL,
  entityId      UUID NOT NULL,
  version       INT NOT NULL,
  reviewerId    TEXT NOT NULL,
  reviewerRole  "EditorialRole" NOT NULL,
  decision      TEXT NOT NULL, -- approved, changes_requested, rejected
  notes         TEXT,
  createdAt     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_content_reviews_entity ON "content_reviews"("entityType", "entityId");
CREATE INDEX IF NOT EXISTS idx_content_reviews_reviewer ON "content_reviews"("reviewerId");

CREATE TABLE IF NOT EXISTS "ai_generations" (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider        TEXT NOT NULL,
  model           TEXT NOT NULL,
  promptTemplateId TEXT,
  prompt          JSONB NOT NULL,
  output          JSONB NOT NULL,
  sourcesUsed     JSONB,
  costEstimateUsd DECIMAL,
  userId          TEXT NOT NULL,
  entityType      TEXT,
  entityId        UUID,
  status          TEXT NOT NULL, -- generated, reviewed, accepted, discarded, failed
  createdAt       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_generations_user ON "ai_generations"("userId");
CREATE INDEX IF NOT EXISTS idx_ai_generations_status ON "ai_generations"("status");
CREATE INDEX IF NOT EXISTS idx_ai_generations_entity ON "ai_generations"("entityType", "entityId");

CREATE TABLE IF NOT EXISTS "ai_prompt_templates" (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT UNIQUE NOT NULL,
  description TEXT,
  template    TEXT NOT NULL,
  variables   JSONB,
  isActive    BOOLEAN NOT NULL DEFAULT true,
  createdAt   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updatedAt   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "regulatory_records" (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entityType   TEXT NOT NULL, -- ingredient, article, recipe
  entityId     UUID NOT NULL,
  jurisdiction TEXT NOT NULL, -- CL, etc.
  regulation   TEXT NOT NULL, -- DS 977, Código Sanitario, etc.
  status       TEXT NOT NULL, -- compliant, non_compliant, under_review
  reviewedBy   TEXT NOT NULL,
  reviewedAt   TIMESTAMPTZ NOT NULL,
  notes        TEXT,
  createdAt    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_regulatory_records_entity ON "regulatory_records"("entityType", "entityId");
CREATE INDEX IF NOT EXISTS idx_regulatory_records_jurisdiction ON "regulatory_records"("jurisdiction");

-- ───────────────────────────────
-- REVERSIÓN (down)
-- Ejecutar en orden inverso para deshacer esta migración
-- ───────────────────────────────

-- DROP TABLE IF EXISTS "regulatory_records";
-- DROP TABLE IF EXISTS "ai_prompt_templates";
-- DROP TABLE IF EXISTS "ai_generations";
-- DROP TABLE IF EXISTS "content_reviews";
-- DROP TABLE IF EXISTS "content_versions";
-- DROP TABLE IF EXISTS "seo_redirects";
-- DROP TABLE IF EXISTS "shopping_list_items";
-- DROP TABLE IF EXISTS "shopping_lists";
-- DROP TABLE IF EXISTS "meal_plan_items";
-- DROP TABLE IF EXISTS "meal_plans";
-- DROP TABLE IF EXISTS "food_nutrition";
-- DROP TABLE IF EXISTS "recipe_sources";
-- DROP TABLE IF EXISTS "recipe_products";
-- DROP TABLE IF EXISTS "recipe_steps";
-- DROP TABLE IF EXISTS "recipe_ingredients";
-- DROP TABLE IF EXISTS "food_ingredients";
-- DROP TABLE IF EXISTS "recipes";
-- DROP TABLE IF EXISTS "recipe_categories";
-- DROP TABLE IF EXISTS "article_sources";
-- DROP TABLE IF EXISTS "knowledge_articles";
-- DROP TABLE IF EXISTS "ingredient_safety";
-- DROP TABLE IF EXISTS "ingredient_sources";
-- DROP TABLE IF EXISTS "ingredient_products";
-- DROP TABLE IF EXISTS "ingredients";
-- DROP TABLE IF EXISTS "authors";
-- DROP TABLE IF EXISTS "sources";
-- DROP TYPE IF EXISTS "EditorialRole";
-- DROP TYPE IF EXISTS "SourceType";
-- DROP TYPE IF EXISTS "EvidenceLevel";
-- DROP TYPE IF EXISTS "ContentStatus";
