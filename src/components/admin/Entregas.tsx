'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle,
  CircleAlert,
  Clock,
  Gauge,
  MapPin,
  RefreshCw,
  Truck,
  UserPlus,
  XCircle,
  Search,
  ChevronDown,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatTime12 } from '@/lib/utils';
import { toast } from '@/lib/feedback';
import { handleAuthError } from '@/lib/admin/helpers';
import { DELIVERY_STATUS_LABEL, DELIVERY_STATUS_PILL, deliveryNextActions } from '@/lib/admin/deliveryStatus';
import NotificationButton from './NotificationButton';

type Station = { id: string; name: string; line: string; lineName: string; commune: string };

type Delivery = {
  id: string;
  orderId: string;
  customerId: string;
  deliveryType: string;
  stationId: string | null;
  address: string | null;
  /** Día de entrega, calendario Chile (YYYY-MM-DD). Única verdad de logística. */
  deliveryDay: string | null;
  deliveryDate: string | null;
  windowStart: string | null;
  windowEnd: string | null;
  meetingPoint: string | null;
  notes: string | null;
  status: string;
  deliveryCode: string;
  assignedTo: string | null;
  confirmedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  order: { id: string; orderNumber: string; total: number; customerName: string; customerPhone: string };
  customer: { id: string; name: string; phone: string };
  station: Station | null;
};

/**
 * Contadores del backend (`GET /deliveries/counters`). Salen del mismo
 * `buildDeliveryWhere` que la tabla, así que no pueden desincronizarse.
 */
type Counters = {
  hoy: { dia: string; total: number; pendientes: number; entregados: number; noEntregados: number };
  semana: { desde: string; hasta: string; total: number; entregados: number };
  vencidos: number;
  porEstado: Record<string, number>;
  kpis?: { cumplimiento: number | null; aTiempo: number | null; vencidos: number; sinAsignar: number };
  despacho?: {
    sinAsignar: number;
    porRepartidor: { id: string; nombre: string; pendientes: number }[];
  };
};

type Repartidor = { id: string; name: string };

type Props = {
  token: string;
  /** El resumen puede abrir directamente una vista concreta. */
  initialVista?: Vista;
  initialStatus?: string;
  onNavigateRendiciones?: () => void;
};

type Vista = 'dia' | 'semana' | 'vencidos' | 'todos';

/** Día de hoy en el calendario de Chile, sin depender del reloj del equipo. */
function hoyChile(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date());
}

function addDaysISO(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const base = new Date(Date.UTC(y, m - 1, d, 12));
  base.setUTCDate(base.getUTCDate() + days);
  return `${base.getUTCFullYear()}-${String(base.getUTCMonth() + 1).padStart(2, '0')}-${String(base.getUTCDate()).padStart(2, '0')}`;
}

/** Semana calendario Chile (lunes a domingo) que contiene `iso`. */
function chileWeek(iso: string): { from: string; to: string } {
  const [y, m, d] = iso.split('-').map(Number);
  const base = new Date(Date.UTC(y, m - 1, d, 12));
  const dow = (base.getUTCDay() + 6) % 7;
  const monday = addDaysISO(iso, -dow);
  return { from: monday, to: addDaysISO(monday, 6) };
}

function formatDay(iso: string | null): string {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return d && m && y ? `${d}-${m}-${y}` : iso;
}

