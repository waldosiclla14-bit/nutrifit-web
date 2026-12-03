import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, MedicalDisclaimer, EvidenceTable, type EvidenceRow, SourceList, RecipeCard } from '@/components/content';
import { SITE_URL } from '@/lib/site';

type Recipe = {
  slug: string;
  name: string;
  category: string;
  description: string;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  difficulty: 'fácil' | 'medio' | 'difícil';
  image?: string;
  ingredients: Array<{ name: string; quantity: number; unit: string; note?: string }>;
  steps: string[];
  allergens: string[];
  substitutions: string[];
  storage: string;
  safetyNotes: string;
  estimatedCostClp: number;
  costSource: string;
  costUpdatedAt: string;
  nutritionPerServing: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG?: number;
    estimated: true;
    sourceIds: string[];
  };
  sourceIds: string[];
  status: 'draft' | 'published';
  updatedAt: string;
};

const RECIPES: Recipe[] = [
  {
    slug: 'batido-platano-whey',
    name: 'Batido de plátano y whey protein',
    category: 'Batidos',
    description:
      'Batido rápido para después de entrenar con plátano, whey protein y leche o bebida vegetal.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 0,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Plátano', quantity: 1, unit: 'unidad mediana' },
      { name: 'Whey protein (vainilla o chocolate)', quantity: 30, unit: 'g' },
      { name: 'Leche o bebida vegetal', quantity: 250, unit: 'ml' },
      { name: 'Hielo', quantity: 1, unit: 'taza' },
    ],
    steps: [
      'Pela el plátano y córtalo en trozos.',
      'Agrega el plátano, el whey protein, la leche y el hielo a la licuadora.',
      'Licúa hasta obtener una textura homogénea.',
      'Sirve inmediatamente y consume preferentemente después del entrenamiento.',
    ],
    allergens: ['Leche (si se usa leche de vaca)'],
    substitutions: ['Leche por bebida de avena, almendra o soya'],
    storage: 'Consumir al momento. Si sobra, conservar refrigerado máximo 24 horas.',
    safetyNotes:
      'No es un sustituto de comidas. Contiene whey protein; revisar tolerancia a la lactosa.',
    estimatedCostClp: 1200,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 320,
      proteinG: 28,
      carbsG: 38,
      fatG: 6,
      fiberG: 4,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'pollo-arroz-verduras',
    name: 'Pollo con arroz y verduras',
    category: 'Almuerzos',
    description:
      'Almuerzo equilibrado con pechuga de pollo, arroz integral y verduras al vapor. Fuente de proteína y carbohidratos complejos.',
    servings: 2,
    prepMinutes: 10,
    cookMinutes: 25,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Pechuga de pollo', quantity: 300, unit: 'g' },
      { name: 'Arroz integral', quantity: 200, unit: 'g crudo' },
      { name: 'Zanahoria', quantity: 1, unit: 'unidad mediana' },
      { name: 'Brócoli', quantity: 150, unit: 'g' },
      { name: 'Aceite de oliva', quantity: 10, unit: 'ml' },
      { name: 'Sal y pimienta', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Cocina el arroz integral según las instrucciones del paquete.',
      'Corta el pollo en cubos y sazona con sal y pimienta.',
      'Calienta el aceite en una sartén y cocina el pollo hasta que esté bien hecho.',
      'Agrega la zanahoria rallada y el brócoli en floretes. Cocina 5-7 minutos más.',
      'Sirve el pollo con las verduras y el arroz.',
    ],
    allergens: [],
    substitutions: ['Pollo por tofu o lentejas para versión vegetariana'],
    storage: 'Conservar refrigerado en recipiente hermético hasta 3 días.',
    safetyNotes:
      'Asegurar que el pollo esté bien cocido (sin partes rosadas en el centro).',
    estimatedCostClp: 3500,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 480,
      proteinG: 42,
      carbsG: 48,
      fatG: 10,
      fiberG: 6,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'avena-fruta-proteina',
    name: 'Avena con fruta y proteína',
    category: 'Desayunos',
    description:
      'Desayuno rápido y nutritivo con avena, plátano, frutos rojos y whey protein.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 5,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Avena en hojuelas', quantity: 60, unit: 'g' },
      { name: 'Agua o leche', quantity: 250, unit: 'ml' },
      { name: 'Plátano', quantity: 1, unit: 'unidad mediana' },
      { name: 'Frutos rojos', quantity: 50, unit: 'g' },
      { name: 'Whey protein', quantity: 30, unit: 'g' },
    ],
    steps: [
      'Cocina la avena con agua o leche a fuego medio durante 3-5 minutos.',
      'Agrega el plátano en rodajas y los frutos rojos.',
      'Retira del fuego y mezcla el whey protein hasta disolver.',
      'Sirve caliente y consume inmediatamente.',
    ],
    allergens: ['Leche (si se usa leche de vaca)'],
    substitutions: ['Leche por bebida vegetal; whey por clara de huevo'],
    storage: 'Consumir al momento. No se recomienda guardar.',
    safetyNotes:
      'Contiene whey protein; revisar tolerancia a la lactosa si se usa leche de vaca.',
    estimatedCostClp: 950,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 420,
      proteinG: 30,
      carbsG: 55,
      fatG: 7,
      fiberG: 8,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'lentejas-arroz',
    name: 'Lentejas con arroz',
    category: 'Comidas económicas',
    description:
      'Guiso de lentejas con arroz, una opción económica, rica en proteína vegetal y fibra.',
    servings: 4,
    prepMinutes: 10,
    cookMinutes: 40,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Lentejas', quantity: 300, unit: 'g secas' },
      { name: 'Arroz blanco', quantity: 300, unit: 'g crudo' },
      { name: 'Zanahoria', quantity: 2, unit: 'unidades medianas' },
      { name: 'Cebolla', quantity: 1, unit: 'unidad mediana' },
      { name: 'Ajo', quantity: 2, unit: 'dientes' },
      { name: 'Aceite vegetal', quantity: 20, unit: 'ml' },
      { name: 'Sal y comino', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Remoja las lentejas 30 minutos y enjuaga.',
      'Pica la cebolla, el ajo y las zanahorias.',
      'Sofríe la cebolla y el ajo en aceite hasta que estén dorados.',
      'Agrega las zanahorias y las lentejas. Cocina 2 minutos.',
      'Agrega agua suficiente y cocina a fuego medio 30 minutos.',
      'Cocina el arroz por separado y sirve ambos juntos.',
    ],
    allergens: [],
    substitutions: ['Arroz por quinoa; agregar espinacas al final'],
    storage: 'Conservar refrigerado hasta 4 días o congelar por hasta 1 mes.',
    safetyNotes:
      'Las lentejas deben cocinarse bien para evitar molestias digestivas.',
    estimatedCostClp: 2200,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 380,
      proteinG: 22,
      carbsG: 62,
      fatG: 4,
      fiberG: 15,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'batido-post-entreno',
    name: 'Batido post-entreno',
    category: 'Batidos',
    description:
      'Batido de recuperación con plátano, avena, whey protein y mantequilla de maní.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 0,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Plátano', quantity: 1, unit: 'unidad mediana' },
      { name: 'Avena en hojuelas', quantity: 40, unit: 'g' },
      { name: 'Whey protein', quantity: 30, unit: 'g' },
      { name: 'Mantequilla de maní', quantity: 15, unit: 'g' },
      { name: 'Leche o bebida vegetal', quantity: 300, unit: 'ml' },
      { name: 'Hielo', quantity: 1, unit: 'taza' },
    ],
    steps: [
      'Pela el plátano y agrégalo a la licuadora.',
      'Añade la avena, el whey protein, la mantequilla de maní y la leche.',
      'Agrega el hielo y licúa hasta obtener una textura homogénea.',
      'Sirve inmediatamente después del entrenamiento.',
    ],
    allergens: ['Maní', 'Leche (si se usa leche de vaca)'],
    substitutions: ['Mantequilla de maní por almendra; leche por bebida vegetal'],
    storage: 'Consumir al momento. No se recomienda guardar.',
    safetyNotes:
      'Contiene maní y whey protein; revisar alergias e intolerancias.',
    estimatedCostClp: 1400,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 520,
      proteinG: 35,
      carbsG: 60,
      fatG: 14,
      fiberG: 7,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'salmon-quinoa-esparragos',
    name: 'Salmón con quinoa y espárragos',
    category: 'Cenas',
    description:
      'Cena ligera y proteica con salmón, quinoa y espárragos. Rico en omega 3 y proteína.',
    servings: 2,
    prepMinutes: 10,
    cookMinutes: 20,
    difficulty: 'medio',
    ingredients: [
      { name: 'Salmón', quantity: 300, unit: 'g' },
      { name: 'Quinoa', quantity: 150, unit: 'g cruda' },
      { name: 'Espárragos', quantity: 200, unit: 'g' },
      { name: 'Limón', quantity: 1, unit: 'unidad' },
      { name: 'Aceite de oliva', quantity: 10, unit: 'ml' },
      { name: 'Sal y pimienta', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Cocina la quinoa según las instrucciones del paquete.',
      'Sazona el salmón con sal, pimienta y jugo de limón.',
      'Cocina el salmón en una sartén con aceite de oliva, piel hacia abajo, hasta que esté dorado.',
      'Agrega los espárragos a la sartén los últimos 5 minutos de cocción.',
      'Sirve el salmón con los espárragos y la quinoa.',
    ],
    allergens: ['Pescado'],
    substitutions: ['Salmón por trucha o merluza; quinoa por arroz integral'],
    storage: 'Conservar refrigerado en recipiente hermético hasta 2 días.',
    safetyNotes:
      'El pescado debe cocinarse completamente. Embarazadas deben evitar pescado crudo o poco cocido.',
    estimatedCostClp: 6500,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 420,
      proteinG: 38,
      carbsG: 35,
      fatG: 15,
      fiberG: 5,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'yogur-frutos-secos',
    name: 'Yogur griego con frutos secos',
    category: 'Snacks',
    description:
      'Snack rápido y proteico con yogur griego, frutos secos y miel. Ideal entre comidas.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 0,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Yogur griego natural', quantity: 150, unit: 'g' },
      { name: 'Nueces', quantity: 20, unit: 'g' },
      { name: 'Almendras', quantity: 10, unit: 'g' },
      { name: 'Miel', quantity: 10, 'unit': 'g' },
      { name: 'Canela', quantity: 1, 'unit': 'pizca' },
    ],
    steps: [
      'Coloca el yogur griego en un bowl.',
      'Agrega las nueces y almendras picadas.',
      'Rocía con miel y espolvorea canela.',
      'Mezcla y consume inmediatamente.',
    ],
    allergens: ['Lácteos', 'Frutos secos'],
    substitutions: ['Yogur por yogur vegetal; miel por estevia'],
    storage: 'Consumir al momento. No se recomienda guardar.',
    safetyNotes:
      'Contiene lácteos y frutos secos; revisar alergias e intolerancias.',
    estimatedCostClp: 1100,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 280,
      proteinG: 15,
      carbsG: 22,
      fatG: 14,
      fiberG: 3,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'mousse-chocolate-aguacate',
    name: 'Mousse de chocolate y aguacate',
    category: 'Postres saludables',
    description:
      'Postre saludable y cremoso con aguacate, cacao en polvo y endulzante natural.',
    servings: 2,
    prepMinutes: 10,
    cookMinutes: 0,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Aguacate maduro', quantity: 1, unit: 'unidad mediana' },
      { name: 'Cacao en polvo sin azúcar', quantity: 20, unit: 'g' },
      { name: 'Leche vegetal', quantity: 60, unit: 'ml' },
      { name: 'Miel o sirope de agave', quantity: 20, unit: 'g' },
      { name: 'Extracto de vainilla', quantity: 2, unit: 'ml' },
      { name: 'Sal', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Corta el aguacate y retira la pulpa.',
      'Coloca todos los ingredientes en una licuadora o procesador.',
      'Licúa hasta obtener una textura cremosa y homogénea.',
      'Refrigera 30 minutos antes de servir.',
      'Decora con frutos rojos o nibs de cacao si deseas.',
    ],
    allergens: [],
    substitutions: ['Leche vegetal por leche de vaca; miel por azúcar de coco'],
    storage: 'Conservar refrigerado en recipiente hermético hasta 2 días.',
    safetyNotes:
      'Contiene grasas saludables del aguacate. Consumir con moderación por su densidad calórica.',
    estimatedCostClp: 1800,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 220,
      proteinG: 5,
      carbsG: 18,
      fatG: 16,
      fiberG: 7,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'hamburguesa-garbanzo',
    name: 'Hamburguesa de garbanzo',
    category: 'Vegetarianas',
    description:
      'Hamburguesa vegetal casera con garbanzo, avena y especias. Fuente de proteína vegetal y fibra.',
    servings: 4,
    prepMinutes: 15,
    cookMinutes: 15,
    difficulty: 'medio',
    ingredients: [
      { name: 'Garbanzos cocidos', quantity: 400, unit: 'g' },
      { name: 'Avena en hojuelas', quantity: 60, unit: 'g' },
      { name: 'Cebolla', quantity: 1, unit: 'unidad mediana' },
      { name: 'Ajo', quantity: 2, unit: 'dientes' },
      { name: 'Zanahoria rallada', quantity: 1, unit: 'unidad mediana' },
      { name: 'Comino y pimentón', quantity: 5, unit: 'g' },
      { name: 'Aceite de oliva', quantity: 15, unit: 'ml' },
      { name: 'Sal y pimienta', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Escurre y enjuaga los garbanzos. Machaca parcialmente con un tenedor.',
      'Pica la cebolla, el ajo y la zanahoria rallada.',
      'Mezcla todos los ingredientes en un bowl hasta formar una masa manejable.',
      'Forma hamburguesas del tamaño deseado.',
      'Cocina en una sartén con aceite de oliva 5-7 minutos por lado.',
      'Sirve en pan integral con ensalada.',
    ],
    allergens: [],
    substitutions: ['Avena por pan rallado; agregar queso rallado si no es vegano'],
    storage: 'Conservar crudas refrigeradas hasta 2 días o cocidas hasta 3 días.',
    safetyNotes:
      'Cocinar completamente antes de consumir.',
    estimatedCostClp: 2400,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 290,
      proteinG: 14,
      carbsG: 38,
      fatG: 9,
      fiberG: 10,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'curry-garbanzo-espinacas',
    name: 'Curry de garbanzo y espinacas',
    category: 'Veganas',
    description:
      'Curry vegano con garbanzos, espinacas y leche de coco. Saborizante y nutritivo.',
    servings: 4,
    prepMinutes: 10,
    cookMinutes: 25,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Garbanzos cocidos', quantity: 400, unit: 'g' },
      { name: 'Espinacas frescas', quantity: 200, unit: 'g' },
      { name: 'Leche de coco', quantity: 200, unit: 'ml' },
      { name: 'Cebolla', quantity: 1, unit: 'unidad mediana' },
      { name: 'Ajo', quantity: 3, unit: 'dientes' },
      { name: 'Jengibre', quantity: 10, unit: 'g' },
      { name: 'Pasta de curry', quantity: 15, unit: 'g' },
      { name: 'Aceite de oliva', quantity: 15, unit: 'ml' },
      { name: 'Sal', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Pica la cebolla, el ajo y el jengibre.',
      'Sofríe en aceite hasta que la cebolla esté transparente.',
      'Agrega la pasta de curry y cocina 1 minuto.',
      'Agrega los garbanzos y la leche de coco. Cocina 15 minutos.',
      'Añade las espinacas y cocina hasta que se ablanden.',
      'Sirve con arroz integral.',
    ],
    allergens: [],
    substitutions: ['Leche de coco por crema de cacahuete; servir con quinoa'],
    storage: 'Conservar refrigerado hasta 4 días o congelar por hasta 1 mes.',
    safetyNotes:
      'Recalentar completamente antes de consumir.',
    estimatedCostClp: 3200,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 310,
      proteinG: 13,
      carbsG: 32,
      fatG: 13,
      fiberG: 11,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'tortilla-claras-espinacas',
    name: 'Tortilla de claras y espinacas',
    category: 'Altas en proteína',
    description:
      'Tortilla rápida de claras de huevo con espinacas. Alta en proteína, baja en grasa.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 8,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Claras de huevo', quantity: 200, unit: 'ml' },
      { name: 'Espinacas frescas', quantity: 60, unit: 'g' },
      { name: 'Queso fresco', quantity: 30, unit: 'g' },
      { name: 'Aceite de oliva', quantity: 5, unit: 'ml' },
      { name: 'Sal y pimienta', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Calienta el aceite en una sartén antiadherente.',
      'Agrega las espinacas y saltea hasta que se ablanden.',
      'Vierte las claras de huevo y cocina a fuego medio.',
      'Agrega el queso fresco al centro y dobla la tortilla.',
      'Cocina 2-3 minutos más y sirve.',
    ],
    allergens: ['Huevos', 'Lácteos'],
    substitutions: ['Espinacas por acelga o kale; queso fresco por tofu'],
    storage: 'Consumir al momento. No se recomienda guardar.',
    safetyNotes: 'Cocinar las claras completamente para evitar salmonela.',
    estimatedCostClp: 1300,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 180,
      proteinG: 24,
      carbsG: 6,
      fatG: 6,
      fiberG: 2,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'bowl-quinoa-pollo',
    name: 'Bowl de quinoa y pollo',
    category: 'Meal prep',
    description:
      'Bowl para preparar con antelación: quinoa, pollo, vegetales asados y aderezo ligero.',
    servings: 4,
    prepMinutes: 15,
    cookMinutes: 30,
    difficulty: 'medio',
    ingredients: [
      { name: 'Quinoa', quantity: 300, unit: 'g cruda' },
      { name: 'Pechuga de pollo', quantity: 500, unit: 'g' },
      { name: 'Brócoli', quantity: 300, unit: 'g' },
      { name: 'Zanahoria', quantity: 2, unit: 'unidades medianas' },
      { name: 'Aceite de oliva', quantity: 30, unit: 'ml' },
      { name: 'Limón', quantity: 2, unit: 'unidades' },
      { name: 'Sal y pimienta', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Cocina la quinoa según las instrucciones del paquete.',
      'Corta el pollo en cubos y sazona con sal, pimienta y jugo de limón.',
      'Corta el brócoli y la zanahoria en trozos.',
      'Asa el pollo y los vegetales en el horno a 200°C por 20-25 minutos.',
      'Arma los bowls: quinoa base, pollo y vegetales encima.',
      'Aliña con aceite de oliva y jugo de limón.',
    ],
    allergens: [],
    substitutions: ['Pollo por tofu o garbanzos; quinoa por arroz integral'],
    storage: 'Conservar refrigerado en recipientes individuales hasta 4 días.',
    safetyNotes: 'Recalentar completamente antes de consumir.',
    estimatedCostClp: 4800,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 410,
      proteinG: 35,
      carbsG: 45,
      fatG: 12,
      fiberG: 8,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'batido-pre-entreno',
    name: 'Batido pre-entreno',
    category: 'Alimentación deportiva',
    description:
      'Batido rápido antes de entrenar con avena, plátano y proteína para energía sostenida.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 0,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Plátano', quantity: 1, unit: 'unidad mediana' },
      { name: 'Avena en hojuelas', quantity: 40, unit: 'g' },
      { name: 'Whey protein', quantity: 25, unit: 'g' },
      { name: 'Leche o bebida vegetal', quantity: 250, unit: 'ml' },
      { name: 'Miel', quantity: 10, unit: 'g' },
    ],
    steps: [
      'Pela el plátano y agrégalo a la licuadora.',
      'Añade la avena, el whey protein, la leche y la miel.',
      'Licúa hasta obtener una textura homogénea.',
      'Bebe 30-45 minutos antes de entrenar.',
    ],
    allergens: ['Leche (si se usa leche de vaca)'],
    substitutions: ['Leche por bebida de avena o almendra; miel por sirope de agave'],
    storage: 'Consumir al momento. No se recomienda guardar.',
    safetyNotes: 'Contiene whey protein; revisar tolerancia a la lactosa.',
    estimatedCostClp: 1100,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 380,
      proteinG: 26,
      carbsG: 52,
      fatG: 6,
      fiberG: 6,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'tortilla-francesa-jamon-queso',
    name: 'Tortilla francesa con jamón y queso',
    category: 'Desayunos',
    description:
      'Desayuno rápido y proteico con huevo, jamón y queso. Ideal para empezar el día con energía.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 5,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Huevos', quantity: 2, unit: 'unidades' },
      { name: 'Jamón', quantity: 50, unit: 'g' },
      { name: 'Queso fresco', quantity: 30, unit: 'g' },
      { name: 'Aceite de oliva', quantity: 5, unit: 'ml' },
      { name: 'Sal y pimienta', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Bate los huevos en un bowl con sal y pimienta.',
      'Calienta el aceite en una sartén antiadherente.',
      'Agrega los huevos batidos y cocina a fuego medio.',
      'Añade el jamón y el queso en el centro.',
      'Dobla la tortilla y cocina 1-2 minutos más.',
      'Sirve inmediatamente.',
    ],
    allergens: ['Huevos', 'Lácteos'],
    substitutions: ['Jamón por pavo o tofu; queso por vegetal'],
    storage: 'Consumir al momento. No se recomienda guardar.',
    safetyNotes: 'Cocinar los huevos completamente.',
    estimatedCostClp: 1100,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 290,
      proteinG: 18,
      carbsG: 4,
      fatG: 22,
      fiberG: 1,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'lomo-saltado-light',
    name: 'Lomo saltado light',
    category: 'Cenas',
    description:
      'Versión saludable del clásico peruano: lomo saltado con menos aceite y más vegetales.',
    servings: 2,
    prepMinutes: 15,
    cookMinutes: 20,
    difficulty: 'medio',
    ingredients: [
      { name: 'Lomo vetado', quantity: 300, unit: 'g' },
      { name: 'Papa', quantity: 2, unit: 'unidades medianas' },
      { name: 'Cebolla roja', quantity: 1, unit: 'unidad mediana' },
      { name: 'Tomate', quantity: 1, unit: 'unidad mediana' },
      { name: 'Ají amarillo', quantity: 1, unit: 'cucharada' },
      { name: 'Salsa de soya', quantity: 15, unit: 'ml' },
      { name: 'Vinagre de vino', quantity: 10, unit: 'ml' },
      { name: 'Aceite de oliva', quantity: 15, unit: 'ml' },
      { name: 'Sal y pimienta', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Corta la carne en tiras y sazona con sal y pimienta.',
      'Corta las papas en gajos y hiérvelas o hornéalas con poco aceite.',
      'Corta la cebolla y el tomate en gajos.',
      'Sella la carne en una sartén caliente con aceite.',
      'Agrega la cebolla y el tomate, cocina 2 minutos.',
      'Añade el ají, la soya y el vinagre. Cocina 1 minuto más.',
      'Sirve con las papas.',
    ],
    allergens: ['Soya'],
    substitutions: ['Carne por pollo o tofu; papa por camote'],
    storage: 'Conservar refrigerado hasta 2 días.',
    safetyNotes: 'Cocinar la carne completamente.',
    estimatedCostClp: 5200,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 480,
      proteinG: 32,
      carbsG: 38,
      fatG: 18,
      fiberG: 5,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'fruta-yogur-granola',
    name: 'Fruta con yogur y granola',
    category: 'Snacks',
    description:
      'Snack rápido y nutritivo con yogur griego, fruta de temporada y granola casera.',
    servings: 1,
    prepMinutes: 5,
    cookMinutes: 0,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Yogur griego natural', quantity: 150, unit: 'g' },
      { name: 'Frututa de temporada', quantity: 150, unit: 'g' },
      { name: 'Granola casera', quantity: 30, unit: 'g' },
      { name: 'Miel', quantity: 10, unit: 'g' },
      { name: 'Canela', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Coloca el yogur en un bowl.',
      'Corta la fruta en trozos y agrégala.',
      'Espolvorea la granola por encima.',
      'Rocía con miel y espolvorea canela.',
      'Mezcla y consume inmediatamente.',
    ],
    allergens: ['Lácteos', 'Frutos secos (según granola)'],
    substitutions: ['Yogur por yogur vegetal; miel por sirope de agave'],
    storage: 'Consumir al momento. No se recomienda guardar.',
    safetyNotes: 'Contiene lácteos; revisar alergias.',
    estimatedCostClp: 1400,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 260,
      proteinG: 12,
      carbsG: 38,
      fatG: 8,
      fiberG: 4,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'ensalada-garbanzo',
    name: 'Ensalada de garbanzo',
    category: 'Comidas económicas',
    description:
      'Ensalada nutritiva y económica con garbanzo, vegetales y aderezo de limón.',
    servings: 4,
    prepMinutes: 15,
    cookMinutes: 0,
    difficulty: 'fácil',
    ingredients: [
      { name: 'Garbanzos cocidos', quantity: 400, unit: 'g' },
      { name: 'Tomate', quantity: 2, unit: 'unidades medianas' },
      { name: 'Pepino', quantity: 1, unit: 'unidad mediana' },
      { name: 'Cebolla roja', quantity: 0.5, unit: 'unidad mediana' },
      { name: 'Perejil fresco', quantity: 1, unit: 'manojo' },
      { name: 'Aceite de oliva', quantity: 30, unit: 'ml' },
      { name: 'Limón', quantity: 2, unit: 'unidades' },
      { name: 'Sal y pimienta', quantity: 1, unit: 'pizca' },
    ],
    steps: [
      'Escurre y enjuaga los garbanzos.',
      'Corta el tomate, el pepino y la cebolla en cubos.',
      'Pica el perejil finamente.',
      'Mezcla todos los ingredientes en un bowl.',
      'Aliña con aceite de oliva, jugo de limón, sal y pimienta.',
      'Refrigera 15 minutos antes de servir.',
    ],
    allergens: [],
    substitutions: ['Garbanzo por lentejas; agregar aguacate'],
    storage: 'Conservar refrigerado hasta 3 días.',
    safetyNotes: 'Lavar bien los vegetales antes de consumir.',
    estimatedCostClp: 2600,
    costSource: 'Precios referenciales de supermercado, Santiago, Chile. Noviembre 2026.',
    costUpdatedAt: '2026-11-30',
    nutritionPerServing: {
      calories: 290,
      proteinG: 11,
      carbsG: 38,
      fatG: 10,
      fiberG: 12,
      estimated: true,
      sourceIds: [],
    },
    sourceIds: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const recipe = RECIPES.find((r) => r.slug === slug);
  if (!recipe) return {};

  return {
    title: `${recipe.name} | NutriFit`,
    description: recipe.description,
    alternates: { canonical: `${SITE_URL}/recetas/${slug}` },
    openGraph: {
      title: `${recipe.name} | NutriFit`,
      description: recipe.description,
      url: `${SITE_URL}/recetas/${slug}`,
      type: 'article',
    },
  };
}

