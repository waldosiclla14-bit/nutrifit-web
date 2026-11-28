'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Package, Truck, AlertTriangle, MessageCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { buildSupplierOrderMessage, supplierWhatsAppUrl } from '@/lib/whatsapp';

interface LowStockProduct {
  variantId: string;
  variantName: string;
  sku: string;
  stock: number;
  threshold: number;
  productId: string;
  productName: string;
}

interface SupplierGroup {
  supplierId: string | null;
  supplierName: string;
  supplierPhone?: string | null;
  supplierPaymentTerms: string | null;
  products: LowStockProduct[];
}

interface Props {
  token: string;
  onReceiveStock?: (supplierId: string | null) => void;
}

export default function LowStockBySupplier({ token, onReceiveStock }: Props) {
  const [groups, setGroups] = useState<SupplierGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<SupplierGroup[]>('/products/low-stock-by-supplier', { token });
      setGroups(data || []);
      // Colapsados por defecto: el dashboard no debe convertirse en una lista
      // de 60 SKUs que obligue a hacer scroll para ver el resto de métricas.
      setExpanded({});
    } catch {
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const totalLow = groups.reduce((sum, g) => sum + g.products.length, 0);

  if (loading) {
    return (
      <div className="rounded-2xl border border-line bg-paper p-6">
        <div className="flex items-center gap-2 text-muted text-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          Cargando alertas de stock...
        </div>
      </div>
    );
  }

  if (totalLow === 0) {
    return (
      <div className="rounded-2xl border border-line bg-paper p-6 text-center">
        <Package size={24} className="mx-auto text-muted mb-2" />
        <p className="text-sm text-muted">Todos los productos tienen stock suficiente</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
          <AlertTriangle size={16} className="text-amber-500" />
          Stock bajo por proveedor
          <span className="ml-1 ds-badge ds-badge-warning">
            {totalLow}
          </span>
        </h3>
      </div>

      {groups.map((group) => {
        const key = group.supplierId || '__none__';
        const isExpanded = expanded[key] === true;
        const visible = showAll[key] ? group.products : group.products.slice(0, 5);

        return (
          <div key={key} className="rounded-2xl border border-line bg-paper overflow-hidden">
            {/* Supplier header */}
            <button
              type="button"
              onClick={() => setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-soft/50 transition"
            >
              <div className="flex items-center gap-2">
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <Truck size={14} className="text-muted" />
                <span className="text-sm font-semibold text-ink">{group.supplierName}</span>
                {group.supplierPaymentTerms && (
                  <span className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-medium text-muted uppercase">
                    {group.supplierPaymentTerms}
                  </span>
                )}
              </div>
              <span className="ds-badge ds-badge-warning">
                {group.products.length} {group.products.length === 1 ? 'producto' : 'productos'}
              </span>
            </button>

            {/* Products list */}
            {isExpanded && (
              <div className="border-t border-line">
                {visible.map((p) => (
                  <div
                    key={p.variantId}
                    className="flex items-center justify-between px-4 py-2 border-b border-line/30 last:border-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-ink truncate" title={p.productName}>{p.productName}</p>
                      <p className="text-[10px] text-muted truncate" title={`${p.variantName} · ${p.sku}`}>
                        {p.variantName} · {p.sku}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-2 shrink-0">
                      <span className={`text-xs font-bold ${p.stock === 0 ? 'text-red-500' : 'text-amber-600'}`}>
                        {p.stock}
                      </span>
                      <span className="text-[10px] text-muted">/ {p.threshold}</span>
                    </div>
                  </div>
                ))}
                {group.products.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => ({ ...prev, [key]: !prev[key] }))}
                    className="w-full px-4 py-2 text-left text-[11px] font-bold text-[var(--accent-text)] hover:bg-soft/50"
                  >
                    {showAll[key]
                      ? 'Ver menos'
                      : `Ver los ${group.products.length - 5} restantes`}
                  </button>
                )}

                {/* Receive stock button */}
                {onReceiveStock && (
                  <div className="px-4 py-2 border-t border-line/50">
                    <button
                      onClick={() => onReceiveStock(group.supplierId)}
                      className="w-full rounded-xl bg-accent/10 px-3 py-2 text-xs font-semibold text-accent hover:bg-accent/20 transition"
                    >
                      Recibir stock de {group.supplierName}
                    </button>
                  </div>
                )}

                {/* Pedir faltantes por WhatsApp (cantidades sugeridas, editables antes de enviar) */}
                {(() => {
                  const waUrl = supplierWhatsAppUrl(
                    group.supplierPhone,
                    buildSupplierOrderMessage(
                      group.supplierName,
                      {},
                      group.products.map((p) => ({
                        name: p.productName,
                        variant: p.variantName,
                        quantity: Math.max((p.threshold ?? 0) - (p.stock ?? 0), 1),
                      })),
                      null,
                    ),
                  );
                  return waUrl ? (
                    <div className="px-4 py-2 border-t border-line/50">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ds-btn-whatsapp w-full px-3 py-2 text-xs"
                      >
                        <MessageCircle size={13} /> Pedir faltantes por WhatsApp
                      </a>
                    </div>
                  ) : null;
                })()}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
