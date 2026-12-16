'use client';

import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { ArrowDownAZ, ArrowUpAZ, ChevronDown, Copy, Pencil, Search, Trash2, X, Camera } from 'lucide-react';
import { apiFetch, getSessionUser } from '@/lib/api';
import { toast, useConfirm } from '@/lib/feedback';
import { marginCls, marginOf, stockLevel } from '@/lib/admin/format';
import { normalizeHeader, parseNum } from '@/lib/admin/validate';
import { generateSku, normalizeSku, skuError } from '@/lib/sku';
import type { AdminProduct, AdminVariant, AdminSupplier } from '@/types/admin';
import type { ProductDraftSource } from '@/types/productDraft';
import { BarcodeScanner } from './BarcodeScanner';
import { AiDraftSheet } from './productos/AiDraftSheet';
import type { AiDraftResult } from './productos/AiDraftSheet';
import { draftToForm } from '@/lib/admin/productDraft';
import {
  loadQueue,
  makeQueueItem,
  MAX_QUEUE,
  patchQueueItem,
  saveQueue,
  type QueuedDraft,
} from '@/lib/admin/aiDraftQueue';

let xlsxModule: typeof import('xlsx') | null = null;
async function getXlsx() {
  if (!xlsxModule) xlsxModule = await import('xlsx');
  return xlsxModule;
}

type EditProductForm = {
  name: string;
  sku: string;
  barcode: string;
  category: string;
  brand: string;
  basePrice: string;
  costPrice: string;
  comparePrice: string;
  description: string;
  registroIsp: string;
  size: string;
  servings: string;
  ingredients: string;
  descriptionShort: string;
  seoTitle: string;
  reason: string;
  supplierId: string;
  lowStockThreshold: string;
  variants: {
    id?: string;
    variantName: string;
    sku: string;
    barcode: string;
    price: string;
    costPrice: string;
    stock: string;
    lowStockAlert: string;
  }[];
};