export default async function RecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = RECIPES.find((r) => r.slug === slug);

  if (!recipe) {
    notFound();
  }

  const isDraft = recipe.status !== 'published';

  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Recetas', href: '/recetas' },
        { label: recipe.category, href: `/recetas/categoria/${recipe.category.toLowerCase().replace(/\s+/g, '-')}` },
        { label: recipe.name, href: `/recetas/${slug}` },
      ]} />

      <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
            {recipe.name}
          </h1>
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium border ${
              isDraft
                ? 'bg-amber-100 text-amber-800 border-amber-200'
                : 'bg-green-100 text-green-800 border-green-200'
            }`}
          >
            {isDraft ? 'Borrador' : 'Publicado'}
          </span>
        </div>
      </div>

      {isDraft && (
        <div className="mb-6 rounded-md bg-amber-50 p-4 border border-amber-100">
          <p className="text-sm text-amber-800">
            Esta receta es un borrador. Los valores nutricionales son estimaciones
            y no deben usarse como referencia sin verificación de fuentes.
          </p>
        </div>
      )}

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="rounded-xl border border-line bg-paper p-6">
            <h2 className="text-lg font-bold text-ink mb-4">Descripción</h2>
            <p className="text-sm text-muted-foreground">{recipe.description}</p>
          </div>

          <div className="rounded-xl border border-line bg-paper p-6">
            <h2 className="text-lg font-bold text-ink mb-4">Ingredientes</h2>
            <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-2">
              {recipe.ingredients.map((ing) => (
                <li key={ing.name}>
                  {ing.quantity} {ing.unit} de {ing.name}
                  {ing.note && ` (${ing.note})`}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-paper p-6">
            <h2 className="text-lg font-bold text-ink mb-4">Preparación</h2>
            <ol className="list-decimal pl-6 text-sm text-muted-foreground space-y-3">
              {recipe.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-xl border border-line bg-paper p-6">
            <h3 className="text-sm font-semibold text-ink uppercase tracking-wider mb-3">
              Datos de la receta
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between border-b border-line pb-1">
                <dt className="text-muted-foreground">Porciones</dt>
                <dd className="text-ink">{recipe.servings}</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-1">
                <dt className="text-muted-foreground">Preparación</dt>
                <dd className="text-ink">{recipe.prepMinutes} min</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-1">
                <dt className="text-muted-foreground">Cocción</dt>
                <dd className="text-ink">{recipe.cookMinutes} min</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-1">
                <dt className="text-muted-foreground">Dificultad</dt>
                <dd className="text-ink capitalize">{recipe.difficulty}</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-1">
                <dt className="text-muted-foreground">Costo estimado</dt>
                <dd className="text-ink">${recipe.estimatedCostClp.toLocaleString('es-CL')}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[10px] text-muted-foreground leading-relaxed">
              {recipe.costSource} · Actualizado {recipe.costUpdatedAt}
            </p>
          </div>

          <div className="rounded-xl border border-line bg-paper p-6">
            <h3 className="text-sm font-semibold text-ink uppercase tracking-wider mb-3">
              Alérgenos
            </h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              {recipe.allergens.map((a) => (
                <li key={a}>• {a}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-paper p-6">
            <h3 className="text-sm font-semibold text-ink uppercase tracking-wider mb-3">
              Sustituciones
            </h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              {recipe.substitutions.map((s) => (
                <li key={s}>• {s}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-paper p-6">
            <h3 className="text-sm font-semibold text-ink uppercase tracking-wider mb-3">
              Conservación
            </h3>
            <p className="text-sm text-muted-foreground">{recipe.storage}</p>
          </div>

          <div className="rounded-xl border border-line bg-paper p-6">
            <h3 className="text-sm font-semibold text-ink uppercase tracking-wider mb-3">
              Nota de seguridad
            </h3>
            <p className="text-sm text-muted-foreground">{recipe.safetyNotes}</p>
          </div>
        </div>
      </div>

      <div className="mt-12 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Información nutricional estimada (por porción)</h2>
        <EvidenceTable
          rows={[
            {
              tipo: 'Calorías',
              nivel: 'Insuficiente',
              descripcion: `${recipe.nutritionPerServing.calories} kcal por porción (estimación)`,
            },
            {
              tipo: 'Proteínas',
              nivel: 'Insuficiente',
              descripcion: `${recipe.nutritionPerServing.proteinG} g`,
            },
            {
              tipo: 'Carbohidratos',
              nivel: 'Insuficiente',
              descripcion: `${recipe.nutritionPerServing.carbsG} g`,
            },
            {
              tipo: 'Grasas',
              nivel: 'Insuficiente',
              descripcion: `${recipe.nutritionPerServing.fatG} g`,
            },
            ...(recipe.nutritionPerServing.fiberG
              ? [{ tipo: 'Fibra', nivel: 'Insuficiente', descripcion: `${recipe.nutritionPerServing.fiberG} g` }]
              : []),
          ] as EvidenceRow[]}
        />
        <p className="mt-3 text-[10px] text-muted-foreground leading-relaxed">
          Los valores son estimaciones calculadas a partir de tablas de composición de alimentos y
          pueden variar según marca, preparación, cocción y tamaño real de la porción. No son una
          prescripción clínica.
        </p>
      </div>

      <div className="mt-12">
        <SourceList sources={[]} />
      </div>

      <div className="mt-12 pt-8 border-t border-line text-xs text-muted-foreground">
        Actualizado: {new Date(recipe.updatedAt).toLocaleDateString('es-CL')}
      </div>
    </section>
  );
}
