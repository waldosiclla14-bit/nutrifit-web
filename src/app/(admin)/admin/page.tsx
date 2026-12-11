'use client';

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Boxes,
  CalendarDays,
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  LifeBuoy,
  Megaphone,
  Bot,
  Settings,
  Menu,
  X,
  Search,
  ChevronRight,
  ShieldCheck,
  Building,
  Coins,
  List,
  LayoutList,
  Gift,
} from 'lucide-react';
import { apiFetch, fetchSession, getSessionUser, logoutServer } from '@/lib/api';
import { ConfirmProvider, toast } from '@/lib/feedback';
import { mapApiProduct, handleAuthError } from '@/lib/admin/helpers';
import type {
  AdminCashRegister,
  AdminGoals,
  AdminInventoryValue,
  AdminProduct,
  AdminStats,
} from '@/types/admin';
import { Button } from '@/components/ui/button';
import { PasswordModal } from '@/components/admin/PasswordModal';
import { AdminBottomNav } from '@/components/admin/BottomNav';
import { AdminErrorGuard } from '@/components/admin/ErrorGuard';

const Resumen = lazy(() => import('@/components/admin/Resumen').then((m) => ({ default: m.Resumen })));
const Ordenes = lazy(() => import('@/components/admin/Ordenes').then((m) => ({ default: m.Ordenes })));
const Productos = lazy(() => import('@/components/admin/Productos').then((m) => ({ default: m.Productos })));
const Clientes = lazy(() => import('@/components/admin/Clientes').then((m) => ({ default: m.Clientes })));
const Caja = lazy(() => import('@/components/admin/Caja').then((m) => ({ default: m.Caja })));
const Finanzas = lazy(() => import('@/components/admin/Finanzas').then((m) => ({ default: m.Finanzas })));
const Reportes = lazy(() => import('@/components/admin/Reportes').then((m) => ({ default: m.Reportes })));
const Inventario = lazy(() => import('@/components/admin/Inventario').then((m) => ({ default: m.Inventario })));
const Compras = lazy(() => import('@/components/admin/Compras').then((m) => ({ default: m.Compras })));
const Entregas = lazy(() => import('@/components/admin/Entregas').then((m) => ({ default: m.Entregas })));
const Rendiciones = lazy(() => import('@/components/admin/Rendiciones').then((m) => ({ default: m.default })));
const Calendario = lazy(() => import('@/components/admin/Calendario').then((m) => ({ default: m.Calendario })));
const Desk = lazy(() => import('@/components/admin/Desk').then((m) => ({ default: m.Desk })));
const Marketing = lazy(() => import('@/components/admin/Marketing').then((m) => ({ default: m.Marketing })));
const IaCopilot = lazy(() => import('@/components/admin/IaCopilot').then((m) => ({ default: m.IaCopilot })));
const Proveedores = lazy(() => import('@/components/admin/Proveedores').then((m) => ({ default: m.Proveedores })));
const Configuracion = lazy(() => import('@/components/admin/Configuracion').then((m) => ({ default: m.Configuracion })));
const RentabilidadLogistica = lazy(() =>
  import('@/components/admin/RentabilidadLogistica').then((m) => ({ default: m.RentabilidadLogistica })),
);
const Recompensas = lazy(() =>
  import('@/components/admin/Recompensas').then((m) => ({ default: m.Recompensas })),
);

function TabSkeleton() {
  return (
    <div className="space-y-4 p-4">
      <div className="skeleton h-8 w-48 rounded-xl" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton h-24 rounded-2xl" />
        ))}
      </div>
      <div className="skeleton h-64 rounded-2xl" />
    </div>
  );
}

export type TabKey =
  | 'resumen'
  | 'ordenes'
  | 'entregas'
  | 'rendiciones'
  | 'calendario'
  | 'productos'
  | 'inventario'
  | 'compras'
  | 'proveedores'
  | 'clientes'
  | 'caja'
  | 'finanzas'
  | 'desk'
  | 'marketing'
  | 'reportes'
  | 'ia'
  | 'logistica'
  | 'recompensas'
  | 'configuracion';