export function Productos({
  products,
  token,
  onChanged,
}: {
  products: AdminProduct[];
  token: string;
  onChanged: () => void;
}) {
  const [edits, setEdits] = useState<Record<string, { stock?: string; price?: string; cost?: string }>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiAllowed, setAiAllowed] = useState(false);
  const [aiQueue, setAiQueue] = useState<QueuedDraft[]>([]);
  const [queueReady, setQueueReady] = useState(false);
  const [approving, setApproving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [editForm, setEditForm] = useState<EditProductForm | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '', sku: '', barcode: '', basePrice: '', costPrice: '', comparePrice: '', category: '', brand: '',
    description: '', registroIsp: '', size: '', servings: '', ingredients: '', descriptionShort: '', seoTitle: '',
    supplierId: '', lowStockThreshold: '',
    aiSources: null as ProductDraftSource[] | null,
    aiConfidence: null as Record<string, number> | null,
  });
  const [formVariants, setFormVariants] = useState([
    { variantName: '', sku: '', barcode: '', price: '', costPrice: '', stock: '', lowStockAlert: '5' },
  ]);
  const [importResult, setImportResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [compactMode, setCompactMode] = useState(true);
  const [importing, setImporting] = useState(false);
  const [barcodeScannerTarget, setBarcodeScannerTarget] = useState<{ type: 'product' | 'variant'; variantIdx?: number; mode: 'create' | 'edit' } | null>(null);
  const [suppliers, setSuppliers] = useState<AdminSupplier[]>([]);
  const [taxonomies, setTaxonomies] = useState<{ categories: { id: string; name: string }[]; brands: { id: string; name: string }[] }>({ categories: [], brands: [] });
  const [skuAuto, setSkuAuto] = useState(true);
  const [flavorInput, setFlavorInput] = useState('');
  const [dupCheck, setDupCheck] = useState<{ exact: any[]; similar: any[] } | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'stock'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 50;
  const confirm = useConfirm();

  const resetPage = () => setPage(0);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    taxonomies.categories.forEach((c) => cats.add(c.name));
    products.forEach((p) => { if (p.category?.name) cats.add(p.category.name); });
    return Array.from(cats).sort((a, b) => a.localeCompare(b));
  }, [products, taxonomies]);

  const brandOptions = useMemo(() => {
    const brands = new Set<string>();
    taxonomies.brands.forEach((b) => brands.add(b.name));
    products.forEach((p) => {
      const name = p.brandName || (typeof p.brand === 'object' && p.brand ? p.brand.name : '');
      if (name) brands.add(name);
    });
    return Array.from(brands).sort((a, b) => a.localeCompare(b));
  }, [products, taxonomies]);

  useEffect(() => {
    apiFetch<AdminSupplier[]>('/suppliers', { token })
      .then((data) => setSuppliers(Array.isArray(data) ? data.filter((s) => s.isActive !== false) : []))
      .catch(() => {});
    apiFetch<any>('/products/taxonomies', { token })
      .then((data) => setTaxonomies({
        categories: Array.isArray(data?.categories) ? data.categories : [],
        brands: Array.isArray(data?.brands) ? data.brands : [],
      }))
      .catch(() => {});
  }, [token]);

  // El perfil vive en localStorage: solo ADMIN puede usar el asistente.
  useEffect(() => {
    setAiAllowed(getSessionUser()?.role === 'ADMIN');
  }, []);

  // Cola de borradores IA: solo en este dispositivo, expira en 24 h.
  useEffect(() => {
    setAiQueue(loadQueue());
    setQueueReady(true);
  }, []);
  useEffect(() => {
    if (queueReady) saveQueue(aiQueue);
  }, [aiQueue, queueReady]);

  const filteredProducts = useMemo(() => {
    let list = products;
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const hay = `${p.name} ${p.sku || ''} ${p.brandName || (typeof p.brand === 'object' && p.brand ? p.brand.name : '') || ''} ${p.supplier?.name || ''} ${p.category?.name || ''} ${p.barcode || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (categoryFilter) {
      list = list.filter((p) => p.category?.name === categoryFilter);
    }
    if (statusFilter === 'active') list = list.filter((p) => p.active !== false);
    if (statusFilter === 'inactive') list = list.filter((p) => p.active === false);
    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      if (sortBy === 'price') cmp = (a.price ?? 0) - (b.price ?? 0);
      if (sortBy === 'stock') {
        const stockA = a.variants?.reduce((s, v) => s + (v.stock ?? 0), 0) ?? 0;
        const stockB = b.variants?.reduce((s, v) => s + (v.stock ?? 0), 0) ?? 0;
        cmp = stockA - stockB;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [products, search, categoryFilter, statusFilter, sortBy, sortDir]);

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const pagedProducts = useMemo(() => {
    return filteredProducts.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  }, [filteredProducts, page]);

  const setEdit = (variantId: string, field: 'stock' | 'price' | 'cost', value: string) => {
    setEdits((d) => ({ ...d, [variantId]: { ...d[variantId], [field]: value } }));
  };

  const save = async (p: AdminProduct, v: AdminVariant, current: number) => {
    const e = edits[v.id];
    const stockRaw = e?.stock;
    const priceRaw = e?.price;
    const costRaw = e?.cost;

    if (stockRaw !== undefined) {
      const next = Number(stockRaw);
      if (Number.isNaN(next) || next < 0) {
        toast.error('El valor de stock no es válido (debe ser un número ≥ 0).');
        return;
      }
    }
    setSaving(v.id);
    try {
      const apiCalls: Promise<any>[] = [];
      if (stockRaw !== undefined) {
        const next = Number(stockRaw);
        if (next !== current) {
          apiCalls.push(apiFetch(`/products/${v.id}/stock`, { method: 'PATCH', token, body: { quantity: next - current } }));
        }
      }
      if (priceRaw !== undefined) {
        const next = Number(priceRaw);
        if (!Number.isNaN(next) && next >= 0 && next !== v.price) {
          apiCalls.push(apiFetch(`/products/${v.id}/price`, { method: 'PATCH', token, body: { price: next } }));
        }
      }
      if (costRaw !== undefined) {
        const next = Number(costRaw);
        if (!Number.isNaN(next) && next >= 0 && next !== v.costPrice) {
          apiCalls.push(apiFetch(`/products/${p.id}`, { method: 'PATCH', token, body: { variants: [{ id: v.id, costPrice: next }] } }));
        }
      }
      if (apiCalls.length > 0) await Promise.all(apiCalls);
    } catch (err: any) {
      toast.error(err?.message || 'Error al actualizar.');
    } finally {
      setEdits((d) => { const n = { ...d }; delete n[v.id]; return n; });
      try { await onChanged(); } catch {}
      setSaving(null);
    }
  };

  const setVariant = (i: number, field: string, value: string) =>
    setFormVariants((vs) => vs.map((v, idx) => (idx === i ? { ...v, [field]: value } : v)));

  const updateFormField = (field: 'name' | 'category' | 'brand' | 'barcode', value: string) => {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (skuAuto && (field === 'name' || field === 'category') && next.name.trim()) {
        next.sku = generateSku(next.category, next.name);
      }
      return next;
    });
  };

  const setSku = (value: string) => {
    setSkuAuto(false);
    setForm((f) => ({ ...f, sku: value }));
  };

  const runDupCheck = async (name: string, barcode: string, excludeId?: string) => {
    if (!name.trim() && !barcode.trim()) return null;
    try {
      const params = new URLSearchParams();
      if (name.trim()) params.set('name', name.trim());
      if (barcode.trim()) params.set('barcode', barcode.trim());
      if (excludeId) params.set('excludeId', excludeId);
      const res = await apiFetch<{ exact: any[]; similar: any[] }>(`/products/duplicates?${params.toString()}`, { token });
      const safe = { exact: Array.isArray(res?.exact) ? res.exact : [], similar: Array.isArray(res?.similar) ? res.similar : [] };
      setDupCheck(safe);
      return safe;
    } catch {
      return null;
    }
  };

  /** Rellena precio/costo de las variantes que aún no tienen valor. */
  const inheritPricing = (field: 'price' | 'costPrice', value: string) => {
    if (!value.trim()) return;
    setFormVariants((vs) => vs.map((v) => (v[field].trim() ? v : { ...v, [field]: value })));
  };

  const applyPricingToAll = () => {
    setFormVariants((vs) => vs.map((v) => ({
      ...v,
      price: form.basePrice.trim() ? form.basePrice : v.price,
      costPrice: form.costPrice.trim() ? form.costPrice : v.costPrice,
    })));
  };

  /** Crea una fila por sabor, heredando precio/costo del producto. */
  const addFlavors = () => {
    const flavors = flavorInput.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
    if (flavors.length === 0) return;
    setFormVariants((vs) => {
      const keep = vs.filter((v) => v.variantName.trim() || v.sku.trim() || v.barcode.trim() || v.price.trim() || v.costPrice.trim() || v.stock.trim());
      const rows = flavors.map((flavor) => ({
        variantName: flavor,
        sku: '',
        barcode: '',
        price: form.basePrice,
        costPrice: form.costPrice,
        stock: '',
        lowStockAlert: '5',
      }));
      return [...keep, ...rows];
    });
    setFlavorInput('');
  };

  const resetCreateForm = () => {
    setForm({
      name: '', sku: '', barcode: '', basePrice: '', costPrice: '', comparePrice: '', category: '', brand: '',
      description: '', registroIsp: '', size: '', servings: '', ingredients: '', descriptionShort: '', seoTitle: '',
      supplierId: '', lowStockThreshold: '', aiSources: null, aiConfidence: null,
    });
    setFormVariants([{ variantName: '', sku: '', barcode: '', price: '', costPrice: '', stock: '', lowStockAlert: '5' }]);
    setSkuAuto(true);
    setFlavorInput('');
    setDupCheck(null);
  };

  /** Rellena el formulario de creación con un borrador de IA. No guarda nada. */
  const applyAiDraft = (draft: AiDraftResult) => {
    const { form: filled, variants } = draftToForm(draft);
    const sku = filled.sku.trim() || generateSku(filled.category, filled.name);

    setForm((prev) => ({
      ...prev,
      ...filled,
      sku,
      aiSources: draft.sources || [],
      aiConfidence: draft.confidence || {},
      // La IA nunca define precio: no arrastramos lo que quedó de otra ficha.
      basePrice: '',
      costPrice: '',
      comparePrice: '',
      supplierId: '',
    }));
    setFormVariants(
      variants.length > 0
        ? variants
        : [{ variantName: '', sku: '', barcode: '', price: '', costPrice: '', stock: '', lowStockAlert: '5' }],
    );
    setSkuAuto(false);
    setDupCheck({
      exact: Array.isArray(draft.duplicates?.exact) ? draft.duplicates.exact : [],
      similar: Array.isArray(draft.duplicates?.similar) ? draft.duplicates.similar : [],
    });
    setShowForm(true);
    setAiOpen(false);
    requestAnimationFrame(() => {
      document.getElementById('nf-product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  /** Guarda el borrador en la cola local. No crea el producto. */
  const queueDraft = (draft: AiDraftResult) => {
    if (aiQueue.length >= MAX_QUEUE) {
      toast.error(`La cola está llena (${MAX_QUEUE}). Aprueba o limpia antes de agregar más.`);
      return;
    }
    const exact = draft.duplicates?.exact?.[0];
    const similar = (draft.duplicates?.similar || []).slice(0, 2).map((s: any) => s.name);
    const duplicateWarning = exact
      ? `Barcode ya registrado en "${exact.name}".`
      : similar.length
        ? `Nombres parecidos: ${similar.join(', ')}.`
        : undefined;

    setAiQueue((prev) => [
      ...prev,
      makeQueueItem(draft, {
        duplicateWarning,
        duplicateIsExact: !!exact,
        duplicates: draft.duplicates,
      }),
    ]);
    setAiOpen(false);
    toast.success('Borrador agregado a la cola. Asigna precio antes de aprobar.');
  };

  /** Abre un item de la cola en el formulario y lo saca de la cola. */
  const editQueuedDraft = (item: QueuedDraft) => {
    const sku = item.sku.trim() || generateSku(item.category, item.name, item.size);
    setForm((prev) => ({
      ...prev,
      name: item.name,
      sku,
      barcode: item.barcode,
      category: item.category,
      brand: item.brand,
      description: item.description,
      registroIsp: item.registroIsp,
      size: item.size,
      servings: item.servings,
      ingredients: item.ingredients,
      descriptionShort: item.descriptionShort,
      seoTitle: item.seoTitle,
      basePrice: item.basePrice,
      costPrice: item.costPrice,
      aiSources: item.aiSources || [],
      aiConfidence: item.aiConfidence || {},
    }));
    setFormVariants(
      item.flavors.length > 0
        ? item.flavors.map((flavor) => ({
            variantName: flavor,
            sku: '',
            barcode: '',
            price: item.basePrice,
            costPrice: item.costPrice,
            stock: '0',
            lowStockAlert: '5',
          }))
        : [{ variantName: '', sku: '', barcode: '', price: '', costPrice: '', stock: '', lowStockAlert: '5' }],
    );
    setSkuAuto(false);
    setDupCheck(item.duplicates ?? null);
    setAiQueue((prev) => prev.filter((i) => i.id !== item.id));
    setShowForm(true);
    requestAnimationFrame(() => {
      document.getElementById('nf-product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  /** Crea los productos pendientes en secuencia, con resultado por fila. */
  const approveAiQueue = async () => {
    const pending = aiQueue.filter((item) => item.status === 'pending');
    if (!pending.length) {
      toast.info('No hay borradores pendientes en la cola.');
      return;
    }
    const withoutPrice = pending.filter((item) => !(Number(item.basePrice) > 0));
    if (withoutPrice.length) {
      toast.error(`Falta precio en ${withoutPrice.length} borrador(es). Nada se creó.`);
      return;
    }
    const newCategories = Array.from(
      new Set(
        pending
          .map((item) => item.category.trim())
          .filter(Boolean)
          .filter((name) => categories.length > 0 && !categories.some((c) => c.toLowerCase() === name.toLowerCase())),
      ),
    );
    const ok = await confirm({
      title: 'Aprobar borradores',
      message: `¿Crear ${pending.length} producto(s)? Stock inicial 0 y los precios son los que revisaste en la cola.${
        newCategories.length ? `\n\nSe crearán categorías nuevas: ${newCategories.join(', ')}.` : ''
      }`,
      confirmLabel: 'Aprobar todos',
    });
    if (!ok) return;

    setApproving(true);
    let created = 0;
    let failed = 0;
    for (const item of pending) {
      setAiQueue((prev) => patchQueueItem(item.id, { status: 'saving', error: undefined })(prev));
      try {
        if (item.duplicateIsExact) throw new Error(item.duplicateWarning || 'El barcode ya está registrado.');
        const price = Number(item.basePrice);
        const cost = Number(item.costPrice) || 0;
        const sku = item.sku.trim() ? normalizeSku(item.sku) : generateSku(item.category, item.name, item.size);
        // Sin sabores también debe existir una variante: en POS, cero variantes
        // cae al fallback de stock 999 y permitiría vender stock inexistente.
        const flavors = item.flavors.length ? item.flavors : ['Única'];
        await apiFetch('/products', {
          method: 'POST',
          token,
          body: {
            name: item.name,
            sku,
            barcode: item.barcode || undefined,
            basePrice: price,
            costPrice: cost,
            category: item.category,
            brand: item.brand,
            description: item.description || undefined,
            registroIsp: item.registroIsp || undefined,
            size: item.size || undefined,
            servings: item.servings ? Number(item.servings) : undefined,
            ingredients: item.ingredients || undefined,
            descriptionShort: item.descriptionShort || undefined,
            seoTitle: item.seoTitle || undefined,
            aiSources: item.aiSources || [],
            aiConfidence: item.aiConfidence || {},
            variants: flavors.map((flavor) => ({
              variantName: flavor,
              price,
              costPrice: cost,
              stock: 0,
              lowStockAlert: 5,
            })),
          },
        });
        setAiQueue((prev) => patchQueueItem(item.id, { status: 'done' })(prev));
        created += 1;
      } catch (err: any) {
        setAiQueue((prev) => patchQueueItem(item.id, { status: 'error', error: err?.message || 'No se pudo crear' })(prev));
        failed += 1;
      }
    }
    setApproving(false);
    if (created > 0) await onChanged();
    if (failed === 0) toast.success(`${created} producto(s) creado(s).`);
    else if (created === 0) toast.error('Ningún producto se pudo crear. Revisa el detalle por fila.');
    else toast.info(`${created} creado(s), ${failed} con error.`);
  };

  const openDuplicate = (p: AdminProduct) => {
    const name = `${p.name} (copia)`;
    setForm({
      name,
      sku: generateSku(p.category?.name || '', name),
      barcode: '',
      basePrice: String(p.price ?? ''),
      costPrice: String(p.costPrice ?? ''),
      comparePrice: String(p.comparePrice ?? ''),
      category: p.category?.name || '',
      brand: p.brandName || (typeof p.brand === 'object' && p.brand ? p.brand.name : ''),
      description: p.description || '',
      registroIsp: p.registroIsp || '',
      size: p.size || '',
      servings: p.servings != null ? String(p.servings) : '',
      ingredients: p.ingredients || '',
      descriptionShort: p.descriptionShort || '',
      seoTitle: p.seoTitle || '',
      supplierId: p.supplierId || '',
      lowStockThreshold: p.lowStockThreshold != null ? String(p.lowStockThreshold) : '',
      aiSources: null,
      aiConfidence: null,
    });
    const variants = p.variants || [];
    setFormVariants(variants.length > 0
      ? variants.map((v) => ({
          variantName: v.name,
          sku: '',
          barcode: '',
          price: String(v.price ?? ''),
          costPrice: String(v.costPrice ?? ''),
          stock: '',
          lowStockAlert: String(v.lowStockAlert ?? 5),
        }))
      : [{ variantName: '', sku: '', barcode: '', price: '', costPrice: '', stock: '', lowStockAlert: '5' }]);
    setSkuAuto(false);
    setFlavorInput('');
    setDupCheck(null);
    setShowForm(true);
    requestAnimationFrame(() => {
      document.getElementById('nf-product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const create = async () => {
    if (!form.name.trim()) {
      toast.error('El nombre del producto es obligatorio.');
      return;
    }
    if (!form.category.trim()) {
      toast.error('Selecciona o escribe una categoría.');
      return;
    }
    if (form.sku.trim()) {
      const skuErr = skuError(form.sku);
      if (skuErr) {
        toast.error(skuErr);
        return;
      }
    }
    for (const v of formVariants) {
      if (!v.sku.trim()) continue;
      const err = skuError(v.sku);
      if (err) {
        toast.error(`SKU variante "${v.variantName || 'sin nombre'}": ${err}`);
        return;
      }
    }
    const invalidVariant = formVariants.find((v) => !v.variantName.trim() && !v.sku.trim() && !v.barcode.trim());
    if (invalidVariant) {
      toast.error('Cada variante necesita nombre, SKU o código de barras.');
      return;
    }

    const dup = await runDupCheck(form.name, form.barcode);
    if (dup?.exact?.length) {
      toast.error(`El código de barras ya existe en "${dup.exact[0].name}".`);
      return;
    }
    const similarMsg = dup?.similar?.length
      ? `\n\nPosible duplicado por nombre: ${dup.similar.map((s: any) => s.name).join(', ')}.`
      : '';
    const newCategory = form.category.trim() && categories.length > 0 && !categories.some((c) => c.toLowerCase() === form.category.trim().toLowerCase())
      ? `\n\nLa categoría "${form.category.trim()}" es nueva y se creará.`
      : '';
    const ok = await confirm({
      title: 'Crear producto',
      message: `¿Crear producto "${form.name}"?${similarMsg}${newCategory}`,
      confirmLabel: 'Crear',
    });
    if (!ok) return;
    setSubmitting(true);
    try {
      await apiFetch('/products', {
        method: 'POST',
        token,
        body: {
          name: form.name,
          sku: form.sku.trim() ? normalizeSku(form.sku) : undefined,
          barcode: form.barcode || undefined,
          basePrice: form.basePrice.trim() ? Number(form.basePrice) : undefined,
          costPrice: form.costPrice.trim() ? Number(form.costPrice) : undefined,
          comparePrice: form.comparePrice.trim() ? Number(form.comparePrice) : undefined,
          category: form.category,
          brand: form.brand,
          description: form.description,
          registroIsp: form.registroIsp,
          size: form.size || undefined,
          servings: form.servings ? Number(form.servings) : undefined,
          ingredients: form.ingredients || undefined,
          descriptionShort: form.descriptionShort || undefined,
          seoTitle: form.seoTitle || undefined,
          aiSources: form.aiSources || [],
          aiConfidence: form.aiConfidence || {},
          supplierId: form.supplierId || undefined,
          lowStockThreshold: form.lowStockThreshold ? Number(form.lowStockThreshold) : undefined,
          variants: formVariants
            .filter((v) => v.variantName.trim() || v.sku.trim())
            .map((v) => ({
              variantName: v.variantName,
              sku: v.sku.trim() ? normalizeSku(v.sku) : undefined,
              barcode: v.barcode || undefined,
              price: v.price.trim() ? Number(v.price) : undefined,
              costPrice: v.costPrice.trim() ? Number(v.costPrice) : undefined,
              stock: Math.max(0, Number(v.stock) || 0),
              lowStockAlert: Number(v.lowStockAlert) || 5,
            })),
        },
      });
      setShowForm(false);
      resetCreateForm();
      await onChanged();
    } catch (err: any) {
      toast.error(err?.message || 'Error al crear el producto.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (p: AdminProduct) => {
    setEditing(p);
    setDupCheck(null);
    setEditForm({
      name: p.name,
      sku: p.sku || '',
      barcode: p.barcode || '',
      category: p.category?.name || '',
      brand: p.brandName || (typeof p.brand === 'object' && p.brand ? p.brand.name : ''),
      basePrice: String(p.price ?? ''),
      costPrice: String(p.costPrice ?? 0),
      comparePrice: String(p.comparePrice ?? ''),
      description: p.description || '',
      registroIsp: p.registroIsp || '',
      size: p.size || '',
      servings: p.servings != null ? String(p.servings) : '',
      ingredients: p.ingredients || '',
      descriptionShort: p.descriptionShort || '',
      seoTitle: p.seoTitle || '',
      reason: '',
      supplierId: p.supplierId || '',
      lowStockThreshold: p.lowStockThreshold != null ? String(p.lowStockThreshold) : '',
      variants: (p.variants || []).map((v) => ({
        id: v.id,
        variantName: v.name,
        sku: v.sku,
        barcode: v.barcode || '',
        price: String(v.price ?? ''),
        costPrice: String(v.costPrice ?? 0),
        stock: String(v.stock ?? 0),
        lowStockAlert: String(v.lowStockAlert ?? 5),
      })),
    });
  };

  const setEditVariant = (i: number, field: string, value: string) =>
    setEditForm((f) =>
      f
        ? {
            ...f,
            variants: f.variants.map((v, idx) => (idx === i ? { ...v, [field]: value } : v)),
          }
        : f,
    );

  const saveEdit = async () => {
    if (!editing || !editForm) return;
    if (!editForm.name.trim()) {
      toast.error('El nombre del producto es obligatorio.');
      return;
    }
    if (editForm.sku.trim()) {
      const skuErr = skuError(editForm.sku);
      if (skuErr) {
        toast.error(skuErr);
        return;
      }
    }
    for (const v of editForm.variants) {
      if (!v.sku.trim()) continue;
      const err = skuError(v.sku);
      if (err) {
        toast.error(`SKU variante "${v.variantName || 'sin nombre'}": ${err}`);
        return;
      }
    }
    const stockChanges = editForm.variants
      .map((v) => ({ id: v.id, old: (editing.variants || []).find((x) => x.id === v.id)?.stock ?? 0, next: Number(v.stock) || 0 }))
      .filter((s) => s.id && s.next !== s.old);

    if (stockChanges.length > 0 && !editForm.reason.trim()) {
      toast.error('Los cambios de stock necesitan un motivo (campo "Motivo de ajuste de stock").');
      return;
    }

    const dup = await runDupCheck(editForm.name, editForm.barcode, editing.id);
    if (dup?.exact?.length) {
      toast.error(`El código de barras ya existe en "${dup.exact[0].name}".`);
      return;
    }
    if (dup?.similar?.length) {
      const ok = await confirm({
        title: 'Posible duplicado',
        message: `Ya existe un producto parecido: ${dup.similar.map((s: any) => s.name).join(', ')}. ¿Guardar igual?`,
        confirmLabel: 'Guardar igual',
      });
      if (!ok) return;
    }

    setSubmitting(true);
    try {
      await apiFetch(`/products/${editing.id}`, {
        method: 'PATCH',
        token,
        body: {
          name: editForm.name,
          sku: editForm.sku.trim() ? normalizeSku(editForm.sku) : undefined,
          barcode: editForm.barcode || null,
          category: editForm.category,
          brand: editForm.brand,
          basePrice: editForm.basePrice.trim() ? Number(editForm.basePrice) : undefined,
          costPrice: editForm.costPrice.trim() ? Number(editForm.costPrice) : undefined,
          comparePrice: editForm.comparePrice.trim() ? Number(editForm.comparePrice) : undefined,
          description: editForm.description,
          registroIsp: editForm.registroIsp,
          size: editForm.size,
          servings: editForm.servings ? Number(editForm.servings) : null,
          ingredients: editForm.ingredients,
          descriptionShort: editForm.descriptionShort,
          seoTitle: editForm.seoTitle,
          supplierId: editForm.supplierId || null,
          lowStockThreshold: editForm.lowStockThreshold ? Number(editForm.lowStockThreshold) : null,
          variants: editForm.variants.map((v) => ({
            id: v.id,
            variantName: v.variantName,
            sku: v.sku.trim() ? normalizeSku(v.sku) : undefined,
            barcode: v.barcode || null,
            price: Number(v.price) || undefined,
            costPrice: Number(v.costPrice) || undefined,
            lowStockAlert: Number(v.lowStockAlert) || 5,
          })),
        },
      });

      for (const sc of stockChanges) {
        await apiFetch(`/products/${sc.id}/adjust-stock`, {
          method: 'PATCH',
          token,
          body: { newStock: sc.next, reason: editForm.reason },
        });
      }

      setEditing(null);
      setEditForm(null);
      await onChanged();
    } catch (err: any) {
      toast.error(err?.message || 'Error al guardar el producto.');
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (p: AdminProduct) => {
    const ok = await confirm({
      title: 'Desactivar producto',
      message: `¿Desactivar el producto "${p.name}"? No se eliminará del historial de ventas.`,
      cancelLabel: 'No',
      confirmLabel: 'Sí, desactivar',
      danger: true,
    });
    if (!ok) return;
    setDeleting(p.id);
    try {
      await apiFetch(`/products/${p.id}`, { method: 'DELETE', token });
      await onChanged();
    } catch (err: any) {
      toast.error(err?.message || 'Error al eliminar el producto.');
    } finally {
      setDeleting(null);
    }
  };

  const exportExcel = async () => {
    const rows: Record<string, unknown>[] = [];
    for (const p of filteredProducts) {
      const base = {
        producto: p.name,
        sku_producto: p.sku || '',
        barcode: p.barcode || '',
        categoria: p.category?.name || '',
        marca: typeof p.brand === 'object' ? (p.brand as any)?.name ?? '' : p.brand ?? '',
        precio_base: p.price ?? '',
        costo_base: p.costPrice ?? '',
        precio_tachado: p.comparePrice ?? '',
        descripcion: p.description || '',
      };
      const vs = p.variants && p.variants.length > 0 ? p.variants : [];
      if (vs.length === 0) {
        rows.push({ ...base, variante: '', sku_variante: '', barcode_variante: '', precio_variante: '', costo_variante: '', stock: '', alerta_stock: '' });
      } else {
        for (const v of vs) {
          rows.push({ ...base, variante: v.name, sku_variante: v.sku, barcode_variante: v.barcode || '', precio_variante: v.price ?? '', costo_variante: v.costPrice ?? '', stock: v.stock ?? '', alerta_stock: v.lowStockAlert ?? '' });
        }
      }
    }
    const XLSX = await getXlsx();
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 30 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 40 }, { wch: 20 }, { wch: 18 }, { wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 8 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, ws, 'Productos');
    const d = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `nutrifit-productos-${d}.xlsx`);
  };

  const handleImportFile = async (file: File) => {
    setImporting(true);
    setImportResult(null);
    try {
      const XLSX = await getXlsx();
      const buffer = await file.arrayBuffer();
      let wb: import('xlsx').WorkBook;
      if (/\.csv$/i.test(file.name)) {
        const head = new TextDecoder().decode(new Uint8Array(buffer).slice(0, 16384)).split(/\r?\n/)[0] || '';
        const semi = (head.match(/;/g) || []).length;
        const comma = (head.match(/,/g) || []).length;
        const tab = (head.match(/\t/g) || []).length;
        const FS = semi > comma && semi >= tab ? ';' : tab > comma && tab >= semi ? '\t' : ',';
        wb = XLSX.read(buffer, { type: 'array', FS, raw: true });
      } else {
        wb = XLSX.read(buffer, { type: 'array', raw: true });
      }
      const sheet = wb.Sheets[wb.SheetNames[0]];
      if (!sheet || !sheet['!ref']) {
        setImportResult({ ok: false, msg: 'El archivo está vacío o no tiene datos.' });
        return;
      }
      let rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      if (rows.length === 0) {
        setImportResult({ ok: false, msg: 'El archivo está vacío o no tiene datos.' });
        return;
      }
      const header = Object.keys(rows[0]).reduce<Record<string, string>>((acc, k) => {
        acc[normalizeHeader(k)] = k;
        return acc;
      }, {});
      const get = (r: Record<string, unknown>, key: string) => r[header[key] ?? ''] ?? '';
      const grouped = new Map<string, Record<string, unknown>[]>();
      for (const r of rows) {
        const sku = String(get(r, 'sku_producto') || '').trim();
        const key = sku || `name:${String(get(r, 'producto') || '').trim().toLowerCase()}`;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key)?.push(r);
      }
      let created = 0;
      let updated = 0;
      let errors = 0;
      let lastError = '';
      for (const [, rs] of grouped) {
        const first = rs[0];
        const skuP = String(get(first, 'sku_producto') || '').trim();
        if (skuP) {
          const err = skuError(skuP);
          if (err) {
            errors++;
            lastError = `${String(get(first, 'producto') || '?')}: SKU ${err}`;
            continue;
          }
        }
        const nameP = String(get(first, 'producto') || '').trim();
        const existing = skuP
          ? products.find((p) => p.sku && p.sku.toLowerCase() === skuP.toLowerCase())
          : products.find((p) => p.name.toLowerCase() === nameP.toLowerCase());
        const variants = rs
          .filter((r) => String(get(r, 'sku_variante') || '').trim() || String(get(r, 'variante') || '').trim())
          .map((r) => {
            const vSku = String(get(r, 'sku_variante') || '').trim();
            if (vSku) {
              const err = skuError(vSku);
              if (err) throw new Error(`SKU variante: ${err}`);
            }
            return {
              variantName: String(get(r, 'variante') || '').trim(),
              sku: vSku ? normalizeSku(vSku) : undefined,
              barcode: String(get(r, 'barcode_variante') || '').trim() || undefined,
              price: parseNum(get(r, 'precio_variante')),
              costPrice: parseNum(get(r, 'costo_variante')),
              stock: parseNum(get(r, 'stock')),
              lowStockAlert: parseNum(get(r, 'alerta_stock')),
            };
          });
        try {
          if (existing) {
            const existingVariants = existing.variants || [];
            const variantPayload = variants.map((v) => {
              const match = existingVariants.find((ev) => v.sku && ev.sku && ev.sku.toLowerCase() === v.sku.toLowerCase());
              return { ...v, id: match?.id ?? undefined };
            });
            await apiFetch(`/products/${existing.id}`, {
              method: 'PATCH',
              token,
              body: {
                name: nameP || existing.name,
                sku: skuP ? normalizeSku(skuP) : undefined,
                barcode: String(get(first, 'barcode') || '').trim() || undefined,
                category: String(get(first, 'categoria') || '').trim() || undefined,
                brand: String(get(first, 'marca') || '').trim() || undefined,
                basePrice: parseNum(get(first, 'precio_base')),
                costPrice: parseNum(get(first, 'costo_base')),
                comparePrice: parseNum(get(first, 'precio_tachado')),
                description: String(get(first, 'descripcion') || '').trim() || undefined,
                variants: variantPayload,
              },
            });
            updated++;
          } else {
            await apiFetch('/products', {
              method: 'POST',
              token,
              body: {
                name: nameP,
                sku: skuP ? normalizeSku(skuP) : undefined,
                barcode: String(get(first, 'barcode') || '').trim() || undefined,
                category: String(get(first, 'categoria') || 'Otros').trim(),
                brand: String(get(first, 'marca') || '').trim() || undefined,
                basePrice: parseNum(get(first, 'precio_base')),
                costPrice: parseNum(get(first, 'costo_base')),
                comparePrice: parseNum(get(first, 'precio_tachado')),
                description: String(get(first, 'descripcion') || '').trim() || undefined,
                variants,
              },
            });
            created++;
          }
        } catch (err: any) {
          errors++;
          const detail = err?.message || err?.statusText || 'Error desconocido';
          lastError = `${nameP || skuP || '?'}: ${detail}`;
        }
      }
      const summary = errors === 0
        ? `Importación lista: ${created} creado(s), ${updated} actualizado(s).`
        : `Importación: ${created} creado(s), ${updated} actualizado(s), ${errors} con error.${lastError ? '\n' + lastError : ''}`;
      setImportResult({ ok: errors === 0, msg: summary });
      await onChanged();
    } catch (err: any) {
      setImportResult({ ok: false, msg: err?.message || 'No se pudo leer el archivo. Revisa que sea un .xlsx o .csv válido.' });
    } finally {
      setImporting(false);
    }
  };

  const handleBarcodeScan = useCallback((code: string) => {
    if (!barcodeScannerTarget) return;
    if (barcodeScannerTarget.type === 'product') {
      if (barcodeScannerTarget.mode === 'create') setForm((f) => ({ ...f, barcode: code }));
      else setEditForm((f) => f ? { ...f, barcode: code } : f);
    } else {
      if (barcodeScannerTarget.mode === 'create') setVariant(barcodeScannerTarget.variantIdx!, 'barcode', code);
      else setEditVariant(barcodeScannerTarget.variantIdx!, 'barcode', code);
    }
    setBarcodeScannerTarget(null);
    toast.success(`Barcode: ${code}`);
  }, [barcodeScannerTarget]);

  const ScanBtn = ({ type, variantIdx, mode }: { type: 'product' | 'variant'; variantIdx?: number; mode: 'create' | 'edit' }) => (
    <button type="button" onClick={() => setBarcodeScannerTarget({ type, variantIdx, mode })} className="shrink-0 p-2 rounded-lg bg-soft border border-line text-ink active:scale-95" title="Escanear barcode">
      <Camera className="h-4 w-4" />
    </button>
  );

  return (
    <div className="pb-24 lg:pb-0">
      <datalist id="nf-categories">
        {categories.map((c) => <option key={c} value={c} />)}
      </datalist>
      <datalist id="nf-brands">
        {brandOptions.map((b) => <option key={b} value={b} />)}
      </datalist>
      {barcodeScannerTarget && <BarcodeScanner onDetect={handleBarcodeScan} onClose={() => setBarcodeScannerTarget(null)} />}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">
          {search || categoryFilter || statusFilter !== 'all'
            ? `${filteredProducts.length} de ${products.length} producto(s)`
            : `${products.length} producto(s)`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); resetPage(); }}
              placeholder="Buscar…"
              className="input pl-8 py-2 text-sm max-w-[160px]"
            />
          </div>
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); resetPage(); }}
              className="input py-2 text-sm pr-6 appearance-none"
            >
              <option value="">Todas las categorías</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown size={12} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted" />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as typeof statusFilter); resetPage(); }}
              className="input py-2 text-sm pr-6 appearance-none"
            >
              <option value="all">Todos</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>
            <ChevronDown size={12} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted" />
          </div>
          <button
            onClick={() => { setSortDir((d) => d === 'asc' ? 'desc' : 'asc'); }}
            className="ds-btn-secondary px-2 py-2 text-xs"
            title={`Ordenar por ${sortBy} ${sortDir === 'asc' ? 'descendente' : 'ascendente'}`}
          >
            {sortDir === 'asc' ? <ArrowDownAZ size={14} /> : <ArrowUpAZ size={14} />}
          </button>
          <label className={`relative inline-flex cursor-pointer items-center ds-btn-secondary px-3 py-2 text-xs ${importing ? 'opacity-50 pointer-events-none' : ''}`}>
            {importing ? 'Importando…' : 'Importar'}
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="absolute inset-0 cursor-pointer opacity-0"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  handleImportFile(f);
                  e.target.value = '';
                }
              }}
            />
          </label>
          <button onClick={exportExcel} className="ds-btn-secondary px-3 py-2 text-xs">
            Exportar {filteredProducts.length < products.length ? `(${filteredProducts.length})` : ''}
          </button>
          <button
            onClick={() => setCompactMode((c) => !c)}
            className="ds-btn-secondary px-3 py-2 text-xs"
            title={compactMode ? 'Vista detallada' : 'Vista compacta'}
          >
            {compactMode ? '📋 Compacta' : '📊 Detalle'}
          </button>
          <button onClick={() => setShowForm((s) => !s)} className="ds-btn-accent px-4 py-2 text-xs">
            {showForm ? 'Cancelar' : '+ Nuevo'}
          </button>
          {aiAllowed && (
            <button onClick={() => setAiOpen(true)} className="ds-btn-secondary px-4 py-2 text-xs">
              ✨ Crear con IA
            </button>
          )}
        </div>
      </div>

      {importResult && (
        <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${importResult.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {importResult.msg}
        </div>
      )}

      {aiAllowed && aiQueue.length > 0 && (
        <section className="mb-6 rounded-3xl border border-line bg-paper p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-base uppercase">Cola de borradores IA</p>
              <p className="text-[11px] text-muted">Máx. {MAX_QUEUE} · expira en 24 h · stock inicial 0</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={approveAiQueue}
                disabled={approving || !aiQueue.some((item) => item.status === 'pending')}
                className="ds-btn-accent px-3 py-2 text-xs disabled:opacity-40"
              >
                {approving ? 'Aprobando…' : `Aprobar todos (${aiQueue.filter((item) => item.status === 'pending').length})`}
              </button>
              <button
                onClick={() => setAiQueue((prev) => prev.filter((item) => item.status !== 'done'))}
                className="ds-btn-secondary px-3 py-2 text-xs"
              >
                Limpiar completados
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {aiQueue.map((item) => {
              const badge =
                item.status === 'done'
                  ? 'bg-emerald-100 text-emerald-800'
                  : item.status === 'error'
                    ? 'bg-red-100 text-red-800'
                    : item.status === 'saving'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800';
              const label = item.status === 'done' ? 'creado' : item.status === 'saving' ? 'creando' : item.status;
              const locked = item.status === 'saving' || item.status === 'done';
              return (
                <div key={item.id} className="rounded-2xl border border-line px-3 py-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{item.name || 'Sin nombre'}</p>
                      <p className="text-[11px] text-muted">
                        {[item.category, item.brand, item.size].filter(Boolean).join(' · ') || 'Sin categoría'}
                        {' · '}
                        {item.flavors.length ? `${item.flavors.length} sabor(es)` : 'sin sabores'}
                      </p>
                      {item.duplicateWarning && (
                        <p className="mt-1 text-[11px] text-red-700">⚠️ {item.duplicateWarning}</p>
                      )}
                      {item.error && <p className="mt-1 text-[11px] text-red-700">Error: {item.error}</p>}
                    </div>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${badge}`}>{label}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-end gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted">
                      Precio (CLP)
                      <input
                        value={item.basePrice}
                        onChange={(e) =>
                          setAiQueue((prev) => patchQueueItem(item.id, { basePrice: e.target.value.replace(/[^\d.]/g, '') })(prev))
                        }
                        disabled={locked}
                        placeholder="Ej: 24990"
                        inputMode="numeric"
                        className="input mt-1 w-32 disabled:opacity-50"
                      />
                    </label>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted">
                      Costo (CLP)
                      <input
                        value={item.costPrice}
                        onChange={(e) =>
                          setAiQueue((prev) => patchQueueItem(item.id, { costPrice: e.target.value.replace(/[^\d.]/g, '') })(prev))
                        }
                        disabled={locked}
                        placeholder="Opcional"
                        inputMode="numeric"
                        className="input mt-1 w-32 disabled:opacity-50"
                      />
                    </label>
                    {item.duplicateWarning && !item.duplicateIsExact && (
                      <button
                        onClick={() =>
                          setAiQueue((prev) => patchQueueItem(item.id, { duplicateWarning: undefined })(prev))
                        }
                        className="px-2 py-2 text-xs text-amber-700 hover:text-amber-900"
                        title="El nombre es parecido, pero no es un barcode duplicado"
                      >
                        Ignorar aviso
                      </button>
                    )}
                    <button onClick={() => editQueuedDraft(item)} className="ds-btn-secondary px-3 py-2 text-xs">
                      Editar en formulario
                    </button>
                    <button
                      onClick={() => setAiQueue((prev) => prev.filter((i) => i.id !== item.id))}
                      className="px-2 py-2 text-xs text-muted hover:text-red-600"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {showForm && (
        <div id="nf-product-form" className="mb-6 scroll-mt-24 rounded-3xl border border-line bg-paper p-6">
          <p className="font-display text-lg uppercase">Nuevo producto</p>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              value={form.name}
              onChange={(e) => updateFormField('name', e.target.value)}
              onBlur={() => runDupCheck(form.name, form.barcode)}
              placeholder="Nombre *"
              className="input md:col-span-2"
              autoComplete="off"
            />
            <div>
              <input
                value={form.sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="SKU (automático si queda vacío)"
                className="input"
                autoComplete="off"
              />
              <p className="mt-1 text-[10px] text-muted">Se sugiere desde categoría + nombre; el backend garantiza unicidad.</p>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                value={form.barcode}
                onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))}
                onBlur={() => runDupCheck(form.name, form.barcode)}
                placeholder="Código de barras (EAN-13, UPC-A)"
                className="input flex-1"
                inputMode="numeric"
                autoComplete="off"
              />
              <ScanBtn type="product" mode="create" />
            </div>
            {dupCheck && (dupCheck.exact.length > 0 || dupCheck.similar.length > 0) && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 md:col-span-2">
                {dupCheck.exact.length > 0 && (
                  <p className="font-bold">Barcode ya registrado: {dupCheck.exact[0].name} ({dupCheck.exact[0].sku})</p>
                )}
                {dupCheck.similar.length > 0 && (
                  <p className={dupCheck.exact.length > 0 ? 'mt-1' : ''}>
                    Nombres parecidos: {dupCheck.similar.map((s: any) => `${s.name} (${Math.round(s.score * 100)}%)`).join(' · ')}
                  </p>
                )}
              </div>
            )}
            <input value={form.category} onChange={(e) => updateFormField('category', e.target.value)} placeholder="Categoría * (ej: Whey Protein)" className="input" list="nf-categories" autoComplete="off" />
            <input value={form.brand} onChange={(e) => updateFormField('brand', e.target.value)} placeholder="Marca (ej: FullEnergic)" className="input" list="nf-brands" autoComplete="off" />
            <input
              value={form.basePrice}
              onChange={(e) => setForm((f) => ({ ...f, basePrice: e.target.value }))}
              onBlur={(e) => inheritPricing('price', e.target.value)}
              placeholder="Precio base"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              className="input"
            />
            <input
              value={form.costPrice}
              onChange={(e) => setForm((f) => ({ ...f, costPrice: e.target.value }))}
              onBlur={(e) => inheritPricing('costPrice', e.target.value)}
              placeholder="Costo (para margen)"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              className="input"
            />
            <input value={form.comparePrice} onChange={(e) => setForm((f) => ({ ...f, comparePrice: e.target.value }))} placeholder="Precio tachado (opcional)" type="number" inputMode="numeric" min="0" step="1" className="input" />
            <select value={form.supplierId} onChange={(e) => setForm((f) => ({ ...f, supplierId: e.target.value }))} className="input">
              <option value="">Sin proveedor</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input value={form.lowStockThreshold} onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: e.target.value }))} placeholder="Umbral stock bajo (global: 5)" type="number" inputMode="numeric" min="1" step="1" className="input" />
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Descripción (opcional)" className="input md:col-span-2" rows={2} />
            <input value={form.registroIsp} onChange={(e) => setForm((f) => ({ ...f, registroIsp: e.target.value }))} placeholder="Registro ISP N° (opcional)" className="input" />
            <input value={form.size} onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))} placeholder="Tamaño / presentación (ej: 1 kg, 30 servicios)" className="input" />
            <input value={form.servings} onChange={(e) => setForm((f) => ({ ...f, servings: e.target.value }))} placeholder="N° de porciones (opcional)" type="number" inputMode="numeric" min="1" step="1" className="input" />
            <input value={form.seoTitle} onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))} placeholder="Título SEO (opcional)" className="input md:col-span-2" />
            <textarea value={form.descriptionShort} onChange={(e) => setForm((f) => ({ ...f, descriptionShort: e.target.value }))} placeholder="Descripción corta (opcional)" className="input md:col-span-2" rows={2} />
            <textarea value={form.ingredients} onChange={(e) => setForm((f) => ({ ...f, ingredients: e.target.value }))} placeholder="Ingredientes (opcional)" className="input md:col-span-2" rows={2} />
          </div>

          <div className="mt-6 flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted">Variantes</p>
            <button type="button" onClick={applyPricingToAll} className="text-xs font-bold text-accent">
              Aplicar precio/costo a todas
            </button>
          </div>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              value={flavorInput}
              onChange={(e) => setFlavorInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFlavors(); } }}
              placeholder="Sabores en lote: Vainilla, Chocolate, Frutilla"
              className="input flex-1"
            />
            <button type="button" onClick={addFlavors} className="ds-btn-secondary px-3 py-2 text-xs">
              + Agregar sabores
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {formVariants.map((v, i) => (
              <div key={i} className="grid grid-cols-2 gap-2 md:grid-cols-8">
                <input value={v.variantName} onChange={(e) => setVariant(i, 'variantName', e.target.value)} placeholder="Variante (ej: Vainilla 1kg)" className="input md:col-span-2" />
                <input value={v.sku} onChange={(e) => setVariant(i, 'sku', e.target.value)} placeholder="SKU" className="input" />
                <div className="flex items-center gap-1">
                  <input value={v.barcode} onChange={(e) => setVariant(i, 'barcode', e.target.value)} placeholder="Barcode" className="input flex-1" inputMode="numeric" />
                  <ScanBtn type="variant" variantIdx={i} mode="create" />
                </div>
                <input value={v.price} onChange={(e) => setVariant(i, 'price', e.target.value)} placeholder="Precio" type="number" inputMode="numeric" min="0" step="1" className="input" />
                <input value={v.costPrice} onChange={(e) => setVariant(i, 'costPrice', e.target.value)} placeholder="Costo" type="number" inputMode="numeric" min="0" step="1" className="input" />
                <input value={v.stock} onChange={(e) => setVariant(i, 'stock', e.target.value)} placeholder="Stock" type="number" inputMode="numeric" min="0" step="1" className="input" />
                <div className="flex items-center gap-2">
                  <input value={v.lowStockAlert} onChange={(e) => setVariant(i, 'lowStockAlert', e.target.value)} placeholder="Alerta" type="number" inputMode="numeric" min="0" step="1" className="input" />
                  <button onClick={() => setFormVariants((vs) => vs.filter((_, idx) => idx !== i))} disabled={formVariants.length === 1} className="inline-flex items-center justify-center rounded-full p-1 text-red-500 transition hover:bg-red-50 disabled:opacity-30" title="Quitar variante">
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setFormVariants((vs) => [...vs, { variantName: '', sku: '', barcode: '', price: '', costPrice: '', stock: '', lowStockAlert: '5' }])} className="mt-2 text-xs font-bold text-accent">
            + Agregar variante
          </button>

          <div className="sticky bottom-[calc(72px+env(safe-area-inset-bottom))] z-30 -mx-6 mt-6 flex justify-end gap-2 border-t border-line bg-paper/95 px-6 py-3 backdrop-blur lg:bottom-0">
            <button onClick={() => setShowForm(false)} className="ds-btn-secondary px-4 py-2 text-xs">
              Cancelar
            </button>
            <button onClick={create} disabled={submitting} className="ds-btn-accent px-4 py-2 text-xs disabled:opacity-50">
              {submitting ? 'Guardando…' : 'Guardar producto'}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {pagedProducts.map((p) => {
          const variants = p.variants && p.variants.length > 0 ? p.variants : [];
          return (
            <div key={p.id} className="overflow-hidden rounded-3xl border border-line bg-paper">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-soft/50 px-4 py-3">
                <div className="min-w-0">
                  <p className="font-bold leading-snug">{p.name || p.sku || 'Producto sin nombre'}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {[p.sku, p.brandName, p.supplier?.name, p.category?.name].filter(Boolean).join(' · ') || '—'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {!p.active && <span className="text-[11px] font-bold text-red-500">INACTIVO</span>}
                  {(() => {
                    const totalStock = variants.reduce((s, v) => s + (v.stock ?? 0), 0);
                    const hasLow = variants.some((v) => stockLevel(v.stock ?? 0, v.lowStockAlert ?? 5).label !== 'ok');
                    if (hasLow) return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">Stock bajo</span>;
                    if (totalStock === 0) return <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600">Sin stock</span>;
                    return null;
                  })()}
                  <button
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-2 text-[11px] font-bold text-ink hover:border-accent min-h-[44px]"
                  >
                    <Pencil size={10} /> Editar
                  </button>
                  <button
                    onClick={() => openDuplicate(p)}
                    className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-2 text-[11px] font-bold text-ink hover:border-accent min-h-[44px]"
                    title="Duplicar como producto nuevo (sin stock ni barcode)"
                  >
                    <Copy size={10} /> Duplicar
                  </button>
                  <button
                    onClick={() => remove(p)}
                    disabled={deleting === p.id}
                    className="ds-btn-danger px-3 py-2 text-[11px] min-h-[44px]"
                  >
                    <Trash2 size={10} /> {deleting === p.id ? '…' : 'Desactivar'}
                  </button>
                </div>
              </div>

              {variants.length > 0 ? (
                compactMode ? (
                  /* ── Compact view: 3-column grid per variant ────────────── */
                  <div className="px-4 py-2">
                    <div className="grid grid-cols-3 gap-px bg-line/30 rounded-xl border border-line overflow-hidden">
                      {variants.map((v) => {
                        const lvl = stockLevel(v.stock, v.lowStockAlert);
                        const m = marginOf(v.price, v.costPrice);
                        return (
                          <div key={v.id} className="bg-paper px-3 py-2">
                            <p className="text-[11px] font-semibold text-ink truncate">{v.name || '—'}</p>
                            <div className="mt-1 grid grid-cols-3 gap-1 text-center">
                              <div>
                                <p className="text-[9px] text-muted uppercase">P</p>
                                <p className="text-[11px] font-bold text-ink">${(v.price ?? 0).toLocaleString('es-CL')}</p>
                              </div>
                              <div>
                                <p className="text-[9px] text-muted uppercase">C</p>
                                <p className="text-[11px] font-bold text-ink">${(v.costPrice ?? 0).toLocaleString('es-CL')}</p>
                              </div>
                              <div>
                                <p className="text-[9px] text-muted uppercase">S</p>
                                <p className={`text-[11px] font-bold ${lvl.cls}`}>{v.stock ?? 0}</p>
                              </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between">
                              <span className={`text-[9px] font-bold ${marginCls(m)}`}>{m}%</span>
                              <span className={`text-[9px] font-bold ${lvl.cls}`}>{lvl.label}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* ── Detailed view (original) ──────────────────────────── */
                  <div className="px-4 py-3">
                  <div className="hidden md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_auto] md:items-end md:gap-3">
                    <div className="border-b border-line pb-2 text-[10px] font-bold uppercase tracking-widest text-muted">Variante</div>
                    <div className="border-b border-line pb-2 text-[10px] font-bold uppercase tracking-widest text-muted">Precio</div>
                    <div className="border-b border-line pb-2 text-[10px] font-bold uppercase tracking-widest text-muted">Costo</div>
                    <div className="border-b border-line pb-2 text-[10px] font-bold uppercase tracking-widest text-muted">Stock</div>
                    <div className="border-b border-line pb-2 text-[10px] font-bold uppercase tracking-widest text-muted">Margen</div>
                    <div className="border-b border-line pb-2 text-right text-[10px] font-bold uppercase tracking-widest text-muted">Acciones</div>
                  </div>
                  <div className="divide-y divide-line/60">
                    {variants.map((v) => {
                      const lvl = stockLevel(v.stock, v.lowStockAlert);
                      return (
                        <div key={v.id} className="flex flex-col gap-2 py-3 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_auto] md:items-end md:gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{v.name}</p>
                            <p className="truncate font-mono text-[11px] text-muted">{v.sku || '—'}</p>
                          </div>
                          <label className="block">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted md:hidden">Precio</span>
                            <input
                              type="number"
                              value={edits[v.id]?.price ?? v.price}
                              disabled={saving === v.id}
                              onChange={(e) => setEdit(v.id, 'price', e.target.value)}
                              className="input w-full py-1.5 text-sm"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted md:hidden">Costo</span>
                            <input
                              type="number"
                              value={edits[v.id]?.cost ?? v.costPrice}
                              disabled={saving === v.id}
                              onChange={(e) => setEdit(v.id, 'cost', e.target.value)}
                              className="input w-full py-1.5 text-sm"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted md:hidden">Stock</span>
                            <div className="flex items-center gap-2">
                              {(() => {
                                const raw = edits[v.id]?.stock;
                                const displayStock = raw !== undefined ? (Number(raw) || 0) : v.stock;
                                const isInvalid = raw !== undefined && (Number.isNaN(Number(raw)) || Number(raw) < 0);
                                const lvlEdit = raw !== undefined ? stockLevel(displayStock, v.lowStockAlert) : lvl;
                                return (
                                  <>
                                    <input
                                      type="number"
                                      value={raw ?? v.stock}
                                      disabled={saving === v.id}
                                      onChange={(e) => setEdit(v.id, 'stock', e.target.value)}
                                      className={`input w-full py-1.5 text-sm ${isInvalid ? 'border-red-400 text-red-600' : lvlEdit.cls}`}
                                    />
                                    <span className={`shrink-0 text-[11px] font-bold ${isInvalid ? 'text-red-600' : lvlEdit.cls}`}>
                                      {isInvalid ? 'inválido' : lvlEdit.label}
                                    </span>
                                  </>
                                );
                              })()}
                            </div>
                          </label>
                          {(() => {
                            const m = marginOf(v.price, v.costPrice);
                            return (
                              <span className={`w-fit rounded-full border bg-soft px-2 py-0.5 text-[11px] font-bold ${marginCls(m)}`}>
                                margen {m}%
                              </span>
                            );
                          })()}
                          <div className="flex justify-end">
                            <button
                              disabled={saving === v.id}
                              onClick={() => save(p, v, v.stock)}
                              className="ds-btn-accent px-4 py-2 text-[11px] min-h-[44px] disabled:opacity-50"
                            >
                              {saving === v.id ? 'Guardando…' : 'Guardar'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                )
              ) : (
                <p className="px-4 py-4 text-center text-xs text-muted">Sin variantes registradas.</p>
              )}
            </div>
          );
        })}
        {filteredProducts.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">
            {products.length === 0 ? 'Sin productos.' : 'No hay resultados para tu búsqueda.'}
          </p>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 py-4">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="ds-btn-secondary px-3 py-2 text-xs min-h-[44px] disabled:opacity-30"
            >
              ← Anterior
            </button>
            <span className="text-xs text-muted">
              Página {page + 1} de {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="ds-btn-secondary px-3 py-2 text-xs min-h-[44px] disabled:opacity-30"
            >
              Siguiente →
            </button>
          </div>
        )}
      </div>

      {editing && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-paper p-6" onClick={(e) => e.stopPropagation()}>
            <p className="font-display text-xl uppercase">Editar producto</p>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              <input
                value={editForm.name}
                onChange={(e) => setEditForm((f) => (f ? { ...f, name: e.target.value } : f))}
                onBlur={() => runDupCheck(editForm.name, editForm.barcode, editing?.id)}
                placeholder="Nombre *"
                className="input md:col-span-2"
                autoComplete="off"
              />
              <input value={editForm.sku} onChange={(e) => setEditForm((f) => (f ? { ...f, sku: e.target.value } : f))} placeholder="SKU (vacío = conservar)" className="input" autoComplete="off" />
              <div className="flex items-center gap-1.5">
                <input
                  value={editForm.barcode}
                  onChange={(e) => setEditForm((f) => (f ? { ...f, barcode: e.target.value } : f))}
                  onBlur={() => runDupCheck(editForm.name, editForm.barcode, editing?.id)}
                  placeholder="Código de barras"
                  className="input flex-1"
                  inputMode="numeric"
                  autoComplete="off"
                />
                <ScanBtn type="product" mode="edit" />
              </div>
              {dupCheck && (dupCheck.exact.length > 0 || dupCheck.similar.length > 0) && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 md:col-span-2">
                  {dupCheck.exact.length > 0 && (
                    <p className="font-bold">Barcode ya registrado: {dupCheck.exact[0].name} ({dupCheck.exact[0].sku})</p>
                  )}
                  {dupCheck.similar.length > 0 && (
                    <p className={dupCheck.exact.length > 0 ? 'mt-1' : ''}>
                      Nombres parecidos: {dupCheck.similar.map((s: any) => `${s.name} (${Math.round(s.score * 100)}%)`).join(' · ')}
                    </p>
                  )}
                </div>
              )}
              <input value={editForm.category} onChange={(e) => setEditForm((f) => (f ? { ...f, category: e.target.value } : f))} placeholder="Categoría" className="input" list="nf-categories" autoComplete="off" />
              <input value={editForm.brand} onChange={(e) => setEditForm((f) => (f ? { ...f, brand: e.target.value } : f))} placeholder="Marca" className="input" list="nf-brands" autoComplete="off" />
              <input value={editForm.basePrice} onChange={(e) => setEditForm((f) => (f ? { ...f, basePrice: e.target.value } : f))} placeholder="Precio base" type="number" inputMode="numeric" min="0" step="1" className="input" />
              <input value={editForm.costPrice} onChange={(e) => setEditForm((f) => (f ? { ...f, costPrice: e.target.value } : f))} placeholder="Costo" type="number" inputMode="numeric" min="0" step="1" className="input" />
              <input value={editForm.comparePrice} onChange={(e) => setEditForm((f) => (f ? { ...f, comparePrice: e.target.value } : f))} placeholder="Precio tachado" type="number" inputMode="numeric" min="0" step="1" className="input" />
              <input value={editForm.reason} onChange={(e) => setEditForm((f) => (f ? { ...f, reason: e.target.value } : f))} placeholder="Motivo de ajuste de stock (si cambias stock)" className="input md:col-span-2" />
              <textarea value={editForm.description} onChange={(e) => setEditForm((f) => (f ? { ...f, description: e.target.value } : f))} placeholder="Descripción" className="input md:col-span-2" rows={2} />
              <input value={editForm.registroIsp} onChange={(e) => setEditForm((f) => (f ? { ...f, registroIsp: e.target.value } : f))} placeholder="Registro ISP N°" className="input" />
              <input value={editForm.size} onChange={(e) => setEditForm((f) => (f ? { ...f, size: e.target.value } : f))} placeholder="Tamaño / presentación" className="input" />
              <input value={editForm.servings} onChange={(e) => setEditForm((f) => (f ? { ...f, servings: e.target.value } : f))} placeholder="N° de porciones" type="number" inputMode="numeric" min="1" step="1" className="input" />
              <input value={editForm.seoTitle} onChange={(e) => setEditForm((f) => (f ? { ...f, seoTitle: e.target.value } : f))} placeholder="Título SEO" className="input md:col-span-2" />
              <textarea value={editForm.descriptionShort} onChange={(e) => setEditForm((f) => (f ? { ...f, descriptionShort: e.target.value } : f))} placeholder="Descripción corta" className="input md:col-span-2" rows={2} />
              <textarea value={editForm.ingredients} onChange={(e) => setEditForm((f) => (f ? { ...f, ingredients: e.target.value } : f))} placeholder="Ingredientes" className="input md:col-span-2" rows={2} />
              <select value={editForm.supplierId} onChange={(e) => setEditForm((f) => (f ? { ...f, supplierId: e.target.value } : f))} className="input">
                <option value="">Sin proveedor</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input value={editForm.lowStockThreshold} onChange={(e) => setEditForm((f) => (f ? { ...f, lowStockThreshold: e.target.value } : f))} placeholder="Umbral stock bajo (global: 5)" type="number" inputMode="numeric" min="1" step="1" className="input" />
            </div>

            <p className="mt-6 text-[11px] font-bold uppercase tracking-widest text-muted">Variantes</p>
            <div className="mt-2 space-y-2">
              {editForm.variants.map((v, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 md:grid-cols-7">
                  <input value={v.variantName} onChange={(e) => setEditVariant(i, 'variantName', e.target.value)} placeholder="Variante" className="input md:col-span-2" />
                  <input value={v.sku} onChange={(e) => setEditVariant(i, 'sku', e.target.value)} placeholder="SKU" className="input" />
                  <div className="flex items-center gap-1">
                    <input value={v.barcode} onChange={(e) => setEditVariant(i, 'barcode', e.target.value)} placeholder="Barcode" className="input flex-1" />
                    <ScanBtn type="variant" variantIdx={i} mode="edit" />
                  </div>
                  <input value={v.price} onChange={(e) => setEditVariant(i, 'price', e.target.value)} placeholder="Precio" type="number" inputMode="numeric" min="0" step="1" className="input" />
                  <input value={v.costPrice} onChange={(e) => setEditVariant(i, 'costPrice', e.target.value)} placeholder="Costo" type="number" inputMode="numeric" min="0" step="1" className="input" />
                  <div className="flex items-center gap-2">
                    <input value={v.stock} onChange={(e) => setEditVariant(i, 'stock', e.target.value)} placeholder="Stock" type="number" inputMode="numeric" min="0" step="1" className="input" />
                    <input value={v.lowStockAlert} onChange={(e) => setEditVariant(i, 'lowStockAlert', e.target.value)} placeholder="Alerta" type="number" inputMode="numeric" min="0" step="1" className="input w-20" />
                    <button
                      onClick={() => setEditForm((f) => (f ? { ...f, variants: f.variants.filter((_, idx) => idx !== i) } : f))}
                      disabled={editForm.variants.length === 1}
                      className="inline-flex items-center justify-center rounded-full p-1 text-red-500 transition hover:bg-red-50 disabled:opacity-30"
                      title="Quitar variante"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() =>
                setEditForm((f) => (f ? { ...f, variants: [...f.variants, { variantName: '', sku: '', barcode: '', price: '', costPrice: '', stock: '', lowStockAlert: '5' }] } : f))
              }
              className="mt-2 text-xs font-bold text-accent"
            >
              + Agregar variante
            </button>

            <div className="sticky bottom-0 z-10 -mx-6 -mb-6 mt-6 flex justify-end gap-2 border-t border-line bg-paper/95 px-6 py-3 backdrop-blur">
              <button onClick={() => setEditing(null)} className="ds-btn-secondary px-4 py-2 text-xs">
                Cancelar
              </button>
              <button onClick={saveEdit} disabled={submitting} className="ds-btn-accent px-4 py-2 text-xs disabled:opacity-50">
                {submitting ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      <AiDraftSheet
        open={aiOpen}
        token={token}
        onClose={() => setAiOpen(false)}
        onApply={applyAiDraft}
        onQueue={queueDraft}
      />
    </div>
  );
}