export function Entregas({ token, initialVista = 'dia', initialStatus = '', onNavigateRendiciones }: Props) {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [counters, setCounters] = useState<Counters | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState(initialStatus);
  const [filterLine, setFilterLine] = useState('');
  const [vista, setVista] = useState<Vista>(initialVista);
  const [filterDay, setFilterDay] = useState(hoyChile);
  const [searchTerm, setSearchTerm] = useState('');
  const [serverSearch, setServerSearch] = useState('');
  // Render por tramos: la API trae hasta 200 entregas y montar todas las filas
  // de golpe encarece el render. Se muestran 50 y el resto bajo demanda.
  const [visibleCount, setVisibleCount] = useState(50);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [repartidores, setRepartidores] = useState<Repartidor[]>([]);
  const [sinAsignar, setSinAsignar] = useState<Delivery[]>([]);
  const [selectedCourier, setSelectedCourier] = useState<Record<string, string>>({});
  const [assigning, setAssigning] = useState<string | null>(null);
  const [diferencias, setDiferencias] = useState(0);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus === '__pendientes') params.set('pendientes', '1');
      else if (filterStatus === '__sin_asignar') {
        params.set('pendientes', '1');
        params.set('sinAsignar', '1');
      } else if (filterStatus) params.set('status', filterStatus);
      if (filterLine) params.set('line', filterLine);
      if (vista === 'dia') params.set('day', filterDay);
      if (vista === 'semana') {
        const s = chileWeek(filterDay);
        params.set('dateFrom', s.from);
        params.set('dateTo', s.to);
      }
      if (vista === 'vencidos') params.set('vencidos', '1');
      if (vista === 'todos') params.set('incluirCerrados', '1');
      if (serverSearch) params.set('q', serverSearch);
      params.set('limit', '200');

      const despachoParams = new URLSearchParams({
        day: filterDay,
        pendientes: '1',
        sinAsignar: '1',
        limit: '50',
      });
      const [delRes, countersRes, usersRes, despachoRes, rendicionesRes] = await Promise.all([
        apiFetch<any>(`/deliveries?${params}`, { token }),
        apiFetch<Counters>('/deliveries/counters', { token }).catch(() => null),
        apiFetch<any[]>('/users', { token }).catch(() => []),
        apiFetch<any>(`/deliveries?${despachoParams}`, { token }).catch(() => []),
        apiFetch<any[]>(`/courier/rendiciones?day=${filterDay}&status=RENDIDA`, { token }).catch(() => []),
      ]);

      setDeliveries(delRes?.data || delRes || []);
      if (countersRes) setCounters(countersRes);
      setRepartidores((usersRes || []).filter((u: any) => u.role === 'DELIVERY' && u.isActive !== false));
      setSinAsignar(despachoRes?.data || despachoRes || []);
      setDiferencias(
        (rendicionesRes || []).filter((r: any) => Number(r.diferencia ?? 0) !== 0).length,
      );
    } catch (err: any) {
      if (handleAuthError(err, () => { localStorage.removeItem('admin_token'); window.location.href = '/login'; })) return;
      toast.error('Error al cargar entregas');
    } finally {
      setLoading(false);
    }
  }, [token, filterStatus, filterLine, vista, filterDay, serverSearch]);

  useEffect(() => { loadData(); }, [loadData]);

  // El backend ya soporta búsqueda libre (`q`): así encuentra entregas que no
  // están entre las 200 cargadas.
  useEffect(() => {
    const id = window.setTimeout(() => setServerSearch(searchTerm.trim()), 350);
    return () => window.clearTimeout(id);
  }, [searchTerm]);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await apiFetch(`/deliveries/${id}/status`, { method: 'PATCH', token, body: { status } });
      toast.success(`Estado actualizado a ${DELIVERY_STATUS_LABEL[status] || status}`);
      loadData();
      setSelectedDelivery(null);
    } catch (err: any) {
      toast.error(err?.message || 'Error al actualizar');
    } finally {
      setUpdating(null);
    }
  };

  const goTo = (next: Vista, status = '') => {
    setVista(next);
    setFilterStatus(status);
    if (next === 'dia') setFilterDay(counters?.hoy.dia || filterDay);
  };

  const assignDelivery = async (id: string, userId: string) => {
    if (!userId) return;
    setAssigning(id);
    try {
      await apiFetch(`/deliveries/${id}/assign`, {
        method: 'PATCH',
        token,
        body: { userId },
      });
      toast.success('Entrega asignada. Se envió un aviso a la app del repartidor.');
      await loadData();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo asignar la entrega.');
    } finally {
      setAssigning(null);
    }
  };

  const filtered = deliveries.filter((d) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      d.order?.orderNumber?.toLowerCase().includes(term) ||
      d.customer?.name?.toLowerCase().includes(term) ||
      d.station?.name?.toLowerCase().includes(term) ||
      d.deliveryCode?.toLowerCase().includes(term)
    );
  });

  // Volver al primer tramo cuando cambian los filtros.
  useEffect(() => {
    setVisibleCount(50);
  }, [vista, filterStatus, filterLine, filterDay, searchTerm]);

  const lineOptions = Array.from(
    new Map(
      deliveries
        .map((d) => d.station)
        .filter((s): s is Station => !!s)
        .map((s) => [s.line, s.lineName || s.line] as const),
    ),
  );

  return (
    <div className="space-y-4">
      {/* Contadores clicables: misma fuente que la tabla (GET /deliveries/counters) */}
      {counters && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <StatCard
            icon={<CalendarDays size={16} />}
            label={`Hoy (${formatDay(counters.hoy.dia)})`}
            value={counters.hoy.total}
            color="text-accent"
            active={vista === 'dia' && !filterStatus}
            onClick={() => goTo('dia')}
          />
          <StatCard
            icon={<Clock size={16} />}
            label="Pendientes hoy"
            value={counters.hoy.pendientes}
            color="text-amber-600"
            active={filterStatus === '__pendientes'}
            onClick={() => goTo('dia', '__pendientes')}
          />
          <StatCard
            icon={<CheckCircle size={16} />}
            label="Entregados hoy"
            value={counters.hoy.entregados}
            color="text-green-600"
            active={filterStatus === 'DELIVERED'}
            onClick={() => goTo('dia', 'DELIVERED')}
          />
          <StatCard
            icon={<Truck size={16} />}
            label="Vencidos"
            value={counters.vencidos}
            color="text-red-600"
            active={vista === 'vencidos'}
            onClick={() => goTo('vencidos')}
          />
          <StatCard
            icon={<UserPlus size={16} />}
            label="Sin repartidor"
            value={counters.despacho?.sinAsignar ?? 0}
            color="text-blue-600"
            active={filterStatus === '__sin_asignar'}
            onClick={() => goTo('dia', '__sin_asignar')}
          />
        </div>
      )}

      {/* Métricas secundarias plegables: el operador ve primero la tabla accionable. */}
      <details className="group rounded-2xl border border-line bg-paper">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-muted">
          <span>Métricas de la semana</span>
          <span className="flex items-center gap-3 normal-case tracking-normal">
            {counters?.kpis && (
              <>
                <span>Cumplimiento <b className="text-ink">{pct(counters.kpis.cumplimiento)}</b></span>
                <span>Atraso histórico <b className="text-ink">{counters.kpis.vencidos}</b></span>
                <span>Diferencias <b className="text-ink">{diferencias}</b></span>
              </>
            )}
            <ChevronDown size={14} className="transition group-open:rotate-180" />
          </span>
        </summary>
        <div className="border-t border-line p-3">
          {counters?.kpis && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <KpiCard icon={<Gauge size={16} />} label="Cumplimiento" value={pct(counters.kpis.cumplimiento)} hint="cerradas con entrega" />
              <KpiCard icon={<Clock size={16} />} label="A tiempo" value={pct(counters.kpis.aTiempo)} hint="dentro de la ventana" />
              <KpiCard icon={<CalendarDays size={16} />} label="Atraso histórico" value={String(counters.kpis.vencidos)} hint="días anteriores" />
              <button
                type="button"
                onClick={onNavigateRendiciones}
                disabled={!onNavigateRendiciones}
                className="rounded-2xl border border-line bg-paper p-4 text-left transition hover:border-accent disabled:opacity-70"
              >
                <div className="flex items-center gap-2 text-amber-600">
                  <CircleAlert size={16} />
                  <span className="text-xs font-bold uppercase tracking-wider">Diferencias</span>
                </div>
                <p className="mt-2 text-2xl font-bold tabular-nums">{diferencias}</p>
                <p className="text-[10px] text-muted">rendiciones por revisar →</p>
              </button>
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <span className="font-bold uppercase tracking-widest text-ink">Semana Chile</span>
            <span>
              {counters ? `${formatDay(counters.semana.desde)} → ${formatDay(counters.semana.hasta)}` : '—'}
            </span>
            <span className="chip">{counters?.semana.total ?? 0} programadas</span>
            <span className="chip">{counters?.semana.entregados ?? 0} entregadas</span>
            <span className="ml-auto">
              El cierre de dinero se revisa en Caja; aquí solo se cuenta la operación de entrega.
            </span>
          </div>
        </div>
      </details>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-xl border border-line bg-paper p-1">
          {([
            ['dia', 'Día'],
            ['semana', 'Semana'],
            ['vencidos', 'Vencidos'],
            ['todos', 'Todos'],
          ] as [Vista, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setVista(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold min-h-[32px] ${
                vista === key ? 'bg-sport-green text-ink' : 'text-muted hover:bg-soft'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="date"
          value={filterDay}
          onChange={(e) => setFilterDay(e.target.value || hoyChile())}
          className="input text-sm"
        />
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por pedido, cliente, estación o código..."
            className="input pl-9 text-sm"
          />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input text-sm">
          <option value="">Todos los estados</option>
          <option value="__pendientes">Pendientes (todos)</option>
          <option value="__sin_asignar">Sin repartidor</option>
          {Object.entries(DELIVERY_STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select value={filterLine} onChange={(e) => setFilterLine(e.target.value)} className="input text-sm">
          <option value="">Todas las líneas</option>
          {lineOptions.map(([line, name]) => (
            <option key={line} value={line}>{name}</option>
          ))}
        </select>
        <button onClick={() => {
          const header = 'Pedido,Cliente,Estación,Línea,Comuna,Fecha,Hora,Código,Estado,Repartidor,Punto';
          const rows = filtered.map(d => [
            d.order?.orderNumber,
            d.customer?.name || d.order?.customerName,
            d.station?.name || '',
            d.station?.line || '',
            d.station?.commune || '',
            d.deliveryDay || '',
            `${d.windowStart ? formatTime12(d.windowStart) : ''}–${d.windowEnd ? formatTime12(d.windowEnd) : ''}`,
            d.deliveryCode,
            DELIVERY_STATUS_LABEL[d.status] || d.status,
            repartidores.find((u) => u.id === d.assignedTo)?.name || '',
            d.meetingPoint || '',
          ].map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
          const blob = new Blob(['\uFEFF' + `${header}\n${rows}`], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `entregas-${filterDay}.csv`;
          a.click();
          URL.revokeObjectURL(url);
        }} className="ds-btn-secondary px-3 py-2 text-xs min-h-[40px]">CSV</button>
        <button onClick={loadData} className="ds-btn-secondary px-3 py-2 text-xs min-h-[40px]">
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Despacho: las pendientes sin repartidor se asignan desde aquí. */}
      {sinAsignar.length > 0 && (
        <section className="rounded-2xl border border-amber-300 bg-amber-50/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-amber-800">
              <UserPlus size={16} /> Despacho pendiente · {sinAsignar.length} sin repartidor
            </h3>
            <button
              onClick={() => goTo('dia', '__pendientes')}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
            >
              Ver todas →
            </button>
          </div>
          {repartidores.length === 0 && (
            <p className="mt-2 text-[11px] text-amber-700">
              No hay repartidores activos disponibles. La asignación requiere rol ADMIN.
            </p>
          )}
          <div className="mt-2 space-y-2">
            {sinAsignar.slice(0, 10).map((d) => (
              <div key={d.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-2 text-xs">
                <span className="font-bold">{d.order?.orderNumber || '—'}</span>
                <span className="text-muted">{formatDay(d.deliveryDay || d.deliveryDate)} · {d.windowStart || '—'}</span>
                <span className="truncate">{d.customer?.name || d.order?.customerName || '—'}</span>
                <span className="ml-auto text-muted">{d.station?.name || '—'}</span>
                <select
                  value={selectedCourier[d.id] || ''}
                  onChange={(e) => setSelectedCourier((prev) => ({ ...prev, [d.id]: e.target.value }))}
                  className="input w-auto py-1 text-xs"
                  aria-label={`Repartidor para ${d.order?.orderNumber || d.id}`}
                >
                  <option value="">Repartidor…</option>
                  {repartidores.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <button
                  onClick={() => assignDelivery(d.id, selectedCourier[d.id])}
                  disabled={!selectedCourier[d.id] || assigning === d.id}
                  className="ds-btn-primary px-3 py-1.5 text-xs disabled:opacity-50"
                >
                  {assigning === d.id ? 'Asignando…' : 'Asignar'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Deliveries table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted">
          <p>No hay entregas para los filtros seleccionados.</p>
          {vista === 'dia' && (
            <button onClick={() => goTo('semana')} className="ds-btn-secondary mx-auto mt-3 px-3 py-1.5 text-xs">
              Ver semana
            </button>
          )}
        </div>
      ) : (
        <div className="max-h-[70dvh] overflow-auto rounded-2xl border border-line">
          <table className="ds-sticky-head w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-soft/50 text-left text-xs font-bold uppercase tracking-wider text-muted">
                <th className="min-w-[92px] whitespace-nowrap px-3 py-2">Hora</th>
                <th className="min-w-[110px] whitespace-nowrap px-3 py-2">Pedido</th>
                <th className="px-3 py-2 hidden sm:table-cell">Fecha</th>
                <th className="px-3 py-2">Cliente</th>
                <th className="px-3 py-2 hidden sm:table-cell">Estación</th>
                <th className="px-3 py-2 hidden md:table-cell">Línea</th>
                <th className="px-3 py-2 hidden lg:table-cell">Repartidor</th>
                <th className="px-3 py-2">Estado</th>
                <th className="px-3 py-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, visibleCount).map((d) => (
                <tr key={d.id} className="border-b border-line last:border-0 hover:bg-soft/30">
                  <td className="px-3 py-2 font-mono text-xs">
                    {d.windowStart ? formatTime12(d.windowStart) : '—'}{d.windowEnd ? `–${formatTime12(d.windowEnd)}` : ''}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-bold">{d.order?.orderNumber || '—'}</td>
                  <td className="px-3 py-2 hidden sm:table-cell text-xs tabular-nums">
                    {formatDay(d.deliveryDay || d.deliveryDate)}
                  </td>
                  <td className="px-3 py-2">{d.customer?.name || d.order?.customerName || '—'}</td>
                  <td className="px-3 py-2 hidden sm:table-cell">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} className="text-muted" />
                      {d.station?.name || '—'}
                    </span>
                  </td>
                  <td className="px-3 py-2 hidden md:table-cell text-xs text-muted">{d.station?.line || '—'}</td>
                  <td className="px-3 py-2 hidden lg:table-cell text-xs">
                    {d.assignedTo ? (
                      repartidores.find((u) => u.id === d.assignedTo)?.name || 'Asignado'
                    ) : (
                      <span className="font-semibold text-amber-600">Sin asignar</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${DELIVERY_STATUS_PILL[d.status] || 'bg-gray-100 text-gray-700'}`}>
                      {DELIVERY_STATUS_LABEL[d.status] || d.status}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setSelectedDelivery(d)} className="rounded-lg px-2 py-1 text-xs font-semibold hover:bg-soft min-h-[32px]">
                        Ver
                      </button>
                      <NotificationButton
                        delivery={{
                          deliveryId: d.id,
                          orderNumber: d.order?.orderNumber,
                          customerName: d.customer?.name || d.order?.customerName,
                          customerPhone: d.customer?.phone || d.order?.customerPhone,
                          stationName: d.station?.name,
                          lineName: d.station?.lineName || d.station?.line,
                          deliveryDate: d.deliveryDate,
                          windowStart: d.windowStart,
                          windowEnd: d.windowEnd,
                          meetingPoint: d.meetingPoint,
                          deliveryCode: d.deliveryCode,
                          commune: d.station?.commune,
                          deliveryType: d.deliveryType,
                          address: d.address,
                          status: d.status,
                        }}
                      />
                      {d.status === 'CONFIRMED' && (
                        <button
                          onClick={() => updateStatus(d.id, 'IN_ROUTE')}
                          disabled={updating === d.id}
                          className="rounded-lg bg-cyan-50 px-2 py-1 text-xs font-semibold text-cyan-700 hover:bg-cyan-100 min-h-[32px]"
                        >
                          En ruta
                        </button>
                      )}
                      {d.status === 'IN_ROUTE' && (
                        <button
                          onClick={() => updateStatus(d.id, 'ARRIVED')}
                          disabled={updating === d.id}
                          className="rounded-lg bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 min-h-[32px]"
                        >
                          Llegó
                        </button>
                      )}
                      {d.status === 'ARRIVED' && (
                        <button
                          onClick={() => updateStatus(d.id, 'DELIVERED')}
                          disabled={updating === d.id}
                          className="rounded-lg bg-green-50 px-2 py-1 text-xs font-semibold text-green-700 hover:bg-green-100 min-h-[32px]"
                        >
                          Entregar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && filtered.length > visibleCount && (
        <button
          type="button"
          onClick={() => setVisibleCount((n) => n + 50)}
          className="ds-btn-secondary mx-auto mt-2 px-4 py-2 text-xs"
        >
          Mostrar 50 más · {filtered.length - visibleCount} restantes
        </button>
      )}

      {/* Detail modal */}
      {selectedDelivery && (
        <DeliveryDetail
          delivery={selectedDelivery}
          token={token}
          onClose={() => setSelectedDelivery(null)}
          onUpdated={loadData}
          onUpdateStatus={updateStatus}
          updating={updating}
        />
      )}
    </div>
  );
}

function pct(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : `${value}%`;
}

function KpiCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-4">
      <div className="flex items-center gap-2 text-[var(--text-secondary)]">{icon}<span className="text-xs font-bold uppercase tracking-wider">{label}</span></div>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-[10px] text-muted">{hint}</p>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label}: ${value}. Ver detalle`}
      className={`rounded-2xl border bg-paper p-4 text-left transition hover:border-accent ${
        active ? 'border-accent ring-1 ring-accent/40' : 'border-line'
      }`}
    >
      <div className={`flex items-center gap-2 ${color}`}>{icon}<span className="text-xs font-bold uppercase tracking-wider">{label}</span></div>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
    </button>
  );
}

function DeliveryDetail({
  delivery,
  token,
  onClose,
  onUpdated,
  onUpdateStatus,
  updating,
}: {
  delivery: Delivery;
  token: string;
  onClose: () => void;
  onUpdated: () => void;
  onUpdateStatus: (id: string, status: string) => void;
  updating: string | null;
}) {
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  const verifyCode = async () => {
    if (code.length !== 4) return;
    setVerifying(true);
    try {
      await apiFetch(`/deliveries/${delivery.id}/verify-code`, { method: 'PATCH', token, body: { code } });
      toast.success('✓ Entrega confirmada');
      onUpdated();
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Código incorrecto');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-paper p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg uppercase">Detalle de Entrega</h3>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-soft"><XCircle size={18} /></button>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <Row label="Pedido" value={delivery.order?.orderNumber || '—'} />
          <Row label="Cliente" value={delivery.customer?.name || delivery.order?.customerName || '—'} />
          <Row label="Teléfono" value={delivery.customer?.phone || delivery.order?.customerPhone || '—'} />
          <Row label="Código" value={delivery.deliveryCode} bold />
          <Row label="Tipo" value={delivery.deliveryType === 'METRO' ? '🚇 Metro' : delivery.deliveryType === 'ENVIO_DOMICILIO' ? '🏠 Domicilio' : '🏪 Retiro'} />
          {delivery.station && (
            <>
              <Row label="Estación" value={`${delivery.station.name} (${delivery.station.lineName})`} />
              <Row label="Comuna" value={delivery.station.commune} />
            </>
          )}
          {delivery.deliveryType === 'ENVIO_DOMICILIO' && delivery.address && (
            <Row label="Dirección" value={delivery.address} />
          )}
          <Row label="Fecha" value={formatDay(delivery.deliveryDay || delivery.deliveryDate)} />
          <Row label="Horario" value={delivery.windowStart ? `${formatTime12(delivery.windowStart)}–${delivery.windowEnd ? formatTime12(delivery.windowEnd) : ''}` : '—'} />
          <Row label="Punto" value={delivery.meetingPoint || '—'} />
          <Row label="Estado" value={<span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${DELIVERY_STATUS_PILL[delivery.status] || ''}`}>{DELIVERY_STATUS_LABEL[delivery.status] || delivery.status}</span>} />
          {delivery.order?.total != null && <Row label="Total pedido" value={`$${Number(delivery.order.total).toLocaleString()}`} />}
          {delivery.notes && <Row label="Notas" value={delivery.notes} />}

          {/* Code verification (only valid from ARRIVED) */}
          {delivery.status === 'ARRIVED' && (
            <div className="mt-4 rounded-xl border border-line bg-soft/40 p-3">
              <p className="text-xs font-bold text-muted">Código del cliente:</p>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="____"
                  className="input w-24 text-center font-mono text-lg tracking-[0.3em]"
                  maxLength={4}
                />
                <button
                  onClick={verifyCode}
                  disabled={code.length !== 4 || verifying}
                  className="ds-btn-primary px-4 text-xs min-h-[40px]"
                >
                  {verifying ? 'Verificando...' : '✓ Confirmar'}
                </button>
              </div>
            </div>
          )}

          {/* Status actions — only backend-valid transitions */}
          <div className="mt-4 flex flex-wrap gap-2">
            {deliveryNextActions(delivery.status).map((a) => (
              <button
                key={a.to}
                onClick={() => onUpdateStatus(delivery.id, a.to)}
                disabled={!!updating}
                className={
                  a.kind === 'primary'
                    ? 'ds-btn-primary px-4 text-xs min-h-[40px] disabled:opacity-50'
                    : a.kind === 'danger'
                      ? 'rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 min-h-[40px] disabled:opacity-50'
                      : 'rounded-xl border border-amber-300 px-4 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 min-h-[40px] disabled:opacity-50'
                }
              >
                {a.label}
              </button>
            ))}
            <NotificationButton
              delivery={{
                deliveryId: delivery.id,
                orderNumber: delivery.order?.orderNumber,
                customerName: delivery.customer?.name || delivery.order?.customerName,
                customerPhone: delivery.customer?.phone || delivery.order?.customerPhone,
                stationName: delivery.station?.name,
                lineName: delivery.station?.line,
                deliveryDate: delivery.deliveryDate,
                windowStart: delivery.windowStart,
                windowEnd: delivery.windowEnd,
                meetingPoint: delivery.meetingPoint,
                deliveryCode: delivery.deliveryCode,
                commune: delivery.station?.commune,
                status: delivery.status,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: React.ReactNode; bold?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="shrink-0 text-xs font-semibold text-muted">{label}:</span>
      <span className={`text-right ${bold ? 'font-bold' : ''}`}>{value}</span>
    </div>
  );
}