export default function AdminPage() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [slowSession, setSlowSession] = useState(false);
  const [tab, setTab] = useState<TabKey>('resumen');

  useEffect(() => {
    let cancelled = false;
    // El shell se muestra de inmediato; la cookie ya fue validada por el
    // middleware. Si /auth/me falla por arranque en frío de Render, se reintenta
    // antes de expulsar al login.
    const slow = window.setTimeout(() => {
      if (!cancelled) setSlowSession(true);
    }, 8000);

    (async () => {
      let session = await fetchSession();
      if (cancelled) return;
      if (!session) {
        await new Promise((r) => window.setTimeout(r, 1500));
        if (cancelled) return;
        session = await fetchSession();
        if (cancelled) return;
      }
      window.clearTimeout(slow);
      if (!session) {
        // Limpiar sesión cosmética ANTES de redirigir: si no, el middleware
        // ve nf_session y rebota /login → /admin en loop infinito.
        logoutServer().finally(() => {
          window.location.href = '/login?next=/admin';
        });
        return;
      }
      setAuthed(true);
      setSlowSession(false);
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(slow);
    };
  }, []);

  const handleLogout = useCallback(() => {
    logoutServer().finally(() => router.replace('/login?next=/admin'));
  }, [router]);

  const handleSell = useCallback(() => router.push('/pos'), [router]);

  return (
    <ConfirmProvider>
      <Dashboard
        token=""
        tab={tab}
        setTab={setTab}
        onSell={handleSell}
        onLogout={handleLogout}
      />
      {!authed && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-[11px] font-semibold text-muted shadow-lg">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-sport-green border-t-transparent" />
          {slowSession ? 'Conexión lenta · reintentando sesión…' : 'Validando sesión…'}
        </div>
      )}
    </ConfirmProvider>
  );
}

function mapCash(cr: any): AdminCashRegister | null {
  return cr
    ? {
        id: cr.id,
        status: cr.isOpen ? 'OPEN' : 'CLOSED',
        openedAt: cr.openedAt,
        closedAt: cr.closedAt,
        initialAmount: cr.initialAmount,
        finalAmount: cr.finalAmount,
        expectedAmount: cr.expectedAmount,
        diff: cr.difference,
        openedBy: cr.openedBy,
      }
    : null;
}

function Dashboard({
  token,
  tab,
  setTab,
  onSell,
  onLogout,
}: {
  token: string;
  tab: TabKey;
  setTab: (t: TabKey) => void;
  onSell: () => void;
  onLogout: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [goals, setGoals] = useState<AdminGoals | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [cash, setCash] = useState<AdminCashRegister | null>(null);
  const [inventory, setInventory] = useState<AdminInventoryValue | null>(null);
  const [ordenesInit, setOrdenesInit] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // El valor inicial debe ser el mismo en servidor y cliente: leer localStorage
  // durante el render provoca un hydration mismatch. Se aplica justo después de montar.
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [densityLoaded, setDensityLoaded] = useState(false);
  // El skeleton global sólo aplica al primer arranque: en cambios de pestaña
  // se mantiene la vista anterior (cada módulo ya tiene su propio skeleton).
  const firstLoad = useRef(true);

  const loadTab = useCallback(
    async (t: string, silent = false) => {
      if (!silent) setLoading(true);
      try {
        if (t === 'resumen') {
          const [s, cr, g, inv] = await Promise.all([
            apiFetch<AdminStats>('/orders/stats', { token }),
            apiFetch<any | null>('/cash-register/current', { token }),
            apiFetch<AdminGoals>('/config/goals', { token }),
            apiFetch<AdminInventoryValue>('/products/inventory-value', { token }).catch(() => null),
          ]);
          setStats(s);
          setCash(mapCash(cr));
          setGoals(g);
          if (inv) setInventory(inv);
        } else if (t === 'productos') {
          const p = await apiFetch<any[]>('/products/internal', { token });
          setProducts((p || []).map(mapApiProduct));
      } else if (t === 'caja') {
        const cr = await apiFetch<any | null>('/cash-register/current', { token });
        setCash(mapCash(cr));
      }
      } catch (err: any) {
        if (handleAuthError(err, onLogout)) {
          logoutServer();
          return;
        }
        if (!silent) toast.error(err?.message || 'Error al cargar datos.');
      } finally {
        if (!silent) {
          setLoading(false);
          firstLoad.current = false;
        }
      }
    },
    [token, onLogout],
  );

  const load = useCallback(() => loadTab(tab), [loadTab, tab]);
  const refreshTab = useCallback(() => loadTab(tab, true), [loadTab, tab]);

  useEffect(() => {
    loadTab(tab);
  }, [loadTab, tab]);

  // Precargar los módulos pesados en idle: el cambio de pestaña es instantáneo.
  useEffect(() => {
    const warm = () => {
      void import('@/components/admin/Ordenes');
      void import('@/components/admin/Entregas');
      void import('@/components/admin/Productos');
      void import('@/components/admin/Inventario');
      void import('@/components/admin/Resumen');
    };
    const idle = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => number)
      | undefined;
    const id = idle ? idle(warm, { timeout: 2500 }) : window.setTimeout(warm, 900);
    return () => {
      if (idle && (window as any).cancelIdleCallback) (window as any).cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem('nutrifit_admin_density') === 'compact') setDensity('compact');
    } catch {
      // almacenamiento bloqueado: se mantiene la vista cómoda
    }
    setDensityLoaded(true);
  }, []);

  useEffect(() => {
    if (!densityLoaded) return;
    try {
      localStorage.setItem('nutrifit_admin_density', density);
    } catch {
      // almacenamiento bloqueado: el modo sigue activo durante la sesión
    }
  }, [density, densityLoaded]);

  // Igual que la densidad: la sesión vive en localStorage y no existe en el SSR.
  const [userName, setUserName] = useState('Equipo');
  useEffect(() => {
    setUserName(getSessionUser()?.email?.split('@')[0] || 'Equipo');
  }, []);

  const navGroups = [
    {
      title: 'OPERACIÓN & VENTAS',
      items: [
        { key: 'resumen' as TabKey, label: 'Dashboard', icon: LayoutDashboard },
        { key: 'ordenes' as TabKey, label: 'Pedidos / OMS', icon: ShoppingBag },
        { key: 'entregas' as TabKey, label: 'Logística Metro', icon: Truck },
        { key: 'calendario' as TabKey, label: 'Calendario', icon: CalendarDays },
      ],
    },
    {
      title: 'ERP & CADENA DE SUMINISTRO',
      items: [
        { key: 'productos' as TabKey, label: 'Productos / Precios', icon: Boxes },
        { key: 'inventario' as TabKey, label: 'Inventario / Stock', icon: Boxes },
        { key: 'compras' as TabKey, label: 'Compras & OCR', icon: ShoppingBag },
        { key: 'proveedores' as TabKey, label: 'Proveedores', icon: Truck },
      ],
    },
    {
      title: 'CRM & CLIENTES',
      items: [
        { key: 'clientes' as TabKey, label: 'Clientes (CRM 360)', icon: Users },
        { key: 'desk' as TabKey, label: 'Desk / Atención', icon: LifeBuoy },
        { key: 'marketing' as TabKey, label: 'Marketing & Cupones', icon: Megaphone },
        { key: 'recompensas' as TabKey, label: 'Saldo y referidos', icon: Gift },
      ],
    },
    {
      title: 'FINANZAS & CONTROL',
      items: [
        { key: 'caja' as TabKey, label: 'Caja / Turnos', icon: Wallet },
        { key: 'rendiciones' as TabKey, label: 'Rendiciones reparto', icon: Wallet },
        ...(process.env.NEXT_PUBLIC_FINANZAS_ENABLED === 'true'
          ? [{ key: 'finanzas' as TabKey, label: 'Finanzas / P&L', icon: Wallet }]
          : []),
        { key: 'logistica' as TabKey, label: 'Rentabilidad logística', icon: Coins, highlight: true },
        { key: 'reportes' as TabKey, label: 'Analítica & Reportes', icon: BarChart3 },
        { key: 'ia' as TabKey, label: 'Copiloto IA', icon: Bot, highlight: true },
        { key: 'configuracion' as TabKey, label: 'Configuración', icon: Settings },
      ],
    },
  ];

  const allTabs = navGroups.flatMap((g) => g.items);

  return (
    <div className="min-h-dvh bg-surface pb-28 lg:pb-8" data-density={density}>
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur px-4 py-2.5 sm:px-6 pt-safe">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sport-green text-black font-black text-sm shadow-sm">
                N
              </span>
              <div>
                <p className="text-[17px] font-medium leading-tight text-ink">Hola, {userName}</p>
                <div className="mt-0.5">
                  {cash?.status === 'OPEN' ? (
                    <span className="ds-badge ds-badge-success">Caja abierta</span>
                  ) : (
                    <span className="ds-badge ds-badge-muted">Caja cerrada</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDensity((d) => (d === 'compact' ? 'comfortable' : 'compact'))}
              title={density === 'compact' ? 'Vista cómoda' : 'Vista compacta (más filas en pantalla)'}
              aria-label={density === 'compact' ? 'Usar vista cómoda' : 'Usar vista compacta'}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-line bg-paper px-2.5 text-[11px] font-bold text-muted transition hover:border-sport-green hover:text-ink"
            >
              {density === 'compact' ? <LayoutList size={15} /> : <List size={15} />}
              <span className="hidden sm:inline">{density === 'compact' ? 'Cómoda' : 'Compacta'}</span>
            </button>
            <Button variant="default" size="sm" onClick={onSell} className="bg-sport-green text-black font-extrabold hover:bg-sport-greenLight">
              <ShoppingCart size={13} /> <span className="hidden sm:inline">Cobrar en POS</span><span className="sm:hidden">POS</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Layout Body */}
      <div className="mx-auto max-w-[1600px] px-3 sm:px-6 py-4 flex gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-6">
          <div className="rounded-3xl border border-line bg-paper p-3 shadow-sm space-y-5">
            {navGroups.map((group) => (
              <div key={group.title}>
                <p className="px-3 text-[10px] font-black uppercase tracking-wider text-muted mb-1.5">
                  {group.title}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        onClick={() => {
                          setTab(item.key);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                          active
                            ? 'bg-ink text-paper shadow-sm'
                            : item.highlight
                            ? 'bg-sport-green/10 text-sport-green hover:bg-sport-green/20'
                            : 'text-muted hover:bg-surface hover:text-ink'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon size={15} className={active ? 'text-sport-green' : ''} />
                          <span>{item.label}</span>
                        </div>
                        {active && <ChevronRight size={13} className="text-sport-green" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-line bg-paper p-3.5 text-xs text-muted shadow-sm space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-ink">
              <Building size={13} className="text-sport-green" /> NutriFit Chile
            </div>
            <p className="text-[11px]">Santiago · Metro Delivery</p>
            <p className="text-[10px] text-muted pt-1 border-t border-line">Fuente única de verdad activa</p>
          </div>
        </aside>

        {/* Mobile Slide-Over Menu */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
            <div className="absolute left-0 top-0 bottom-0 w-4/5 max-w-xs bg-paper p-4 overflow-y-auto shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sport-green text-black font-black text-xs">
                    N
                  </span>
                  <span className="font-display text-sm uppercase tracking-wide text-ink">
                    NUTRIFIT <span className="text-sport-green">OS</span>
                  </span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="text-muted hover:text-ink">
                  <X size={18} />
                </button>
              </div>

              {navGroups.map((group) => (
                <div key={group.title}>
                  <p className="px-2 text-[10px] font-black uppercase tracking-wider text-muted mb-1">
                    {group.title}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = tab === item.key;
                      return (
                        <button
                          key={item.key}
                          onClick={() => {
                            setTab(item.key);
                            setSidebarOpen(false);
                            window.scrollTo({ top: 0 });
                          }}
                          className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                            active ? 'bg-ink text-paper' : 'text-muted hover:bg-surface hover:text-ink'
                          }`}
                        >
                          <Icon size={15} className={active ? 'text-sport-green' : ''} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 min-w-0">
          <AdminErrorGuard key={tab}>
            {loading && firstLoad.current && <TabSkeleton />}
            {!(loading && firstLoad.current) && (
              <Suspense fallback={<TabSkeleton />}>
                {tab === 'resumen' && <Resumen stats={stats} goals={goals} inventory={inventory} token={token} onChanged={load} onGoAgendados={() => { setOrdenesInit('AGENDADO'); setTab('ordenes'); window.scrollTo({ top: 0 }); }} onNavigate={(t) => { setTab(t); window.scrollTo({ top: 0 }); }} />}
                {tab === 'ordenes' && <Ordenes token={token} initialStatus={ordenesInit} onInitConsumed={() => setOrdenesInit('')} />}
                {tab === 'entregas' && (
                  <Entregas
                    token={token}
                    onNavigateRendiciones={() => { setTab('rendiciones'); window.scrollTo({ top: 0 }); }}
                  />
                )}
                {tab === 'rendiciones' && <Rendiciones />}
                {tab === 'calendario' && <Calendario token={token} />}
                {tab === 'productos' && <Productos products={products} token={token} onChanged={refreshTab} />}
                {tab === 'inventario' && <Inventario token={token} />}
                {tab === 'compras' && <Compras token={token} />}
                {tab === 'proveedores' && <Proveedores token={token} />}
                {tab === 'clientes' && <Clientes token={token} />}
                {tab === 'desk' && <Desk token={token} />}
                {tab === 'marketing' && <Marketing token={token} />}
                {tab === 'recompensas' && <Recompensas token={token} />}
                {tab === 'caja' && <Caja cash={cash} token={token} onChanged={refreshTab} />}
                {tab === 'finanzas' && <Finanzas token={token} />}
                {tab === 'logistica' && <RentabilidadLogistica token={token} />}
                {tab === 'reportes' && <Reportes token={token} />}
                {tab === 'ia' && <IaCopilot token={token} />}
                {tab === 'configuracion' && <Configuracion token={token} onRefresh={load} onPassword={() => setShowPassword(true)} onLogout={onLogout} />}
              </Suspense>
            )}
          </AdminErrorGuard>
        </main>
      </div>

      {showPassword && (
        <PasswordModal token={token} onClose={() => setShowPassword(false)} onChanged={load} />
      )}

      {/* Mobile Bottom Navigation */}
      <AdminErrorGuard>
        <AdminBottomNav
          tabs={allTabs}
          tab={tab}
          setTab={(t) => {
            setTab(t as TabKey);
            window.scrollTo({ top: 0 });
          }}
        />
      </AdminErrorGuard>
    </div>
  );
}
